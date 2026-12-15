// Audio manager for background music and whoosh sound effects
import { ASSETS } from '../data/assetManifest';

class AudioManager {
  private bgMusic: HTMLAudioElement | null = null;
  private whooshSfx: HTMLAudioElement | null = null;
  public isMusicPlaying: boolean = false;
  public isSfxMuted: boolean = false;
  private hasInitializedAutoplay: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.bgMusic = new Audio(ASSETS.audio.bgMusic);
      this.bgMusic.loop = true;
      this.bgMusic.volume = 0.35;

      this.whooshSfx = new Audio(ASSETS.audio.whooshSfx);
      this.whooshSfx.volume = 0.6;

      this.initAutoPlay();
    }
  }

  private initAutoPlay() {
    if (this.hasInitializedAutoplay || !this.bgMusic) return;
    this.hasInitializedAutoplay = true;

    const attemptPlay = () => {
      if (!this.bgMusic || this.isMusicPlaying) return;
      this.bgMusic.play().then(() => {
        this.isMusicPlaying = true;
      }).catch(() => {
        // Autoplay blocked until user interaction
        const startOnInteract = () => {
          if (!this.bgMusic || this.isMusicPlaying) return;
          this.bgMusic.play().then(() => {
            this.isMusicPlaying = true;
            window.removeEventListener('click', startOnInteract);
            window.removeEventListener('touchstart', startOnInteract);
            window.removeEventListener('keydown', startOnInteract);
          }).catch(() => {});
        };
        window.addEventListener('click', startOnInteract, { once: true });
        window.addEventListener('touchstart', startOnInteract, { once: true });
        window.addEventListener('keydown', startOnInteract, { once: true });
      });
    };

    if (document.readyState === 'complete') {
      attemptPlay();
    } else {
      window.addEventListener('load', attemptPlay, { once: true });
      // Also try immediately
      setTimeout(attemptPlay, 500);
    }
  }

  public toggleMusic(): boolean {
    if (!this.bgMusic) return false;
    if (this.isMusicPlaying) {
      this.bgMusic.pause();
      this.isMusicPlaying = false;
    } else {
      this.bgMusic.play().then(() => {
        this.isMusicPlaying = true;
      }).catch(err => {
        console.warn('Audio play blocked or error:', err);
      });
    }
    return this.isMusicPlaying;
  }

  public playWhoosh() {
    if (this.isSfxMuted || !this.whooshSfx) return;
    try {
      this.whooshSfx.currentTime = 0;
      this.whooshSfx.play().catch(() => {});
    } catch {}
  }

  public speak(text: string, lang: 'en' | 'ar') {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis error:', err);
    }
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioManager = new AudioManager();
