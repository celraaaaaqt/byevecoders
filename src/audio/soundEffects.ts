let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
let soundEffectsMuted = false;
let fuseSource: AudioBufferSourceNode | null = null;
let fuseGain: GainNode | null = null;
let fireworksAudioBuffer: AudioBuffer | null = null;
let fireworksAudioBufferPromise: Promise<AudioBuffer> | null = null;
let autoplayBlocked = false;

const FIREWORKS_AUDIO_URL =
  `${import.meta.env.BASE_URL}audio/dragon-studio-fireworks-07-419025.mp3`;
const FIREWORKS_AUDIO_PLAYBACK_RATE = 1.6;

function getMasterGain(context: AudioContext) {
  if (masterGain === null) {
    masterGain = context.createGain();
    masterGain.gain.value = soundEffectsMuted ? 0 : 1;
    masterGain.connect(context.destination);
  }

  return masterGain;
}

function getAudioContext() {
  if (audioContext === null) {
    audioContext = new AudioContext();
    getMasterGain(audioContext);
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        if (!autoplayBlocked) {
          console.info(
            "Sound effects will start after the first user interaction.",
          );
          autoplayBlocked = true;
        }
        return;
      }
      console.error("Unable to start sound effects:", error);
    });
  } else if (audioContext.state === "running") {
    autoplayBlocked = false;
  }
  return audioContext;
}

function createNoiseBuffer(context: AudioContext, duration: number) {
  const buffer = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * duration),
    context.sampleRate,
  );
  const samples = buffer.getChannelData(0);

  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }

  return buffer;
}

function loadFireworksAudio(context: AudioContext): Promise<AudioBuffer> {
  if (fireworksAudioBuffer !== null) {
    return Promise.resolve(fireworksAudioBuffer);
  }
  if (fireworksAudioBufferPromise !== null) {
    return fireworksAudioBufferPromise;
  }

  const request = fetch(FIREWORKS_AUDIO_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(
          `Unable to load fireworks audio (${response.status}).`,
        );
      }
      return response.arrayBuffer();
    })
    .then((audioData) => context.decodeAudioData(audioData))
    .then((buffer) => {
      fireworksAudioBuffer = buffer;
      return buffer;
    })
    .catch((error: unknown) => {
      fireworksAudioBufferPromise = null;
      throw error;
    });

  fireworksAudioBufferPromise = request;
  return request;
}

export function prepareSoundEffects() {
  const context = getAudioContext();
  void loadFireworksAudio(context).catch((error: unknown) => {
    console.error("Unable to load fireworks audio:", error);
  });
}

export function setSoundEffectsMuted(muted: boolean) {
  soundEffectsMuted = muted;
  if (audioContext === null || masterGain === null) return;

  const now = audioContext.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(muted ? 0 : 1, now, 0.015);
}

export function startFuseSound() {
  if (fuseSource !== null) return;

  const context = getAudioContext();
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const now = context.currentTime;

  source.buffer = createNoiseBuffer(context, 1);
  source.loop = true;
  filter.type = "highpass";
  filter.frequency.value = 900;
  gain.gain.setValueAtTime(0.025, now);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(getMasterGain(context));
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
    if (fuseSource === source) {
      fuseSource = null;
      fuseGain = null;
    }
  };
  source.start(now);
  fuseSource = source;
  fuseGain = gain;
}

function stopFuseSound(context: AudioContext) {
  if (fuseSource === null || fuseGain === null) return;

  const source = fuseSource;
  const gain = fuseGain;
  const now = context.currentTime;

  fuseSource = null;
  fuseGain = null;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(0, now, 0.04);
  source.stop(now + 0.18);
}

export function playExplosionSound() {
  const context = getAudioContext();
  stopFuseSound(context);

  const now = context.currentTime;
  const crack = context.createBufferSource();
  const crackFilter = context.createBiquadFilter();
  const crackGain = context.createGain();
  const blast = context.createBufferSource();
  const blastFilter = context.createBiquadFilter();
  const blastGain = context.createGain();
  const rumble = context.createOscillator();
  const rumbleGain = context.createGain();

  crack.buffer = createNoiseBuffer(context, 0.09);
  crackFilter.type = "highpass";
  crackFilter.frequency.value = 1800;
  crackGain.gain.setValueAtTime(0.26, now);
  crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
  crack.connect(crackFilter);
  crackFilter.connect(crackGain);
  crackGain.connect(getMasterGain(context));

  blast.buffer = createNoiseBuffer(context, 1.05);
  blastFilter.type = "lowpass";
  blastFilter.frequency.setValueAtTime(1200, now);
  blastFilter.frequency.exponentialRampToValueAtTime(110, now + 1);
  blastGain.gain.setValueAtTime(0.34, now);
  blastGain.gain.exponentialRampToValueAtTime(0.001, now + 1.02);
  blast.connect(blastFilter);
  blastFilter.connect(blastGain);
  blastGain.connect(getMasterGain(context));

  rumble.type = "sine";
  rumble.frequency.setValueAtTime(125, now);
  rumble.frequency.exponentialRampToValueAtTime(30, now + 0.7);
  rumbleGain.gain.setValueAtTime(0.35, now);
  rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
  rumble.connect(rumbleGain);
  rumbleGain.connect(getMasterGain(context));

  crack.onended = () => {
    crack.disconnect();
    crackFilter.disconnect();
    crackGain.disconnect();
  };
  blast.onended = () => {
    blast.disconnect();
    blastFilter.disconnect();
    blastGain.disconnect();
  };
  rumble.onended = () => {
    rumble.disconnect();
    rumbleGain.disconnect();
  };

  crack.start(now);
  crack.stop(now + 0.09);
  blast.start(now);
  blast.stop(now + 1.05);
  rumble.start(now);
  rumble.stop(now + 0.86);
}

export function playFireworksSound(launchElapsedSeconds = 0) {
  if (audioContext === null) return false;
  if (soundEffectsMuted) return true;

  const context = audioContext;
  if (context.state !== "running") return false;
  const buffer = fireworksAudioBuffer;
  if (buffer === null) return false;

  const audioOffset = Math.min(
    launchElapsedSeconds * FIREWORKS_AUDIO_PLAYBACK_RATE,
    buffer.duration,
  );
  if (audioOffset >= buffer.duration) return true;

  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.playbackRate.value = FIREWORKS_AUDIO_PLAYBACK_RATE;
  gain.gain.value = 0.3;
  source.connect(gain);
  gain.connect(getMasterGain(context));
  source.onended = () => {
    source.disconnect();
    gain.disconnect();
  };
  source.start(context.currentTime, audioOffset);
  return true;
}

export function playSparkleSounds() {
  const context = getAudioContext();
  const explosionTime = context.currentTime;

  for (let index = 0; index < 14; index += 1) {
    const sparkle = context.createOscillator();
    const gain = context.createGain();
    const start = explosionTime + 1.35 + Math.random() * 0.35;
    const frequency = 1900 + Math.random() * 1800;

    sparkle.type = "sine";
    sparkle.frequency.setValueAtTime(frequency, start);
    sparkle.frequency.exponentialRampToValueAtTime(frequency * 0.5, start + 0.16);
    gain.gain.setValueAtTime(0.028 + Math.random() * 0.018, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
    sparkle.connect(gain);
    gain.connect(getMasterGain(context));
    sparkle.onended = () => {
      sparkle.disconnect();
      gain.disconnect();
    };
    sparkle.start(start);
    sparkle.stop(start + 0.19);
  }
}
