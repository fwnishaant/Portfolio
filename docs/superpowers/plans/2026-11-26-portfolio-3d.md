# Agent Constellation Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-page, scroll-driven 3D portfolio for Nishant Tubnani that works fully as HTML first and adds an "Agent Constellation" Three.js world on top.

**Architecture:** Next.js App Router with static export. All copy lives in one typed module. HTML sections scroll normally over a fixed, lazily loaded React Three Fiber canvas. One scroll store, fed by GSAP ScrollTrigger and Lenis, gives per-chapter progress. Scene components read that store inside `useFrame`. Pure logic (decoding text, camera interpolation, the ANTARA story steps, adaptive quality) sits in `src/lib`, which is unit-tested with Vitest. The behavior a visitor sees is tested end-to-end with Playwright against the static build.

**Tech Stack:** Next.js (latest stable, ≥15) · React 19 · TypeScript strict · Tailwind CSS 4 · three · @react-three/fiber 9 · @react-three/drei 10 · @react-three/postprocessing 3 · gsap 3 (ScrollTrigger) · lenis 1 · Vitest · Playwright + @axe-core/playwright · serve

**Spec:** `Design.md` and `Product.md` (project root). The rules are in `Rules.md`.

## Global Constraints

- Static export: `output: 'export'`, `images: { unoptimized: true }`. No server code and no API routes.
- All copy lives in `src/content/site.ts`. Components never hard-code user-visible text, except ARIA labels.
- Never publish the phone number. Hide any feature whose data is `null` (live demo, resume). Never invent content.
- Colors: `--bg #05070F`, `--bg-2 #0B1124`, `--line #1C2540`, `--text #E6EDF7`, `--muted #8A94A7`, `--cyan #22D3EE`, `--violet #8B5CF6`, `--success #34D399`, `--danger #F43F5E`.
- Fonts via `next/font/google`: Space Grotesk 600/700 (display), Inter 400/500 (body), JetBrains Mono 400 (labels: uppercase, letter-spacing 0.12em).
- Particles: 1500 on desktop, 500 on mobile (`max-width: 768px`). DPR cap 1.75. Bloom and reduced particles drop if average fps < 45.
- No external 3D models; everything is procedural. No copying of igloo.inc assets or look.
- First-load JS ≤ 350 KB, as reported by `next build` for `/` (the 3D lives in a separate dynamic chunk).
- Lighthouse mobile: Performance ≥ 80, Accessibility ≥ 95, SEO ≥ 95.
- `prefers-reduced-motion: reduce` → no text scramble, no camera flight, static scene.
- No `@ts-ignore`, `eslint-disable`, or `any` without a justifying comment.
- Every task ends with: `npm run typecheck && npm run lint && npm test && npm run build` all green, and a Playwright run for the e2e specs that task touches.
- The folder is in OneDrive. If `node_modules` or `.next` file locks cause errors, pause OneDrive syncing. Never work around it by deleting user files.

## Review Focus

1. **No WebGL, or WebGL context lost:** a static SVG constellation fallback shows, and all content and links still work. (Task 7)
2. **`prefers-reduced-motion`:** headings show final text immediately, and the camera does not fly. (Tasks 6, 8)
3. **Phone width 390px:** no horizontal overflow, the Hire me button is visible without scrolling, and nav anchors work. (Tasks 3, 5)
4. **Optional data missing** (`liveUrl: null`, `resumeUrl: null`): no button and no dead link render. (Tasks 2, 4, 5)
5. **Anchor jumps or fast scrolling:** after clicking `#contact` from the top, the scene lands on the contact waypoint and the story state matches the progress (no stuck "failed" state). (Tasks 8, 9)

---

## File Structure

