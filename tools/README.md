# Listening texts: how to add one

Rules the user set:
- Each text sits in a CEFR level (A1–C1) that the user names, as connected paragraphs (not sentence cards), with an Arabic translation per sentence and comprehension questions.
- Remove timestamps, filler words (uh, um), repeated words and ads (memberships, "link down below", podcast plugs); keep the rest.
- Each text gets a card image drawn as SVG (`img/<id>.svg`) plus a JPG copy for the lock screen (`img/<id>.jpg`).
- Audio: an MP3 per text (`audio/<id>.mp3`) so it plays with the screen locked, American accent, an expressive Kokoro voice
  picked **at random** from the list in `gen_kokoro.py` for each new text. The chosen voice is stored in the text's `voice` field.

Generate: `python3 tools/gen_kokoro.py <id> <module>` where the module's `build()` returns the text
(`{id, lv, tp, img, en, ar, s:[[en, ar(, 1 = new paragraph)]], q:[[question, [options], answer index]]}`).
Kokoro files: `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub releases (model-files-v1.0); `pip install kokoro-onnx soundfile`.
