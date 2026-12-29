import smtplib
from email.header import Header
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.utils import formataddr
from typing import Optional, Dict, Any, List
from backend.app.core.config import settings


def _deliver_via_smtp(
    msg: MIMEMultipart,
    smtp_host: str,
    smtp_port: int,
    smtp_user: str,
    smtp_pass: str,
    from_email: str,
    recipient_email: str,
    use_tls: bool = True,
) -> Dict[str, Any]:
    """
    Reliable SMTP delivery with:
    - Proper EHLO -> STARTTLS -> EHLO sequence and 25s timeout
    - Automatic fallback to SMTP_SSL on port 465 if port 587 STARTTLS drops/times out
    Returns {"host", "port", "transport"} on success, raises last exception on total failure.
    """
    attempts = []
    if smtp_port == 465:
        attempts.append(("ssl", 465))
        attempts.append(("starttls", 587))
    else:
        attempts.append(("starttls", smtp_port))
        if smtp_host.lower().endswith("gmail.com"):
            attempts.append(("ssl", 465))

    last_err: Optional[Exception] = None
    for mode, port in attempts:
        try:
            if mode == "ssl":
                with smtplib.SMTP_SSL(smtp_host, port, timeout=25) as server:
                    server.ehlo()
                    server.login(smtp_user, smtp_pass)
                    server.sendmail(from_email, [recipient_email], msg.as_string())
            else:
                with smtplib.SMTP(smtp_host, port, timeout=25) as server:
                    server.ehlo()
                    if use_tls:
                        server.starttls()
                        server.ehlo()
                    server.login(smtp_user, smtp_pass)
                    server.sendmail(from_email, [recipient_email], msg.as_string())
            return {"host": smtp_host, "port": port, "transport": mode}
        except smtplib.SMTPAuthenticationError as auth_err:
            # Auth errors won't succeed on a fallback port — fail fast with clear error
            raise auth_err
        except Exception as err:
            last_err = err
    assert last_err is not None
    raise last_err

def build_invitation_html(
    recipient_name: str,
    faculty_code: str,
    dept_code: str,
    subjects: List[str],
    capacity: int,
    registration_link: str,
    validity_days: int = 7,
) -> str:
    """Builds a responsive, university-branded HTML email for faculty onboarding."""
    subjects_str = ", ".join(subjects) if subjects else "24CS501 (Operating Systems)"
    
    html = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Faculty Evaluation Appointment</title>
  <style>
    body {{
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f1f5f9;
      color: #1e293b;
    }}
    .email-container {{
      max-width: 600px;
      margin: 24px auto;
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
    }}
    .header {{
      background: #0f172a;
      color: #ffffff;
      padding: 24px 28px;
    }}
    .header-eyebrow {{
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #94a3b8;
    }}
    .header-title {{
      font-size: 18px;
      font-weight: 700;
      margin-top: 4px;
      color: #ffffff;
    }}
    .content {{
      padding: 28px;
      line-height: 1.6;
      font-size: 14px;
    }}
    .details-box {{
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 20px 0;
    }}
    .details-row {{
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      border-bottom: 1px solid #f1f5f9;
      font-size: 13px;
    }}
    .details-row:last-child {{
      border-bottom: none;
    }}
    .details-label {{
      color: #64748b;
    }}
    .details-value {{
      font-weight: 600;
      color: #0f172a;
      font-family: Consolas, 'SF Mono', monospace;
    }}
    .btn-container {{
      text-align: center;
      margin: 28px 0;
    }}
    .btn-action {{
      display: inline-block;
      background: #2563eb;
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 32px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      letter-spacing: 0.01em;
      box-shadow: 0 4px 10px rgba(37, 99, 235, 0.25);
    }}
    .token-box {{
      word-break: break-all;
      background: #f1f5f9;
      padding: 10px 14px;
      border-radius: 6px;
      font-family: Consolas, monospace;
      font-size: 11px;
      color: #475569;
      margin: 16px 0;
    }}
    .footer {{
      background: #fafaf9;
      border-top: 1px solid #e2e8f0;
      padding: 16px 28px;
      font-size: 11.5px;
      color: #64748b;
      line-height: 1.5;
    }}
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="header-eyebrow">Office of the Controller of Examinations</div>
      <div class="header-title">G-EVAL DIGITAL EXAMINATION EVALUATION (GITAM)</div>
    </div>
    
    <div class="content">
      <p style="font-size: 16px; font-weight: 600; margin-top: 0;">Dear {recipient_name},</p>
      
      <p>
        You have been officially appointed by the Office of the Controller of Examinations as an authorized Evaluator
        for the upcoming <strong>End Semester Examinations (November 2025 Cycle)</strong> in <strong>{dept_code}</strong>.
      </p>

      <div class="details-box">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Faculty Code:</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right; font-family: monospace;">{faculty_code}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Department:</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right;">{dept_code}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Allocation Quota:</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right;">{capacity} Answer Scripts</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Assigned Subjects:</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right; font-family: monospace;">{subjects_str}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Link Validity:</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right; color: #dc2626;">{validity_days} Days</td>
          </tr>
        </table>
      </div>

      <p>
        In accordance with university examination governance, script evaluation is conducted double-blind in an
        anonymized digital workspace. Please click below to activate your evaluator account and set your login credentials:
      </p>

      <div class="btn-container">
        <a href="{registration_link}" class="btn-action" target="_blank">
          Activate Faculty Account &amp; Set Password &rarr;
        </a>
      </div>

      <p style="font-size: 12px; color: #64748b;">
        If the button above does not work, copy and paste this URL into your browser:
      </p>
      <div class="token-box">
        {registration_link}
      </div>

      <p style="font-size: 12px; color: #94a3b8; margin-bottom: 0;">
        Note: This is a confidential, single-use activation invitation token. Do not forward or share this link.
      </p>
    </div>

    <div class="footer">
      This is an automated institutional notification from the G-Eval Digital Examination Evaluation Platform (GITAM).<br>
      University Examination Directorate &middot; All mark entries sealed with SHA-256 audit ledger.
    </div>
  </div>
