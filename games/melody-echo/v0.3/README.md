# ME-03 — Music pack and local content workflow

Status: playtest only. Built-in Daydream (96 BPM), Sunset Café (84 BPM), Neon Steps (116 BPM), Morning Tide (72 BPM) are original synthesized demo tracks, not recordings from the Epidemic library. Each provides Easy (4 pads, 6 notes) and Hard (6 pads, 8 notes). Daydream retains prior chart IDs and backing arrangement; scoring and local mastery semantics remain unchanged. The three new tracks have their own tempo, accompaniment, lead timbre, note offsets and durations.

## Local real-song testing

1. Prepare a rights-cleared instrumental backing recording or isolated backing mix, with a seamless 8-beat loop in 4/4 at 60–140 BPM. Use a source with no lead melody competing with the pad notes.
2. Identify a corresponding monophonic 6–8-note phrase, including exact MIDI pitches, onsets and durations relative to that loop. Author 4 or 6 pad pitches. Do not substitute wrong pitches merely to fit the pad count.
3. Export schema v1 JSON (see example-chart.json). The included example is a synthetic reference; it will not magically match arbitrary backing audio.
4. On the public playtest page, expand Import your own song, select the chart and audio, and load. The audio is decoded in memory locally and not uploaded or persisted. Only score/XP and accessibility preferences use localStorage. A refresh clears the imported song. Up to one local track at a time.
5. Play and check key, timing, loop joins, loudness, note mapping and final musical reward by ear. Imported charts have one authored difficulty, determined by pad count. No automatic source separation or audio transcription is performed in the browser.

## Level Editor adapter

`node generate-chart.mjs example-analysis.json chart.json`

The adapter expects analyzed lead notes with MIDI pitch, onsetBeat, durationBeat and confidence in [0,1], within the selected eight-beat loop; authored pad pitches; track/segment IDs; BPM; loop start in full-source seconds. It selects a contiguous valid phrase of the requested length with the highest mean confidence (earliest on tie), rejects unsuitable inputs, preserves exact timing/pitch, and creates progressive round lengths. It is a reusable export adapter, not integrated into the existing Level Editor. An editor should surface suggested phrase, allow manual adjustment, export the backing and chart together, and require musical QA and rights approval. Separate analysis and source separation remain upstream.

## Acceptance checks

- 4 built-in tracks, 8 charts; each has unique mastery ID.
- Validate chart identity, tempo, 4/6 pads, 6–8 non-overlapping monophonic notes, 3–5 rounds, 8-beat bounds and audio duration.
- Browser audio and local importer require hands-on device playtest; static checks are not a substitute.
- No licensed recordings, source stems, or proprietary manifest contents are published in this repository.
- Public publishing of real-song assets requires verification of interactive game, distribution and edit rights; local user testing does not establish those rights.

## Non-goals

No new scoring model, new gameplay rules, account backend, automatic audio extraction, production mastering, or editor deployment in this iteration.
