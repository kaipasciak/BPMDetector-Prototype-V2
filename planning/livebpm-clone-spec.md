# TempoLive — Technical Spec

This is the technical approach for TempoLive. Pair it with `docs/BriefingDocument.md` (product intent, target user, UX) — the briefing answers *what* and *why*; this doc answers *how*.

**Precedence:** if this spec is silent or contradicts the briefing on product intent, the briefing wins — update this doc to reflect the resolution. If this spec contradicts an ADR in `planning/decisions/`, the ADR wins (newer ADRs override older ones).

**Build rule:** implementation must trace to a section here. If the briefing implies something not yet in this spec, update this spec first, then build.

---

## 1. Data model

There is **no persistent user data**. Nothing is written to disk or uploaded. Everything below is in-memory state, lost on app termination by design.

### 1.1 Runtime state (Zustand store or single reducer)

```ts
type TempoSample = {
  timestamp: number;  // ms since epoch
  bpm: number;        // float, 1 decimal place of precision
};

type DetectionSettings = {
  minBpm: number;     // slider lower thumb, default 60
  maxBpm: number;     // slider upper thumb, default 180
};

type ViewSettings = {
  zoomWindowMinutes: 2 | 3 | 5 | 7 | 10 | 15 | 20 | 30;  // default 30
};

type DetectionState = {
  isRunning: boolean;           // false = frozen
  currentBpm: number | null;    // latest detected tempo, null before first lock
  confidence: number;           // 0..1, optional — hide from UI in v1
  samples: TempoSample[];       // rolling buffer, capped at 30 minutes
};
```

### 1.2 Persisted state (minimal)

The **only** thing that survives app restart is the user's last-used settings, stored via `AsyncStorage` (or `expo-secure-store`, either is fine — there's nothing sensitive):

```ts
type PersistedPrefs = {
  minBpm: number;
  maxBpm: number;
  zoomWindowMinutes: number;
};
```

Load on mount, save on change (debounced ~500ms).

### 1.3 Buffer management

The `samples` array is the hot path. Cap it at `30 min × 60 s × sampleRate` where `sampleRate` is how often the detector emits a tempo estimate (target: **~4 Hz**, i.e., 4 samples/sec → ~7,200 samples max). Use a circular buffer or periodic trim — do **not** let it grow unbounded.

---

## 2. Audio capture

The critical dependency. You need **raw PCM samples streamed from the mic**, not a file recording. Evaluate libraries in this order:

1. **`react-native-audio-api`** (software-mansion) — modern Web Audio-style API for RN, supports real-time PCM streams. Preferred if compatible with current Expo SDK.
2. **`@siteed/expo-audio-studio`** — Expo-compatible, explicitly supports real-time audio streams.
3. **`react-native-live-audio-stream`** — older, works, requires bare workflow.

**Target sample rate:** 44.1 kHz or 48 kHz, mono, 16-bit PCM.
**Target buffer size:** 1024 or 2048 samples per callback (≈23–46 ms latency at 44.1 kHz).

If the chosen library requires bare React Native (ejecting from Expo managed), do that — audio is non-negotiable here. **Record an ADR** for the chosen library and the eject decision.

---

## 3. DSP / beat detection

**Do not roll your own FFT.** Use one of:

- **`fft.js`** (pure JS, fast enough for 2048-point FFT at 4 Hz update rate) — preferred for simplicity
- **`dsp.js`** — older but functional
- A native module if JS-side FFT can't keep up on lower-end Android devices (profile first; probably unnecessary)

### 3.1 Pipeline

1. **Onset detection:** compute spectral flux per frame — for each FFT frame, sum positive differences in magnitude vs. the previous frame across bins. Focus on low-to-mid frequency bins (roughly 20–200 Hz) where drum hits live.
2. **Autocorrelation** of the onset envelope over a 4–8 second window to find the dominant periodicity.
3. **Convert lag to BPM:** `bpm = 60 / (lag_seconds)`. Only accept peaks whose implied BPM falls within `[minBpm, maxBpm]` from the slider. This is what the slider is *for* — it kills half/double-time ambiguity.
4. **Sub-bin interpolation:** parabolic interpolation around the autocorrelation peak to get fractional BPM resolution (the `.03` in `116.03`).
5. **Smoothing:** exponential moving average on the BPM output, α ≈ 0.2, so the readout doesn't jitter.
6. **Emit** a `TempoSample` ~4 times per second.

This is a well-known pipeline; if you're unsure, search for "spectral flux autocorrelation tempo estimation" before implementing. **Record an ADR** if you deviate from these parameters (window sizes, α, sample rate, frequency band).

---

## 4. UI libraries

- **Graph:** `react-native-skia` (preferred — 60fps polyline rendering is trivial) or `react-native-svg` (simpler but slower on long paths). Do **not** use a charting library like Victory or Recharts — too heavy, too opinionated for a scrolling real-time plot. **Record an ADR** for the choice between Skia and SVG.
- **Slider:** `@react-native-community/slider` does not support dual thumbs. Use `@miblanchard/react-native-slider` or `rn-range-slider`.
- **Icons:** `@expo/vector-icons` is fine.
- **State:** Zustand or plain `useReducer` + Context. Don't pull in Redux.

