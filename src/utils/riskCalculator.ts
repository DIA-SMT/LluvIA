// ============================================================
// LluvIA - Calculador de riesgo compuesto
// ============================================================

import type { ScenarioConfig, ScenarioResult, ScenarioWeights } from '../types';
import { SYSTEM_CONSTANTS } from '../data/mockData';

// --- Umbrales internos ---

const LLUVIA_THRESHOLDS = {
  low: 30,       // mm
  moderate: 80,  // mm
  high: 120,     // mm
  // > 120 = critical
};

const SATURACION_THRESHOLDS = {
  low: 30,
  moderate: 60,
  high: 85,
  // > 85 = critical
};

// --- Score por componente ---

/**
 * Calcula score de lluvia (0-100) en base a umbrales de precipitacion acumulada.
 * 0-30mm = bajo, 30-80 = moderado, 80-120 = alto, >120 = critico
 */
function calcScoreLluvia(lluvia_mm: number): number {
  if (lluvia_mm <= 0) return 0;
  if (lluvia_mm <= LLUVIA_THRESHOLDS.low) {
    // 0-30mm -> score 0-25
    return (lluvia_mm / LLUVIA_THRESHOLDS.low) * 25;
  }
  if (lluvia_mm <= LLUVIA_THRESHOLDS.moderate) {
    // 30-80mm -> score 25-50
    const ratio = (lluvia_mm - LLUVIA_THRESHOLDS.low) / (LLUVIA_THRESHOLDS.moderate - LLUVIA_THRESHOLDS.low);
    return 25 + ratio * 25;
  }
  if (lluvia_mm <= LLUVIA_THRESHOLDS.high) {
    // 80-120mm -> score 50-75
    const ratio = (lluvia_mm - LLUVIA_THRESHOLDS.moderate) / (LLUVIA_THRESHOLDS.high - LLUVIA_THRESHOLDS.moderate);
    return 50 + ratio * 25;
  }
  // >120mm -> score 75-100 (asintota en ~300mm)
  const excess = lluvia_mm - LLUVIA_THRESHOLDS.high;
  return Math.min(100, 75 + (excess / (excess + 80)) * 25);
}

/**
 * Calcula score hidrologico (0-100) en base al caudal total vs umbrales del cauce.
 * Umbrales: capacidad_cauce_m3s (250) y umbral_desborde_m3s (315)
 */
function calcScoreHidrologico(caudal_egreso: number, aporte_cuencas: number): number {
  const caudalTotal = caudal_egreso + aporte_cuencas;
  const capacidad = SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s;  // 250
  const desborde = SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s;   // 315

  if (caudalTotal <= 0) return 0;
  if (caudalTotal <= capacidad * 0.5) {
    // Hasta 125 m3/s -> score 0-20
    return (caudalTotal / (capacidad * 0.5)) * 20;
  }
  if (caudalTotal <= capacidad) {
    // 125-250 m3/s -> score 20-50
    const ratio = (caudalTotal - capacidad * 0.5) / (capacidad * 0.5);
    return 20 + ratio * 30;
  }
  if (caudalTotal <= desborde) {
    // 250-315 m3/s -> score 50-75
    const ratio = (caudalTotal - capacidad) / (desborde - capacidad);
    return 50 + ratio * 25;
  }
  // >315 m3/s -> score 75-100 (asintota en ~1500 m3/s)
  const excess = caudalTotal - desborde;
  return Math.min(100, 75 + (excess / (excess + 300)) * 25);
}

/**
 * Calcula score territorial (0-100) en base a la saturacion del terreno.
 */
function calcScoreTerritorial(saturacion_terreno: number): number {
  const sat = Math.max(0, Math.min(100, saturacion_terreno));
  if (sat <= SATURACION_THRESHOLDS.low) {
    return (sat / SATURACION_THRESHOLDS.low) * 20;
  }
  if (sat <= SATURACION_THRESHOLDS.moderate) {
    const ratio = (sat - SATURACION_THRESHOLDS.low) / (SATURACION_THRESHOLDS.moderate - SATURACION_THRESHOLDS.low);
    return 20 + ratio * 30;
  }
  if (sat <= SATURACION_THRESHOLDS.high) {
    const ratio = (sat - SATURACION_THRESHOLDS.moderate) / (SATURACION_THRESHOLDS.high - SATURACION_THRESHOLDS.moderate);
    return 50 + ratio * 30;
  }
  // 85-100 -> score 80-100
  const ratio = (sat - SATURACION_THRESHOLDS.high) / (100 - SATURACION_THRESHOLDS.high);
  return 80 + ratio * 20;
}

