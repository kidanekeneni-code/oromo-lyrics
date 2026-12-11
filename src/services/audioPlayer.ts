import { Song } from '../types';

class AudioPlayerService {
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private synthInterval: number | null = null;
  private synthGain: GainNode | null = null;
  private isSynthesized = false;
  private currentTime = 0;
  private duration = 0;
  private isCurrentlyPlaying = false;
  private currentSong: Song | null = null;
  private onTimeUpdateCallback: ((time: number) => void) | null = null;
  private onEndedCallback: (() => void) | null = null;
  private onErrorCallback: ((err: string) => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';

      this.audioEl.addEventListener('timeupdate', () => {
        if (!this.isSynthesized && this.audioEl) {
          this.currentTime = this.audioEl.currentTime;
          this.onTimeUpdateCallback?.(this.currentTime);
          this.updateMediaSessionPosition();
        }
      });

      this.audioEl.addEventListener('ended', () => {
        if (!this.isSynthesized) {
          this.isCurrentlyPlaying = false;
          this.onEndedCallback?.();
        }
      });

      this.audioEl.addEventListener('error', () => {
        if (!this.isSynthesized) {
          this.isCurrentlyPlaying = false;
          this.onErrorCallback?.('Could not load or play audio file.');
        }
      });
    }
  }

  public registerMediaSessionHandlers(handlers: {
    onPlay: () => void;
    onPause: () => void;
    onNext: () => void;
    onPrev: () => void;
    onSeek: (time: number) => void;
  }) {
    if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.setActionHandler('play', () => handlers.onPlay());
      navigator.mediaSession.setActionHandler('pause', () => handlers.onPause());
      navigator.mediaSession.setActionHandler('nexttrack', () => handlers.onNext());
      navigator.mediaSession.setActionHandler('previoustrack', () => handlers.onPrev());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime !== undefined) {
          handlers.onSeek(details.seekTime);
        }
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        this.pause();
        handlers.onPause();
      });
    } catch {
      // Some browsers do not support all media session action handlers
    }
  }

  private updateMediaSessionMetadata(song: Song) {
    if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title,
        artist: song.artist,
        album: song.album || 'OromoLyrics 2.0',
        artwork: [
          {
            src: song.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop',
            sizes: '300x300',
            type: 'image/jpeg',
          },
        ],
      });
      navigator.mediaSession.playbackState = 'playing';
    } catch {
      // Ignore if not supported
    }
  }

  private updateMediaSessionPosition() {
    if (typeof window === 'undefined' || !('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) {
      return;
    }
    try {
      if (this.duration > 0 && this.currentTime <= this.duration) {
        navigator.mediaSession.setPositionState({
          duration: this.duration,
          playbackRate: 1,
          position: Math.max(0, this.currentTime),
        });
      }
    } catch {
      // Ignore position state errors
    }
  }

  public async playSong(
    song: Song,
    onTimeUpdate: (time: number) => void,
    onEnded: () => void,
    onError: (err: string) => void
  ): Promise<void> {
    this.stopSynth();
    this.currentSong = song;
    this.duration = song.duration || 180;
    this.onTimeUpdateCallback = onTimeUpdate;
    this.onEndedCallback = onEnded;
    this.onErrorCallback = onError;

    if (!song.isAvailable) {
      this.isCurrentlyPlaying = false;
      onError('Audio is currently unavailable for this song.');
      return;
    }

    this.updateMediaSessionMetadata(song);

    // If song has an audio file / blob URL
    if (song.audioUrl) {
      try {
        this.isSynthesized = false;
        if (this.audioEl) {
          this.audioEl.src = song.audioUrl;
          this.audioEl.currentTime = 0;
          await this.audioEl.play();
          this.isCurrentlyPlaying = true;
          if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
        }
      } catch (err) {
        console.warn('HTML5 Audio playback failed, using melodic audio synthesizer fallback', err);
        this.startSynthesizer();
      }
    } else {
      // Synthesized melodic playback for catalog songs & simulated local songs
      this.startSynthesizer();
    }
  }

  private startSynthesizer() {
    this.isSynthesized = true;
    this.currentTime = 0;
    this.isCurrentlyPlaying = true;

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtxClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      this.synthGain = this.audioCtx.createGain();
      this.synthGain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      this.synthGain.connect(this.audioCtx.destination);
    } catch {
      // fallback without audio context
    }

    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';

    // Pentatonic scale frequencies common in traditional music (D, F, G, A, C)
    const notes = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33];
    let noteStep = 0;

    const tickInterval = 250; // 4 times a second
    this.synthInterval = window.setInterval(() => {
      if (!this.isCurrentlyPlaying) return;

      this.currentTime += tickInterval / 1000;
      this.onTimeUpdateCallback?.(this.currentTime);
      this.updateMediaSessionPosition();

      // Soft melodic acoustic tones
      if (this.audioCtx && this.synthGain && this.audioCtx.state === 'running' && noteStep % 3 === 0) {
        try {
          const osc = this.audioCtx.createOscillator();
          const noteGain = this.audioCtx.createGain();
          const freq = notes[Math.floor(Math.random() * notes.length)];
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

          noteGain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.6);

          osc.connect(noteGain);
          noteGain.connect(this.synthGain);
          osc.start();
          osc.stop(this.audioCtx.currentTime + 0.65);
        } catch {
          // ignore osc error
        }
      }
      noteStep++;

      if (this.currentTime >= this.duration) {
        this.pause();
        this.onEndedCallback?.();
      }
    }, tickInterval);
  }

  public async resume(): Promise<void> {
    if (!this.currentSong || !this.currentSong.isAvailable) return;

    this.isCurrentlyPlaying = true;
    if (this.isSynthesized) {
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      if (!this.synthInterval) {
        this.startSynthesizer();
      }
    } else if (this.audioEl) {
      try {
        await this.audioEl.play();
      } catch (e) {
        console.warn('Resume error', e);
      }
    }
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
  }

  public pause(): void {
    this.isCurrentlyPlaying = false;
    if (this.isSynthesized) {
      this.stopSynth();
    } else if (this.audioEl) {
      this.audioEl.pause();
    }
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
  }

  public seek(seconds: number): void {
    const clamped = Math.max(0, Math.min(seconds, this.duration));
    this.currentTime = clamped;

    if (this.isSynthesized) {
      this.onTimeUpdateCallback?.(this.currentTime);
      this.updateMediaSessionPosition();
    } else if (this.audioEl) {
      this.audioEl.currentTime = clamped;
    }
  }

  private stopSynth(): void {
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  public isPlaying(): boolean {
    return this.isCurrentlyPlaying;
  }

  public getCurrentTime(): number {
    return this.currentTime;
  }

  public getDuration(): number {
    return this.duration;
  }
}

export const audioPlayer = new AudioPlayerService();
