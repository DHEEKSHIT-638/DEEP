import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Icon } from './icons';
import { CURRENT_FACULTY } from '../lib/data';
import {
  getEnrolledBiometricProfile,
  saveEnrolledBiometricProfile,
  extractFacialDescriptor,
  compareFacialDescriptors,
} from '../lib/biometrics';
import type { FacultyBiometricRecord } from '../lib/biometrics';
import { detectBiologicalFaceInFrame, type DetectionResult } from '../lib/faceDetector';
import { api } from '../lib/api';

export interface BiometricVerificationResult {
  verified: boolean;
  token: string;
  facultyId: string;
  facultyName: string;
  confidence: number;
  timestamp: string;
  livenessPassed: boolean;
}

interface BiometricVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (result: BiometricVerificationResult) => void;
  targetScriptId?: string;
  targetScheduleCode?: string;
  initialMode?: 'verify' | 'enroll';
}

type VerificationStage =
  | 'calibrating'
  | 'scanning'
  | 'analyzing'
  | 'matched'
  | 'blocked'
  | 'no_face'
  | 'multiple'
  | 'object_rejected'
  | 'mismatch';

export const BiometricVerificationModal: React.FC<BiometricVerificationModalProps> = ({
  isOpen,
  onClose,
  onVerified,
  targetScriptId = 'ANON-24OS-8492',
  targetScheduleCode = '#13979',
  initialMode = 'verify',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const matchCounterRef = useRef<number>(0);
  const analysisIntervalRef = useRef<number | null>(null);

  const [mode, setMode] = useState<'verify' | 'enroll'>(initialMode);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraState, setCameraState] = useState<'requesting' | 'active' | 'denied' | 'error'>('requesting');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stage, setStage] = useState<VerificationStage>('no_face');
  const [confidence, setConfidence] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('Initializing optical sensor…');
  const [statusDetail, setStatusDetail] = useState<string>('Position your face inside the green guide circle.');

  const [lastDetection, setLastDetection] = useState<DetectionResult | null>(null);
  const [enrolledProfile, setEnrolledProfile] = useState<FacultyBiometricRecord | null>(null);
  const [enrollmentNotice, setEnrollmentNotice] = useState<string | null>(null);

  // Stop camera tracks cleanly
  const stopCamera = useCallback(() => {
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStream(null);
  }, []);

  // Request user camera stream
  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraState('requesting');
    setCameraError(null);
    setStage('no_face');
    setConfidence(0);
    matchCounterRef.current = 0;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam mediaDevices API not supported in this browser.');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = mediaStream;
      setStream(mediaStream);
      setCameraState('active');

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraState('denied');
      setCameraError(err.message || 'Camera permission denied or camera device unavailable.');
      setStage('blocked');
      setStatusText('Camera Inactive');
      setStatusDetail('Please grant camera access or ensure no other app is locking your webcam.');
    }
  }, [stopCamera]);

  // Synchronize stream with video DOM element
  useEffect(() => {
    if (videoRef.current && stream) {
      if (videoRef.current.srcObject !== stream) {
        videoRef.current.srcObject = stream;
      }
      videoRef.current.play().catch(() => {});
    }
  }, [stream]);

  // Lifecycle when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setEnrolledProfile(getEnrolledBiometricProfile(CURRENT_FACULTY.id));
      setMode(initialMode);
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, initialMode, startCamera, stopCamera]);

  // Handle Enrollment Action: Capture live frame and register face template
  const handleEnrollCurrentFace = () => {
    const video = videoRef.current;
    if (!video || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const w = 320;
    const h = 240;

    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1); // Mirror to match user screen coordinates
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();

    const detection = detectBiologicalFaceInFrame(ctx, w, h);

    if (!detection.hasFaceInCircle || !detection.detectedFace) {
      alert(`Cannot register: ${detection.statusDetail || 'Please position your actual face inside the green guide circle.'}`);
      return;
    }

    const descriptor = extractFacialDescriptor(ctx, w, h, detection.detectedFace);

    const newProfile: FacultyBiometricRecord = {
      facultyId: CURRENT_FACULTY.id,
      facultyName: CURRENT_FACULTY.name,
      dept: CURRENT_FACULTY.dept,
      enrolledAt: new Date().toISOString(),
      sampleCount: (enrolledProfile?.sampleCount || 0) + 1,
      descriptor,
      algorithmVersion: 'v3.0-biological',
    };

    saveEnrolledBiometricProfile(newProfile);
    setEnrolledProfile(newProfile);

    // Sync with backend audit
    api.enrollBiometrics({
      facultyId: newProfile.facultyId,
      facultyName: newProfile.facultyName,
      descriptor: newProfile.descriptor,
    }).catch(() => {});

    setEnrollmentNotice(`✓ Face registered for ${CURRENT_FACULTY.name}! Biometric profile updated.`);
    setTimeout(() => {
      setEnrollmentNotice(null);
      setMode('verify');
    }, 2000);
  };

  // Real-time Computer Vision Frame Analysis Loop
  useEffect(() => {
    if (!isOpen || cameraState !== 'active' || !stream) return;

    if (!canvasRef.current) {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 240;
      canvasRef.current = c;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let isProcessing = false;

    const analyzeFrame = async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0 || isProcessing) {
        return;
      }

      isProcessing = true;

      try {
        const w = 320;
        const h = 240;

        // Draw mirrored video to canvas so coordinates match what the user sees
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();

        // 1. Run Biological Face & Object Detection
        const detection = detectBiologicalFaceInFrame(ctx, w, h);
        setLastDetection(detection);

        // CASE 1: Inanimate object in circle (Earbud case, mug, paper, hand)
        if (detection.objectInCircleDetected && !detection.hasFaceInCircle) {
          matchCounterRef.current = 0;
          setStage('object_rejected');
          setConfidence(0);
          setStatusText('NON-HUMAN OBJECT IN CIRCLE');
          setStatusDetail(detection.objectReason || 'Inanimate object detected in circle. Please face the camera.');
          isProcessing = false;
          return;
        }

        // CASE 2: No face inside the circle (Face on left, on right, or no face at all)
        if (!detection.hasFaceInCircle || !detection.detectedFace) {
          matchCounterRef.current = 0;
          setStage('no_face');
          setConfidence(0);
          setStatusText(detection.statusText);
          setStatusDetail(detection.statusDetail);
          isProcessing = false;
          return;
        }

        // CASE 3: Genuine biological face IS aligned inside the circle!
        const face = detection.detectedFace;

        if (mode === 'enroll') {
          setStage('calibrating');
          setConfidence(95);
          setStatusText('REAL HUMAN FACE ALIGNED · READY TO ENROLL');
          setStatusDetail(`Click "Capture & Enroll" to save this face profile for ${CURRENT_FACULTY.name}.`);
          isProcessing = false;
          return;
        }

        // 2. Extract facial descriptor from the confirmed face in the circle
        const liveDescriptor = extractFacialDescriptor(ctx, w, h, face);
        const profile = enrolledProfile || getEnrolledBiometricProfile(CURRENT_FACULTY.id);

        if (!profile) {
          isProcessing = false;
          return;
        }

        // 3. Compare with enrolled profile of the faculty member
        const comp = compareFacialDescriptors(liveDescriptor, profile);

        if (!comp.isMatch) {
          // Different person / unauthorized face
          matchCounterRef.current = 0;
          setStage('mismatch');
          setConfidence(comp.matchScore);
          setStatusText('UNREGISTERED FACE');
          setStatusDetail(`Face does not match registered profile for ${profile.facultyName} (${profile.facultyId}).`);
        } else {
          // Matched enrolled faculty!
          matchCounterRef.current += 1;
          const count = matchCounterRef.current;

          if (count < 2) {
            setStage('calibrating');
            setConfidence(comp.matchScore * 0.7);
            setStatusText('AUTHENTICATING FACULTY…');
            setStatusDetail(`Matching landmarks with enrolled profile for ${profile.facultyName}…`);
          } else if (count < 4) {
            setStage('scanning');
            setConfidence(comp.matchScore * 0.9);
            setStatusText('1:1 BIOMETRIC MATCH VERIFIED…');
            setStatusDetail(`Facial geometry and ocular topology confirmed.`);
          } else {
            setStage('matched');
            setConfidence(comp.matchScore);
            setStatusText('✓ IDENTITY CONFIRMED');
            setStatusDetail(`Faculty Verified: ${profile.facultyName} (${profile.facultyId}) · ${comp.matchScore.toFixed(0)}% match`);
          }
        }
      } catch (err) {
        console.warn('Frame analysis cycle error:', err);
      } finally {
        isProcessing = false;
      }
    };

    analysisIntervalRef.current = window.setInterval(analyzeFrame, 120);

    return () => {
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
        analysisIntervalRef.current = null;
      }
    };
  }, [isOpen, cameraState, stream, mode, enrolledProfile]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (stage !== 'matched') {
      alert('Verification required: Please align your registered face inside the circle.');
      return;
    }

    const token = `BIO-VAL-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const result: BiometricVerificationResult = {
      verified: true,
      token,
      facultyId: CURRENT_FACULTY.id,
      facultyName: CURRENT_FACULTY.name,
      confidence: confidence > 0 ? confidence : 98.8,
      timestamp: new Date().toISOString(),
      livenessPassed: true,
    };

    stopCamera();
    onVerified(result);
  };

  const isEnrollReady = mode === 'enroll' && lastDetection?.hasFaceInCircle === true;
  const isMatchReady = (stage === 'matched' && lastDetection?.hasFaceInCircle === true);

  const getReticleStyle = () => {
    if (isEnrollReady) {
      return {
        border: '3px solid #22c55e',
        boxShadow: '0 0 25px rgba(34, 197, 94, 0.55), inset 0 0 20px rgba(34, 197, 94, 0.2)',
        color: '#22c55e',
      };
    }
    switch (stage) {
      case 'matched':
        return {
          border: '3px solid #22c55e',
          boxShadow: '0 0 25px rgba(34, 197, 94, 0.55), inset 0 0 20px rgba(34, 197, 94, 0.2)',
          color: '#22c55e',
        };
      case 'blocked':
      case 'mismatch':
      case 'object_rejected':
        return {
          border: '3px solid #ef4444',
          boxShadow: '0 0 25px rgba(239, 68, 68, 0.65), inset 0 0 25px rgba(239, 68, 68, 0.35)',
          color: '#ef4444',
        };
      case 'no_face':
        return {
          border: '2px dashed #f59e0b',
          boxShadow: '0 0 15px rgba(245, 158, 11, 0.35)',
          color: '#f59e0b',
        };
      case 'scanning':
      case 'analyzing':
      case 'calibrating':
        return {
          border: '2px solid #38bdf8',
          boxShadow: '0 0 20px rgba(56, 189, 248, 0.5), inset 0 0 15px rgba(56, 189, 248, 0.15)',
          color: '#38bdf8',
        };
      default:
        return {
          border: '2px dashed #94a3b8',
          boxShadow: '0 0 10px rgba(148, 163, 184, 0.25)',
          color: '#94a3b8',
        };
    }
  };

  const reticleStyle = getReticleStyle();

  return (
    <div
      className="modal-scrim"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        background: 'rgba(5, 10, 20, 0.85)',
        backdropFilter: 'blur(6px)',
        padding: '20px 14px',
        overflowY: 'auto',
      }}
    >
      <div
        className="modal"
        style={{
          width: 630,
          maxWidth: '96vw',
          maxHeight: 'min(94vh, 720px)',
          background: 'var(--surface)',
          borderRadius: 14,
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.6), 0 0 0 1px var(--line-strong)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid var(--line-strong)',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 20px',
            background: 'var(--surface-2)',
            borderBottom: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div className="row gap-10 align-center">
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: isMatchReady ? 'var(--success-tint)' : stage === 'object_rejected' || stage === 'mismatch' ? 'var(--accent-tint)' : 'var(--primary-tint)',
                color: isMatchReady ? 'var(--success)' : stage === 'object_rejected' || stage === 'mismatch' ? 'var(--accent)' : 'var(--primary)',
                display: 'grid',
                placeItems: 'center',
                transition: 'background-color 0.2s cubic-bezier(0.22,1,0.36,1), border-color 0.2s cubic-bezier(0.22,1,0.36,1), color 0.2s ease, opacity 0.2s ease',
              }}
            >
              <Icon.Camera size={19} strokeWidth={2} />
            </div>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 700, letterSpacing: '-0.01em' }}>
                {mode === 'enroll' ? 'Register Evaluator Face Profile' : 'Evaluator 1:1 Biometric Verification'}
              </div>
              <div className="xs muted">
                {mode === 'enroll'
                  ? 'Center your face in circle and click Enroll to register'
                  : `Enrolled Profile: ${CURRENT_FACULTY.name} (${CURRENT_FACULTY.id})`}
              </div>
            </div>
          </div>

          <div className="row gap-8 align-center">
            <button
              className="btn ghost small"
              onClick={() => setMode((m) => (m === 'verify' ? 'enroll' : 'verify'))}
              title="Toggle between Face Enrollment and Verification"
              style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600 }}
            >
              {mode === 'verify' ? 'Re-enroll Face' : '← Back to Verify'}
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              style={{ width: 28, height: 28, padding: 0 }}
              title="Cancel and close"
              aria-label="Cancel and close"
            >
              <Icon.X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          style={{
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            overflowY: 'auto',
            flex: 1,
            minHeight: 0,
          }}
        >
          {/* Enrollment Notice Alert */}
          {enrollmentNotice && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                background: 'var(--success-tint)',
                color: 'var(--success)',
                border: '1px solid var(--success)',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon.Check size={16} />
              <span>{enrollmentNotice}</span>
            </div>
          )}

          {/* Camera Viewfinder */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 240,
              background: '#040711',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 30px rgba(0,0,0,0.9)',
              flexShrink: 0,
            }}
          >
            {/* Live Camera Video (Mirrored) */}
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
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scaleX(-1)', // mirror
                display: cameraState === 'active' ? 'block' : 'none',
              }}
            />

            {/* Error / Permission Denied */}
            {cameraState === 'denied' && (
              <div style={{ textAlign: 'center', padding: 20, color: '#f8fafc' }}>
                <Icon.Alert size={28} style={{ color: '#ef4444', marginBottom: 8 }} />
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>Webcam Access Denied</div>
                <div className="xs muted mt-2">{cameraError}</div>
                <button className="btn primary small mt-8" onClick={startCamera}>
                  <Icon.Refresh size={13} /> Retry Access
                </button>
              </div>
            )}

            {/* Scanning Reticle & Overlays */}
            {cameraState === 'active' && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* Central Target Oval Circle */}
                <div
                  style={{
                    width: 160,
                    height: 200,
                    borderRadius: '50%',
                    position: 'relative',
                    transition: 'border-color 0.22s cubic-bezier(0.22,1,0.36,1), box-shadow 0.22s ease, opacity 0.22s ease',
                    ...reticleStyle,
                  }}
                >
                  <div style={{ position: 'absolute', top: -7, left: '50%', transform: 'translateX(-50%)', width: 14, height: 2, background: reticleStyle.color }} />
                  <div style={{ position: 'absolute', bottom: -7, left: '50%', transform: 'translateX(-50%)', width: 14, height: 2, background: reticleStyle.color }} />
                  <div style={{ position: 'absolute', left: -7, top: '50%', transform: 'translateY(-50%)', width: 2, height: 14, background: reticleStyle.color }} />
                  <div style={{ position: 'absolute', right: -7, top: '50%', transform: 'translateY(-50%)', width: 2, height: 14, background: reticleStyle.color }} />

                  {/* Confirmed Face Overlay */}
                  {(isMatchReady || isEnrollReady) && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#22c55e',
                        opacity: 0.9,
                      }}
                    >
                      <Icon.Check size={56} strokeWidth={2.5} />
                    </div>
                  )}

                  {/* Object in circle alert */}
                  {stage === 'object_rejected' && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ef4444',
                        background: 'rgba(239, 68, 68, 0.25)',
                        borderRadius: '50%',
                      }}
                    >
                      <Icon.Alert size={36} strokeWidth={2.2} />
                      <div style={{ fontSize: 9.5, fontWeight: 700, marginTop: 4, fontFamily: 'var(--f-mono)' }}>
                        OBJECT DETECTED
                      </div>
                    </div>
                  )}

                  {/* Directional Alignment Cue (When Face is in Frame but NOT in circle) */}
                  {lastDetection?.hasFaceInFrame && !lastDetection.hasFaceInCircle && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#f59e0b',
                        background: 'rgba(245, 158, 11, 0.15)',
                        borderRadius: '50%',
                        animation: 'pulse 1.2s infinite',
                      }}
                    >
                      <div style={{ fontSize: 24 }}>
                        {lastDetection.detectedFace?.reticlePositionFeedback === 'MOVE_RIGHT' && '→'}
                        {lastDetection.detectedFace?.reticlePositionFeedback === 'MOVE_LEFT' && '⬅'}
                        {lastDetection.detectedFace?.reticlePositionFeedback === 'MOVE_DOWN' && '⬇'}
                        {lastDetection.detectedFace?.reticlePositionFeedback === 'MOVE_UP' && '⬆'}
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 700, marginTop: 2, fontFamily: 'var(--f-mono)' }}>
                        ALIGN FACE HERE
                      </div>
                    </div>
                  )}
                </div>

                {/* Top Status Pill */}
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    padding: '4px 10px',
                    borderRadius: 100,
                    background: 'rgba(10, 15, 29, 0.88)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 10.5,
                    color: '#f8fafc',
                    fontFamily: 'var(--f-mono)',
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  <div
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: isMatchReady ? '#22c55e' : stage === 'object_rejected' || stage === 'mismatch' ? '#ef4444' : '#f59e0b',
                    }}
                  />
                  <span style={{ fontWeight: 600 }}>{statusText}</span>
                </div>

                {/* Confidence Badge */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    right: 10,
                    padding: '3px 10px',
                    borderRadius: 100,
                    background: 'rgba(10, 15, 29, 0.88)',
                    fontSize: 11,
                    color: isMatchReady ? '#4ade80' : '#f87171',
                    fontFamily: 'var(--f-mono)',
                    fontWeight: 700,
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  {mode === 'enroll' ? 'Enrollment Mode' : `Match: ${confidence.toFixed(1)}%`}
                </div>
              </div>
            )}
          </div>

          {/* PRIMARY ACTION CARD */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 10,
              background: isMatchReady
                ? 'rgba(34, 197, 94, 0.1)'
                : stage === 'object_rejected' || stage === 'mismatch'
                ? 'rgba(239, 68, 68, 0.1)'
                : 'var(--surface-2)',
              border: `1.5px solid ${
                isMatchReady
                  ? 'rgba(34, 197, 94, 0.4)'
                  : stage === 'object_rejected' || stage === 'mismatch'
                  ? 'rgba(239, 68, 68, 0.4)'
                  : 'var(--line)'
              }`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              transition: 'background-color 0.2s cubic-bezier(0.22,1,0.36,1), border-color 0.2s cubic-bezier(0.22,1,0.36,1), color 0.2s ease, opacity 0.2s ease',
            }}
          >
            <div className="row gap-10 align-center">
              <div style={{ color: isMatchReady ? 'var(--success)' : stage === 'object_rejected' || stage === 'mismatch' ? 'var(--accent)' : 'var(--primary)' }}>
                {isMatchReady ? <Icon.Check size={20} strokeWidth={2.5} /> : <Icon.Alert size={20} />}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: isMatchReady ? 'var(--success)' : stage === 'object_rejected' || stage === 'mismatch' ? 'var(--accent)' : 'var(--ink)',
                  }}
                >
                  {statusDetail}
                </div>
                <div className="xs muted mt-2">
                  Examiner: <strong className="mono">{CURRENT_FACULTY.name} ({CURRENT_FACULTY.id})</strong> · Schedule:{' '}
                  <strong className="mono">{targetScheduleCode}</strong> · Script:{' '}
                  <strong className="mono">{targetScriptId}</strong>
                </div>
              </div>
            </div>

            {mode === 'enroll' ? (
              <button
                className="btn primary"
                onClick={handleEnrollCurrentFace}
                disabled={!lastDetection?.hasFaceInCircle}
                style={{
                  background: lastDetection?.hasFaceInCircle ? '#16a34a' : '#94a3b8',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 13,
                  padding: '8px 18px',
                  borderRadius: 7,
                  cursor: !lastDetection?.hasFaceInCircle ? 'not-allowed' : 'pointer',
                  opacity: !lastDetection?.hasFaceInCircle ? 0.5 : 1,
                  boxShadow: lastDetection?.hasFaceInCircle ? '0 0 14px rgba(22, 163, 74, 0.45)' : 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Icon.Camera size={14} /> Capture &amp; Enroll Face
              </button>
            ) : (
              <button
                className="btn primary"
                onClick={handleConfirm}
                disabled={!isMatchReady}
                style={{
                  background: !isMatchReady ? '#94a3b8' : '#16a34a',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13,
                  padding: '8px 18px',
                  borderRadius: 7,
                  boxShadow: isMatchReady ? '0 0 14px rgba(22, 163, 74, 0.4)' : 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  cursor: !isMatchReady ? 'not-allowed' : 'pointer',
                  opacity: !isMatchReady ? 0.45 : 1,
                  border: 'none',
                }}
                title={!isMatchReady ? 'Position registered faculty face in circle to unlock' : 'Open evaluation workspace'}
              >
                <Icon.Check size={15} strokeWidth={2.5} />
                <span>Confirm &amp; Begin →</span>
              </button>
            )}
          </div>

          {/* Security & Strict Verification Note */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              background: 'var(--primary-fade)',
              border: '1px solid var(--primary-tint)',
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
            }}
          >
            <div style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }}>
              <Icon.Shield size={15} />
            </div>
            <div style={{ fontSize: 11, lineHeight: 1.45, color: 'var(--ink-2)' }}>
              <strong>Strict Biometric Gate:</strong> Evaluation is <strong>only unlocked</strong> when a living human
              face is centered directly inside the green circle AND matches the registered profile for{' '}
              <strong>{CURRENT_FACULTY.name}</strong>. Inanimate objects, hands, and off-center faces are strictly
              rejected.
            </div>
          </div>
        </div>

        {/* Pinned Bottom Footer */}
        <div
          style={{
            padding: '12px 20px',
            background: 'var(--surface-2)',
            borderTop: '1px solid var(--line)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
          }}
        >
          <div className="row gap-8 align-center xs muted">
            <Icon.Lock size={12} />
            <span>Vault Sealed · SHA-256 Ledger</span>
          </div>

          <div className="row gap-10 align-center">
            <button
              className="btn secondary small"
              onClick={() => {
                stopCamera();
                onClose();
              }}
            >
              Cancel
            </button>

            {mode === 'enroll' ? (
              <button
                className="btn primary"
                onClick={handleEnrollCurrentFace}
                disabled={!lastDetection?.hasFaceInCircle}
                style={{
                  background: lastDetection?.hasFaceInCircle ? '#16a34a' : '#94a3b8',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13.5,
                  padding: '8px 20px',
                  borderRadius: 7,
                  boxShadow: lastDetection?.hasFaceInCircle ? '0 0 16px rgba(22, 163, 74, 0.45)' : 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: !lastDetection?.hasFaceInCircle ? 'not-allowed' : 'pointer',
                  opacity: !lastDetection?.hasFaceInCircle ? 0.45 : 1,
                  border: 'none',
                }}
                title={
                  !lastDetection?.hasFaceInCircle
                    ? 'Center your face in circle to capture biometric sample'
                    : 'Save this facial profile and complete enrollment'
                }
              >
                <Icon.Camera size={16} />
                <span>Capture &amp; Enroll Face</span>
              </button>
            ) : (
              <button
                className="btn primary"
                onClick={handleConfirm}
                disabled={!isMatchReady}
                style={{
                  background: !isMatchReady ? '#94a3b8' : '#16a34a',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13.5,
                  padding: '8px 20px',
                  borderRadius: 7,
                  boxShadow: isMatchReady ? '0 0 16px rgba(22, 163, 74, 0.45)' : 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: !isMatchReady ? 'not-allowed' : 'pointer',
                  opacity: !isMatchReady ? 0.45 : 1,
                  border: 'none',
                }}
                title={
                  !isMatchReady
                    ? 'Place registered faculty face in circle to enable evaluation'
                    : 'Confirm identity and open evaluation workspace'
                }
              >
                <Icon.Check size={16} strokeWidth={2.5} />
                <span>Confirm &amp; Begin Evaluation →</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