/**
 * Calcula score historico (0-100) evaluando similitud con eventos pasados.
 * Lluvia alta + caudal alto = mayor similitud con eventos de desborde previos.
 */
function calcScoreHistorico(lluvia_mm: number, caudal_egreso: number, aporte_cuencas: number): number {
  const caudalTotal = caudal_egreso + aporte_cuencas;

  // Factor de lluvia (eventos historicos significativos: 80-150mm)
  const factorLluvia = Math.min(1, lluvia_mm / 130);

  // Factor de caudal (eventos historicos significativos: 250-500+ m3/s)
  const factorCaudal = Math.min(1, caudalTotal / 500);

  // Combinacion: eventos con alta lluvia Y alto caudal son los mas peligrosos
  const combinado = (factorLluvia * 0.4 + factorCaudal * 0.4 + factorLluvia * factorCaudal * 0.2);

  return Math.min(100, combinado * 100);
}

/**
 * Calcula score de vulnerabilidad (0-100) basado en si el caudal
 * supera umbrales que afectan a poblaciones vulnerables.
 */
function calcScoreVulnerabilidad(caudal_egreso: number, aporte_cuencas: number, saturacion_terreno: number): number {
  const caudalTotal = caudal_egreso + aporte_cuencas;
  const capacidad = SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s;
  const desborde = SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s;

  let score = 0;

  // Componente por caudal sobre capacidad
  if (caudalTotal > capacidad) {
    score += 30;
  }
  if (caudalTotal > desborde) {
    score += 30;
  }

  // Componente por saturacion alta (agrava la vulnerabilidad urbana)
  if (saturacion_terreno > 70) {
    score += 20;
  }

  // Gradiente adicional por magnitud del exceso
  if (caudalTotal > desborde) {
    const excesoRatio = Math.min(1, (caudalTotal - desborde) / 500);
    score += excesoRatio * 20;
  }

  return Math.min(100, score);
}

// --- Determinacion de nivel de riesgo ---

function determinarNivelRiesgo(score: number): ScenarioResult['nivel_riesgo'] {
  if (score < 25) return 'bajo';
  if (score < 50) return 'moderado';
  if (score < 75) return 'alto';
  if (score < 90) return 'muy_alto';
  return 'critico';
}

// --- Generacion de sectores a vigilar ---

function generarSectoresVigilar(score: number, caudalTotal: number): string[] {
  const capacidad = SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s;
  const desborde = SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s;
  const sectores: string[] = [];

  if (score >= 20) {
    sectores.push('Costanera Norte (erosion marginal)');
    sectores.push('Estribos Puente Lucas Cordoba');
  }

  if (caudalTotal > capacidad) {
    sectores.push('Asentamientos sobre terrazas bajas del cauce activo');
    sectores.push('B. Alejandro Heredia (2500 familias)');
  }

  if (caudalTotal > desborde) {
    sectores.push('Zona Sur y Sureste de SMT (Canal Sur)');
    sectores.push('Av. Colon y Canal Sur (punto critico urbano)');
    sectores.push('Av. Roca y Lincoln');
    sectores.push('B. Presidente Peron, BRS');
    sectores.push('B. Ampliacion Cancha Caro, BRS (>40% infanto-juvenil)');
    sectores.push('Barrio Antena, Alderetes');
    sectores.push('CAPS Eva Peron - evacuar preventivamente');
    sectores.push('Descargas Canal Norte y Canal Sur (efecto remanso)');
  }

  if (score >= 90) {
    sectores.push('TODA la planicie de inundacion del Rio Sali en tramo metropolitano');
    sectores.push('Puentes Lucas Cordoba y San Cayetano (actuan como "presas no disenadas")');
    sectores.push('Red completa de macrodrenaje urbano');
    sectores.push('Estaciones transformadoras de energia electrica');
  }

  if (sectores.length === 0) {
    sectores.push('Sin sectores criticos identificados para este nivel de riesgo');
  }

  return sectores;
}

// --- Generacion de descripcion tecnica ---

