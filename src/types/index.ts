// ============================================================
// LluvIA - Tipos del sistema de análisis de riesgo hídrico
// ============================================================

// --- Niveles de certeza ---
export type CertaintyLevel =
  | 'dato_confirmado'
  | 'dato_historico'
  | 'inferencia_tecnica'
  | 'escenario_exploratorio'
  | 'estimacion_preliminar'
  | 'dato_faltante';

export const CERTAINTY_LABELS: Record<CertaintyLevel, string> = {
  dato_confirmado: 'Dato Confirmado',
  dato_historico: 'Dato Histórico',
  inferencia_tecnica: 'Inferencia Técnica',
  escenario_exploratorio: 'Escenario Exploratorio',
  estimacion_preliminar: 'Estimación Preliminar',
  dato_faltante: 'Dato Faltante',
};

export const CERTAINTY_COLORS: Record<CertaintyLevel, string> = {
  dato_confirmado: '#22c55e',
  dato_historico: '#3b82f6',
  inferencia_tecnica: '#f59e0b',
  escenario_exploratorio: '#a855f7',
  estimacion_preliminar: '#f97316',
  dato_faltante: '#ef4444',
};

// --- Estado del sistema ---
export type SystemStatus = 'normal' | 'alerta' | 'critico' | 'emergencia';

export interface SystemState {
  status: SystemStatus;
  lastUpdate: string;
  alerts: Alert[];
  observations: string[];
}

export interface Alert {
  id: string;
  type: 'info' | 'warning' | 'danger' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  certainty: CertaintyLevel;
  active: boolean;
}

// --- Mediciones hidrológicas ---
export interface HydrologicalMeasurement {
  id: string;
  timestamp: string;
  caudal_ingreso: number | null;
  caudal_egreso: number | null;
  nivel_embalse: number | null;
  lluvia_mm: number | null;
  diferencia: number | null;
  fuente: string;
  certainty: CertaintyLevel;
  observaciones?: string;
}

// --- Eventos de lluvia ---
export interface RainfallEvent {
  id: string;
  fecha: string;
  duracion_horas: number;
  acumulado_mm: number;
  intensidad_max_mm_h: number | null;
  estacion: string;
  lat?: number;
  lon?: number;
  certainty: CertaintyLevel;
  observaciones?: string;
}

// --- Zonas inundadas históricas ---
export interface HistoricalFloodZone {
  id: string;
  nombre: string;
  fecha_evento: string;
  tipo: 'desborde_rio' | 'anegamiento_pluvial' | 'remanso' | 'mixto';
  profundidad_estimada_m?: number;
  duracion_horas?: number;
  familias_afectadas?: number;
  personas_afectadas?: number;
  geometry?: GeoJSON.Geometry;
  certainty: CertaintyLevel;
  observaciones?: string;
}

// --- Puntos críticos ---
export interface CriticalPoint {
  id: string;
  nombre: string;
  tipo: 'puente' | 'canal' | 'punto_anegamiento' | 'monitoreo' | 'equipamiento' | 'descarga' | 'estrechamiento' | 'drenaje' | 'obstruccion' | 'reja_captacion';
  lat: number;
  lon: number;
  descripcion: string;
  riesgo: 'bajo' | 'medio' | 'alto' | 'critico';
  capacidad_m3s?: number;
  estado?: string;
  certainty: CertaintyLevel;
  observaciones?: string;
}

// --- Barrios ---
export interface Neighborhood {
  id: string;
  nombre: string;
  municipio: 'SMT' | 'BRS' | 'Alderetes';
  margen: 'derecha' | 'izquierda';
  familias_estimadas: number;
  personas_estimadas: number;
  vulnerabilidad: 'baja' | 'media' | 'alta' | 'critica';
  distancia_rio_m?: number;
  en_planicie_inundacion: boolean;
  renabap: boolean;
  geometry?: GeoJSON.Geometry;
  certainty: CertaintyLevel;
  observaciones?: string;
}

// --- Infraestructura ---
export interface InfrastructureAsset {
  id: string;
  nombre: string;
  tipo: 'puente' | 'defensa' | 'canal' | 'estacion_bombeo' | 'caps' | 'escuela' | 'ruta' | 'terraplén' | 'colector' | 'espacio_laminacion';
  lat: number;
  lon: number;
  estado: 'operativo' | 'deteriorado' | 'critico' | 'colapsado' | 'propuesto' | 'no_construido';
  capacidad?: string;
  descripcion: string;
  certainty: CertaintyLevel;
}

// --- Escenarios ---
export type ScenarioType = 'conservador' | 'intermedio' | 'severo' | 'personalizado';

export interface ScenarioConfig {
  id: string;
  nombre: string;
  tipo: ScenarioType;
  descripcion: string;
  fecha_creacion: string;
  // Variables de entrada
  lluvia_mm: number;
  duracion_lluvia_h: number;
  caudal_ingreso: number;
  caudal_egreso: number;
  nivel_embalse: number;
  saturacion_terreno: number; // 0-100
  aporte_cuencas_intermedias: number;
  // Pesos del score
  pesos: ScenarioWeights;
  // Resultados
  resultado?: ScenarioResult;
  certainty: CertaintyLevel;
}

