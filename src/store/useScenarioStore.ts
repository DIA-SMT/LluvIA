import { create } from 'zustand';
import type { ScenarioConfig, ScenarioResult } from '../types';
import { defaultScenarios } from '../data/mockData';
import { SYSTEM_CONSTANTS } from '../data/mockData';

interface ScenarioStoreState {
  scenarios: ScenarioConfig[];
  activeScenario: string | null;
  scenarioHistory: { scenarioId: string; timestamp: string; action: string }[];
}

interface ScenarioStoreActions {
  createScenario: (scenario: ScenarioConfig) => void;
  updateScenario: (id: string, updates: Partial<ScenarioConfig>) => void;
  deleteScenario: (id: string) => void;
  setActiveScenario: (id: string | null) => void;
  calculateScenario: (id: string) => void;
}

/**
 * Calcula un resultado simplificado a partir de los parametros de un escenario.
 * Esta es una aproximacion conceptual; un modelo hidrologico real requeriria
 * herramientas como HEC-RAS, batimetria actualizada y curvas de gasto calibradas.
 */
function computeScenarioResult(scenario: ScenarioConfig): ScenarioResult {
  const { rio_sali } = SYSTEM_CONSTANTS;
  const pesos = scenario.pesos;

  // Caudal total estimado = erogacion + aporte cuencas intermedias
  const caudal_total_estimado =
    scenario.caudal_egreso + scenario.aporte_cuencas_intermedias;

  // Scores individuales (0-100)
  const score_lluvia = Math.min(100, (scenario.lluvia_mm / 200) * 100);
  const score_hidrologico = Math.min(
    100,
    (caudal_total_estimado / rio_sali.umbral_desborde_m3s) * 70
  );
  const score_territorial = Math.min(100, scenario.saturacion_terreno);
  const score_historico = Math.min(
    100,
    (scenario.lluvia_mm > 80 ? 60 : 30) +
      (caudal_total_estimado > rio_sali.capacidad_cauce_m3s ? 30 : 10)
  );
  const score_vulnerabilidad = Math.min(
    100,
    (caudal_total_estimado > rio_sali.umbral_desborde_m3s ? 80 : 40) +
      (scenario.saturacion_terreno > 80 ? 20 : 5)
  );

  // Score ponderado
  const score_total = Math.round(
    score_lluvia * pesos.lluvia +
      score_hidrologico * pesos.hidrologico +
      score_territorial * pesos.territorial +
      score_historico * pesos.historico +
      score_vulnerabilidad * pesos.vulnerabilidad
  );

  // Nivel de riesgo
  let nivel_riesgo: ScenarioResult['nivel_riesgo'];
  if (score_total >= 85) nivel_riesgo = 'critico';
  else if (score_total >= 65) nivel_riesgo = 'muy_alto';
  else if (score_total >= 45) nivel_riesgo = 'alto';
  else if (score_total >= 25) nivel_riesgo = 'moderado';
  else nivel_riesgo = 'bajo';

  const supera_capacidad = caudal_total_estimado > rio_sali.capacidad_cauce_m3s;
  const supera_desborde = caudal_total_estimado > rio_sali.umbral_desborde_m3s;

  // Sectores a vigilar segun umbrales
  const sectores_vigilar: string[] = [];
  if (supera_capacidad) {
    sectores_vigilar.push('Costanera Norte (erosion marginal)');
    sectores_vigilar.push('Estribos Puente Lucas Cordoba');
  }
  if (supera_desborde) {
    sectores_vigilar.push('B. Alejandro Heredia y asentamientos ribereños');
    sectores_vigilar.push('Descargas Canal Norte y Canal Sur (efecto remanso)');
    sectores_vigilar.push('Av. Colon y Canal Sur');
    sectores_vigilar.push('CAPS Eva Peron - evacuar preventivamente');
  }
  if (caudal_total_estimado > 800) {
    sectores_vigilar.push('Toda la planicie de inundacion del tramo metropolitano');
    sectores_vigilar.push('Puentes como presas no diseñadas');
  }

  const recomendaciones: string[] = [];
  if (nivel_riesgo === 'bajo' || nivel_riesgo === 'moderado') {
    recomendaciones.push('Mantener monitoreo continuo de estacion INA');
    recomendaciones.push('Vigilar estabilidad de barrancas');
  }
  if (nivel_riesgo === 'alto' || nivel_riesgo === 'muy_alto') {
    recomendaciones.push('Activar protocolo COEM');
    recomendaciones.push('Preparar evacuacion de barrios riberenhos RENABAP');
    recomendaciones.push('Cortar accesos a puentes si nivel supera umbral');
  }
  if (nivel_riesgo === 'critico') {
    recomendaciones.push('Activar emergencia maxima - evacuacion masiva');
    recomendaciones.push('Suspender circulacion sobre todos los puentes');
    recomendaciones.push('Desplegar Rutas Azules (no transito) y Rutas Verdes (escape)');
  }

  return {
    score_total,
    score_lluvia: Math.round(score_lluvia),
    score_hidrologico: Math.round(score_hidrologico),
    score_territorial: Math.round(score_territorial),
    score_historico: Math.round(score_historico),
    score_vulnerabilidad: Math.round(score_vulnerabilidad),
    nivel_riesgo,
    caudal_total_estimado,
    supera_capacidad_cauce: supera_capacidad,
    supera_umbral_desborde: supera_desborde,
    sectores_vigilar,
    descripcion_tecnica: `Caudal total estimado: ${caudal_total_estimado} m3/s. ${
      supera_desborde
        ? 'Se supera el umbral de desborde. El exceso abandona el cauce primario.'
        : supera_capacidad
          ? 'Flujo confinado pero cercano al limite de capacidad del cauce.'
          : 'Flujo dentro de la capacidad normal del cauce.'
    }`,
    limitaciones: [
      'Calculo simplificado sin modelo hidraulico calibrado',
      'Sin batimetria actualizada del cauce',
      'Aportes de cuencas intermedias estimados',
    ],
    recomendaciones,
    certainty: scenario.certainty,
  };
}