function generarDescripcionTecnica(
  caudalTotal: number,
  nivelRiesgo: ScenarioResult['nivel_riesgo'],
  superaCauce: boolean,
  superaDesborde: boolean,
): string {
  const velocidad = SYSTEM_CONSTANTS.rio_sali.velocidad_media_ms;
  const ancho = SYSTEM_CONSTANTS.rio_sali.ancho_medio_m;

  if (nivelRiesgo === 'bajo') {
    return `Caudal estimado de ${caudalTotal} m3/s. El flujo se mantiene holgadamente dentro del cauce principal (${ancho}m de ancho). Sin riesgo de desborde proyectado. Velocidad media estimada ~${velocidad} m/s.`;
  }

  if (nivelRiesgo === 'moderado') {
    return `Caudal estimado de ${caudalTotal} m3/s. El flujo se mantiene confinado dentro de la trinchera del cauce principal (${ancho}-90m de ancho). Velocidad media ~${velocidad} m/s. No se proyectan desbordes hacia la trama urbana consolidada. Se advierte erosion marginal intensa que afectaria asentamientos precarios sobre terrazas bajas e inestables dentro de la linea de ribera geomorfologica.`;
  }

  if (nivelRiesgo === 'alto' || nivelRiesgo === 'muy_alto') {
    return `Se supera el umbral de desborde (315 m3/s) con un caudal estimado de ${caudalTotal} m3/s. El exceso abandona el cauce primario y se expande lateralmente sobre planicies de inundacion. El remanso urbano bloquea las descargas del Canal Norte y Canal Sur, induciendo anegamientos retrogrados hacia el interior de la trama urbana. Poblacion evacuable potencial estimada en base a barrios RENABAP ribereños.`;
  }

  // critico
  return `Colapso tridimensional del sistema con caudal estimado de ${caudalTotal} m3/s. La lamina de agua podria alcanzar el intrados de los puentes viales. El Rio Sali pasaria de ${ancho}m a potencialmente 400-600m de ancho. Los puentes pasarian a actuar como presas no disenadas, acumulando empalizadas. Emergencia sanitaria inmediata por colapso masivo de pozos ciegos. Escenario de limite de estres para diseño de planes de evacuacion maxima.`;
}

// --- Generacion de limitaciones ---

function generarLimitaciones(nivelRiesgo: ScenarioResult['nivel_riesgo']): string[] {
  const base = [
    'No se cuenta con batimetria actualizada del cauce',
    'Aportes de cuencas intermedias estimados, no medidos',
    'Sin curva de gasto calibrada en tramo urbano',
  ];

  if (nivelRiesgo === 'alto' || nivelRiesgo === 'muy_alto') {
    base.push('Sin DEM LiDAR para determinar cota batimetrica exacta de lamina de agua');
    base.push('Sin aforos telemetricos en descargas Canal Norte y Canal Sur');
  }

  if (nivelRiesgo === 'critico') {
    base.push('Sin modelo hidraulico calibrado para caudales de esta magnitud');
    base.push('Las estimaciones de extension son exploratorias');
    base.push('Sin protocolos de evacuacion masiva georreferenciados verificados');
  }

  return base;
}

// --- Generacion de recomendaciones ---

function generarRecomendaciones(nivelRiesgo: ScenarioResult['nivel_riesgo']): string[] {
  if (nivelRiesgo === 'bajo') {
    return [
      'Mantener monitoreo de rutina',
      'Verificar estado de la estacion INA Sali - RP N323',
    ];
  }

  if (nivelRiesgo === 'moderado') {
    return [
      'Mantener monitoreo continuo de la estacion INA Sali - RP N323',
      'Vigilar estabilidad de barrancas en Costanera Norte',
      'Preparar alerta preventiva para barrios ribereños directos',
    ];
  }

  if (nivelRiesgo === 'alto') {
    return [
      'Activar protocolo COEM',
      'Evacuar preventivamente CAPS Eva Peron (La Ceramica)',
      'Cortar accesos a puentes si nivel supera umbral',
      'Desplegar alerta en 31 puntos criticos del Plan de Contingencia',
      'Preparar evacuacion de barrios ribereños RENABAP',
    ];
  }

  if (nivelRiesgo === 'muy_alto') {
    return [
      'Activar protocolo COEM de emergencia',
      'Evacuar preventivamente CAPS Eva Peron (La Ceramica)',
      'Cortar accesos a todos los puentes sobre el Rio Sali',
      'Ejecutar evacuacion de barrios RENABAP ribereños',
      'Desplegar alerta maxima en 31 puntos criticos',
      'Preparar centros de evacuacion en zonas no inundables',
    ];
  }

  // critico
  return [
    'Activar emergencia maxima - evacuacion masiva',
    'Suspender circulacion sobre todos los puentes del Rio Sali',
    'Desplegar "Rutas Azules" (no transito) y "Rutas Verdes" (escape)',
    'Activar centros de evacuacion en zonas no inundables',
    'Preparar respuesta sanitaria masiva (leptospirosis, enfermedades entericas)',
  ];
}