```
src/app/layout.tsx          fonts, metadata, JSON-LD, <body>
src/app/page.tsx            composes sections + <SceneMount/>
src/app/globals.css         tokens, base styles, reduced-motion rules
src/app/sitemap.ts, robots.ts, opengraph-image.tsx
src/content/site.ts         typed content (single source of truth)
src/content/types.ts        content types
src/lib/decode.ts           text-scramble frame function
src/lib/camera.ts           waypoint interpolation
src/lib/quality.ts          adaptive quality controller
src/lib/antaraStory.ts      ANTARA graph data + story state by progress
src/lib/webgl.ts            hasWebGL()
src/components/DecodeText.tsx, SectionHeading.tsx, Button.tsx
src/sections/Nav.tsx Hero.tsx Services.tsx Antara.tsx Medflow.tsx Skills.tsx Proof.tsx Contact.tsx Footer.tsx
src/scene/SceneMount.tsx    client: detects WebGL, dynamic-imports Scene or renders Fallback
src/scene/Scene.tsx         <Canvas>, composes the scene
src/scene/scrollStore.ts    mutable scroll state + ScrollTrigger/Lenis setup
src/scene/CameraRig.tsx ParticleField.tsx CoreNode.tsx AntaraGraph.tsx MedflowPanels.tsx SkillsCluster.tsx Effects.tsx Intro.tsx
src/scene/Fallback.tsx      static SVG constellation
tests/unit/*.test.ts        Vitest
tests/e2e/*.spec.ts         Playwright
```

---

### Task 1: Scaffold, tooling, tokens, git

**Files:**
- Create: Next.js app at the project root (`create-next-app` into a temp dir, then move it into the root, because the root already has docs). Also `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `tests/unit/smoke.test.ts`
- Modify: `next.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `package.json`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `typecheck` (`tsc --noEmit`), `lint`, `test` (`vitest run`), `e2e` (`playwright test`). CSS vars and Tailwind theme colors `bg, bg-2, line, text, muted, cyan, violet, success, danger`. Font CSS vars `--font-display`, `--font-body`, `--font-mono`. Tailwind font families `display`, `body`, `mono`.

- [ ] **Step 1:** `git init`. Create a `.gitignore` covering `node_modules`, `.next`, `out`, `.env*`, `test-results`, `playwright-report`. Commit the planning docs: `git commit -m "docs: planning documents"`.
- [ ] **Step 2:** Scaffold with `npx create-next-app@latest <tmp>/app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack`. Copy everything except `.git` into the root. Run `npm install`.
- [ ] **Step 3:** Install the dependencies: `three @react-three/fiber @react-three/drei @react-three/postprocessing gsap lenis`. Dev dependencies: `@types/three vitest @playwright/test @axe-core/playwright serve`. Run `npx playwright install chromium firefox`.
- [ ] **Step 4:** In `next.config.ts`, set `output: 'export'` and `images.unoptimized: true`. In `tsconfig.json`, confirm `"strict": true`.
- [ ] **Step 5:** Playwright config: `webServer: { command: 'npx serve out -l 3100', port: 3100, reuseExistingServer: true }`, `baseURL http://localhost:3100`. Projects: `desktop` (1440×900, chromium), `mobile` (390×844, chromium, `isMobile: true`), `firefox` (1440×900).
- [ ] **Step 6:** Write `tests/unit/smoke.test.ts`: `expect(1 + 1).toBe(2)`. Run `npm test` → PASS.
- [ ] **Step 7:** Add the tokens from Global Constraints to `globals.css` (`:root` vars, `body { background: var(--bg); color: var(--text) }`), add the Tailwind theme mapping, and load the three fonts in `layout.tsx` with `next/font/google`. Replace the boilerplate `page.tsx` with an empty `<main id="main">`.
- [ ] **Step 8:** Verify: `npm run typecheck && npm run lint && npm test && npm run build` → all pass and `out/index.html` exists.
- [ ] **Step 9:** Commit `chore: scaffold Next.js static site with tooling and design tokens`.

### Task 2: Content module

**Files:**
- Create: `src/content/types.ts`, `src/content/site.ts`, `tests/unit/content.test.ts`

**Interfaces:**
- Produces:
  - `type ChapterId = 'hero'|'services'|'antara'|'medflow'|'skills'|'proof'|'contact'`
  - `interface Link { label: string; href: string }`
  - `interface Agent { id: 'intent'|'recommend'|'growth'|'recovery'|'analyst'; name: string; purpose: string; tools: string[] }`
  - `interface Project { id: 'antara'|'medflow'; title: string; tagline: string; year: number; context: string|null; problem: string|null; solution: string|null; highlights: string[]; agents: Agent[]; stack: string[]; repoUrl: string; liveUrl: string|null }`
  - `interface SiteContent { person: { name; role; headline; location; email; github; linkedin; resumeUrl: string|null }; nav: { id: ChapterId; label: string }[]; hireLabel: string; services: { title: string; body: string }[]; projects: { antara: Project; medflow: Project }; skills: { group: string; items: string[] }[]; achievements: { title: string; body: string }[]; certifications: { name: string; issuer: string }[]; education: { school: string; detail: string; period: string|null; score: string }[]; contact: { heading: string; body: string } }`
  - `export const site: SiteContent`