</body>
</html>"""
    return html

def send_faculty_invitation_email(
    recipient_email: str,
    recipient_name: str,
    faculty_code: str,
    dept_code: str,
    subjects: List[str],
    capacity: int,
    registration_link: str,
    validity_days: int = 7,
    custom_smtp: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Dispatches a faculty invitation email.
    If live SMTP credentials are configured (in custom_smtp or settings), sends a real email across the internet.
    Otherwise, gracefully returns simulated delivery metadata.
    """
    # Resolve SMTP Configuration
    cfg = custom_smtp or {}
    smtp_host = (cfg.get("host") or settings.SMTP_HOST or "").strip()
    smtp_port = int(cfg.get("port") or settings.SMTP_PORT)
    smtp_user = (cfg.get("user") or settings.SMTP_USER or "").strip()
    raw_pass = (cfg.get("password") or settings.SMTP_PASSWORD or "").strip()
    smtp_pass = raw_pass.replace(" ", "")
    from_email = (cfg.get("from_email") or settings.SMTP_FROM_EMAIL or smtp_user or "coe-evaluations@university.edu").strip()
    from_name = (cfg.get("from_name") or settings.SMTP_FROM_NAME or "G-Eval Controller of Examinations (GITAM)").strip().strip('"')
    use_tls = cfg.get("use_tls", settings.SMTP_USE_TLS)

    subject_line = "Action Required: Faculty Evaluation Appointment & Account Activation - Nov 2025 Cycle"
    html_body = build_invitation_html(
        recipient_name=recipient_name,
        faculty_code=faculty_code,
        dept_code=dept_code,
        subjects=subjects,
        capacity=capacity,
        registration_link=registration_link,
        validity_days=validity_days,
    )
    plain_text = (
        f"Dear {recipient_name},\n\n"
        f"You have been designated as an authorized Evaluator for {dept_code} (Subjects: {', '.join(subjects)}).\n"
        f"Quota: {capacity} Scripts.\n\n"
        f"Activate your faculty account here:\n{registration_link}\n\n"
        f"This link expires in {validity_days} days.\n"
        f"Office of the Controller of Examinations."
    )

    # If SMTP credentials are provided, attempt real internet email delivery
    if smtp_user and smtp_pass:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = str(Header(subject_line, "utf-8"))
            msg["From"] = formataddr((str(Header(from_name, "utf-8")), from_email))
            msg["To"] = formataddr((str(Header(recipient_name, "utf-8")), recipient_email))

            part1 = MIMEText(plain_text, "plain", "utf-8")
            part2 = MIMEText(html_body, "html", "utf-8")
            msg.attach(part1)
            msg.attach(part2)

            delivery = _deliver_via_smtp(
                msg=msg,
                smtp_host=smtp_host,
                smtp_port=smtp_port,
                smtp_user=smtp_user,
                smtp_pass=smtp_pass,
                from_email=from_email,
                recipient_email=recipient_email,
                use_tls=use_tls,
            )

            return {
                "success": True,
                "mode": "smtp_live",
                "message": f"Real internet email successfully delivered to {recipient_email} via {delivery['host']}:{delivery['port']} ({delivery['transport']}).",
                "recipient": recipient_email,
                "host": delivery["host"],
                "port": delivery["port"],
                "transport": delivery["transport"],
                "from_email": from_email,
            }
        except Exception as e:
            return {
                "success": False,
                "mode": "smtp_failed",
                "message": f"SMTP real delivery failed: {str(e)}",
                "error": str(e),
                "recipient": recipient_email,
                "host": smtp_host,
            }

    # Fallback to simulated delivery if no real SMTP credentials configured
    return {
        "success": True,
        "mode": "simulated",
        "message": f"Simulated delivery to {recipient_email}. (To send actual emails across the internet, enter your SMTP / Gmail App Password).",
        "recipient": recipient_email,
        "host": "localhost:smtp-simulation",
    }

