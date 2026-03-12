// ============================================================
// LluvIA - Parser de datos (CSV, JSON, GeoJSON)
// ============================================================

import Papa from 'papaparse';

// --- Tipos de retorno ---

export interface ParsedCSV {
  headers: string[];
  rows: any[];
  totalRows: number;
}

// --- CSV ---

/**
 * Parsea un archivo CSV y devuelve headers, filas y total.
 * Utiliza PapaParse con deteccion automatica de delimitador.
 */
export function parseCSV(file: File): Promise<ParsedCSV> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete(results) {
        const headers = results.meta.fields ?? [];
        const rows = results.data as any[];
        resolve({
          headers,
          rows,
          totalRows: rows.length,
        });
      },
      error(err: Error) {
        reject(new Error(`Error al parsear CSV: ${err.message}`));
      },
    });
  });
}

// --- JSON ---

/**
 * Parsea un archivo JSON. Espera un array de objetos o un objeto
 * con una propiedad que contenga un array.
 */
export async function parseJSON(file: File): Promise<any[]> {
  const text = await file.text();
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Error al parsear JSON: formato invalido');
  }

  if (Array.isArray(parsed)) {
    return parsed;
  }

  // Si es un objeto, buscar la primera propiedad que sea un array
  if (typeof parsed === 'object' && parsed !== null) {
    const obj = parsed as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
      if (Array.isArray(obj[key])) {
        return obj[key] as any[];
      }
    }
  }

  throw new Error('El archivo JSON no contiene un array de datos reconocible');
}

// --- GeoJSON ---

/**
 * Parsea un archivo GeoJSON y valida que sea un FeatureCollection.
 */
export async function parseGeoJSON(file: File): Promise<GeoJSON.FeatureCollection> {
  const text = await file.text();
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Error al parsear GeoJSON: formato JSON invalido');
  }

  const geo = parsed as any;

  // Aceptar FeatureCollection directamente
  if (geo?.type === 'FeatureCollection' && Array.isArray(geo.features)) {
    return geo as GeoJSON.FeatureCollection;
  }

  // Aceptar un Feature individual y envolverlo
  if (geo?.type === 'Feature' && geo.geometry) {
    return {
      type: 'FeatureCollection',
      features: [geo],
    } as GeoJSON.FeatureCollection;
  }

  // Aceptar una Geometry y envolverla
  if (geo?.type && geo?.coordinates) {
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: geo,
          properties: {},
        },
      ],
    } as GeoJSON.FeatureCollection;
  }

  throw new Error('El archivo no contiene un GeoJSON valido (se espera FeatureCollection, Feature o Geometry)');
}

// --- Mapeo de columnas ---

/**
 * Remapea nombres de columnas en un array de objetos.
 * `mapping` es un diccionario de { nombreOriginal: nombreNuevo }.
 * Las columnas no incluidas en el mapping se mantienen sin cambios.
 */
export function mapColumns(rows: any[], mapping: Record<string, string>): any[] {
  if (!rows.length || !Object.keys(mapping).length) return rows;

  return rows.map((row) => {
    const mapped: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      const newKey = mapping[key] ?? key;
      mapped[newKey] = value;
    }
    return mapped;
  });
}

// --- Deteccion de tipo de datos ---

/** Patrones de columnas para cada tipo de dato */
const DATA_TYPE_PATTERNS: Record<string, string[]> = {
  mediciones: ['caudal', 'nivel', 'embalse', 'egreso', 'ingreso', 'diferencia', 'caudal_ingreso', 'caudal_egreso', 'nivel_embalse'],
  lluvias: ['lluvia', 'precipitacion', 'acumulado', 'intensidad', 'duracion', 'mm', 'estacion', 'acumulado_mm'],
  zonas_inundadas: ['profundidad', 'inundacion', 'desborde', 'anegamiento', 'familias_afectadas', 'duracion_horas'],
  puntos_observacion: ['lat', 'lon', 'latitud', 'longitud', 'punto', 'observacion', 'tipo', 'riesgo'],
  barrios: ['barrio', 'municipio', 'familias', 'personas', 'vulnerabilidad', 'margen', 'renabap'],
  escenarios: ['escenario', 'score', 'pesos', 'nivel_riesgo', 'saturacion'],
  equipamiento: ['caps', 'escuela', 'equipamiento', 'estacion_bombeo', 'infraestructura', 'estado'],
};

/**
 * Detecta automaticamente el tipo de datos en base a los nombres de columna.
 * Devuelve el tipo con mayor coincidencia, o 'desconocido' si no hay match.
 */
export function detectDataType(headers: string[]): string {
  const lowerHeaders = headers.map((h) => h.toLowerCase().trim());
  let bestMatch = 'desconocido';
  let bestScore = 0;

  for (const [dataType, patterns] of Object.entries(DATA_TYPE_PATTERNS)) {
    let score = 0;
    for (const pattern of patterns) {
      if (lowerHeaders.some((h) => h.includes(pattern))) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = dataType;
    }
  }

  // Requiere al menos 2 coincidencias para dar un tipo con confianza
  return bestScore >= 2 ? bestMatch : 'desconocido';
}