- [ ] **Step 1: Write the failing tests** in `tests/unit/content.test.ts`:
```ts
test('identity', () => {
  expect(site.person.name).toBe('Nishant Tubnani');
  expect(site.person.headline).toBe('AI Engineer — I build agents that act.');
  expect(site.person.email).toBe('nishanttubnani@gmail.com');
  expect(site.person.linkedin).toBe('https://www.linkedin.com/in/nishant310806');
  expect(site.person.github).toBe('https://github.com/fwnishaant');
});
test('no phone number anywhere', () => {
  expect(JSON.stringify(site)).not.toMatch(/\+91|\b\d{10}\b|\d{5}[\s-]?\d{5}/);
});
test('ANTARA has the five agents in order', () => {
  expect(site.projects.antara.agents.map(a => a.id))
    .toEqual(['intent','recommend','growth','recovery','analyst']);
  expect(site.projects.antara.context).toContain('Razorpay AI Builder Internship 2026');
});
test('optional links are null, never placeholders', () => {
  expect(site.projects.antara.liveUrl).toBeNull();
  expect(site.projects.medflow.liveUrl).toBeNull();
  expect(site.person.resumeUrl).toBeNull();
});
test('every URL is https', () => {
  const urls = JSON.stringify(site).match(/https?:\/\/[^"]+/g) ?? [];
  urls.forEach(u => expect(u.startsWith('https://')).toBe(true));
});
test('hackathon spelled Odoo', () => {
  expect(JSON.stringify(site)).toContain('Odoo Hackathon');
  expect(JSON.stringify(site)).not.toContain('Oodoo');
});
test('nav covers all chapters except hero', () => {
  expect(site.nav.map(n => n.id)).toEqual(['services','antara','medflow','skills','proof','contact']);
});
```
- [ ] **Step 2:** `npm test` → FAIL (module not found).
- [ ] **Step 3:** Write `site.ts` from **Product.md → Content inventory**, word for word where Product.md gives text. Use 4 services with the titles from Product.md "Services offered". Contact heading `"Let's build your agent."`. `hireLabel: 'Hire me'`. MedFlow `context`: `'Software Engineering Lab project, Parul University'`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: typed site content from resume and repos`.

### Task 3: Page shell, nav, footer

**Files:**
- Create: `src/components/Button.tsx`, `src/components/SectionHeading.tsx`, `src/sections/Nav.tsx`, `src/sections/Footer.tsx`, `tests/e2e/shell.spec.ts`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx`

**Interfaces:**
- Consumes: `site`, `ChapterId`
- Produces: `Button({ href, children, variant: 'primary'|'ghost', external?: boolean })` renders `<a>`, with `rel="noopener noreferrer" target="_blank"` when external. `SectionHeading({ index: string, label: string, title: string })` renders a mono label (`"03 / ANTARA"`) plus an `<h2>`. Every section is `<section id={ChapterId} data-chapter={ChapterId}>`.

- [ ] **Step 1: Write the failing e2e** in `shell.spec.ts`:
  - The first Tab focuses a link with text "Skip to content", pointing to `#main`.
  - The nav contains links labelled from `site.nav` with `href="#<id>"`.
  - The "Hire me" link has `href="#contact"` and is in the viewport on the `mobile` project without scrolling.
  - `document.documentElement.scrollWidth <= window.innerWidth` on `mobile`.
  - The footer contains `© <current year> Nishant Tubnani`.
- [ ] **Step 2:** `npm run build && npm run e2e -- shell` → FAIL.
- [ ] **Step 3:** Implement Nav: fixed, with a translucent `bg` plus backdrop blur, mono labels, and "NT·" monogram linking to `#hero`. On mobile, collapse the links into a menu button (`aria-expanded`), but keep **Hire me** always visible. Implement Footer. In `page.tsx`, render a skip link, `<Nav/>`, `<main id="main">` with empty `<section>` stubs for all 7 chapters, and `<Footer/>`.
- [ ] **Step 4:** Re-run → PASS on desktop, mobile, and firefox.
- [ ] **Step 5:** Commit `feat: page shell with nav, skip link, footer`.