def test_smtp_connection(
    test_recipient_email: str,
    custom_smtp: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Sends a live test verification email to confirm that real internet SMTP relay is working."""
    cfg = custom_smtp or {}
    smtp_host = (cfg.get("host") or settings.SMTP_HOST or "").strip()
    smtp_port = int(cfg.get("port") or settings.SMTP_PORT)
    smtp_user = (cfg.get("user") or settings.SMTP_USER or "").strip()
    raw_pass = (cfg.get("password") or settings.SMTP_PASSWORD or "").strip()
    smtp_pass = raw_pass.replace(" ", "")
    from_email = (cfg.get("from_email") or settings.SMTP_FROM_EMAIL or smtp_user or "coe-evaluations@university.edu").strip()
    from_name = cfg.get("from_name") or settings.SMTP_FROM_NAME
    use_tls = cfg.get("use_tls", settings.SMTP_USE_TLS)

    if not smtp_user or not smtp_pass:
        return {
            "success": False,
            "message": "Missing SMTP Username or Password. Please provide credentials to send live emails.",
        }

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = str(Header("G-Eval Platform: Live SMTP Mail Relay Test Succeeded", "utf-8"))
        msg["From"] = formataddr((str(Header(from_name, "utf-8")), from_email))
        msg["To"] = test_recipient_email

        body_html = f"""
        <div style="font-family: sans-serif; max-width: 500px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #004740; margin-top: 0;">SMTP Live Connection Verified</h2>
          <p>This actual email confirms that your <strong>G-Eval Examination Evaluation Platform (GITAM)</strong> can now send real live invitation emails across the internet.</p>
          <div style="background: #f8fafc; padding: 12px; border-radius: 6px; font-family: monospace; font-size: 12px;">
            Host: {smtp_host}:{smtp_port}<br>
            Sender: {from_email}<br>
            Recipient: {test_recipient_email}
          </div>
          <p style="font-size: 12px; color: #64748b; margin-top: 16px;">Office of the Controller of Examinations &middot; G-Eval Platform (GITAM)</p>
        </div>
        """
        msg.attach(MIMEText(body_html, "html", "utf-8"))

        delivery = _deliver_via_smtp(
            msg=msg,
            smtp_host=smtp_host,
            smtp_port=smtp_port,
            smtp_user=smtp_user,
            smtp_pass=smtp_pass,
            from_email=from_email,
            recipient_email=test_recipient_email,
            use_tls=use_tls,
        )

        return {
            "success": True,
            "message": f"Live test email sent successfully to {test_recipient_email} via {delivery['host']}:{delivery['port']} ({delivery['transport']})!",
            "host": delivery["host"],
            "port": delivery["port"],
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"SMTP Test failed: {str(e)}",
            "error": str(e),
        }
