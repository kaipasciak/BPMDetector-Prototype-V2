# Planning workspace

This directory holds the technical *how* for TempoLive: specs and architecture decision records (ADRs). Product intent (the *what* and *why*) lives in `docs/BriefingDocument.md` — read that first.

## Layout
- `*_spec.md` — feature or system specs. Currently: `livebpm-clone-spec.md`.
- `decisions/` — one ADR per file, format `YYYY-MM-DD-decision-title.md`.
- `decisions/TEMPLATE.md` — copy this to start a new ADR.

## Spec vs. ADR — when to use which

**Update the spec** when:
- The briefing changes and the technical approach needs to follow.
- You're filling in detail the spec didn't yet cover, with no real alternative to weigh.
- A previously open question is resolved.

**Write a new ADR** when you're picking between real alternatives that will constrain future code. Specifically:
- Audio-capture library choice
- FFT library choice
- Graph renderer (Skia vs. SVG)
- Whether to eject from Expo managed workflow
- Beat-detection pipeline parameters (window sizes, smoothing α, sample rate, frequency band) if you deviate from the spec defaults
- State management approach (Zustand vs. reducer + Context)
- Any deviation from the briefing or the spec

**Skip the ADR** for routine implementation choices with no meaningful alternative (e.g., choosing a file name, picking between two equivalent npm helpers).

## ADR workflow

1. **Copy the template:** `cp decisions/TEMPLATE.md decisions/YYYY-MM-DD-short-title.md` using today's date.
2. **Fill it in** before writing the code that depends on the decision. ADRs written after the fact are usually rationalizations, not decisions.
3. **Status starts as `Proposed`.** Move to `Accepted` once the decision is confirmed (by the user, or by the code shipping).
4. **Never edit accepted ADRs in place** to reverse a decision. Instead, write a new ADR that supersedes it, and update the old one's status to `Superseded by [link]`.
5. **Update the spec** to reflect the accepted decision — the spec should always read as the current state, with ADRs as the audit trail of *why*.

## Precedence
- Briefing > spec on product intent.
- Newer accepted ADR > spec on technical choices.
- Spec > ad-hoc code patterns.

If you find conflict, fix the docs before writing code.

## Reading order for a new feature
1. `docs/BriefingDocument.md`
2. The relevant `*_spec.md`
3. All accepted ADRs in `decisions/` (skim titles; read in full any that touch the area you're working on)