### Task 4: Hero, Services, ANTARA, MedFlow sections (HTML)

**Files:**
- Create: `src/sections/Hero.tsx`, `Services.tsx`, `Antara.tsx`, `Medflow.tsx`, `tests/e2e/sections-a.spec.ts`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `site`, `Button`, `SectionHeading`

- [ ] **Step 1: Write the failing e2e:**
  - `h1` text is `Nishant Tubnani`. The headline text is visible. The "See my work" button goes to `#antara`, and "Hire me" goes to `#contact`.
  - `#services` has 4 cards whose titles match `site.services`.
  - `#antara` lists the 5 agent names, shows text containing "Razorpay AI Builder Internship 2026", and has a GitHub link `https://github.com/fwnishaant/Antara` with `target=_blank`.
  - `#antara` has **no** link with text matching `/live demo/i` (because `liveUrl` is null).
  - `#medflow` has a GitHub link `https://github.com/fwnishaant/Medflow`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement the sections per Design.md §3. Hero: full-viewport height, with the name in the display font at `clamp(3rem, 9vw, 7.5rem)`. ANTARA: two columns on desktop (story text, plus a reserved space for the 3D graph) and one column on mobile. The agents appear as a numbered list (name, purpose, tools in mono), and the stack as chips. Render the Live demo `Button` only when `liveUrl !== null`.
- [ ] **Step 4:** Re-run → PASS on all projects.
- [ ] **Step 5:** Commit `feat: hero, services, ANTARA and MedFlow sections`.

### Task 5: Skills, Proof, Contact sections + responsive pass

**Files:**
- Create: `src/sections/Skills.tsx`, `Proof.tsx`, `Contact.tsx`, `tests/e2e/sections-b.spec.ts`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Write the failing e2e:**
  - `#skills` shows every group name and every item from `site.skills`.
  - `#proof` contains "200+", "Odoo Hackathon", the 3 certification names, and "Parul University".
  - `#contact` has `a[href="mailto:nishanttubnani@gmail.com"]`, plus LinkedIn and GitHub links.
  - There is **no** element with text matching `/download resume/i` (because `resumeUrl` is null).
  - The page text does not match `/\+91|\b\d{10}\b|\d{5}[\s-]?\d{5}/`.
  - At widths 390, 768, and 1440 (loop with `setViewportSize`), `scrollWidth <= innerWidth`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Contact heading: `site.contact.heading`. Add an email copy button that uses `navigator.clipboard.writeText` and announces "Copied" in an `aria-live="polite"` region. Show the resume button only when `resumeUrl` is set.
- [ ] **Step 4:** Re-run → PASS. Take manual screenshots at 390 and 1440 and compare them against Design.md §3–4.
- [ ] **Step 5:** Commit `feat: skills, proof, contact sections; responsive pass`.

### Task 6: Text decode effect

**Files:**
- Create: `src/lib/decode.ts`, `src/components/DecodeText.tsx`, `tests/unit/decode.test.ts`, `tests/e2e/motion.spec.ts`
- Modify: `Hero.tsx`, `SectionHeading.tsx` (use DecodeText for the h1/h2 text)

**Interfaces:**
- Produces: `decodeFrame(target: string, progress: number, rand: () => number): string` and `DecodeText({ text: string, as?: 'h1'|'h2'|'span', durationMs?: number /* default 600 */ })`. DecodeText starts when the element enters the viewport, and it always keeps `aria-label={text}` with the scrambling characters set to `aria-hidden`.

