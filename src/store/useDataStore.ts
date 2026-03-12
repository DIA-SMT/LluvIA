import { create } from 'zustand';
import type {
  HydrologicalMeasurement,
  RainfallEvent,
  CriticalPoint,
  Neighborhood,
  InfrastructureAsset,
  HistoricalFloodZone,
  TechnicalNote,
} from '../types';
import {
  hydrologicalMeasurements as mockMeasurements,
  rainfallEvents as mockRainfallEvents,
  criticalPoints as mockCriticalPoints,
  neighborhoods as mockNeighborhoods,
  infrastructure as mockInfrastructure,
  historicalFloodZones as mockFloodZones,
  technicalNotes as mockTechnicalNotes,
} from '../data/mockData';

interface DataStoreState {
  hydrologicalMeasurements: HydrologicalMeasurement[];
  rainfallEvents: RainfallEvent[];
  criticalPoints: CriticalPoint[];
  neighborhoods: Neighborhood[];
  infrastructure: InfrastructureAsset[];
  historicalFloodZones: HistoricalFloodZone[];
  technicalNotes: TechnicalNote[];
}

interface DataStoreActions {
  addMeasurement: (measurement: HydrologicalMeasurement) => void;
  addRainfallEvent: (event: RainfallEvent) => void;
  addCriticalPoint: (point: CriticalPoint) => void;
  addNeighborhood: (neighborhood: Neighborhood) => void;
  importData: (data: Partial<DataStoreState>) => void;
  clearData: () => void;
}

const initialState: DataStoreState = {
  hydrologicalMeasurements: mockMeasurements,
  rainfallEvents: mockRainfallEvents,
  criticalPoints: mockCriticalPoints,
  neighborhoods: mockNeighborhoods,
  infrastructure: mockInfrastructure,
  historicalFloodZones: mockFloodZones,
  technicalNotes: mockTechnicalNotes,
};

export const useDataStore = create<DataStoreState & DataStoreActions>((set) => ({
  // --- Estado inicial desde mock data ---
  ...initialState,

  // --- Acciones ---
  addMeasurement: (measurement) =>
    set((state) => ({
      hydrologicalMeasurements: [...state.hydrologicalMeasurements, measurement],
    })),

  addRainfallEvent: (event) =>
    set((state) => ({
      rainfallEvents: [...state.rainfallEvents, event],
    })),

  addCriticalPoint: (point) =>
    set((state) => ({
      criticalPoints: [...state.criticalPoints, point],
    })),

  addNeighborhood: (neighborhood) =>
    set((state) => ({
      neighborhoods: [...state.neighborhoods, neighborhood],
    })),

  importData: (data) =>
    set((state) => ({
      hydrologicalMeasurements: data.hydrologicalMeasurements ?? state.hydrologicalMeasurements,
      rainfallEvents: data.rainfallEvents ?? state.rainfallEvents,
      criticalPoints: data.criticalPoints ?? state.criticalPoints,
      neighborhoods: data.neighborhoods ?? state.neighborhoods,
      infrastructure: data.infrastructure ?? state.infrastructure,
      historicalFloodZones: data.historicalFloodZones ?? state.historicalFloodZones,
      technicalNotes: data.technicalNotes ?? state.technicalNotes,
    })),

  clearData: () =>
    set({
      hydrologicalMeasurements: [],
      rainfallEvents: [],
      criticalPoints: [],
      neighborhoods: [],
      infrastructure: [],
      historicalFloodZones: [],
      technicalNotes: [],
    }),
}));
