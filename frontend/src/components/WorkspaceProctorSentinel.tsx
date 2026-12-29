import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './icons';
import { CURRENT_FACULTY } from '../lib/data';
import {
  getEnrolledBiometricProfile,
  extractFacialDescriptor,
  compareFacialDescriptors,
} from '../lib/biometrics';
import type { FacultyBiometricRecord } from '../lib/biometrics';
import { detectBiologicalFaceInFrame, type DetectedFace } from '../lib/faceDetector';
import { api } from '../lib/api';

interface WorkspaceProctorSentinelProps {
  scriptId: string;
  scheduleCode?: string;
  onLockChange?: (locked: boolean, reason?: string) => void;
}

export type ProctorStatus = 'active' | 'grace' | 'absent' | 'obstructed' | 'mismatch';

export const WorkspaceProctorSentinel: React.FC<WorkspaceProctorSentinelProps> = ({
  scriptId,
  scheduleCode: _scheduleCode = '#13979',
  onLockChange,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const checkIntervalRef = useRef<number | null>(null);
  const lastSeenFacultyRef = useRef<number>(0);
  const [detectedFaceBox, setDetectedFaceBox] = useState<DetectedFace['box'] | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [proctorStatus, setProctorStatus] = useState<ProctorStatus>('active');
  const [graceSecondsLeft, setGraceSecondsLeft] = useState<number>(12);
  const [recentConfidence, setRecentConfidence] = useState<number>(98.5);
  const [statusMessage, setStatusMessage] = useState<string>('Faculty Proctor Active & Verified');
  const [isPipOpen, setIsPipOpen] = useState<boolean>(false); // Picture-in-picture preview
  const [incidentCount, setIncidentCount] = useState<number>(0);

  const enrolledProfileRef = useRef<FacultyBiometricRecord | null>(null);

  // Initialize camera and profile with retry
  useEffect(() => {
    enrolledProfileRef.current = getEnrolledBiometricProfile(CURRENT_FACULTY.id);
    lastSeenFacultyRef.current = Date.now();

    let isMounted = true;

    const startCamera = async (isRetry = false) => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 320 },
            height: { ideal: 240 },
            facingMode: 'user',
          },
          audio: false,
        });

        if (!isMounted) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = mediaStream;
        setStream(mediaStream);
        setCameraActive(true);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        console.warn('Workspace proctor camera access attempt error:', err);
        if (!isRetry && isMounted) {
          setTimeout(() => startCamera(true), 600);
        }
      }
    };

    // 250ms buffer to allow previous verification stream to release hardware
    const timer = setTimeout(() => {
      startCamera();
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Synchronize stream with video ref
  useEffect(() => {
    if (videoRef.current && stream) {
      if (videoRef.current.srcObject !== stream) {
        videoRef.current.srcObject = stream;
      }
      videoRef.current.play().catch(() => {});
    }
  }, [stream]);

  // Record Proctor Incident helper: commits to backend API AND updates live local storage buffer
  const recordProctorIncident = (eventType: string, details: string) => {
    // 1. Report to Backend API
    api.reportProctorEvent({
      facultyId: CURRENT_FACULTY.id,
      eventType,
      scriptId,
      details,
    }).catch(() => {});

    // 2. Persist to live local storage buffer for instantaneous Audit Log rendering
    try {
      const raw = localStorage.getItem('anseris.audit.live_events');
      const existing = raw ? JSON.parse(raw) : [];
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      const tsStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      
      const hashBytes = Array.from(crypto.getRandomValues(new Uint8Array(32)));
      const hashStr = hashBytes.map((b) => b.toString(16).padStart(2, '0')).join('');

      const newEntry = {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp: tsStr,
        action: `PROCTOR_${eventType}`,
        actionType: 'proctoring',
        userId: CURRENT_FACULTY.id,
        userName: `ProctorSentinel (${CURRENT_FACULTY.name})`,
        resource: scriptId ? `Script #${scriptId}` : 'Faculty Terminal',
        details,
        hash: hashStr,
        verified: true,
      };

      const merged = [newEntry, ...existing].slice(0, 50);
      localStorage.setItem('anseris.audit.live_events', JSON.stringify(merged));
    } catch (e) {
      console.warn('Could not cache proctor incident locally:', e);
    }
  };

  // Handle absence with Ergonomic 12-second Grace Period
  const handleAbsence = (reasonText: string) => {
    const elapsedSec = (Date.now() - lastSeenFacultyRef.current) / 1000;
    const remainingGrace = Math.max(0, Math.ceil(12 - elapsedSec));

    if (remainingGrace > 0) {
      setProctorStatus('grace');
      setGraceSecondsLeft(remainingGrace);
      setStatusMessage(`Evaluator Away (${remainingGrace}s grace)`);
    } else {
      if (proctorStatus !== 'absent') {
        setProctorStatus('absent');
        setGraceSecondsLeft(0);
        setStatusMessage(`Evaluation Paused: ${reasonText}`);
        setIncidentCount((c) => c + 1);
        onLockChange?.(true, 'Faculty Evaluator Away from Desk. Grading inputs locked.');
        recordProctorIncident('FACULTY_ABSENT', `Evaluator away from desk beyond 12s grace period (${reasonText}).`);
      }
    }
  };

  // Periodic Computer Vision Proctoring Loop (every 1.5 seconds)
  useEffect(() => {
    if (!cameraActive || !stream) return;

    if (!canvasRef.current) {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 240;
      canvasRef.current = c;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let isChecking = false;

    const runProctorCheck = () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0 || isChecking) return;

      isChecking = true;

      try {
        const w = 320;
        const h = 240;

        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        const totalPixels = w * h;

        // 1. Check for Camera Blockage / Finger Covered / Lens Covered
        let sumR = 0, sumG = 0, sumB = 0, sumY = 0;
        const lumArray = new Uint8Array(totalPixels);
        for (let i = 0, p = 0; i < data.length; i += 4, p++) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const y = (0.299 * r + 0.587 * g + 0.114 * b) | 0;
          lumArray[p] = y;
          sumR += r;
          sumG += g;
          sumB += b;
          sumY += y;
        }

        const avgR = sumR / totalPixels;
        const avgG = sumG / totalPixels;
        const avgB = sumB / totalPixels;
        const avgY = sumY / totalPixels;

        let varSum = 0;
        for (let p = 0; p < totalPixels; p++) {
          const diff = lumArray[p] - avgY;
          varSum += diff * diff;
        }
        const stdDev = Math.sqrt(varSum / totalPixels);

        const isDarkCover = avgY < 18;
        const isFingerCover =
          avgR > 65 && avgG < 55 && avgB < 55 && avgR / (avgG + avgB + 1) > 1.35 && stdDev < 18;
        const isFlatCover = stdDev < 10;

        const isObstructed = isDarkCover || isFingerCover || isFlatCover;

        if (isObstructed) {
          setDetectedFaceBox(null);
          const wasNotObstructed = proctorStatus !== 'obstructed';
          setProctorStatus('obstructed');
          setStatusMessage('Camera Obstructed / Lens Blocked');
          onLockChange?.(true, 'Camera Obstructed: Evaluation inputs locked until lens is uncovered.');
          if (wasNotObstructed) {
            setIncidentCount((c) => c + 1);
            recordProctorIncident('CAMERA_OBSTRUCTED', 'Lens covered by finger or opaque obstacle during grading.');
          }
          isChecking = false;
          return;
        }

        // 2. Biological Human Face & Inanimate Object Detection
        const detection = detectBiologicalFaceInFrame(ctx, w, h);

        // CASE A: Inanimate object (e.g. earbud case, phone) held in front of camera without a face
        if (detection.objectInCircleDetected && !detection.hasFaceInFrame) {
          setDetectedFaceBox(null);
          handleAbsence('Non-human object in camera view');
          isChecking = false;
          return;
        }

        // CASE B: Evaluator is absent from desk (no face anywhere in camera)
        if (!detection.hasFaceInFrame || !detection.detectedFace) {
          setDetectedFaceBox(null);
          handleAbsence('Evaluator Away from Desk');
          isChecking = false;
          return;
        }

        // CASE C: Real human face detected in frame!
        setDetectedFaceBox(detection.detectedFace.box);
        const liveDescriptor = extractFacialDescriptor(ctx, w, h, detection.detectedFace);
        const enrolled = enrolledProfileRef.current || getEnrolledBiometricProfile(CURRENT_FACULTY.id);

        if (!enrolled) {
          isChecking = false;
          return;
        }

        const comp = compareFacialDescriptors(liveDescriptor, enrolled);

        // Check if persona mismatch (someone else sitting at desk)
        if (comp.verdict === 'MISMATCH') {
          const wasNotMismatch = proctorStatus !== 'mismatch';
          setProctorStatus('mismatch');
          setStatusMessage(`Unauthorised Person: Mismatch with ${CURRENT_FACULTY.name}`);
          onLockChange?.(true, `Unauthorised Persona: Face does not match registered ${CURRENT_FACULTY.name}.`);
          setRecentConfidence(comp.matchScore);
          if (wasNotMismatch) {
            setIncidentCount((c) => c + 1);
            recordProctorIncident('UNAUTHORIZED_PERSON', `Unregistered face detected at grading terminal. Match: ${comp.matchScore}%`);
          }
        } else {
          // Legitimate faculty present!
          lastSeenFacultyRef.current = Date.now();
          if (proctorStatus !== 'active') {
            if (proctorStatus === 'absent' || proctorStatus === 'grace' || proctorStatus === 'obstructed' || proctorStatus === 'mismatch') {
              recordProctorIncident('FACULTY_RETURNED', `Legitimate evaluator (${CURRENT_FACULTY.name}) returned to workstation. Grading resumed.`);
            }
          }
          setProctorStatus('active');
          setGraceSecondsLeft(12);
          setRecentConfidence(comp.matchScore);
          setStatusMessage(`● Active Proctor: ${CURRENT_FACULTY.name} (${comp.matchScore.toFixed(0)}%)`);
          onLockChange?.(false);
        }
      } catch (err) {
        console.warn('Proctor check cycle error:', err);
      } finally {
        isChecking = false;
      }
    };

    checkIntervalRef.current = window.setInterval(runProctorCheck, 1500);

    return () => {
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    };
  }, [cameraActive, stream, proctorStatus, scriptId, onLockChange]);

  const getPillColor = () => {
    switch (proctorStatus) {
      case 'active':
        return { bg: 'rgba(34, 197, 94, 0.12)', border: '#22c55e', text: '#22c55e', dot: '#22c55e' };
      case 'grace':
        return { bg: 'rgba(245, 158, 11, 0.15)', border: '#f59e0b', text: '#f59e0b', dot: '#f59e0b' };
      case 'obstructed':
      case 'absent':
      case 'mismatch':
        return { bg: 'rgba(239, 68, 68, 0.15)', border: '#ef4444', text: '#ef4444', dot: '#ef4444' };
    }
  };

  const pill = getPillColor();

  return (
    <>
      {/* Continuous processing video element (off-screen but rendered to ensure frame decoding) */}
      <video
        ref={(el) => {
          videoRef.current = el;
          if (el && stream && el.srcObject !== stream) {
            el.srcObject = stream;
            el.play().catch(() => {});
          }
        }}
        autoPlay
        playsInline
        muted
        style={{
          position: 'fixed',
          top: -9999,
          left: -9999,
          width: 320,
          height: 240,
          opacity: 0.001,
          pointerEvents: 'none',
        }}
      />

      {/* Topbar Sentinel Status Pill Button */}
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <button
          onClick={() => setIsPipOpen((v) => !v)}
          className="btn small"
          title="Live Proctor Sentinel (Click to toggle Picture-in-Picture camera preview)"
          style={{
            background: pill.bg,
            border: `1px solid ${pill.border}`,
            color: pill.text,
            borderRadius: 100,
            padding: '3px 10px',
            height: 27,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.18s cubic-bezier(0.22,1,0.36,1), border-color 0.18s ease, color 0.18s ease',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: pill.dot,
              boxShadow: `0 0 6px ${pill.dot}`,
              animation: proctorStatus !== 'active' ? 'pulse 1s infinite' : 'none',
            }}
          />
          <span>
            {proctorStatus === 'active' && `Sentinel Active · ${recentConfidence.toFixed(0)}%`}
            {proctorStatus === 'grace' && `Away (${graceSecondsLeft}s)`}
            {proctorStatus === 'obstructed' && `Lens Blocked`}
            {proctorStatus === 'absent' && `Evaluator Absent`}
            {proctorStatus === 'mismatch' && `Persona Mismatch`}
          </span>
          <Icon.Camera size={12} strokeWidth={2} />
        </button>

        {/* Picture-in-Picture Floating Camera Viewport */}
        {isPipOpen && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              width: 250,
              background: 'var(--surface)',
              borderRadius: 10,
              border: `1.5px solid ${pill.border}`,
              boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
              overflow: 'hidden',
              zIndex: 9999,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '6px 10px',
                background: 'var(--surface-2)',
                borderBottom: '1px solid var(--line)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11,
                fontFamily: 'var(--f-mono)',
              }}
            >
              <div className="row gap-6 align-center">
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: pill.dot,
                  }}
                />
                <span style={{ fontWeight: 600 }}>Proctor Cam Preview</span>
              </div>
              <button
                className="btn ghost small"
                onClick={() => setIsPipOpen(false)}
                style={{ width: 20, height: 20, padding: 0 }}
              >
                <Icon.X size={12} />
              </button>
            </div>

            {/* Live Camera View */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 150,
                background: '#040711',
                overflow: 'hidden',
              }}
            >
              {cameraActive && stream ? (
                <>
                  <video
                    ref={(node) => {
                      if (node && stream && node.srcObject !== stream) {
                        node.srcObject = stream;
                        node.play().catch(() => {});
                      }
                    }}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: 'scaleX(-1)', // mirror
                    }}
                  />
                  {/* Live facial landmark bounding box in PIP */}
                  {detectedFaceBox && (
                    <div
                      style={{
                        position: 'absolute',
                        left: `${(1 - (detectedFaceBox.x + detectedFaceBox.width)) * 100}%`,
                        top: `${detectedFaceBox.y * 100}%`,
                        width: `${detectedFaceBox.width * 100}%`,
                        height: `${detectedFaceBox.height * 100}%`,
                        border: '1.5px solid #22c55e',
                        borderRadius: 6,
                        boxShadow: '0 0 8px rgba(34, 197, 94, 0.5)',
                        pointerEvents: 'none',
                        transition: 'background-color 0.15s ease, color 0.15s ease, transform 0.15s ease',
                      }}
                    />
                  )}
                </>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    height: '100%',
                    color: '#94a3b8',
                    fontSize: 11,
                  }}
                >
                  Camera Offline
                </div>
              )}

              {/* Status Banner inside PIP */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 6,
                  left: 6,
                  right: 6,
                  padding: '3px 8px',
                  borderRadius: 4,
                  background: 'rgba(5, 10, 20, 0.85)',
                  fontSize: 10,
                  color: pill.text,
                  fontFamily: 'var(--f-mono)',
                  fontWeight: 600,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>{proctorStatus.toUpperCase()}</span>
                <span>{recentConfidence.toFixed(0)}%</span>
              </div>
            </div>

            {/* Faculty Details Footer */}
            <div
              style={{
                padding: '8px 10px',
                background: 'var(--surface-2)',
                fontSize: 10.5,
                lineHeight: 1.4,
              }}
            >
              <div>
                <strong>{CURRENT_FACULTY.name}</strong> ({CURRENT_FACULTY.id})
              </div>
              <div className="xs muted mt-2">
                Status: <strong>{statusMessage}</strong> · Security Alerts: {incidentCount}
              </div>
              <div className="xs muted mt-1">
                Continuous proctoring · 12s ergonomic freedom grace period.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FULL WORKSPACE LOCKOUT OVERLAY (When Evaluator is Absent, Obstructed, or Mismatched) */}
      {proctorStatus !== 'active' && proctorStatus !== 'grace' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 10, 20, 0.88)',
            backdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <div
            style={{
              width: 520,
              maxWidth: '92vw',
              background: 'var(--surface)',
              borderRadius: 14,
              border: `2px solid ${proctorStatus === 'obstructed' ? '#ef4444' : '#f59e0b'}`,
              boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
              padding: 28,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: proctorStatus === 'obstructed' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                color: proctorStatus === 'obstructed' ? '#ef4444' : '#f59e0b',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {proctorStatus === 'obstructed' ? (
                <Icon.Alert size={30} strokeWidth={2.2} />
              ) : (
                <Icon.Shield size={30} strokeWidth={2.2} />
              )}
            </div>

            <div>
              <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em' }}>
                {proctorStatus === 'obstructed' && 'Camera Obstructed / Lens Blocked'}
                {proctorStatus === 'absent' && 'Evaluation Paused: Faculty Away from Desk'}
                {proctorStatus === 'mismatch' && 'Unauthorised Persona Detected'}
              </div>
              <div className="small muted mt-6" style={{ maxWidth: 420, lineHeight: 1.5 }}>
                {proctorStatus === 'obstructed' &&
                  'Your camera lens is covered by a finger or obstacle. Grading inputs have been secured to prevent unauthorized modifications. Please uncover the lens to resume.'}
                {proctorStatus === 'absent' &&
                  `Dr. Priya Ramakrishnan is not detected in front of the workstation. Evaluation has been paused to protect examination integrity. Return to your chair to auto-resume.`}
                {proctorStatus === 'mismatch' &&
                  `The face in front of the screen does not match the enrolled biometric profile for Dr. Priya Ramakrishnan (${CURRENT_FACULTY.id}). Only the assigned examiner may grade.`}
              </div>
            </div>

            {/* Real-time recovery tip */}
            <div
              style={{
                padding: '10px 16px',
                borderRadius: 8,
                background: 'var(--surface-2)',
                border: '1px solid var(--line)',
                fontSize: 12,
                color: 'var(--ink-2)',
                fontFamily: 'var(--f-mono)',
              }}
            >
              Optical Sensor Active · Looking for {CURRENT_FACULTY.name}…
            </div>

            <div className="row gap-10 mt-6">
              <button
                className="btn secondary small"
                onClick={() => {
                  // Manual emergency override for proctor inspection
                  setProctorStatus('active');
                  onLockChange?.(false);
                }}
              >
                Manual Verification Override
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
