# TempoLive — Product Briefing

This document describes **what TempoLive is, who it's for, and why it exists**. It is the source of truth for product intent. For *how* it's built — data model, library choices, DSP pipeline, build order — see `planning/livebpm-clone-spec.md`.

Ask before making product decisions that contradict anything here. If a technical choice in the spec conflicts with intent here, this document wins — update the spec.

---

## 1. Purpose and target user

A real-time, hands-free **beat-per-minute (BPM) detector** for live music. The user points their device's microphone at a band or recording and the app continuously displays the current tempo plus a scrolling graph of tempo over time.

This is **not a heart-rate / pulse app**. It is **not a tap-tempo app**. It is **not a metronome**. Audio comes from the mic, tempo is computed continuously from the audio signal, and nothing is ever tapped to establish the beat.

**Primary users:**
- Drummers (often mounted on the kit during rehearsal or gigs)
- Band leaders monitoring whether the band is rushing or dragging
- DJs verifying track tempos
- Musicians analyzing tempo drift in recordings they're learning

**Design ethos:** pro-tool utility. One screen, large readouts, glanceable from across a stage, minimal chrome, no accounts, no cloud, no analytics.

---

## 2. Platform target

**Build as a React Native app (Expo)** targeting **iOS and Android**.

Rationale:
- Needs low-latency microphone access and real-time DSP — native audio APIs are required.
- Landscape-locked full-screen UI matches mobile ergonomics (phone mounted on a drum kit).
- Expo is fine *if* the audio library supports raw PCM buffer streaming. If it doesn't, fall back to a bare React Native project. (See spec §2 for library evaluation.)

**Do not build this as:**
- A web app — `getUserMedia` + Web Audio works in a browser but the target use case (mounted on a kit, locked orientation, battery-efficient background audio) is a poor fit. Flag this if the user asks for web.
- An Electron app — desktop is not the use case.
- Flutter — fine technically, but React Native is the default unless the user says otherwise.

**Orientation:** lock to **landscape** (both left and right). The entire UI is designed horizontally.

---

## 3. Screens and navigation flow

The app has **one screen**. There is no tab bar, no stack navigator, no modal routes. Do not introduce React Navigation unless a later feature demands it.

### 3.1 Flow

1. Cold launch → permission check
2. If mic permission not granted → show a minimal in-app prompt explaining why the mic is needed → request OS permission
3. Once granted → main monitor screen, detection auto-starts
4. On subsequent launches with permission already granted → straight to main monitor screen

### 3.2 Main monitor screen (landscape)

Layout, left to right:

**Left column (controls, ~15% width):**
- Circular **power/freeze button** (top) — toggles detection on/off. When frozen, the graph stops scrolling, the BPM readout holds its last value, and audio processing pauses to save battery. Icon: power symbol.
- Circular **clear button** (bottom) — wipes the tempo curve buffer. Labeled "C". Does not change the frozen/running state.
- Vertical **tempo range slider** — sets the expected BPM search band (e.g., 80–160). This is a **dual-thumb range slider**, not a single value. It constrains the detector so it doesn't flip to half-time or double-time. Default range: 60–180 BPM.

**Top-right (readout):**
- **Large BPM number**, split into integer portion and decimal portion rendered smaller (e.g., `116` large, `.03` smaller beside it). Must be readable from across a room. Use a heavy sans-serif, roughly 30% of screen height for the integer.
- Label "BPM" next to it.

**Center (graph):**
- Scrolling **tempo curve** plotting BPM on Y vs. time on X.
- Y-axis labels on the right side showing BPM gridlines (e.g., 100, 120, 140), auto-scaled to fit the currently observed range with reasonable padding.
- X-axis is time, with the **right edge = now** and the curve scrolling leftward as new samples arrive.
- Thin gridlines, no fancy animation. The curve itself is a solid polyline.
- The section of curve within the user's target BPM range (from the slider) can be rendered slightly brighter; outside it, dimmer. Optional; include if trivial.

**Bottom strip:**
- `ZOOM OUT` button (left) and `ZOOM IN` button (right)
- Current zoom window label in the center, e.g. `30 MINUTES`
- Available zoom windows: **2, 3, 5, 7, 10, 15, 20, 30 minutes**. Zoom in/out steps through this list.

### 3.3 Permission-denied state

If the user denies mic permission, show a static message on the main screen explaining the app cannot function without it and a button to open system settings. No other UI is interactive.

---

## 4. Key features and functionality

**In scope for v1:**
- Continuous BPM detection from live microphone input
- Scrolling tempo curve with selectable time window (2–30 min)
- Freeze/resume detection
- Clear the graph
- Adjustable BPM search range via dual-thumb slider
- Landscape-locked, battery-conscious (pause DSP when frozen, avoid unnecessary re-renders)
- Works with in-room audio played on the device itself (the mic picks up the speaker) OR external audio — no special routing needed for v1

**Explicitly out of scope for v1** (do not build these unless asked):
- Session history / persisted recordings
- Export (CSV, image, share sheet)
- Song identification / Shazam integration
- Apple Watch or wearable companion
- Time signatures other than an implicit 4/4 (the detector reports a single tempo; it does not need to know the meter)
- Cloud sync, accounts, auth
- Analytics, crash reporting beyond what Expo provides by default
- Dark/light mode toggle — ship a single dark theme optimized for stage lighting
- Localization — English only
