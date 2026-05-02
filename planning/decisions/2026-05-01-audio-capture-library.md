# ADR-0001: Use react-native-audio-api for raw PCM mic streaming

- **Status:** Accepted
- **Date:** 2026-05-01
- **Deciders:** Kai Pasciak
- **Related:** `planning/livebpm-clone-spec.md` §2 (Audio capture), §7 step 2

## Context

Step 2 of the build order requires streaming raw PCM samples from the microphone (44.1/48 kHz mono, 1024–2048 sample buffers) so the DSP pipeline in step 5 can compute spectral flux on each frame. The default `expo-audio` package already in our `package.json` is built for playback and file-based recording — it does not expose a per-buffer PCM callback, so it cannot drive a real-time tempo detector.

We are on Expo SDK 54 / React Native 0.81.5 with the managed workflow. Whatever library we pick locks in:
- Whether we stay on the managed workflow (EAS dev builds) or eject to bare RN.
- The shape of the audio callback API the DSP code in step 5 will be written against.
- Platform parity (we ship iOS + Android from one codebase).

## Decision

We will use **`react-native-audio-api`** (Software Mansion) for raw PCM capture, consumed through its Expo config plugin in a custom dev client. We will **not** eject from the Expo managed workflow.

## Alternatives considered

- **`react-native-audio-api` (Software Mansion):** Web Audio-style API with `AudioContext` / `MediaStreamAudioSourceNode` / `AudioWorkletNode`-equivalent processing graph. Ships an Expo config plugin, so it works in the managed workflow via a custom dev client. **Chosen** because (a) the Web Audio model maps cleanly onto the FFT → onset → autocorrelation pipeline in spec §3, (b) Software Mansion's track record on Reanimated and Gesture Handler gives us confidence in long-term maintenance, and (c) it avoids ejecting.

- **`@siteed/expo-audio-studio`:** Expo-first package with explicit real-time PCM stream support and a simpler callback-per-buffer API. Rejected because its processing model is recorder-shaped (start/stop/onAudioData) rather than graph-shaped — fine for capture, but means we'd hand-roll the framing and windowing that `react-native-audio-api` gives us as nodes. Kept as the fallback if `react-native-audio-api` turns out to be incompatible with SDK 54 / RN 0.81 in practice.

- **`react-native-live-audio-stream`:** Older, callback-based PCM streaming. Rejected because it requires the bare workflow, which forces an eject we don't otherwise need, and it's no longer actively maintained.

## Consequences

- **Positive:**
  - Stay in the Expo managed workflow; OTA updates and EAS Build keep working.
  - Web Audio idioms (AudioContext, sample rate, buffer size) translate directly into the DSP code, so step 5 can prototype against the same mental model used in browser-based tempo detectors.
  - Software Mansion's release cadence tracks RN closely, which lowers the risk of getting stranded on an old SDK.

- **Negative:**
  - Requires a custom dev client (`eas build --profile development`) to test on device — Expo Go alone won't load the native module.
  - We're betting on a relatively young library; if it has a bug in the audio worklet path on Android, we have limited fallback options without ejecting.
  - Adds the config-plugin step to onboarding docs.

- **Neutral / follow-ups:**
  - Verify on a real iOS and Android device during step 2 that the library actually produces a callback at the target buffer size and sample rate. If it can't, supersede this ADR with a switch to `@siteed/expo-audio-studio`.
  - Update spec §2 to name the chosen library once this ADR moves to Accepted.
  - No eject ADR is needed unless step 2 verification fails.

## Notes

- `react-native-audio-api` docs: https://docs.swmansion.com/react-native-audio-api/
- The spec lists the same library as the first preference; this ADR records *why* and the fallback path, not a deviation.