export interface ScenarioWeights {
  lluvia: number;       // 0-1
  hidrologico: number;  // 0-1
  territorial: number;  // 0-1
  historico: number;    // 0-1
  vulnerabilidad: number; // 0-1
}

export interface ScenarioResult {
  score_total: number;
  score_lluvia: number;
  score_hidrologico: number;
  score_territorial: number;
  score_historico: number;
  score_vulnerabilidad: number;
  nivel_riesgo: 'bajo' | 'moderado' | 'alto' | 'muy_alto' | 'critico';
  caudal_total_estimado: number;
  supera_capacidad_cauce: boolean;
  supera_umbral_desborde: boolean;
  sectores_vigilar: string[];
  descripcion_tecnica: string;
  limitaciones: string[];
  recomendaciones: string[];
  certainty: CertaintyLevel;
}

// --- Modelo hidráulico (HEC-RAS / HEC-HMS) ---
export interface HydraulicModelOutput {
  id: string;
  nombre: string;
  modelo: 'HEC-RAS' | 'HEC-HMS' | 'IBER' | 'otro';
  tipo_resultado: 'tirante' | 'velocidad' | 'dxv' | 'caudal' | 'area_inundacion';
  zona: string;
  fuente_datos: string;
  fecha_modelo: string;
  parametros: {
    lluvia_mm?: number;
    intensidad_pico_mm_h?: number;
    recurrencia_anos?: number;
    duracion_h?: number;
    dem_fuente?: string;
    estacion_referencia?: string;
  };
  rango_valores: {
    min: number;
    max: number;
    unidad: string;
  };
  cobertura_espacial?: {
    bbox?: [number, number, number, number]; // [minLat, minLon, maxLat, maxLon]
    zonas_afectadas?: string[];
  };
  certainty: CertaintyLevel;
  observaciones?: string;
}

// --- Infraestructura de drenaje urbano ---
export interface DrainageInfrastructure {
  id: string;
  nombre: string;
  tipo: 'colector' | 'canal_abierto' | 'entubamiento' | 'reja_captacion' | 'espacio_laminacion' | 'laguna';
  estado: 'operativo' | 'deteriorado' | 'colapsado' | 'propuesto' | 'no_construido';
  lat: number;
  lon: number;
  lat_fin?: number;
  lon_fin?: number;
  capacidad_m3s?: number;
  seccion?: string; // e.g. "2.5 x 1.2m"
  longitud_m?: number;
  cuenca: string;
  proyecto_origen?: string;
  anio_construccion?: number;
  problemas?: string[];
  descripcion: string;
  certainty: CertaintyLevel;
  observaciones?: string;
}

// --- Análisis multitemporal del cauce ---
export interface MultitemporalTrace {
  id: string;
  anio: number;
  fuente: 'lidar' | 'satelital' | 'mosaico_aereo' | 'cartografia';
  rio: string;
  coordinates: [number, number][];
  ancho_estimado_m?: number;
  observaciones?: string;
  certainty: CertaintyLevel;
}

// --- Capas del mapa ---
export type LayerType =
  | 'rio' | 'barrios' | 'puentes' | 'canales'
  | 'puntos_criticos' | 'monitoreo' | 'zonas_inundadas'
  | 'equipamiento' | 'infraestructura' | 'escenario'
  | 'drenaje_urbano' | 'modelo_hidraulico' | 'multitemporal'
  | 'colectores_propuestos' | 'laminacion'
  | 'custom';

export interface MapLayer {
  id: string;
  nombre: string;
  tipo: LayerType;
  visible: boolean;
  color: string;
  opacity: number;
  data?: any;
  certainty?: CertaintyLevel;
}

// --- Notas ---
export interface TechnicalNote {
  id: string;
  timestamp: string;
  autor: string;
  contenido: string;
  tipo: 'observacion' | 'alerta' | 'decision' | 'metodologica';
  certainty: CertaintyLevel;
  vinculado_a?: string;
}

// --- Carga de datos ---
export interface DataUploadConfig {
  filename: string;
  format: 'csv' | 'json' | 'geojson';
  dataType: 'mediciones' | 'lluvias' | 'zonas_inundadas' | 'puntos_observacion' | 'barrios' | 'escenarios' | 'equipamiento';
  columnMapping: Record<string, string>;
  preview: any[];
  totalRows: number;
}

// --- Chat IA ---
export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  sources?: string[];
  certainty?: CertaintyLevel;
}

// --- Reportes ---
export interface ReportSection {
  id: string;
  titulo: string;
  contenido: string;
  tipo: 'resumen' | 'datos' | 'mapa' | 'escenario' | 'conclusion' | 'limitaciones';
  certainty: CertaintyLevel;
}
