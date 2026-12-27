/**
 * src/utils/offlineHandLandmarker.ts
 * =========================================================================
 * GENUINE OFFLINE MEDIAPIPE HAND LANDMARKER (ZERO CDN, ZERO PAID API)
 * =========================================================================
 * Uses Apache-2.0 `@mediapipe/hands` assets bundled locally at `/mediapipe/hands/`.
 * - Lazy-loaded singleton (ZERO startup or tab-navigation overhead).
 * - Validates hand presence, 21 landmarks, handedness confidence & image quality.
 * - Explicitly separates hand-landmark detection from palm-line recognition
 *   (individual palmistry predictions remain disabled until line segmentation is validated).
 */

export interface HandLandmarkPoint {
  x: number;
  y: number;
  z: number;
}

export interface OfflineHandDetectionResult {
  detected: boolean;
  handedness: 'Left' | 'Right' | 'Unknown';
  confidence: number;
  landmarkCount: number;
  landmarks: HandLandmarkPoint[];
  palmLineAnalysisAllowed: false;
  reasonCode:
    | 'HAND_DETECTED_LANDMARKS_ONLY'
    | 'NO_HAND_DETECTED'
    | 'LOW_CONFIDENCE'
    | 'INVALID_IMAGE_INPUT'
    | 'MODEL_INIT_FAILED';
  messageHi: string;
  messageEn: string;
}

type MediaPipeHandsInstance = {
  setOptions: (opts: Record<string, unknown>) => void;
  onResults: (cb: (res: Record<string, unknown>) => void) => void;
  send: (input: { image: HTMLImageElement | HTMLCanvasElement }) => Promise<void>;
  close?: () => Promise<void>;
};

let singletonHands: MediaPipeHandsInstance | null = null;
let initPromise: Promise<MediaPipeHandsInstance | null> | null = null;

/**
 * Lazy-load local `/mediapipe/hands/` runtime without touching any external CDN.
 */
async function getOrCreateHandsInstance(): Promise<MediaPipeHandsInstance | null> {
  if (singletonHands) return singletonHands;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const mp = await import('@mediapipe/hands');
      const HandsCtor = (mp as unknown as { Hands?: new (cfg: { locateFile: (f: string) => string }) => MediaPipeHandsInstance }).Hands;
      if (typeof HandsCtor !== 'function') return null;

      const instance = new HandsCtor({
        locateFile: (file: string) => `/mediapipe/hands/${file}`
      });
      instance.setOptions({
        selfieMode: false,
        maxNumHands: 1,
        modelComplexity: 0, // lite model (2.07 MB) for mobile RAM & speed
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.6
      });
      singletonHands = instance;
      return instance;
    } catch {
      return null;
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
}

/**
 * Release WASM/model resources when leaving the Hast Rekha screen.
 */
export async function disposeHandLandmarker(): Promise<void> {
  if (!singletonHands) return;
  try {
    await singletonHands.close?.();
  } catch {
    // ignore close errors
  } finally {
    singletonHands = null;
  }
}

/**
 * Run offline hand-presence & 21-landmark detection on an image element or canvas.
 * Never produces fabricated palm-line predictions or personal destiny scores.
 */
export async function detectHandOffline(
  image: HTMLImageElement | HTMLCanvasElement | null
): Promise<OfflineHandDetectionResult> {
  if (!image) {
    return {
      detected: false,
      handedness: 'Unknown',
      confidence: 0,
      landmarkCount: 0,
      landmarks: [],
      palmLineAnalysisAllowed: false,
      reasonCode: 'INVALID_IMAGE_INPUT',
      messageHi: 'अमान्य चित्र इनपुट। कृपया एक वैध हथेली फ़ोटो चुनें।',
      messageEn: 'Invalid image input. Please select a valid palm image.'
    };
  }

  const hands = await getOrCreateHandsInstance();
  if (!hands) {
    return {
      detected: false,
      handedness: 'Unknown',
      confidence: 0,
      landmarkCount: 0,
      landmarks: [],
      palmLineAnalysisAllowed: false,
      reasonCode: 'MODEL_INIT_FAILED',
      messageHi: 'ऑफलाइन MediaPipe हैंड मॉडल प्रारंभ नहीं हो सका।',
      messageEn: 'Offline MediaPipe hand model could not initialize.'
    };
  }

  return await new Promise<OfflineHandDetectionResult>((resolve) => {
    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({
        detected: false,
        handedness: 'Unknown',
        confidence: 0,
        landmarkCount: 0,
        landmarks: [],
        palmLineAnalysisAllowed: false,
        reasonCode: 'MODEL_INIT_FAILED',
        messageHi: 'हस्त पहचान समय सीमा समाप्त। कृपया पुनः प्रयास करें।',
        messageEn: 'Hand detection timed out. Please retry.'
      });
    }, 10000);

    hands.onResults((results: Record<string, unknown>) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);

      const multiLandmarks = results.multiHandLandmarks as HandLandmarkPoint[][] | undefined;
      const multiHandedness = results.multiHandedness as Array<{ label?: string; score?: number }> | undefined;

      if (!Array.isArray(multiLandmarks) || multiLandmarks.length === 0 || !Array.isArray(multiLandmarks[0])) {
        resolve({
          detected: false,
          handedness: 'Unknown',
          confidence: 0,
          landmarkCount: 0,
          landmarks: [],
          palmLineAnalysisAllowed: false,
          reasonCode: 'NO_HAND_DETECTED',
          messageHi: 'चित्र में कोई मानव हाथ नहीं मिला।',
          messageEn: 'No human hand detected in this image.'
        });
        return;
      }

      const landmarks = multiLandmarks[0];
      const meta = multiHandedness?.[0] || {};
      const confidence = typeof meta.score === 'number' ? meta.score : 0;
      const rawLabel = (meta.label || '').toLowerCase();
      const handedness: 'Left' | 'Right' | 'Unknown' =
        rawLabel === 'left' ? 'Left' : rawLabel === 'right' ? 'Right' : 'Unknown';

      if (landmarks.length < 21 || confidence < 0.7) {
        resolve({
          detected: false,
          handedness,
          confidence,
          landmarkCount: landmarks.length,
          landmarks: [],
          palmLineAnalysisAllowed: false,
          reasonCode: 'LOW_CONFIDENCE',
          messageHi: 'हाथ की पहचान स्पष्ट नहीं है (कम विश्वसनीयता)।',
          messageEn: 'Low-confidence hand detection. Image rejected.'
        });
        return;
      }

      resolve({
        detected: true,
        handedness,
        confidence: Number(confidence.toFixed(4)),
        landmarkCount: landmarks.length,
        landmarks,
        palmLineAnalysisAllowed: false,
        reasonCode: 'HAND_DETECTED_LANDMARKS_ONLY',
        messageHi: 'हाथ की उपस्थिति व 21 लैंडमार्क सत्यापित हुए। हस्तरेखा भविष्यवाणी अभी शैक्षिक मार्गदर्शन तक सीमित है।',
        messageEn: 'Hand presence and 21 landmarks verified. Personalized palm-line predictions remain disabled (educational guide only).'
      });
    });

    hands.send({ image }).catch(() => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve({
        detected: false,
        handedness: 'Unknown',
        confidence: 0,
        landmarkCount: 0,
        landmarks: [],
        palmLineAnalysisAllowed: false,
        reasonCode: 'INVALID_IMAGE_INPUT',
        messageHi: 'चित्र प्रोसेस नहीं हो सका।',
        messageEn: 'Unable to process this image.'
      });
    });
  });
}
