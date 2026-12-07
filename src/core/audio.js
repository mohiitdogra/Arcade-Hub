import { getArcadeData, getCurrentUser } from './storage.js';

let audioCtx = null;
let bgmInterval = null;
let audioUnlockWired = false;

export function getAudioContext() {
    return audioCtx;
}

export function initAudio() {
    if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    if (!audioUnlockWired) {
        audioUnlockWired = true;
        document.addEventListener('pointerdown', () => {
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume().catch(() => {});
            }
        }, { passive: true });
    }
    return audioCtx;
}

export function playMusic() {
    const data = getArcadeData();
    const settings = data.settings || { music: true, sfx: true };
    if (!settings.music || !getCurrentUser()) return;

    initAudio();
    if (bgmInterval) return;

    let noteIdx = 0;
    const melody = [
        { f: 261.63, d: 0.5 }, { f: 329.63, d: 0.5 },
        { f: 392.00, d: 0.5 }, { f: 523.25, d: 0.5 },
        { f: 392.00, d: 0.5 }, { f: 329.63, d: 0.5 }
    ];

    const playNextNote = () => {
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
            return;
        }
        const note = melody[noteIdx % melody.length];
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.value = note.f;

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + note.d);

        osc.start(now);
        osc.stop(now + note.d);
        noteIdx++;
    };

    playNextNote();
    bgmInterval = setInterval(playNextNote, 500);
}

export function stopMusic() {
    if (bgmInterval) {
        clearInterval(bgmInterval);
        bgmInterval = null;
    }
}

/**
 * Play a short synth tone if SFX is enabled in user settings.
 */
export function playTone({ freq = 440, endFreq = null, duration = 0.1, type = 'sine', volume = 0.1 } = {}) {
    const data = getArcadeData();
    if (!data.settings?.sfx) return;
    const ctx = initAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
}
