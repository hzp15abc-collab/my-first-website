# Word Planet W12 — bundled English pronunciations

These are newly synthesized English vocabulary clips, generated locally with Piper TTS. They are not downloaded dictionary recordings, not browser/system voice speech, and not a recording of a user. No account, remote inference, API key, or personal information is used or embedded.

## Sources and permissions

- Piper release 2023.11.14-2 (MIT; engine used only at generation time): https://github.com/rhasspy/piper/releases/tag/2023.11.14-2
- US-English female LJSpeech medium model (Bryce Beattie, trained from scratch; the trainer explicitly identifies the voice as public domain): https://brycebeattie.com/files/tts/
- Model repository (MIT metadata) and individual model card: https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD
- LJSpeech dataset (public-domain text and LibriVox recordings): https://keithito.com/LJ-Speech-Dataset/
- Audio inference engine, phonemizer and model binaries are not redistributed in the game. Only newly generated word audio files plus metadata are distributed.

Model file: https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx
Model SHA-256: 6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22
Model config SHA-256: 141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860
Piper release archive SHA-256: a50cb45f355b7af1f6d758c1b360717877ba0a398cc8cbe6d2a7a3a26e225992
Executable SHA-256: 12672a94ca6716e5a8f335cfa68bf43bd9a33284960e3f9d16b85090bf7aab6b

## Generation and QA

- All 250 approved display words were passed verbatim to the US-English Piper phonemizer and LJSpeech voice; 1.08 length multiplier for measured slower speech.
- Audio is downsampled to 16 kHz mono, peak-normalized with bounded gain, with slight edge fades (no phoneme trimming), 160 ms silence guard on each side, and encoded into 25 MP3 sprites, 10 words each, with a gapless metadata header. Manifest contains exact PCM-boundary offsets and decoded file durations.
- Imported Cantonese dishes (Bok choy, Choy sum, Siu mai, Char siu, Char siu buns, Wonton noodles) use English loanword approximations. The actual phonemizer's output is recorded for these in the manifest. This is not a Cantonese language lesson, and these loanword pronunciations have not been verified by a human listener. No dictionary recording is reused.
- Technical QA decodes every MP3, checks all 250 exact catalog IDs/texts, non-silence, headroom, guard silence and decoded waveform correlation relative to the generated PCM. Technical QA does not imply human listening or actual iPhone Safari playback has been verified.

MIT engine/model sources acknowledged; no endorsement implied.
