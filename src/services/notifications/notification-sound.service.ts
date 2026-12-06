export interface NotificationSoundPreferences {
  notificationEnabled: boolean;
  actionEnabled: boolean;
}

type SoundName = "notification" | "action";

const soundLibrary: Readonly<Record<SoundName, readonly {
  frequency: number;
  duration: number;
  delay: number;
}[]>> = {
  notification: [
    { frequency: 660, duration: 0.09, delay: 0 },
    { frequency: 880, duration: 0.14, delay: 0.1 },
  ],
  action: [
    { frequency: 520, duration: 0.07, delay: 0 },
    { frequency: 700, duration: 0.1, delay: 0.075 },
  ],
};

let preferences: NotificationSoundPreferences = {
  notificationEnabled: true,
  actionEnabled: true,
};
let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  audioContext ??= new window.AudioContext();
  return audioContext;
}

async function play(name: SoundName): Promise<void> {
  const context = getAudioContext();
  if (!context) return;

  try {
    if (context.state === "suspended") await context.resume();
    const startedAt = context.currentTime;
    for (const tone of soundLibrary[name]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const toneStart = startedAt + tone.delay;
      const toneEnd = toneStart + tone.duration;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(tone.frequency, toneStart);
      gain.gain.setValueAtTime(0.0001, toneStart);
      gain.gain.exponentialRampToValueAtTime(0.12, toneStart + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, toneEnd);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(toneStart);
      oscillator.stop(toneEnd);
    }
  } catch {
    // Le navigateur peut bloquer l'audio avant la première interaction.
  }
}

export const notificationSoundService = {
  configure(nextPreferences: NotificationSoundPreferences): void {
    preferences = nextPreferences;
  },

  getPreferences(): NotificationSoundPreferences {
    return { ...preferences };
  },

  playNotification(): void {
    if (preferences.notificationEnabled) void play("notification");
  },

  playAction(): void {
    if (preferences.actionEnabled) void play("action");
  },

  preview(name: SoundName): void {
    void play(name);
  },
};
