# Progress

**Current phase:** 5 — Quality gate complete; awaiting final review and deploy approval
**Next step:** Nishant reviews the site locally (`npm run build && npm run serve` → http://localhost:3100) and decides on deployment to Vercel.
**Blockers:** none (open questions in Design.md §10 have defaults)

## Log
### 2026-11-26
- Gathered requirements in chat: audiences are freelance clients and AI Engineer hiring teams.
- Read the resume (`Nishant_.pdf`).
- Reviewed repos `fwnishaant/Antara` and `fwnishaant/Medflow` (READMEs, file trees, orchestrator). Found no live deployment URL in either.
- Studied igloo.inc as a reference (the page is canvas-rendered, so it was reviewed from known characteristics). Decided: borrow techniques, not the look.
- Nishant chose theme **Option A: Agent Constellation**.
- Created Rules.md, Product.md, Design.md, Task.md, Progress.md, Memory.md.
- Checked the environment: Node v26.13.0, npm 11.20.0, git 2.56.0 available.
- **Verified:** documents only, no code yet.
- Nishant **approved** Product.md + Design.md. LinkedIn added; "Odoo" confirmed; the defaults accepted for the live demo, phone, resume PDF, and domain.

### 2026-11-26 (build)
- Moved the project to `D:/Projects/Portfolio` (C: was full; approved by Nishant).
- Built Tasks 1–13 of `docs/superpowers/plans/2026-11-26-portfolio-3d.md` on branch `build/portfolio`, one commit per task.
- **Verified (evidence):**
  - `npm run verify` (typecheck + lint with zero warnings + 88 unit tests + build + bundle budget): pass.
  - First-load JS: **185.7 KB** gzipped (budget 350 KB).
  - Playwright e2e: **113 passed**, 10 skipped by design (device-specific), 0 failed. Projects: desktop Chromium 1440px, mobile Chromium 390px, Firefox. Edge (real msedge): 38/38 desktop tests passed.
  - axe-core WCAG 2 A/AA: 0 violations (desktop, mobile, Firefox).
  - Lighthouse **mobile**: Performance 96 · Accessibility 100 · Best Practices 100 · SEO 100 (FCP 0.8 s, LCP 2.6 s, TBT 110 ms, CLS 0).
  - Lighthouse **desktop**: Performance 95 · Accessibility 100 · Best Practices 100 · SEO 100 (LCP 0.6 s, TBT 150 ms, CLS 0).
- Bugs found and fixed during the build (each with a regression test): body background hid the 3D layer; camera drifted off the ANTARA story; one 3D label never rendered (switched to GPU text); quality controller never downgraded on very slow GPUs; 3D boot froze the hero decode; JSON-LD escape was a no-op.

### 2026-11-26 (final review fixes)
- Independent review: "ready with fixes". Fixed all Critical/Important findings, each with a test that failed first:
  - 3D failures (WebGL 1-only browser, 3D code failing to download, GPU context lost) now fall back to the static constellation instead of crashing the page (error boundary + WebGL 2 check).
  - Share image is now a real `.png`, served as `image/png`, so LinkedIn/X previews work.
  - Tests no longer contain fragments of the phone number (generic pattern instead).
- **Verified:** `npm run verify` green; Playwright **125 passed**, 0 failed.
- **Before the first GitHub push:** older commits still contain the phone fragments in test files, so the history must be squashed/rewritten first (needs Nishant's OK).
- Deferred minors: quality can drop to "low" on desktop from shader-compile stalls; GPU textures not disposed; grain animates under reduced motion; tablets (769–1023px) use desktop camera framing; possible one-frame flash on anchor clicks; device/motion settings read once per visit.
