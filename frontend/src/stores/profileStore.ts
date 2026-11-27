import { create } from 'zustand';
import type { CommunicationProfile } from '../types';

interface ProfileStore {
  profile: CommunicationProfile;
  loaded: boolean;
  setProfile: (p: CommunicationProfile) => void;
  updateProfile: (updates: Partial<CommunicationProfile>) => void;
  setLoaded: (v: boolean) => void;
}

const DEFAULT_PROFILE: CommunicationProfile = {
  id: '',
  preferred_language: 'hi-en',
  response_language: 'hi-en',
  speaking_pace: 'normal',
  pause_tolerance_ms: 4000,
  response_speed: 1.0,
  response_volume: 0.8,
  text_size: 'medium',
  high_contrast: false,
  reduced_motion: false,
  custom_vocabulary: [],
  calibrated: false,
};

export const useProfileStore = create<ProfileStore>((set) => ({
  profile: DEFAULT_PROFILE,
  loaded: false,
  setProfile: (p) => set({ profile: p, loaded: true }),
  updateProfile: (updates) =>
    set((state) => ({ profile: { ...state.profile, ...updates } })),
  setLoaded: (v) => set({ loaded: v }),
}));
