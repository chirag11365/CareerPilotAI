import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(persist((set) => ({ token: null, user: null, setSession: (session) => set({ token: session.token, user: session.user }), logout: () => set({ token: null, user: null }) }), { name: 'careerpilot-session' }));
