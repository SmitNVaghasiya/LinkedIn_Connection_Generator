import { create } from 'zustand';
import axios from 'axios';
import { Profile, Company, Progress, CategoryFilter } from '../types';

const API_URL = '/api';

interface ProfileState {
  profiles: Profile[];
  selectedDate: string;
  categoryFilter: CategoryFilter;
  companyFilter: string;
  searchQuery: string;
  isLoading: boolean;

  setProfiles: (profiles: Profile[]) => void;
  addProfiles: (profiles: Profile[]) => void;
  updateProfileStatus: (id: string, status: Profile['status']) => Promise<void>;
  setSelectedDate: (date: string) => void;
  setCategoryFilter: (filter: CategoryFilter) => void;
  setCompanyFilter: (company: string) => void;
  setSearchQuery: (query: string) => void;
  getFilteredProfiles: () => Profile[];
  getAvailableDates: () => string[];
  fetchProfiles: () => Promise<void>;
  fetchAvailableDates: () => Promise<string[]>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profiles: [],
  selectedDate: localStorage.getItem('growth_hub_selected_date') || new Date().toISOString().split('T')[0]!,
  categoryFilter: 'All',
  companyFilter: '',
  searchQuery: '',
  isLoading: false,
  
  setProfiles: (profiles) => set({ profiles }),

  addProfiles: (profiles) =>
    set((state) => ({ profiles: [...state.profiles, ...profiles] })),

  updateProfileStatus: async (id, status) => {
    try {
      await axios.patch(`${API_URL}/profiles/${id}/status`, { status });
      set((state) => ({
        profiles: state.profiles.map((p: any) =>
          String(p.id) === id ? { ...p, status, updatedAt: new Date().toISOString() } : p
        ),
      }));
    } catch (error) {
      console.error('Failed to update profile status:', error);
    }
  },

  setSelectedDate: (date) => {
    localStorage.setItem('growth_hub_selected_date', date);
    set({ selectedDate: date });
  },
  setCategoryFilter: (filter) => set({ categoryFilter: filter }),
  setCompanyFilter: (company) => set({ companyFilter: company }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  fetchProfiles: async () => {
    set({ isLoading: true });
    try {
      const response = await axios.get(`${API_URL}/profiles`);
      set({ profiles: response.data, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
      set({ isLoading: false });
    }
  },

  fetchAvailableDates: async () => {
    try {
      const response = await axios.get(`${API_URL}/profiles/dates/available`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch available dates:', error);
      return [];
    }
  },

  getFilteredProfiles: () => {
    const { profiles, selectedDate, categoryFilter, companyFilter, searchQuery } = get();

    return profiles.filter((profile: any) => {
      // Normalize date to YYYY-MM-DD
      const profileDate = profile.date?.includes('T') 
        ? profile.date.split('T')[0] 
        : profile.date;
        
      if (profileDate !== selectedDate) return false;

      if (categoryFilter !== 'All') {
        if (categoryFilter === 'Connected') {
          if (profile.status !== 'Connected' && profile.status !== 'Sent') return false;
        } else if (profile.category !== categoryFilter) {
          return false;
        }
      }

      if (companyFilter && !profile.company.toLowerCase().includes(companyFilter.toLowerCase())) {
        return false;
      }

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          profile.name.toLowerCase().includes(q) ||
          (profile.role || '').toLowerCase().includes(q) ||
          profile.company.toLowerCase().includes(q)
        );
      }

      return true;
    });
  },

  getAvailableDates: () => {
    const { profiles } = get();
    const dates = new Set(profiles.map((p: any) => p.date?.split('T')[0]!));
    return Array.from(dates).sort().reverse();
  },
}));

// ─── Progress Store ────────────────────────────────────────────────────────────

interface ProgressState {
  progress: Progress | null;
  setProgress: (progress: Progress) => void;
  updateConnections: (current: number) => Promise<void>;
  fetchProgress: () => Promise<void>;
}

export const useProgressStore = create<ProgressState>((set) => ({
  progress: null,

  setProgress: (progress) => set({ progress }),

  updateConnections: async (current) => {
    try {
      await axios.patch(`${API_URL}/progress`, { currentConnections: current });
      set((state) => ({
        progress: state.progress ? { ...state.progress, currentConnections: current } : null,
      }));
    } catch (error) {
      console.error('Failed to update progress:', error);
    }
  },

  fetchProgress: async () => {
    try {
      const response = await axios.get(`${API_URL}/progress`);
      set({ progress: response.data });
    } catch (error) {
      console.error('Failed to fetch progress:', error);
    }
  },
}));

// ─── Company Store ─────────────────────────────────────────────────────────────

interface CompanyState {
  companies: Company[];
  isLoading: boolean;
  fetchCompanies: () => Promise<void>;
  deleteCompany: (id: number) => Promise<void>;
}

export const useCompanyStore = create<CompanyState>((set) => ({
  companies: [],
  isLoading: false,

  fetchCompanies: async () => {
    set({ isLoading: true });
    try {
      const response = await axios.get(`${API_URL}/companies`);
      set({ companies: response.data, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch companies:', error);
      set({ isLoading: false });
    }
  },

  deleteCompany: async (id) => {
    try {
      await axios.delete(`${API_URL}/companies/${id}`);
      set((state) => ({ companies: state.companies.filter((c: any) => c.id !== id) }));
    } catch (error) {
      console.error('Failed to delete company:', error);
    }
  },
}));