export const useScenarioStore = create<ScenarioStoreState & ScenarioStoreActions>(
  (set, get) => ({
    // --- Estado inicial ---
    scenarios: defaultScenarios,
    activeScenario: null,
    scenarioHistory: [],

    // --- Acciones ---
    createScenario: (scenario) =>
      set((state) => ({
        scenarios: [...state.scenarios, scenario],
        scenarioHistory: [
          ...state.scenarioHistory,
          {
            scenarioId: scenario.id,
            timestamp: new Date().toISOString(),
            action: 'created',
          },
        ],
      })),

    updateScenario: (id, updates) =>
      set((state) => ({
        scenarios: state.scenarios.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
        scenarioHistory: [
          ...state.scenarioHistory,
          {
            scenarioId: id,
            timestamp: new Date().toISOString(),
            action: 'updated',
          },
        ],
      })),

    deleteScenario: (id) =>
      set((state) => ({
        scenarios: state.scenarios.filter((s) => s.id !== id),
        activeScenario:
          state.activeScenario === id ? null : state.activeScenario,
        scenarioHistory: [
          ...state.scenarioHistory,
          {
            scenarioId: id,
            timestamp: new Date().toISOString(),
            action: 'deleted',
          },
        ],
      })),

    setActiveScenario: (id) =>
      set({ activeScenario: id }),

    calculateScenario: (id) => {
      const scenario = get().scenarios.find((s) => s.id === id);
      if (!scenario) return;

      const resultado = computeScenarioResult(scenario);

      set((state) => ({
        scenarios: state.scenarios.map((s) =>
          s.id === id ? { ...s, resultado } : s
        ),
        scenarioHistory: [
          ...state.scenarioHistory,
          {
            scenarioId: id,
            timestamp: new Date().toISOString(),
            action: 'calculated',
          },
        ],
      }));
    },
  })
);
