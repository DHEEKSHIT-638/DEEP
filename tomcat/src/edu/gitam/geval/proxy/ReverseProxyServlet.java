package edu.gitam.geval.proxy;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Enumeration;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * G-Eval (GITAM) — High-Performance Reverse Proxy Servlet for Apache Tomcat 11
 *
 * Forwards API requests (/api/v1/*, /docs, /openapi.json) from Tomcat (port 8080)
 * to the underlying FastAPI ASGI runtime (http://127.0.0.1:8005).
 *
 * Features:
 * - Native Java 21+ HttpClient streaming (Zero external JAR dependencies)
 * - Supports GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD
 * - Full multipart/form-data streaming for bulk exam PDF scans
 * - Header forwarding with hop-by-hop filtration
 * - Connection pooling and automatic keep-alive management
 */
public class ReverseProxyServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private static final String DEFAULT_BACKEND = "http://127.0.0.1:8005";
    
    private String targetBackendUrl;
    private HttpClient httpClient;

    // Hop-by-hop headers that must not be forwarded by a proxy
    private static final Set<String> HOP_BY_HOP = Set.of(
        "connection",
        "keep-alive",
        "proxy-authenticate",
        "proxy-authorization",
        "te",
        "trailers",
        "transfer-encoding",
        "upgrade",
        "host"
    );

    @Override
    public void init() throws ServletException {
        String customBackend = getServletConfig().getInitParameter("targetBackendUrl");
        this.targetBackendUrl = (customBackend != null && !customBackend.trim().isEmpty())
                ? customBackend.trim()
                : DEFAULT_BACKEND;

        this.httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(Duration.ofSeconds(20))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();

        log("[G-Eval Tomcat Gateway] ReverseProxyServlet initialized targeting: " + this.targetBackendUrl);
    }

    @Override
    protected void service(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String method = req.getMethod();
        String requestURI = req.getRequestURI();
        String contextPath = req.getContextPath();

        // Strip context path if deployed in a sub-context like /geval
        String relativePath = requestURI;
        if (contextPath != null && !contextPath.isEmpty() && relativePath.startsWith(contextPath)) {
            relativePath = relativePath.substring(contextPath.length());
        }

        String queryString = req.getQueryString();
        String targetUrl = this.targetBackendUrl + relativePath + (queryString != null ? "?" + queryString : "");

        try {
            HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(Duration.ofMinutes(5));

            // Forward incoming headers
            Enumeration<String> headerNames = req.getHeaderNames();
            while (headerNames != null && headerNames.hasMoreElements()) {
                String headerName = headerNames.nextElement();
                if (!HOP_BY_HOP.contains(headerName.toLowerCase())) {
                    Enumeration<String> values = req.getHeaders(headerName);
                    while (values.hasMoreElements()) {
                        String val = values.nextElement();
                        try {
                            reqBuilder.header(headerName, val);
                        } catch (IllegalArgumentException ignored) {
                            // Suppress restricted header warnings in java.net.http
                        }
                    }
                }
            }

            // Ingress telemetry headers
            String remoteAddr = req.getRemoteAddr();
            if (remoteAddr != null) {
                reqBuilder.header("X-Forwarded-For", remoteAddr);
            }
            reqBuilder.header("X-Forwarded-Proto", req.getScheme());
            reqBuilder.header("X-Forwarded-Host", req.getHeader("Host") != null ? req.getHeader("Host") : req.getServerName());
            reqBuilder.header("X-Gateway-Engine", "Apache-Tomcat-11-GEval-Gateway");

            // Handle payload for mutation methods
            boolean hasBody = "POST".equalsIgnoreCase(method) || "PUT".equalsIgnoreCase(method) || "PATCH".equalsIgnoreCase(method);
            if (hasBody) {
                byte[] bodyBytes = req.getInputStream().readAllBytes();
                reqBuilder.method(method, HttpRequest.BodyPublishers.ofByteArray(bodyBytes));
            } else if ("DELETE".equalsIgnoreCase(method)) {
                reqBuilder.method("DELETE", HttpRequest.BodyPublishers.noBody());
            } else if ("GET".equalsIgnoreCase(method)) {
                reqBuilder.GET();
            } else if ("HEAD".equalsIgnoreCase(method)) {
                reqBuilder.method("HEAD", HttpRequest.BodyPublishers.noBody());
            } else {
                reqBuilder.method(method, HttpRequest.BodyPublishers.noBody());
            }

            // Dispatch request to FastAPI backend
            HttpResponse<InputStream> backendResp = httpClient.send(reqBuilder.build(), HttpResponse.BodyHandlers.ofInputStream());

            // Relay response status
            resp.setStatus(backendResp.statusCode());

            // Relay response headers
            for (Map.Entry<String, List<String>> entry : backendResp.headers().map().entrySet()) {
                String headerName = entry.getKey();
                if (headerName != null && !HOP_BY_HOP.contains(headerName.toLowerCase()) && !headerName.equalsIgnoreCase("content-length")) {
                    for (String val : entry.getValue()) {
                        resp.addHeader(headerName, val);
                    }
                }
            }

            // Stream response payload to client
            try (InputStream in = backendResp.body(); OutputStream out = resp.getOutputStream()) {
                in.transferTo(out);
                out.flush();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            resp.sendError(HttpServletResponse.SC_GATEWAY_TIMEOUT, "Gateway Timeout to FastAPI Backend");
        } catch (Exception e) {
            resp.setStatus(HttpServletResponse.SC_BAD_GATEWAY);
            resp.setContentType("application/json;charset=UTF-8");
            String errJson = "{"
                    + "\"status\":\"502 Bad Gateway\","
                    + "\"platform\":\"G-Eval (GITAM) — Apache Tomcat Gateway\","
                    + "\"message\":\"Unable to establish connection with FastAPI backend at " + this.targetBackendUrl + "\","
                    + "\"hint\":\"Ensure FastAPI Uvicorn service is started on port 8000.\","
                    + "\"cause\":\"" + e.getClass().getSimpleName() + ": " + (e.getMessage() != null ? e.getMessage().replace("\"", "'") : "Unknown") + "\""
                    + "}";
            resp.getWriter().write(errJson);
        }
    }
}
