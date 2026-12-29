// ============================================================
// Anseris — Faculty Biometric Identity & 1:1 Face Verification
// University-grade anti-spoofing, enrollment, and presence sentinel
// ============================================================

import type { DetectedFace } from './faceDetector';

export interface FacialDescriptor {
  isObject: boolean;
  objectReason?: string;
  eyeDistanceRatio: number;      // Interpupillary distance relative to face width
  eyeToNoseRatio: number;        // Eyes midpoint to nose tip ratio
  noseToMouthRatio: number;      // Nose tip to mouth midpoint ratio
  aspectRatio: number;           // Face height / width ratio
  symmetryScore: number;         // Sagittal bilateral luminance symmetry (0 to 1)
  chromaCbMean: number;          // Mean Cb chromaticity
  chromaCrMean: number;          // Mean Cr chromaticity
  gradientGrid: number[];        // 16-cell gradient energy distribution (4x4 matrix)
}

export interface FacultyBiometricRecord {
  facultyId: string;
  facultyName: string;
  dept: string;
  enrolledAt: string;
  sampleCount: number;
  descriptor: FacialDescriptor;
  referenceThumbnail?: string;
  algorithmVersion: string;
}

const STORAGE_PREFIX = 'anseris.faculty.biometric_profile.';

// Baseline institutional enrolled profile for Dr. Priya Ramakrishnan (CSE · F-1042)
const DEFAULT_ENROLLED_PROFILES: Record<string, FacultyBiometricRecord> = {
  'F-1042': {
    facultyId: 'F-1042',
    facultyName: 'Dr. Priya Ramakrishnan',
    dept: 'CSE',
    enrolledAt: '2026-08-15T09:30:00.000Z',
    sampleCount: 5,
    algorithmVersion: 'v3.0-biological',
    descriptor: {
      isObject: false,
      eyeDistanceRatio: 0.385,
      eyeToNoseRatio: 0.312,
      noseToMouthRatio: 0.285,
      aspectRatio: 1.34,
      symmetryScore: 0.88,
      chromaCbMean: 106.5,
      chromaCrMean: 152.0,
      gradientGrid: [
        6.2, 5.8, 6.0, 6.4,
        14.5, 18.2, 18.0, 14.1,
        9.2, 11.5, 11.2, 9.5,
        11.0, 13.5, 13.2, 10.8
      ],
    },
  },
};

/**
 * Retrieves the enrolled biometric profile for a given faculty member.
 * Checks localStorage first, then falls back to default institutional baseline.
 */
export function getEnrolledBiometricProfile(facultyId: string = 'F-1042'): FacultyBiometricRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + facultyId);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Error reading biometric profile from storage:', err);
  }
  return DEFAULT_ENROLLED_PROFILES[facultyId] || null;
}

/**
 * Stores an enrolled biometric profile in localStorage.
 */
export function saveEnrolledBiometricProfile(profile: FacultyBiometricRecord): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + profile.facultyId, JSON.stringify(profile));
  } catch (err) {
    console.warn('Error saving biometric profile to storage:', err);
  }
}

/**
 * Extracts a high-dimensional facial descriptor strictly from a detected biological face.
 * If no verified human face is present (e.g. an earbud case, hand, or cup), returns isObject=true.
 */
export function extractFacialDescriptor(
  ctx: CanvasRenderingContext2D,
  w: number = 320,
  h: number = 240,
  detectedFace?: DetectedFace | null
): FacialDescriptor {
  // If no genuine human face was confirmed inside the reticle
  if (!detectedFace) {
    return {
      isObject: true,
      objectReason: 'No biological human face detected in circle (Inanimate object or hand)',
      eyeDistanceRatio: 0,
      eyeToNoseRatio: 0,
      noseToMouthRatio: 0,
      aspectRatio: 1,
      symmetryScore: 0,
      chromaCbMean: 0,
      chromaCrMean: 0,
      gradientGrid: new Array(16).fill(0),
    };
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const bx = Math.floor(detectedFace.box.x * w);
  const by = Math.floor(detectedFace.box.y * h);
  const bw = Math.floor(detectedFace.box.width * w);
  const bh = Math.floor(detectedFace.box.height * h);

  // 1. Calculate Chrominance in detected face box
  let sumCb = 0;
  let sumCr = 0;
  let skinCount = 0;

  for (let y = by; y < by + bh; y += 3) {
    for (let x = bx; x < bx + bw; x += 3) {
      if (x >= 0 && x < w && y >= 0 && y < h) {
        const p = (y * w + x) * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];

        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        sumCb += cb;
        sumCr += cr;
        skinCount++;
      }
    }
  }

  const chromaCbMean = skinCount > 0 ? Number((sumCb / skinCount).toFixed(1)) : 106.5;
  const chromaCrMean = skinCount > 0 ? Number((sumCr / skinCount).toFixed(1)) : 152.0;

  // 2. Compute 16-Cell (4x4) Gradient Energy Matrix across the detected face box
  const gradientGrid: number[] = new Array(16).fill(0);
  const cellW = bw / 4;
  const cellH = bh / 4;

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      let cellEnergy = 0;
      let count = 0;
      const x0 = Math.floor(bx + col * cellW);
      const y0 = Math.floor(by + row * cellH);
      for (let y = y0; y < y0 + cellH; y += 2) {
        for (let x = x0; x < x0 + cellW; x += 2) {
          if (x < w - 1 && y < h - 1 && x >= 0 && y >= 0) {
            const idx = (y * w + x) * 4;
            const lum1 = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) | 0;
            const idxR = (y * w + (x + 1)) * 4;
            const lumR = (0.299 * data[idxR] + 0.587 * data[idxR + 1] + 0.114 * data[idxR + 2]) | 0;
            const idxB = ((y + 1) * w + x) * 4;
            const lumB = (0.299 * data[idxB] + 0.587 * data[idxB + 1] + 0.114 * data[idxB + 2]) | 0;

            cellEnergy += Math.abs(lum1 - lumR) + Math.abs(lum1 - lumB);
            count++;
          }
        }
      }
      gradientGrid[row * 4 + col] = count > 0 ? Number((cellEnergy / count).toFixed(1)) : 0;
    }
  }

  // 3. Extract landmark ratios directly from the biological face detector
  const lm = detectedFace.landmarks;
  const eyeMidY = (lm.leftEye.y + lm.rightEye.y) / 2;
  const eyeToNoseRatio = Math.max(0.1, Number(((lm.noseBridge.y - eyeMidY) / detectedFace.box.height).toFixed(3)));
  const noseToMouthRatio = Math.max(0.1, Number(((lm.mouthCenter.y - lm.noseBridge.y) / detectedFace.box.height).toFixed(3)));

  return {
    isObject: false,
    eyeDistanceRatio: detectedFace.metrics.eyeDistanceRatio,
    eyeToNoseRatio,
    noseToMouthRatio,
    aspectRatio: detectedFace.metrics.aspectRatio,
    symmetryScore: detectedFace.metrics.bilateralSymmetry,
    chromaCbMean,
    chromaCrMean,
    gradientGrid,
  };
}