- [ ] **Step 1: Write the failing unit tests:**
```ts
const r = () => 0.5;
test('progress 1 returns target', () => expect(decodeFrame('Hello AI', 1, r)).toBe('Hello AI'));
test('length preserved', () => expect(decodeFrame('Hello AI', 0.3, r)).toHaveLength(8));
test('spaces preserved', () => expect(decodeFrame('a b', 0, r)[1]).toBe(' '));
test('revealed prefix is exact', () => expect(decodeFrame('ABCDEFGHIJ', 0.5, r).slice(0, 5)).toBe('ABCDE'));
test('progress clamps', () => expect(decodeFrame('AB', 7, r)).toBe('AB'));
```
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `decodeFrame`: reveal `floor(clamp(progress) * length)` characters, and fill the rest from the glyph set `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#*` chosen by `rand()`. Implement `DecodeText` with `requestAnimationFrame`. When `matchMedia('(prefers-reduced-motion: reduce)')` matches, render the final text immediately.
- [ ] **Step 4:** Write `motion.spec.ts`: with `page.emulateMedia({ reducedMotion: 'reduce' })`, the `h1` `textContent` equals `Nishant Tubnani` straight after `load`. Without reduced motion, the `h1` `aria-label` equals `Nishant Tubnani`.
- [ ] **Step 5:** All tests → PASS. Commit `feat: decode text effect with reduced-motion support`.

### Task 7: Scene foundation, fallback, particles, core node, adaptive quality

**Files:**
- Create: `src/lib/webgl.ts`, `src/lib/quality.ts`, `src/scene/SceneMount.tsx`, `Scene.tsx`, `Fallback.tsx`, `ParticleField.tsx`, `CoreNode.tsx`, `tests/unit/quality.test.ts`, `tests/e2e/scene.spec.ts`
- Modify: `src/app/page.tsx` (render `<SceneMount/>` before `<main>`)

**Interfaces:**
- Produces:
  - `hasWebGL(): boolean`
  - `type QualityLevel = 'high'|'low'`
  - `createQualityController(opts?: { lowFps?: number /*45*/, windowSeconds?: number /*2*/ }): { sample(deltaSeconds: number): QualityLevel; level(): QualityLevel }`. It starts `'high'`, switches to `'low'` once a full window averages < lowFps, and never switches back.
  - `SceneMount`: a client component. After mount, if `hasWebGL()`, it dynamic-imports `Scene` (`ssr: false`); otherwise it renders `Fallback`. Both sit in `<div aria-hidden="true" class="fixed inset-0 -z-10">`. It handles `webglcontextlost` by switching to `Fallback`.
  - `Scene`: a `<Canvas dpr={[1, 1.75]} camera={{ fov: 50, position: [0, 0, 12] }}>` with a `QualityContext` providing the current `QualityLevel`.
  - `ParticleField({ count })`: count is 1500, or 500 when `matchMedia('(max-width: 768px)')` matches, or when quality is `low`.
  - `CoreNode({ position: [number, number, number] })`

