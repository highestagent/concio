import {initializeApp} from 'firebase/app';
import {initializeAppCheck, ReCaptchaEnterpriseProvider} from 'firebase/app-check';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  ThinkingLevel,
  type GenerativeModel,
} from 'firebase/ai';

// Access import.meta.env properties directly (never alias `const env = import.meta.env`)
// so Vite does not serialize VITE_APPCHECK_DEBUG_TOKEN into production bundles.
export const firebaseApp = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

// Firebase AI Logic requires App Check. Local development uses a debug token:
// the SDK prints it to the console once, and it is registered in the Firebase
// console (App Check > Apps > Manage debug tokens).
const siteKey = (import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY as string | undefined)?.trim();
if (import.meta.env.DEV) {
  (self as unknown as {FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string}).FIREBASE_APPCHECK_DEBUG_TOKEN =
    (import.meta.env.VITE_APPCHECK_DEBUG_TOKEN as string | undefined) || true;
} else if (!siteKey) {
  console.warn('Concio: VITE_RECAPTCHA_ENTERPRISE_SITE_KEY is not set; App Check cloud requests may be rejected.');
}
initializeAppCheck(firebaseApp, {
  provider: new ReCaptchaEnterpriseProvider(siteKey || 'debug-only'),
  isTokenAutoRefreshEnabled: true,
});

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

const ai = getAI(firebaseApp, {backend: new GoogleAIBackend()});

/**
 * Cloud models. Building tries them in order, so a model that is busy or
 * unavailable falls through to the next. Remote Config can override these.
 */
export const MODELS = {
  // Flash-Lite first: on the free tier the larger models are often rate
  // limited (429) or stall, while Flash-Lite builds a figure in ~6 s.
  build: ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.5-flash'],
  fallback: 'gemini-3.5-flash-lite',
};

/**
 * Study model: prefers Gemini Nano in Chrome, falls back to the cloud.
 * Used for explaining parts, writing hints and grading answers: short,
 * grounded prompts that fit the on-device context window.
 */
export const studyModel = getGenerativeModel(ai, {
  mode: InferenceMode.PREFER_ON_DEVICE,
  onDeviceParams: {
    createOptions: {
      expectedInputs: [{type: 'text', languages: ['en']}],
      expectedOutputs: [{type: 'text', languages: ['en']}],
    },
  },
  inCloudParams: {
    model: MODELS.fallback,
    generationConfig: {temperature: 0.3, maxOutputTokens: 400},
  },
});

const buildModels = new Map<string, GenerativeModel>();

/**
 * Build models: cloud only. They write lesson plans and Three.js scenes, which
 * need a large context (three-live's authoring rules) and strong code generation.
 */
export function buildModel(name: string, thinking: ThinkingLevel = ThinkingLevel.LOW): GenerativeModel {
  const key = `${name}:${thinking}`;
  let model = buildModels.get(key);
  if (!model) {
    model = getGenerativeModel(ai, {
      mode: InferenceMode.ONLY_IN_CLOUD,
      inCloudParams: {
        model: name,
        // Low thinking keeps a build under the attention span of a student
        // waiting for their figure; three-live's repair pass catches mistakes.
        generationConfig: {temperature: 0.4, thinkingConfig: {thinkingLevel: thinking}},
      },
    });
    buildModels.set(key, model);
  }
  return model;
}
