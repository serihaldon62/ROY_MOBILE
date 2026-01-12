import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SpotifyTrack {
  id: string;
  type: 'track' | 'playlist' | 'album' | 'artist';
  name: string;
  artist?: string;
  embedUrl: string;
}

interface SpotifyState {
  currentTrack: SpotifyTrack | null;
  isMinimized: boolean;
  isVisible: boolean;
  recentTracks: SpotifyTrack[];
  
  // Actions
  playTrack: (track: SpotifyTrack) => void;
  stop: () => void;
  toggleMinimize: () => void;
  setVisible: (visible: boolean) => void;
}

const MAX_RECENT_TRACKS = 10;

export const useSpotifyStore = create<SpotifyState>()(
  persist(
    (set, get) => ({
      currentTrack: null,
      isMinimized: true,
      isVisible: false,
      recentTracks: [],

      playTrack: (track: SpotifyTrack) => {
        const { recentTracks } = get();
        
        // Add to recent tracks (avoid duplicates)
        const updatedRecent = [
          track,
          ...recentTracks.filter(t => t.id !== track.id)
        ].slice(0, MAX_RECENT_TRACKS);

        set({ 
          currentTrack: track, 
          isVisible: true,
          isMinimized: true,
          recentTracks: updatedRecent 
        });
      },

      stop: () => {
        set({ currentTrack: null, isVisible: false });
      },

      toggleMinimize: () => {
        set((state) => ({ isMinimized: !state.isMinimized }));
      },

      setVisible: (visible: boolean) => {
        set({ isVisible: visible });
      },
    }),
    {
      name: 'spotify-player',
      // Persist everything needed for the player to show after navigation
      partialize: (state) => ({ 
        recentTracks: state.recentTracks,
        currentTrack: state.currentTrack,
        isVisible: state.isVisible,
        isMinimized: state.isMinimized,
      }),
    }
  )
);

// Helper function to parse Spotify URLs
export function parseSpotifyUrl(url: string): SpotifyTrack | null {
  const patterns = {
    track: /spotify\.com\/track\/([a-zA-Z0-9]+)/,
    playlist: /spotify\.com\/playlist\/([a-zA-Z0-9]+)/,
    album: /spotify\.com\/album\/([a-zA-Z0-9]+)/,
    artist: /spotify\.com\/artist\/([a-zA-Z0-9]+)/,
  };

  for (const [type, pattern] of Object.entries(patterns)) {
    const match = url.match(pattern);
    if (match) {
      const id = match[1];
      return {
        id,
        type: type as SpotifyTrack['type'],
        name: `Spotify ${type.charAt(0).toUpperCase() + type.slice(1)}`,
        embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`,
      };
    }
  }

  return null;
}
