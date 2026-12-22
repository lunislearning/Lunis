"""Offline neural read-aloud for Lunis.

Uses Piper (https://github.com/OHF-Voice/piper1-gpl), a small neural text-to-speech
engine that runs on the CPU with no internet. Voices are .onnx files placed in
<install>/voices/<lang>/ (for example voices/en/en_US-lessac-medium.onnx with its
.onnx.json beside it). If Piper or a voice is missing, available() is False and the
app falls back to the device's built-in voice, so nothing breaks.

Each spoken sentence is cached on disk by a hash of (voice, text): quiz questions and
feedback are read many times by many students, so most requests cost one file read.
Only one synthesis runs at a time so a classroom can't swamp a small server PC.
"""
import glob, hashlib, io, os, threading, wave

_LOCK = threading.Lock()
_VOICES = {}          # lang -> loaded PiperVoice
_PATHS = {}           # lang -> .onnx path
_MAX_CHARS = 700


def _setup(base, data):
    global VOICE_DIR, CACHE_DIR
    VOICE_DIR = os.path.join(base, "voices")
    CACHE_DIR = os.path.join(data, "tts_cache")
    _PATHS.clear()
    for lang_dir in glob.glob(os.path.join(VOICE_DIR, "*")):
        models = sorted(glob.glob(os.path.join(lang_dir, "*.onnx")))
        if models:
            _PATHS[os.path.basename(lang_dir).lower()] = models[0]


def _piper_ok():
    try:
        import piper  # noqa: F401
        return True
    except Exception:
        return False


_PIPER = None


def available(lang):
    global _PIPER
    if _PIPER is None:
        _PIPER = _piper_ok()
    return bool(_PIPER) and (lang or "en").lower() in _PATHS


def status():
    return {lang: available(lang) for lang in _PATHS} if _PATHS else {}


def _voice(lang):
    v = _VOICES.get(lang)
    if v is None:
        from piper import PiperVoice
        v = _VOICES[lang] = PiperVoice.load(_PATHS[lang])
    return v


def speak_wav(text, lang):
    """Return WAV bytes for text, or None when no voice is available."""
    lang = (lang or "en").lower()
    text = " ".join((text or "").split())[:_MAX_CHARS]
    if not text or not available(lang):
        return None
    key = hashlib.sha1((os.path.basename(_PATHS[lang]) + "\n" + text).encode("utf-8")).hexdigest()
    path = os.path.join(CACHE_DIR, key[:2], key + ".wav")
    if os.path.exists(path):
        with open(path, "rb") as f:
            return f.read()
    with _LOCK:
        if os.path.exists(path):  # another request made it while we waited
            with open(path, "rb") as f:
                return f.read()
        voice = _voice(lang)
        buf = io.BytesIO()
        with wave.open(buf, "wb") as wf:
            if hasattr(voice, "synthesize_wav"):     # piper-tts 1.3+
                voice.synthesize_wav(text, wf)
            else:                                    # piper-tts 1.2
                voice.synthesize(text, wf)
        data = buf.getvalue()
        os.makedirs(os.path.dirname(path), exist_ok=True)
        tmp = path + ".tmp"
        with open(tmp, "wb") as f:
            f.write(data)
        os.replace(tmp, path)
        return data
