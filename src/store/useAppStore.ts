import { create } from 'zustand';
import type { SystemState, Alert } from '../types';
import { currentSystemState } from '../data/mockData';

// --- Vistas principales de la aplicacion ---
export type AppView =
  | 'dashboard'
  | 'map'
  | 'scenarios'
  | 'data'
  | 'reports'
  | 'chat'
  | 'settings';

interface AppStoreState {
  // Estado del sistema hidrico
  systemState: SystemState;
  // Navegacion
  currentView: AppView;
  // UI
  sidebarOpen: boolean;
  // Mapa - feature seleccionado globalmente
  selectedFeature: string | null;
}

interface AppStoreActions {
  setCurrentView: (view: AppView) => void;
  toggleSidebar: () => void;
  setSelectedFeature: (featureId: string | null) => void;
  addAlert: (alert: Alert) => void;
  dismissAlert: (alertId: string) => void;
  setSystemStatus: (status: SystemState['status']) => void;
}

export const useAppStore = create<AppStoreState & AppStoreActions>((set) => ({
  // --- Estado inicial ---
  systemState: currentSystemState,
  currentView: 'dashboard',
  sidebarOpen: true,
  selectedFeature: null,

  // --- Acciones ---
  setCurrentView: (view) =>
    set({ currentView: view }),

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSelectedFeature: (featureId) =>
    set({ selectedFeature: featureId }),

  addAlert: (alert) =>
    set((state) => ({
      systemState: {
        ...state.systemState,
        alerts: [alert, ...state.systemState.alerts],
        lastUpdate: new Date().toISOString(),
      },
    })),

  dismissAlert: (alertId) =>
    set((state) => ({
      systemState: {
        ...state.systemState,
        alerts: state.systemState.alerts.map((a) =>
          a.id === alertId ? { ...a, active: false } : a
        ),
        lastUpdate: new Date().toISOString(),
      },
    })),

  setSystemStatus: (status) =>
    set((state) => ({
      systemState: {
        ...state.systemState,
        status,
        lastUpdate: new Date().toISOString(),
      },
    })),
}));
