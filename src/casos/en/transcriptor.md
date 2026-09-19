## The context

As a medical and legal interpreter I have spent more than 5,000 hours on the phone between healthcare staff, lawyers and patients. The hard part is almost never the vocabulary: it's the numbers. A date of birth, a dose or a case number, said quickly and only once.

## What I built

A Python script that listens to the call audio and puts it on screen within seconds:

- The call platform's audio is routed into a **Voicemeeter** virtual cable, so the tool hears exactly what I hear without touching the client's software.
- **sounddevice** reads half-second blocks at 48 kHz; a linear interpolation in NumPy brings them down to the 16 kHz Whisper expects, with no extra dependencies.
- **faster-whisper** (CTranslate2) transcribes each block with an int8-quantized model on CPU, with voice-activity filtering so silences are never printed.
- Each fragment is printed with its timestamp. That's it: no windows, no cloud.

## Why local

In medical and legal interpreting, confidentiality is not negotiable. Everything runs on the interpreter's computer: the audio never leaves the machine, and no accounts or third-party services are involved.

## The trade-off the demo shows

Block size decides everything. Short blocks print almost in real time, but Whisper sees less context: sentences arrive broken up and accuracy drops. Long blocks understand more, but make you wait. The demo above replays an invented call with different block sizes so you can see the difference in latency and in split sentences.

## Next steps

Overlapping windows so words aren't cut at block boundaries, and automatic highlighting of numbers, dates and doses, which is exactly what helps an interpreter most.