---

## 5. Permissions

- iOS: `NSMicrophoneUsageDescription` in `Info.plist` — copy: *"TempoLive analyzes live audio from the microphone to detect the tempo of music being played. No audio is recorded or transmitted."*
- Android: `RECORD_AUDIO` permission, requested at runtime.

---

## 6. Network and privacy

**No external services or network calls.** The app is fully offline. The privacy answer on the app store listing should literally be "no data collected." Do not add analytics, crash reporting beyond Expo defaults, or any telemetry.

---

## 7. Build order

Each step has a **Verify** line (what to check before moving on) and a **Test** line (the corresponding automated test, or `manual` if hardware/feel-dependent). Tick the checkbox when both verification has passed and the test (if any) is green. Steps must be done in order — later steps assume earlier ones work.

- [ ] **1. Scaffold + permissions.** Expo app, landscape lock, iOS `NSMicrophoneUsageDescription`, Android `RECORD_AUDIO`, runtime permission request flow.
  - Verify: app launches in landscape on iOS and Android; permission prompt appears on first run; denial path shows a clear, non-blocking message.
  - Test: `permissions.test.js` — mock grant/deny, assert UI reflects each state.

- [ ] **2. Raw PCM streaming.** Stream mic samples (44.1/48 kHz mono, 1024–2048 buffer) and log RMS per callback.
  - Verify: **on a real device** — RMS log responds to claps/voice. Simulators don't count.
  - Test: `manual` (hardware-dependent). This step is gated on the device check; do not proceed without it.

- [ ] **3. Static UI shell with fake data.** Readout, graph placeholder, controls, slider, zoom buttons. Drive the readout and graph from a synthetic 110–130 BPM sine wave at the target ~4 Hz emit rate.
  - Verify: graph scrolls smoothly (no visible jank) on the lowest-spec target device; all controls render correctly at the smallest and largest target screen sizes.
  - Test: `ui-shell.test.js` — snapshot the layout; render with the fake feed and assert the readout updates.

- [ ] **4. Persisted prefs.** Load `PersistedPrefs` on mount, save on change with ~500ms debounce, via AsyncStorage.
  - Verify: change slider/zoom, force-quit the app, relaunch — values restored.
  - Test: `persisted-prefs.test.js` — mock AsyncStorage; assert load-on-mount, debounced save, and that rapid changes coalesce into one write.

- [ ] **5. DSP pipeline.** Spectral flux → autocorrelation (4–8 s window) → range clamp via `[minBpm, maxBpm]` → parabolic interpolation → EMA (α≈0.2) → emit `TempoSample` ~4 Hz.
  - Verify: feed metronome clips at 90, 120, 160 BPM; output should lock within 4 seconds and stay within ±0.5 BPM of truth.
  - Test: `tempo-pipeline.test.js` — fixture audio at known BPMs in `tests/fixtures/audio/` (metronome at 90/120/160; one commercial track with confirmed tempo). Assert detected BPM matches truth within tolerance, and that the slider range correctly resolves a half-time ambiguity case.

- [ ] **6. Detector → store → UI.** Wire the real detector output into the store and replace the fake feed. Tune smoothing/update rate until the readout feels responsive but stable.
  - Verify: live mic input produces a steady readout on a real device; switching tempos (e.g., metronome 100 → 130) re-locks within ~4 seconds.
  - Test: `detector-store.test.js` — feed a synthetic `TempoSample` stream into the store; assert `currentBpm` updates, `samples` buffer trims at the 30-min cap, and UI re-renders only on relevant slices.

- [ ] **7. Controls.** Freeze (pause `isRunning`), clear (reset `samples`), zoom (cycle `zoomWindowMinutes`), slider-driven `[minBpm, maxBpm]` clamping that immediately re-filters the autocorrelation peak selection.
  - Verify: freeze pauses readout *and* graph scroll; clear empties the curve without restarting detection; changing the slider while running visibly kills a wrong-octave lock.
  - Test: `controls.test.js` — interaction tests for each control; assert the store mutation and that the detector respects the new range on the next emit.

- [ ] **8. Polish.** Graph Y-axis auto-scaling, performance pass (Skia/SVG redraw must not trigger full React re-renders), battery check during a sustained 30-min run.
  - Verify: graph Y-range adapts smoothly without visible "snap"; React DevTools shows the graph subtree re-rendering independently; battery drain over 30 min is in line with comparable mic-using apps.
  - Test: `manual` for battery and feel; `graph-render.test.js` — assert that pushing a new `TempoSample` does not re-render the readout component (use a render-count spy).

---

## 8. Open questions

- **Bundle ID** — suggest `com.tempolive.app` or similar. *(Not yet answered — confirm before publishing.)*
- **Full-screen readout mode** — should tapping the BPM number hide controls and enlarge the readout? The original liveBPM doesn't do this but it's a common ask. *(Not yet answered — ask before building.)*
- **Monetization** — free, paid, IAP? Affects what scaffolding to include. *(Not yet answered — default: none until confirmed.)*
