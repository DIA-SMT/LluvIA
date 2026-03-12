import { create } from 'zustand';
import type { MapLayer } from '../types';

interface MapStoreState {
  layers: MapLayer[];
  selectedLayer: string | null;
  mapCenter: [number, number];
  mapZoom: number;
  showLegend: boolean;
  selectedFeature: string | null;
}

interface MapStoreActions {
  toggleLayer: (layerId: string) => void;
  setLayerOpacity: (layerId: string, opacity: number) => void;
  addLayer: (layer: MapLayer) => void;
  removeLayer: (layerId: string) => void;
  setMapCenter: (center: [number, number], zoom?: number) => void;
  setSelectedFeature: (featureId: string | null) => void;
}

// --- Capas por defecto del sistema hidrico ---
const defaultLayers: MapLayer[] = [
  {
    id: 'rio_sali',
    nombre: 'Rio Sali',
    tipo: 'rio',
    visible: true,
    color: '#3b82f6',
    opacity: 1,
  },
  {
    id: 'barrios',
    nombre: 'Barrios vulnerables',
    tipo: 'barrios',
    visible: true,
    color: '#8b5cf6',
    opacity: 0.6,
  },
  {
    id: 'puentes',
    nombre: 'Puentes',
    tipo: 'puentes',
    visible: true,
    color: '#f97316',
    opacity: 1,
  },
  {
    id: 'canales',
    nombre: 'Canales',
    tipo: 'canales',
    visible: true,
    color: '#06b6d4',
    opacity: 0.8,
  },
  {
    id: 'puntos_criticos',
    nombre: 'Puntos criticos',
    tipo: 'puntos_criticos',
    visible: true,
    color: '#ef4444',
    opacity: 1,
  },
  {
    id: 'monitoreo',
    nombre: 'Estaciones de monitoreo',
    tipo: 'monitoreo',
    visible: true,
    color: '#22c55e',
    opacity: 1,
  },
  {
    id: 'zonas_inundadas',
    nombre: 'Zonas inundadas historicas',
    tipo: 'zonas_inundadas',
    visible: false,
    color: '#a855f7',
    opacity: 0.4,
  },
  {
    id: 'equipamiento',
    nombre: 'Equipamiento critico',
    tipo: 'equipamiento',
    visible: true,
    color: '#eab308',
    opacity: 1,
  },
];

// Centro aproximado del area metropolitana de SMT
const DEFAULT_CENTER: [number, number] = [-26.8213, -65.1739];
const DEFAULT_ZOOM = 12;

export const useMapStore = create<MapStoreState & MapStoreActions>((set) => ({
  // --- Estado inicial ---
  layers: defaultLayers,
  selectedLayer: null,
  mapCenter: DEFAULT_CENTER,
  mapZoom: DEFAULT_ZOOM,
  showLegend: true,
  selectedFeature: null,

  // --- Acciones ---
  toggleLayer: (layerId) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
      ),
    })),

  setLayerOpacity: (layerId, opacity) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === layerId ? { ...layer, opacity } : layer
      ),
    })),

  addLayer: (layer) =>
    set((state) => ({
      layers: [...state.layers, layer],
    })),

  removeLayer: (layerId) =>
    set((state) => ({
      layers: state.layers.filter((layer) => layer.id !== layerId),
    })),

  setMapCenter: (center, zoom) =>
    set((state) => ({
      mapCenter: center,
      mapZoom: zoom ?? state.mapZoom,
    })),

  setSelectedFeature: (featureId) =>
    set({ selectedFeature: featureId }),
}));