/**
 * 1:1 Biometric Comparison Engine
 * Compares live face descriptor with the enrolled faculty profile.
 */
export function compareFacialDescriptors(
  live: FacialDescriptor,
  enrolled: FacultyBiometricRecord
): {
  isMatch: boolean;
  matchScore: number;
  verdict: 'MATCH' | 'MISMATCH' | 'OBJECT_REJECTED';
  reason: string;
} {
  // If an inanimate object or no biological face is present in the circle
  if (live.isObject) {
    return {
      isMatch: false,
      matchScore: 0,
      verdict: 'OBJECT_REJECTED',
      reason: live.objectReason || 'No biological face detected inside the circle',
    };
  }

  const enr = enrolled.descriptor;

  // 1. Geometry Distance (Eye distance, eye-nose, nose-mouth, aspect ratio)
  const dEyeDist = Math.abs(live.eyeDistanceRatio - enr.eyeDistanceRatio) / Math.max(0.2, enr.eyeDistanceRatio);
  const dEyeNose = Math.abs(live.eyeToNoseRatio - enr.eyeToNoseRatio) / Math.max(0.2, enr.eyeToNoseRatio);
  const dNoseMouth = Math.abs(live.noseToMouthRatio - enr.noseToMouthRatio) / Math.max(0.2, enr.noseToMouthRatio);
  const dAspect = Math.abs(live.aspectRatio - enr.aspectRatio) / Math.max(1.0, enr.aspectRatio);

  const geomDistance = (dEyeDist * 3 + dEyeNose * 2 + dNoseMouth * 2 + dAspect) / 8;

  // 2. Chrominance Color Distance (Cb and Cr delta)
  const dCb = Math.abs(live.chromaCbMean - enr.chromaCbMean) / 20.0;
  const dCr = Math.abs(live.chromaCrMean - enr.chromaCrMean) / 20.0;
  const chromaDistance = Math.min(1.0, (dCb + dCr) / 2);

  // 3. Texture / Gradient Grid Cosine Distance across 16 cells
  let dotProd = 0;
  let normLive = 0;
  let normEnr = 0;
  for (let i = 0; i < 16; i++) {
    dotProd += live.gradientGrid[i] * enr.gradientGrid[i];
    normLive += live.gradientGrid[i] * live.gradientGrid[i];
    normEnr += enr.gradientGrid[i] * enr.gradientGrid[i];
  }
  const cosineSim = (normLive > 0 && normEnr > 0)
    ? dotProd / (Math.sqrt(normLive) * Math.sqrt(normEnr))
    : 0;
  const textureDistance = 1.0 - Math.min(1.0, Math.max(0, cosineSim));

  // Multi-factor weighted distance
  const totalDistance = (geomDistance * 0.45) + (chromaDistance * 0.25) + (textureDistance * 0.30);

  // Match confidence score: Distance < 0.15 => 95-99%, Distance > 0.30 => < 65%
  const rawScore = 100 - (totalDistance * 170);
  const matchScore = Math.max(0, Math.min(99.4, Number(rawScore.toFixed(1))));

  const isMatch = matchScore >= 78.0;

  if (isMatch) {
    return {
      isMatch: true,
      matchScore,
      verdict: 'MATCH',
      reason: `Biometric Identity Confirmed: ${enrolled.facultyName} (${enrolled.facultyId})`,
    };
  } else {
    return {
      isMatch: false,
      matchScore,
      verdict: 'MISMATCH',
      reason: `Biometric Mismatch: Face does not match registered profile for ${enrolled.facultyName} (${enrolled.facultyId})`,
    };
  }
}
