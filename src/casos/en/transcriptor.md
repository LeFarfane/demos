## The context

Eduardo Farfán, FarfanLab's founder, has spent more than 5,000 hours on the phone as a medical and legal interpreter between healthcare providers, attorneys and patients. The hard part is almost never the terminology: it is the figures. A date of birth, a dose or a case number, said quickly and only once.

## What we built

A Python script that listens to the call audio and puts it on screen within seconds:

- The audio from the calling platform is routed into a **Voicemeeter** virtual cable, so the tool hears exactly what the interpreter hears without touching the client's software.
- **sounddevice** reads half-second blocks at 48 kHz; a linear interpolation in NumPy downsamples them to the 16 kHz Whisper expects, with no additional dependencies.
- **faster-whisper** (CTranslate2) transcribes each block with an int8-quantized model on CPU, with voice-activity detection so silence is never printed.
- Each fragment is printed with its timestamp. Nothing more: no windows, no cloud.

## Why it runs locally

In medical and legal interpreting, confidentiality is not negotiable. Everything runs on the interpreter's own machine: the audio never leaves it, and no accounts or third-party services are involved.

## The trade-off the demo shows

Block size governs everything. Short blocks print almost in real time, but Whisper sees less context: sentences arrive split and accuracy drops. Longer blocks understand more, but they make you wait. The demo above replays an invented call at different block sizes so the difference shows up in both latency and split sentences.

## Next steps

Overlapping windows so words are not cut at block boundaries, and automatic highlighting of figures, dates and doses, which is exactly what helps an interpreter most.
