# TempoLive
A real-time, hands-free BPM detector for live music: point the device mic at a band and watch the tempo update continuously alongside a scrolling tempo curve.

## Workspaces
- `/` — codebase, Expo project. Tests live here too: co-located next to the code they cover (`Component.tsx` ↔ `Component.test.tsx`), with shared fixtures under `tests/fixtures/`. Tests are **not** an `/ops` concern.
- `/planning` — technical specs (the *how*)
- `/planning/decisions` — architecture decision records (ADRs)
- `/docs` — product briefing and other docs (the *what* and *why*)
- `/ops` — deployment and operations (CI/CD, deploy scripts, runbooks, monitoring) — not tests

## Routing
| Task | Go to | Read first |
|------|-------|------------|
| Spec a feature | `/planning` | briefing + existing spec |
| Write code | `/` | briefing + spec + ADRs |
| Write docs | `/docs` | briefing |
| Deploy or debug | `/ops` | spec + ADRs |
| Record a decision | `/planning/decisions` | `TEMPLATE.md` |

## Reading order before writing code or planning
1. `docs/BriefingDocument.md` — product intent, target user, UX (the *what* and *why*)
2. `planning/livebpm-clone-spec.md` — technical approach (the *how*)
3. Relevant ADRs in `planning/decisions/` — binding constraints from prior choices

**Precedence when sources conflict:**
- Briefing > spec on product intent. If the spec contradicts intent, update the spec.
- ADR > spec on technical choices. Newer ADRs override older ones; update the spec to match.

## Build rule
**Implementation must trace to a section in `planning/`.** If the briefing implies something not yet in the spec, update the spec first, then build. Don't lift implementation details directly from the briefing — the briefing is intent, not instructions.

## Naming conventions
- Specs: `feature-name_spec.md`
- Components: `PascalCase`
- Tests: `feature-name.test.js`
- Decision records: `YYYY-MM-DD-decision-title.md`

## Architecture decisions
Non-trivial technical decisions are recorded as ADRs in `planning/decisions/`. Read all ADRs before starting work on a new feature. Write a new ADR when you make a choice between real alternatives that will constrain future code — e.g., audio-capture library, FFT library, graph renderer (Skia vs. SVG), whether to eject from Expo managed workflow, beat-detection pipeline parameters (window sizes, smoothing α, sample rate), or any deviation from the spec. Skip the ADR for routine implementation choices with no meaningful alternative.

See `planning/CLAUDE.md` for the full ADR workflow and `planning/decisions/TEMPLATE.md` for the format.