- [ ] **Step 1: Write the failing unit tests:**
```ts
test('starts high', () => expect(createQualityController().level()).toBe('high'));
test('stays high at 60fps', () => { const q = createQualityController(); for (let i=0;i<240;i++) q.sample(1/60); expect(q.level()).toBe('high'); });
test('drops at 30fps after a full window', () => { const q = createQualityController(); for (let i=0;i<70;i++) q.sample(1/30); expect(q.level()).toBe('low'); });
test('never upgrades back', () => { const q = createQualityController(); for (let i=0;i<70;i++) q.sample(1/30); for (let i=0;i<600;i++) q.sample(1/60); expect(q.level()).toBe('low'); });
test('a single slow frame does not drop', () => { const q = createQualityController(); q.sample(0.5); for (let i=0;i<120;i++) q.sample(1/60); expect(q.level()).toBe('high'); });
```
- [ ] **Step 2:** `npm test` → FAIL. Implement `quality.ts` and `webgl.ts` → PASS.
- [ ] **Step 3: Write the failing e2e** in `scene.spec.ts`:
  - The default page has a `canvas` inside an `[aria-hidden="true"]` wrapper within 5 s, and no console errors are recorded during load.
  - With `page.addInitScript` overriding `HTMLCanvasElement.prototype.getContext` so `webgl`/`webgl2` return `null`, a `[data-testid="scene-fallback"]` SVG is visible, the `h1` is visible, and `#contact a[href^="mailto:"]` is clickable.
  - The `h1` is visible before the canvas exists (content isn't blocked by the 3D chunk). Assert the `h1` is visible at `domcontentloaded`.
- [ ] **Step 4:** Implement `Fallback`: an inline SVG of about 12 nodes and lines in `--cyan`/`--violet` at low opacity over a radial gradient from `--bg-2` to `--bg`. `ParticleField`: one `THREE.Points` with a `BufferGeometry` of random positions in a 40×24×20 box, size attenuation, color `--muted`, slow y-rotation. `CoreNode`: an icosahedron (radius 1.4, detail 3) with a fresnel `ShaderMaterial` (cyan rim to violet core) and an emissive pulse at 0.5 Hz, plus 200 orbiting points.
- [ ] **Step 5:** `npm run build && npm run e2e -- scene` → PASS. Check that `next build` reports First Load JS for `/` ≤ 350 KB.
- [ ] **Step 6:** Commit `feat: lazy 3D scene with fallback, particles, core node, adaptive quality`.

### Task 8: Scroll system and camera rig

**Files:**
- Create: `src/lib/camera.ts`, `src/scene/scrollStore.ts`, `src/scene/CameraRig.tsx`, `tests/unit/camera.test.ts`
- Modify: `Scene.tsx`, `SceneMount.tsx`, `tests/e2e/motion.spec.ts`

**Interfaces:**
- Produces:
  - `type Vec3 = [number, number, number]`
  - `interface Waypoint { chapter: ChapterId; position: Vec3; target: Vec3 }`
  - `poseAt(waypoints: Waypoint[], t: number): { position: Vec3; target: Vec3 }`. Here `t ∈ [0, waypoints.length - 1]` is clamped, interpolated linearly between `floor(t)` and `ceil(t)` with smoothstep easing on the fractional part.
  - `export const WAYPOINTS: Waypoint[]` (7 entries, in chapter order. Values are the builder's choice: hero frames the CoreNode at the origin, antara frames the graph at `[0, -30, 0]`, medflow `[18, -55, 0]`, skills `[-18, -80, 0]`, and contact returns toward the core.)
  - `scrollState: { t: number; chapter: ChapterId; reducedMotion: boolean }` (mutable, not React state)
  - `initScroll(): () => void` creates Lenis (disabled when reduced motion is on), registers ScrollTrigger, maps each `[data-chapter]` section to its index, and writes `scrollState.t` (fractional chapter index). It returns a cleanup function.
  - `CameraRig` reads `scrollState` in `useFrame` and damps the camera toward `poseAt(WAYPOINTS, t)` (factor 4/s). With reduced motion it snaps to the waypoint with no damping.

- [ ] **Step 1: Write the failing unit tests:**
```ts
const W = [{chapter:'hero',position:[0,0,10],target:[0,0,0]},{chapter:'services',position:[0,-10,10],target:[0,-10,0]}];
test('t=0 → first', () => expect(poseAt(W,0).position).toEqual([0,0,10]));
test('t=1 → second', () => expect(poseAt(W,1).position).toEqual([0,-10,10]));
test('t=0.5 → midpoint (smoothstep(0.5)=0.5)', () => expect(poseAt(W,0.5).position[1]).toBeCloseTo(-5));
test('clamps below/above', () => { expect(poseAt(W,-3).position).toEqual([0,0,10]); expect(poseAt(W,9).position).toEqual([0,-10,10]); });
test('WAYPOINTS order matches chapters', () => expect(WAYPOINTS.map(w=>w.chapter)).toEqual(['hero','services','antara','medflow','skills','proof','contact']));
```
- [ ] **Step 2:** FAIL → implement `camera.ts` → PASS.
- [ ] **Step 3:** Implement `scrollStore.ts` and `CameraRig`. Expose `window.__scene = scrollState` **only** when `process.env.NODE_ENV !== 'production'` or `?debug` is in the URL, so the e2e tests can read it.
- [ ] **Step 4: Add the e2e checks** to `motion.spec.ts` (load with `?debug`):
  - Click nav `#contact` from the top, then within 3 s `window.__scene.chapter === 'contact'`.
  - Scroll to the bottom fast with `mouse.wheel` in bursts, then back to the top: `window.__scene.chapter === 'hero'`.
  - With reduced motion, `window.__scene.reducedMotion === true`.
- [ ] **Step 5:** Build plus e2e → PASS. Manual check: the camera moves smoothly through the chapters at 1440px.
- [ ] **Step 6:** Commit `feat: scroll-driven camera with Lenis and ScrollTrigger`.

### Task 9: ANTARA constellation and story

**Files:**
- Create: `src/lib/antaraStory.ts`, `src/scene/AntaraGraph.tsx`, `tests/unit/antaraStory.test.ts`
- Modify: `Scene.tsx`, `scrollStore.ts` (add `antaraProgress: number`, 0–1 across the `#antara` section)

**Interfaces:**
- Produces:
  - `type NodeId = 'customer'|'intent'|'recommend'|'growth'|'razorpay'|'recovery'|'dashboard'|'analyst'`
  - `type Phase = 'idle'|'discover'|'checkout'|'failed'|'recovering'|'recovered'|'analytics'`
  - `NODES: { id: NodeId; label: string; position: Vec3; kind: 'agent'|'system' }[]` (labels match the `site` agent names; the 5 agents have kind `agent`)
  - `EDGES: { id: string; from: NodeId; to: NodeId }[]`, where `id` is always `` `${from}-${to}` ``: customer→intent, intent→recommend, recommend→growth, growth→razorpay, razorpay→recovery, recovery→customer, razorpay→dashboard, dashboard→analyst
  - `storyAt(p: number): { phase: Phase; activeEdges: string[] }` with fixed thresholds: `[0,0.1)` idle · `[0.1,0.4)` discover · `[0.4,0.5)` checkout · `[0.5,0.6)` failed · `[0.6,0.8)` recovering · `[0.8,0.9)` recovered · `[0.9,1]` analytics. `p` is clamped.

- [ ] **Step 1: Write the failing unit tests:**
```ts
test.each([[0,'idle'],[0.25,'discover'],[0.45,'checkout'],[0.55,'failed'],[0.7,'recovering'],[0.85,'recovered'],[0.95,'analytics'],[1,'analytics'],[-1,'idle'],[2,'analytics']])
  ('storyAt(%f) → %s', (p, phase) => expect(storyAt(p).phase).toBe(phase));
test('discover lights the agent chain', () => expect(storyAt(0.3).activeEdges).toEqual(['customer-intent','intent-recommend','recommend-growth']));
test('recovering lights recovery path', () => expect(storyAt(0.7).activeEdges).toEqual(['razorpay-recovery','recovery-customer']));
test('5 agent nodes', () => expect(NODES.filter(n=>n.kind==='agent')).toHaveLength(5));
test('edges reference real nodes', () => EDGES.forEach(e => { expect(NODES.some(n=>n.id===e.from)).toBe(true); expect(NODES.some(n=>n.id===e.to)).toBe(true); }));
```
- [ ] **Step 2:** FAIL → implement `antaraStory.ts` → PASS.
- [ ] **Step 3:** Implement `AntaraGraph`, grouped at `[0, -30, 0]`. Each node is a glowing sphere (agents `--violet`, systems `--cyan`) with a drei `<Text>` label in the mono font. Each edge is a thin line (`--line`). Active edges brighten to `--cyan`, and a pulse sprite travels along them. The `failed` phase flickers the razorpay node `--danger`, and `recovered` flashes it `--success`. All of this reads `storyAt(scrollState.antaraProgress)` in `useFrame` (no React re-render per frame).
- [ ] **Step 4: Add the e2e check** to `motion.spec.ts` (`?debug`): scroll to the middle of `#antara`, then back to the top. Assert that `window.__scene.antaraProgress` is 0 and the derived phase is `idle` (covers Review Focus 5).
- [ ] **Step 5:** Build plus e2e → PASS. Manual check: scrolling through `#antara` plays the whole story at 1440 and 390.
- [ ] **Step 6:** Commit `feat: ANTARA agent constellation with scroll-driven story`.

### Task 10: Service satellites, MedFlow panels, Skills cluster

**Files:**
- Create: `src/scene/ServiceSatellites.tsx`, `src/scene/MedflowPanels.tsx`, `src/scene/SkillsCluster.tsx`
- Modify: `Scene.tsx`

**Interfaces:**
- Consumes: `site.skills`, `WAYPOINTS`, `scrollState`
- Produces: `ServiceSatellites()`: 4 small nodes orbiting the CoreNode, one per `site.services` entry, each lighting up (`--cyan`) as the visitor scrolls through `#services` (Design §3 "each lights a node"). `MedflowPanels()` at the medflow waypoint target: 4 rounded planes (`--bg-2`, cyan edge glow) drawing stylized dashboard UI procedurally (bar rows, stat blocks; no images), floating with a slow sine bob. `SkillsCluster()` at the skills target: one small node per skill item, clustered by group on a sphere. Hovering a node (desktop only) shows its label via drei `<Html>`, with `pointer-events: none`.

- [ ] **Step 1:** Implement both and add them to `Scene`.
- [ ] **Step 2:** Verify: run the e2e suite (all pass, no console errors). Manual: both scenes render at their chapters, and hover labels work at 1440 and are absent at 390.
- [ ] **Step 3:** Commit `feat: MedFlow panels and skills constellation`.

### Task 11: Bloom, cursor attraction, intro

**Files:**
- Create: `src/scene/Effects.tsx`, `src/scene/Intro.tsx`
- Modify: `Scene.tsx`, `CoreNode.tsx`, `AntaraGraph.tsx`

**Interfaces:**
- Produces: `Effects()` renders `<EffectComposer><Bloom intensity={0.9} luminanceThreshold={0.2} mipmapBlur/></EffectComposer>` only when quality is `high` and the viewport is wider than 768px. Cursor attraction: within a radius of 2.5 world units of the pointer ray, node offsets ease up to 0.3 units toward it (desktop, non-reduced-motion only). `Intro()`: for the first 1.2 s, the particles lerp from a scattered sphere (radius 30) to their field positions while the CoreNode scales from 0 to 1. Skipped with reduced motion.

- [ ] **Step 1:** Implement all three.
- [ ] **Step 2:** Verify: full e2e passes. `next build` First Load JS for `/` is still ≤ 350 KB. Manual check on 1440: bloom is visible. In DevTools with 4× CPU throttling, quality drops to low within about 3 s (check `window.__scene` or the bloom disappearing).
- [ ] **Step 3:** Commit `feat: bloom, cursor attraction, intro sequence`.

### Task 12: SEO and metadata

**Files:**
- Create: `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/opengraph-image.tsx`, `tests/e2e/seo.spec.ts`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Produces: `metadata` with title `Nishant Tubnani — AI Engineer`, a description taken from `site.person.headline` plus role, `openGraph`, and `twitter: summary_large_image`. JSON-LD `Person` with `name`, `jobTitle`, `email` (`mailto:`), and `sameAs: [github, linkedin]`. Base URL from `process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nishant-tubnani.vercel.app'` (a placeholder until deployment, noted in Memory.md). The OG image is 1200×630 on `--bg` with the name and headline (`export const dynamic = 'force-static'`).

- [ ] **Step 1: Write the failing e2e:** `<title>` equals `Nishant Tubnani — AI Engineer`; `meta[name=description]` is non-empty; `meta[property="og:image"]` exists; `script[type="application/ld+json"]` parses to JSON with `@type: "Person"` and a `sameAs` that includes the LinkedIn URL; `/sitemap.xml` and `/robots.txt` respond with 200.
- [ ] **Step 2:** FAIL → implement → PASS.
- [ ] **Step 3:** Commit `feat: SEO metadata, JSON-LD, sitemap, robots, OG image`.

### Task 13: Quality gate

**Files:**
- Create: `tests/e2e/a11y.spec.ts`
- Modify: `Progress.md`, `Task.md`, `Memory.md`

- [ ] **Step 1: Write the a11y e2e:** `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa']).analyze()` → `violations` is an empty array, on the desktop and mobile projects, with the page scrolled through every section. Keyboard check: Tab reaches every nav link, every CTA, and the email copy button, each with a visible focus outline.
- [ ] **Step 2:** Run it and fix every violation at its root.
- [ ] **Step 3:** Lighthouse mobile on `npx serve out`: `npx lighthouse http://localhost:3100 --preset=perf --form-factor=mobile` plus categories accessibility and SEO. Required: Perf ≥ 80, A11y ≥ 95, SEO ≥ 95. Record the scores in Progress.md.
- [ ] **Step 4:** Run the full suite on all Playwright projects (desktop and mobile Chromium, Firefox). Also do a manual pass in Edge. All must be green.
- [ ] **Step 5:** Update Task.md checkboxes, Progress.md (scores and evidence), and Memory.md (the placeholder base URL). Commit `chore: quality gate — a11y, Lighthouse, cross-browser`.
- [ ] **Step 6:** Stop. Deploying to Vercel requires Nishant's explicit OK (Rules.md §1.3).