// --- Funcion principal ---

/**
 * Calcula el puntaje de riesgo compuesto para un escenario dado.
 *
 * ADVERTENCIA: Este calculo es una estimacion exploratoria basada en
 * umbrales simplificados. No reemplaza un modelo hidraulico calibrado.
 */
export function calculateRiskScore(config: ScenarioConfig): ScenarioResult {
  // Scores individuales (0-100)
  const score_lluvia = Math.round(calcScoreLluvia(config.lluvia_mm));
  const score_hidrologico = Math.round(calcScoreHidrologico(config.caudal_egreso, config.aporte_cuencas_intermedias));
  const score_territorial = Math.round(calcScoreTerritorial(config.saturacion_terreno));
  const score_historico = Math.round(calcScoreHistorico(config.lluvia_mm, config.caudal_egreso, config.aporte_cuencas_intermedias));
  const score_vulnerabilidad = Math.round(calcScoreVulnerabilidad(config.caudal_egreso, config.aporte_cuencas_intermedias, config.saturacion_terreno));

  // Score total ponderado
  const pesos: ScenarioWeights = config.pesos;
  const score_total = Math.round(
    score_lluvia * pesos.lluvia +
    score_hidrologico * pesos.hidrologico +
    score_territorial * pesos.territorial +
    score_historico * pesos.historico +
    score_vulnerabilidad * pesos.vulnerabilidad
  );

  // Caudal total
  const caudal_total_estimado = config.caudal_egreso + config.aporte_cuencas_intermedias;

  // Comparacion con umbrales
  const supera_capacidad_cauce = caudal_total_estimado > SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s;
  const supera_umbral_desborde = caudal_total_estimado > SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s;

  // Nivel de riesgo
  const nivel_riesgo = determinarNivelRiesgo(score_total);

  // Sectores, descripcion, limitaciones, recomendaciones
  const sectores_vigilar = generarSectoresVigilar(score_total, caudal_total_estimado);
  const descripcion_tecnica = generarDescripcionTecnica(caudal_total_estimado, nivel_riesgo, supera_capacidad_cauce, supera_umbral_desborde);
  const limitaciones = generarLimitaciones(nivel_riesgo);
  const recomendaciones = generarRecomendaciones(nivel_riesgo);

  // Certainty siempre exploratoria o preliminar
  const certainty = config.tipo === 'personalizado'
    ? 'escenario_exploratorio' as const
    : 'estimacion_preliminar' as const;

  return {
    score_total,
    score_lluvia,
    score_hidrologico,
    score_territorial,
    score_historico,
    score_vulnerabilidad,
    nivel_riesgo,
    caudal_total_estimado,
    supera_capacidad_cauce,
    supera_umbral_desborde,
    sectores_vigilar,
    descripcion_tecnica,
    limitaciones,
    recomendaciones,
    certainty,
  };
}

// --- Utilidades de color y etiquetado ---

/**
 * Devuelve el color hexadecimal asociado al nivel de riesgo.
 */
export function getRiskColor(nivel: string): string {
  switch (nivel) {
    case 'bajo':
      return '#22c55e'; // green-500
    case 'moderado':
      return '#f59e0b'; // amber-500
    case 'alto':
      return '#f97316'; // orange-500
    case 'muy_alto':
      return '#ef4444'; // red-500
    case 'critico':
      return '#991b1b'; // red-800
    default:
      return '#6b7280'; // gray-500
  }
}

/**
 * Devuelve la etiqueta en español para un score numerico.
 */
export function getRiskLabel(score: number): string {
  if (score < 25) return 'Bajo';
  if (score < 50) return 'Moderado';
  if (score < 75) return 'Alto';
  if (score < 90) return 'Muy Alto';
  return 'Critico';
}
