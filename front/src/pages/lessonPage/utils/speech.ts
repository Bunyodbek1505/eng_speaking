/**
 * Browser-native Text-to-Speech helper.
 * Handles Chrome bugs (long-utterance freeze, voices not loaded, autoplay).
 * Speech Recognition (STT) is managed imperatively in useLessonPage.
 */

let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;
// Whether TTS audio context has been unlocked via a user gesture
let ttsUnlocked = false;

/**
 * Wait for speechSynthesis voices to load (max 3 s).
 * Chrome lazily loads them; the first call to getVoices() often returns [].
 */
function ensureVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve([]);

  const voices = synth.getVoices();
  if (voices.length > 0) {
    voicesLoaded = true;
    return Promise.resolve(voices);
  }

  if (voicesLoaded) return Promise.resolve(voices);

  return new Promise((resolve) => {
    const onVoices = () => {
      voicesLoaded = true;
      synth.removeEventListener('voiceschanged', onVoices);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', onVoices);
    // Timeout in case event never fires
    setTimeout(() => {
      synth.removeEventListener('voiceschanged', onVoices);
      voicesLoaded = true;
      resolve(synth.getVoices());
    }, 3000);
  });
}

/** Pick the best English voice available. */
async function pickVoice(lang: string): Promise<SpeechSynthesisVoice | null> {
  if (cachedVoice) return cachedVoice;
  const voices = await ensureVoices();
  if (voices.length === 0) return null;

  // Preferred: Google US English, or any en-US voice, or any English voice
  const preferred = [
    (v: SpeechSynthesisVoice) => v.name.includes('Google US English'),
    (v: SpeechSynthesisVoice) => v.lang === lang && v.localService === false,
    (v: SpeechSynthesisVoice) => v.lang === lang,
    (v: SpeechSynthesisVoice) => v.lang.startsWith('en'),
  ];

  for (const pred of preferred) {
    const found = voices.find(pred);
    if (found) {
      cachedVoice = found;
      return found;
    }
  }
  cachedVoice = voices[0];
  return voices[0];
}

/**
 * Split text into sentence-sized chunks so Chrome doesn't freeze
 * on long utterances (known Chromium bug: utterances >~200 chars stall).
 */
function splitIntoChunks(text: string, maxLen = 180): string[] {
  // Split on sentence boundaries
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const chunks: string[] = [];
  let buf = '';

  for (const s of sentences) {
    if ((buf + s).length > maxLen && buf) {
      chunks.push(buf.trim());
      buf = '';
    }
    buf += s;
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}

/** Chrome workaround: pause/resume keeps the synth alive on long utterances. */
let keepAliveTimer: ReturnType<typeof setInterval> | null = null;

function startKeepAlive() {
  stopKeepAlive();
  const synth = window.speechSynthesis;
  keepAliveTimer = setInterval(() => {
    if (synth.speaking && !synth.paused) {
      synth.pause();
      synth.resume();
    }
  }, 5000);
}

function stopKeepAlive() {
  if (keepAliveTimer !== null) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

/** Speak a single chunk and return a promise that resolves when done. */
function speakChunk(
  text: string,
  voice: SpeechSynthesisVoice | null,
  lang: string,
  rate: number,
): Promise<void> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    if (!synth || !text.trim()) {
      resolve();
      return;
    }

    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = lang;
    utt.rate = rate;
    utt.pitch = 1;
    utt.volume = 1;
    if (voice) utt.voice = voice;

    utt.onend = () => resolve();
    utt.onerror = (e) => {
      console.warn('[TTS] chunk error:', e.error, text.slice(0, 40));
      resolve();
    };

    synth.speak(utt);
  });
}

/**
 * Speak the given text aloud using browser TTS.
 * Handles: voice selection, Chrome long-utterance bug, emoji stripping.
 */
export async function speakText(text: string, lang = 'en-US', rate = 1.0): Promise<void> {
  const synth = window.speechSynthesis;
  if (!synth) {
    console.warn('[TTS] speechSynthesis not available');
    return;
  }

  // Cancel any ongoing speech first
  synth.cancel();

  // Strip emoji markers the AI uses in replies
  const clean = text
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/\*+/g, '') // strip markdown bold/italic
    .trim();

  if (!clean) return;

  const voice = await pickVoice(lang);

  const chunks = splitIntoChunks(clean);
  startKeepAlive();

  try {
    for (const chunk of chunks) {
      // Abort if speech was cancelled externally
      if (!window.speechSynthesis) break;
      await speakChunk(chunk, voice, lang, rate);
    }
  } finally {
    stopKeepAlive();
  }
}

/** Cancel any ongoing speech immediately. */
export function cancelSpeech(): void {
  stopKeepAlive();
  window.speechSynthesis?.cancel();
}

/**
 * MUST be called synchronously inside a user gesture (e.g. button click).
 * Speaks a silent utterance to unlock the mobile audio context so that
 * subsequent speakText() calls work even from async/promise chains.
 */
export function unlockTTS(): void {
  if (ttsUnlocked) return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  try {
    const utt = new SpeechSynthesisUtterance('');
    utt.volume = 0;
    utt.onend = () => {
      ttsUnlocked = true;
    };
    utt.onerror = () => {
      ttsUnlocked = true;
    };
    synth.speak(utt);
    ttsUnlocked = true;
  } catch {
    ttsUnlocked = true;
  }
}

/**
 * Pre-warm voices on page load so they're ready when needed.
 * Call this once from a top-level effect or module scope.
 */
export function preloadVoices(): void {
  ensureVoices().then((v) => {
    if (v.length > 0) {
      console.info(`[TTS] ${v.length} voices loaded`);
    }
  });
}

/**
 * Request microphone permission explicitly.
 * Call this synchronously from a user gesture to avoid browser blocking.
 * Returns true if permission granted, false otherwise.
 */
export async function requestMicrophonePermission(): Promise<boolean> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Got permission - stop all tracks immediately
    stream.getTracks().forEach(track => track.stop());
    console.info('[Microphone] Permission granted');
    return true;
  } catch (error) {
    console.error('[Microphone] Permission denied or error:', error);
    return false;
  }
}

/**
 * Check if microphone permission is already granted.
 */
export async function checkMicrophonePermission(): Promise<'granted' | 'denied' | 'prompt'> {
  if (!navigator.permissions) return 'prompt';
  try {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return result.state as 'granted' | 'denied' | 'prompt';
  } catch {
    return 'prompt';
  }
}
