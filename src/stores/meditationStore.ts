import { create } from 'zustand';

export interface MeditationTrack {
  id: number;
  trackId: string;
  title: string;
  duration: string;
  category: string;
  gradient: string;
  description: string;
}

interface MeditationState {
  currentTrack: MeditationTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  audio: HTMLAudioElement | null;
  currentTime: number;
  duration: number;
  volume: number;
  isMinimized: boolean;
  
  // Actions
  playTrack: (track: MeditationTrack) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setVolume: (volume: number) => void;
  seek: (time: number) => void;
  toggleMinimize: () => void;
  updateTime: (time: number) => void;
  setDuration: (duration: number) => void;
}

export const useMeditationStore = create<MeditationState>((set, get) => ({
  currentTrack: null,
  isPlaying: false,
  isLoading: false,
  audio: null,
  currentTime: 0,
  duration: 0,
  volume: 0.7,
  isMinimized: false,

  playTrack: async (track: MeditationTrack) => {
    const { audio: existingAudio, stop } = get();
    
    // Stop any existing audio
    if (existingAudio) {
      stop();
    }

    set({ isLoading: true, currentTrack: track });

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/meditation-audio`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ trackId: track.trackId }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate meditation audio");
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.volume = get().volume;
      
      audio.addEventListener('timeupdate', () => {
        set({ currentTime: audio.currentTime });
      });
      
      audio.addEventListener('loadedmetadata', () => {
        set({ duration: audio.duration });
      });
      
      audio.addEventListener('ended', () => {
        set({ isPlaying: false, currentTime: 0 });
      });

      audio.addEventListener('error', (e) => {
        console.error('Audio error:', e);
        set({ isPlaying: false, isLoading: false });
      });

      await audio.play();
      
      set({ 
        audio, 
        isPlaying: true, 
        isLoading: false,
        isMinimized: false 
      });
    } catch (error) {
      console.error("Error playing meditation:", error);
      set({ isLoading: false, currentTrack: null });
      throw error;
    }
  },

  pause: () => {
    const { audio } = get();
    if (audio) {
      audio.pause();
      set({ isPlaying: false });
    }
  },

  resume: () => {
    const { audio } = get();
    if (audio) {
      audio.play();
      set({ isPlaying: true });
    }
  },

  stop: () => {
    const { audio } = get();
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      URL.revokeObjectURL(audio.src);
    }
    set({ 
      audio: null, 
      isPlaying: false, 
      currentTrack: null, 
      currentTime: 0,
      duration: 0 
    });
  },

  setVolume: (volume: number) => {
    const { audio } = get();
    if (audio) {
      audio.volume = volume;
    }
    set({ volume });
  },

  seek: (time: number) => {
    const { audio } = get();
    if (audio) {
      audio.currentTime = time;
      set({ currentTime: time });
    }
  },

  toggleMinimize: () => {
    set((state) => ({ isMinimized: !state.isMinimized }));
  },

  updateTime: (time: number) => {
    set({ currentTime: time });
  },

  setDuration: (duration: number) => {
    set({ duration });
  },
}));