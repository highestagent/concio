# Concio

**See it, take it apart, get quizzed on it.** Concio turns STEM concepts into 3D figures that students can explore, ask questions about and be tested on. Figures are built once in the cloud; studying them runs on the student's own device whenever it can.

Built for [#BuildHybridAI 2026](https://firebasehybridaihackathon.devpost.com/) with [Firebase AI Logic](https://firebase.google.com/docs/ai-logic) hybrid inference. Platform: Web (desktop Chrome).

---

## Why

Visual learners understand a water molecule when they can turn it around and see the lone pairs pushing the bonds together, not when they read "104.5°". Textbooks have flat pictures; 3D tools are built for researchers. Concio sits in between: every figure is a real 3D model with numbered parts, checked notes, a tutor and a quiz.

## What you can do

- **Browse verified figures.** 56 hand-checked figures across Chemistry, Biology, Physics, Earth science, Engineering, and Math ship with the app—including hyperrealistic PBR 3D anatomy models of the human heart, brain, and eye.
- **Explore & dissect.** Orbit, pan, or grab and move individual parts in 3D, slice open interiors along X/Y/Z cross-section planes, isolate parts, toggle layers, pull models apart with a slider, or enter full-screen workbench mode.
- **Study PDFs & get grilled.** Drop a textbook chapter or paper to highlight passages, get Socratic AI grilling with saved margin notes, or turn a highlighted paragraph into an interactive 3D figure.
- **Ask the tutor.** Ask anything about the selected part. Answers are grounded in the figure's checked notes.
- **Take the quiz.** Tap the right part on the figure, choose an answer, or explain in your own words. Wrong answers get a hint, not the answer; typed answers are graded as correct, partly right or incorrect, with feedback.
- **Build your own figure.** Describe a concept ("ammonia and its lone pair", "why CO₂ is linear"). Gemini plans the lesson, writes the 3D scene and the quiz, an automatic check verifies the geometry, and the figure is saved to your library, clearly labeled *AI-generated · not reviewed*.

## How it uses hybrid inference

Each task runs where it makes sense, and **every AI answer in the interface says where it ran** (read from the SDK's `inferenceSource`).

| Task | Runs | Inference mode | Why |
| :-- | :-- | :-- | :-- |
| Build a figure: lesson plan, 3D scene code, quiz | Cloud: Gemini 3.5 Flash-Lite, falling back to 3.6 Flash and 3.5 Flash | `ONLY_IN_CLOUD` | Long instructions and structured code generation need a large model. Done once per figure. |
| Tutor answers about a part | Gemini Nano in Chrome, cloud fallback | `PREFER_ON_DEVICE` | Short prompt grounded in the figure's notes (well under 1,000 tokens). Free, fast and private. |
| Grade a typed quiz answer (JSON verdict) | Gemini Nano, cloud fallback | `PREFER_ON_DEVICE` | A student's answers and mistakes don't need to leave the device. |
| Hint after a wrong answer | Gemini Nano, cloud fallback | `PREFER_ON_DEVICE` | Small, frequent, latency-sensitive. |

The result: **build once in the cloud, study on the device.** Verified figures ship with the app and saved figures live in the browser, so once Gemini Nano is downloaded, exploring, asking and quizzing need no cloud calls.

Firebase products in use today:

- **Firebase AI Logic** (Gemini Developer API backend): both models above.
- **Firebase App Check**: required by AI Logic. reCAPTCHA Enterprise in production, a registered debug token in local development.

## Run it locally

Requirements: Node.js 22 or later, a Firebase project, and desktop Chrome 139+ to try Gemini Nano.

1. **Install.**

   ```bash
   npm install
   ```

2. **Configure Firebase.** Create a Firebase project and a web app, then copy `.env.example` to `.env.local` and fill in the web app config.

3. **Turn on Firebase AI Logic.** In the Firebase console open **AI Logic**, click **Get started** and choose the **Gemini Developer API**.

4. **Register an App Check debug token.** Set `VITE_APPCHECK_DEBUG_TOKEN` in `.env.local` to a random UUID (`uuidgen`), then add the same value in the console under **App Check → Apps → ⋮ → Manage debug tokens**. Treat it like a password.

5. **Enable Gemini Nano (optional, for on-device inference).** In Chrome open `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`, set it to **Enabled** and restart. The first tutor question downloads the model; until then the app falls back to the cloud and says so.

6. **Start.**

   ```bash
   npm run dev
   ```

   Open <http://localhost:5173>.

| Script | What it does |
| :-- | :-- |
| `npm run dev` | Copies the three-live bundles into `public/vendor`, then starts Vite. |
| `npm run build` | Copies bundles, type-checks, and builds to `dist/`. |
| `npm run typecheck` | TypeScript only. |
| `npm run preview` | Serves the production build. |

## How a figure is built

1. **Plan** (cloud, JSON schema): title, subject, units, 3–7 parts with notes and facts, layers, 4–5 quiz questions, and a geometry brief.
2. **Scene** (cloud): Gemini writes a short Three.js script using Concio's *scene kit*, helpers such as `atom()`, `bond(from, to)`, `bondDirections('trigonalPyramidal', 107)` and `lonePair()`, so bonds meet their atoms and angles are exact by construction.
3. **Check**: the script is compiled in [three-live](https://github.com/google/three-live)'s sandbox on an off-screen stage. Every part must name at least one mesh.
4. **Repair**: if the check fails, Gemini gets the error and one more try.
5. **Save**: the figure, its notes and its quiz are stored in the browser. When it first loads, callout positions are computed from the compiled model's bounding boxes, and a snapshot becomes its library thumbnail.

Figures are code, so any figure (curated or generated) gets layers, part separation, selection and quizzes for free.

## Project structure

```
src/
  App.tsx                 Hash routes: #/ library, #/fig/:id lesson, #/lab build test
  pages/
    Library.tsx           Home: ask box, verified shelf, your figures, build progress
    Lesson.tsx            Explore and Quiz modes for one figure
    Lab.tsx               Developer page for testing scene builds
  components/
    Stage.tsx             <three-live> wrapper: runs scripts, callouts, selection, camera
    Tutor.tsx             Ask-about-this-part panel
    Quiz.tsx              Quiz state, question card and feedback panel
    Chips.tsx, Icon.tsx, Thumb.tsx
  lib/
    firebase.ts           Firebase app, App Check, hybrid study model, cloud build models
    ai.ts                 Tutor, grading, hints, cloud fallback with timeouts
    build.ts              Figure build pipeline (plan, scene, check, repair)
    sceneKit.ts           Geometry helpers that run inside the three-live sandbox
    threeLive.ts          Element types, capabilities, script composition
    gltfBounds.ts         Bounding boxes from the compiled glTF
    store.ts              Saved figures and quiz results (localStorage)
  data/
    types.ts              Figure, Part and Question types
    catalog.ts            The verified figures
    figures/*.ts          One file per verified figure
  styles/
    tokens.css            Design tokens
    app.css               All component styles
scripts/copy-vendor.mjs   Copies three-live bundles and applies one theme patch
```

## Design

The interface follows a design direction called **Bench**: a clean lab bench for 3D figures.

- **Color carries meaning.** Signal orange marks what you are focused on; probe blue is always the AI speaking; everything else is ink on a pale vellum ground. Model colors follow science conventions (CPK for atoms).
- **Numbers tie words to shapes.** The same number appears on the model, its callout and the parts list.
- **Provenance is visible.** Every AI answer says where it ran; every figure says whether a person checked it.
- **Legible first.** Atkinson Hyperlegible for text and formulas, Archivo for figure titles, WCAG AA contrast for text, large touch targets, and a list alternative for every tap-on-the-figure question.

## Accuracy

Verified figures were written and checked by hand: values such as bond lengths, angles, ionic radii and electronegativities are standard textbook data. Generated figures are labeled *AI-generated · not reviewed* and show which model built them. The tutor answers from each figure's notes first and says when a question goes beyond them.

## Status

Working today: the Library, Explore mode, the tutor, Quiz mode, building and saving new figures, and App Check.

Next:

- Steps mode (a guided walk through each figure)
- Firestore and Firebase Authentication to sync figures and progress across devices
- Remote Config for model names and prompts
- Deployment on Firebase Hosting, plus a service worker so the app itself opens offline
- Building a figure from a photo of a textbook diagram

## Built with

- [three-live](https://github.com/google/three-live) by Google (Apache-2.0): 3D runtime and sandboxed Three.js compiler. Used unmodified from npm, except one color change applied at copy time (the selection tint, see `scripts/copy-vendor.mjs`).
- [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) (Firebase AI Logic, App Check), React and Vite.
- Fonts: Archivo, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono (Google Fonts, SIL Open Font License).
- Written with Claude Code as a coding assistant. The app's AI at runtime is Gemini through Firebase AI Logic only.

## License

[Apache License 2.0](LICENSE)
