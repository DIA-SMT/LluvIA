// ============================================================
// LluvIA - Servicio mock de IA (preparado para integracion futura)
// ============================================================

import type { AIMessage, CertaintyLevel } from '../types';

// --- Helpers ---

let messageCounter = 0;

function createId(): string {
  messageCounter++;
  return `ai_${Date.now()}_${messageCounter}`;
}

function now(): string {
  return new Date().toISOString();
}

/**
 * Simula un delay de red para hacer la experiencia mas realista.
 */
function simulateDelay(minMs = 400, maxMs = 1200): Promise<void> {
  const delay = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

// --- Deteccion de intenciones por keywords ---

interface MockResponse {
  content: string;
  certainty: CertaintyLevel;
  sources: string[];
}

function detectIntent(query: string): string {
  const q = query.toLowerCase();

  // Escenario de lluvia
  if (q.includes('si caen') || q.includes('mm de lluvia') || q.includes('precipitacion') || q.includes('lluvia de')) {
    return 'rainfall_scenario';
  }

  // Comparacion historica
  if (q.includes('historico') || q.includes('historica') || q.includes('comparar') || q.includes('evento pasado') || q.includes('febrero 2025') || q.includes('marzo 2024')) {
    return 'historical_comparison';
  }

  // Resumen tecnico
  if (q.includes('resumen') || q.includes('situacion actual') || q.includes('estado del sistema') || q.includes('dashboard')) {
    return 'technical_summary';
  }

  // Datos faltantes
  if (q.includes('faltante') || q.includes('dato que falta') || q.includes('brecha') || q.includes('no tenemos') || q.includes('datos faltantes') || q.includes('vacios')) {
    return 'missing_data';
  }

  // Texto para reporte
  if (q.includes('reporte') || q.includes('informe') || q.includes('conclusion') || q.includes('redactar') || q.includes('texto para')) {
    return 'report_text';
  }

  // Drenaje urbano / colectores
  if (q.includes('drenaje') || q.includes('colector') || q.includes('canal norte') || q.includes('canal sur') || q.includes('alberdi') || q.includes('panama') || q.includes('alvarez condarco') || q.includes('macrodrenaje')) {
    return 'drainage_system';
  }

  // Modelos HEC-RAS / HEC-HMS
  if (q.includes('hec-ras') || q.includes('hec-hms') || q.includes('hec ras') || q.includes('modelo') || q.includes('tirante') || q.includes('dxv') || q.includes('sumergencia') || q.includes('lidar')) {
    return 'hydraulic_model';
  }

  // Multitemporal / migración del cauce
  if (q.includes('multitemporal') || q.includes('migracion') || q.includes('cauce historico') || q.includes('1944') || q.includes('piedritas') || q.includes('geomorfolog')) {
    return 'multitemporal';
  }

  return 'default';
}

// --- Generadores de respuesta por intencion ---

function generateRainfallScenario(query: string, _context: any): MockResponse {
  // Intentar extraer el valor de mm del query
  const mmMatch = query.match(/(\d+)\s*mm/);
  const mm = mmMatch ? parseInt(mmMatch[1], 10) : 80;

  let analisis: string;
  let certainty: CertaintyLevel;

  if (mm <= 30) {
    analisis = `Con una precipitacion de ${mm} mm, el impacto seria limitado. El terreno absorberia buena parte del agua si la saturacion es menor al 60%. El caudal del Rio Sali no se veria significativamente afectado de forma directa por esta lluvia.\n\nSin embargo, se debe considerar que el efecto depende de la duracion e intensidad del evento, y del estado previo de saturacion del suelo.`;
    certainty = 'inferencia_tecnica';
  } else if (mm <= 80) {
    analisis = `Una lluvia de ${mm} mm representa un evento moderado a significativo. Dependiendo de la duracion, podria generar escurrimiento superficial considerable en la cuenca urbana.\n\nSi el terreno esta saturado (>70%), los canales Sur y Norte podrian verse comprometidos. Se recomienda monitorear las descargas de ambos canales al Rio Sali para detectar efecto remanso.\n\nEl aporte pluvial a cuencas intermedias incrementaria el caudal total en el tramo urbano.`;
    certainty = 'inferencia_tecnica';
  } else if (mm <= 120) {
    analisis = `Un evento de ${mm} mm es de alta significancia. Eventos historicos similares (Marzo 2024: 110mm, Febrero 2025: 130mm) generaron desbordes e inundaciones afectando entre 300 y 800 familias.\n\nCon suelo saturado, la mayor parte del agua escurriria superficialmente. El colapso del sistema de macrodrenaje urbano (Canal Sur, Canal Norte) es altamente probable. El efecto remanso bloquearia descargas e induciria anegamientos retrogrados.\n\nSe recomienda considerar activacion del protocolo COEM.`;
    certainty = 'escenario_exploratorio';
  } else {
    analisis = `${mm} mm constituyen un evento extremo. La Precipitacion Maxima Probable (PMP) para la cuenca se ubica en rangos similares. Este nivel de lluvia, combinado con erogaciones elevadas desde El Cadillal, generaria un colapso tridimensional del sistema hidrico metropolitano.\n\nLa poblacion potencialmente evacuable superaria las 12.000 familias. Se requeriria activacion de emergencia maxima con evacuacion masiva.\n\nIMPORTANTE: Este analisis es exploratorio y no reemplaza un modelo hidraulico calibrado.`;
    certainty = 'escenario_exploratorio';
  }

  return {
    content: analisis + '\n\n**Limitaciones:** Este analisis se basa en umbrales simplificados y datos historicos. No se cuenta con modelo hidraulico 2D calibrado ni con DEM LiDAR de alta resolucion para el tramo urbano. Los valores son orientativos.',
    certainty,
    sources: ['Datos historicos LluvIA', 'Umbrales SYSTEM_CONSTANTS', 'Registros de eventos previos'],
  };
}

function generateHistoricalComparison(_query: string, _context: any): MockResponse {
  return {
    content: `**Comparacion con eventos historicos:**

- **Febrero 2025:** Lluvia de 130mm en 16h en El Cadillal. Erogacion elevada combinada con lluvias locales. Desborde del Rio Sali con 0.8m de profundidad estimada durante 14 horas. 800 familias afectadas.

- **Marzo 2024:** Lluvia de 110mm en 12h en SMT Centro. Inundacion en Banda del Rio Sali con 1.0m de profundidad, 18 horas de duracion. 600 familias afectadas. La escasa pendiente en margen izquierda favorecio retencion prolongada.

- **Enero 2024:** Evento mixto con 150mm en 20h. Remanso por crecida del Sali bloqueo descarga del Canal Norte. 300 familias afectadas.

La situacion actual presenta similitudes con Febrero 2025 en cuanto a la combinacion de erogacion desde El Cadillal y lluvia local sostenida.

**Limitaciones:** La comparacion directa entre eventos es aproximada. Cada evento tiene condiciones antecedentes diferentes (saturacion del suelo, estado de infraestructura, nivel inicial del embalse).`,
    certainty: 'dato_historico',
    sources: ['Registros historicos LluvIA', 'historicalFloodZones', 'rainfallEvents'],
  };
}

function generateTechnicalSummary(_query: string, _context: any): MockResponse {
  return {
    content: `**Resumen de situacion (generado automaticamente):**

El sistema se encuentra en estado de **alerta**. El Dique El Cadillal opera con compuertas abiertas, manteniendo una erogacion de ~150 m3/s frente a un ingreso de ~188 m3/s (diferencial de ~38 m3/s retenido). La cota del embalse esta en 605.48 msnm, proxima a la cota de espera de crecientes (605.50 msnm).

La funcion de laminacion del embalse esta activa pero con capacidad remanente limitada. El Dique Escaba, aguas arriba en otro subsistema, ha perdido capacidad de atenuacion y eroga ~250 m3/s al rio Marapa con desbordes severos.

En el tramo urbano del Rio Sali, el caudal se mantiene por debajo de la capacidad del cauce (250 m3/s). Sin embargo, no se cuenta con telemetria en tiempo real en puentes criticos para verificar condiciones in situ.

Los canales Sur y Norte presentan deterioro avanzado y seccion insuficiente.

**Limitaciones:** Los datos de erogacion e ingreso al embalse son estimaciones basadas en el ultimo dato oficial (11/03/2026, 09:58h). No se dispone de mediciones en tiempo real verificadas para el tramo urbano.`,
    certainty: 'estimacion_preliminar',
    sources: ['currentSystemState', 'hydrologicalMeasurements', 'Datos oficiales Min. Obras Publicas'],
  };
}

function generateMissingData(_query: string, _context: any): MockResponse {
  return {
    content: `**Brechas de datos identificadas:**

1. **Telemetria en tiempo real - Tramo urbano:** No se detectan estaciones fluviometricas con reporte publico en tiempo real sobre puentes criticos del Rio Sali en SMT. Criticidad: ALTA.

2. **Batimetria actualizada del cauce:** No se cuenta con relevamiento batimetrico post-temporales 2026. Impacto: impide calcular con precision la seccion hidraulica disponible.

3. **DEM LiDAR de alta resolucion:** No disponible para la planicie de inundacion urbana. Impacto: impide modelar la expansion lateral del flujo.

4. **Aforos en descargas de canales:** Sin datos telemetricos en las descargas del Canal Norte y Canal Sur al Rio Sali. Impacto: no se puede cuantificar el efecto remanso.

5. **Curvas de gasto locales:** No calibradas para el tramo urbano. Impacto: la relacion caudal-nivel es imprecisa.

6. **Datos de cuencas intermedias:** Los aportes entre El Cadillal y el tramo urbano son estimaciones, no mediciones directas.

7. **Precipitacion en tiempo real distribuida:** Se cuenta con estaciones puntuales pero no con red densa de pluviometros o radar meteorologico local.

**Recomendacion:** Priorizar la instalacion de sensores de nivel en Puente Lucas Cordoba y Puente San Cayetano como accion inmediata de bajo costo relativo.`,
    certainty: 'dato_confirmado',
    sources: ['Analisis de brechas LluvIA', 'criticalPoints', 'infrastructure'],
  };
}

function generateReportText(_query: string, _context: any): MockResponse {
  return {
    content: `**Borrador de conclusion preliminar para informe:**

El analisis exploratorio del sistema hidrico del Rio Sali en su tramo metropolitano indica un estado de alerta sostenida al 12 de marzo de 2026. El Dique El Cadillal mantiene operacion de laminacion activa con cota proxima a la espera de crecientes, reteniendo un diferencial estimado de 38 m3/s.

El caudal de erogacion actual (~150 m3/s) se ubica por debajo de la capacidad del cauce en condiciones normales (250 m3/s). Sin embargo, la acumulacion de lluvia de los dias previos (>300mm acumulados en la cuenca desde el 8 de marzo), la saturacion elevada del terreno, y el deterioro estructural del sistema de macrodrenaje urbano configuran un escenario de vulnerabilidad significativa ante un nuevo pulso de precipitacion.

Se identifican 21 barrios con un total estimado de ~12.000 familias (~53.000 personas) en condicion de vulnerabilidad directa, de los cuales 6 presentan vulnerabilidad critica.

Las principales limitaciones del presente analisis son la ausencia de telemetria en tiempo real en el tramo urbano, la falta de modelo hidraulico 2D calibrado, y la dependencia de estimaciones para aportes de cuencas intermedias.

**NOTA:** Este texto es un borrador generado automaticamente y requiere revision por el equipo tecnico antes de su publicacion. Los valores numericos deben ser verificados contra los datos mas recientes disponibles.`,
    certainty: 'estimacion_preliminar',
    sources: ['Datos compilados LluvIA', 'defaultScenarios', 'neighborhoods', 'hydrologicalMeasurements'],
  };
}

function generateDrainageSystem(_query: string, _context: any): MockResponse {
  return {
    content: `**Sistema de macrodrenaje urbano — Diagnóstico integrado:**

El sistema de drenaje del sector norte-oeste de SMT presenta un cuadro crítico documentado por el Ing. Civil Claudio Bravo (relevamiento 13/11/2025):

**Colector Alberdi Norte (PROMEBA 2006):**
- Canal de HºAº de 2.5×1.2m, 1300m de longitud
- Caudal aproximado: ~10 m³/s
- Desemboca en **Calle 12 de Octubre** que NO tiene capacidad de conducción
- Los espacios verdes de laminación previstos en PROMEBA 2004 **nunca se construyeron** (predio ATSA)
- Resultado: la plazoleta de Calles Suipacha y Bolivia actúa como "laguna de laminación involuntaria" — el agua llega a las ventanas de las viviendas

**Colector Uruguay-Álvarez Condarco:**
- **Totalmente colapsado**
- Imbornales que funcionan de manera inversa
- Entubamiento obstruido, calles ocupadas/usurpadas
- Aguas drenan hacia Avda. Siria y por Calles Bolivia, Chile, Uruguay

**Proyecto Colector Norte Panamá (propuesto, 2025):**
- Colector principal del Plan de Emergencia Hídrica MSMTuc
- Modelado con HEC-RAS sobre relevamiento LiDAR 2025
- Incluye colectores secundarios y espacio de laminación en **Campo Norte**
- Posible laguna de laminación tentativa

**Recomendación del informe:** Ordenar 150m entre Calle Suipacha y terraplén de la Vía hasta Calle Perú. Conducir el colector hasta Avda. Siria por terrenos paralelos a vía FFCC Mitre, hacia Calles Perú y Panamá.

**Limitaciones:** Este diagnóstico cubre el sector norte-oeste. No se dispone de análisis equivalente para otros sectores del sistema de macrodrenaje.`,
    certainty: 'dato_confirmado',
    sources: ['Informe Ing. Claudio Bravo 19/11/2025', 'Proyecto Colector Norte Panamá — Comité Emergencias Hídricas', 'drainageInfrastructure'],
  };
}

function generateHydraulicModel(_query: string, _context: any): MockResponse {
  return {
    content: `**Modelos hidráulicos disponibles en el sistema:**

Se dispone de tres salidas de modelación calibrada realizadas por el Comité de Emergencias Hídricas de SMT, sobre la base de un relevamiento **LiDAR 2025**:

**1. HEC-HMS — Sector Sur SMT (Tirante de agua)**
- Evento de diseño: lluvia medida en Yerba Buena el 12/02/2021
- Intensidad pico: **177.6 mm/h** ajustada para SMT
- Recurrencia: **25 años**
- Rango de tirantes: **0.0 a 0.7 m**
- Cobertura: toda la trama urbana del Sector Sur
- Zonas más afectadas: Av. Roca/Lincoln, Av. Colón/Canal Sur, diagonal Sur

**2. HEC-RAS — Zona 1 Colector Norte Panamá (Tirante)**
- Mismo evento de diseño (177.6 mm/h, Rec. 25 años)
- Sector Oeste — situación actual (sin Colector Norte Panamá)
- Rango de tirantes: **0.20 a >0.80 m**
- Muestra la infraestructura propuesta: Colector Norte Panamá, colectores secundarios, espacios de laminación, laguna tentativa en Campo Norte

**3. HEC-RAS — Zona 1 Colector Norte Panamá (Índice de Sumergencia D×V)**
- **D×V = Profundidad × Velocidad** del flujo
- Rango: **0.0 a 0.8 m²/s**
- Umbrales de peligrosidad:
  - D×V > 0.25 m²/s → difícil caminar
  - D×V > 0.50 m²/s → peligroso para personas de pie
  - D×V > 1.0 m²/s → arrastra vehículos

Estos modelos permiten **validar los escenarios heurísticos** del sistema con datos calibrados reales. La existencia del LiDAR 2025 es un activo técnico significativo para la toma de decisiones.

**Limitaciones:** Las salidas de modelo son rasters estáticos para un único evento de diseño. Para evaluar otros escenarios se requeriría correr nuevamente los modelos con diferentes condiciones de borde.`,
    certainty: 'dato_confirmado',
    sources: ['HEC-HMS Sector Sur SMT', 'HEC-RAS Zona 1 — Tirante', 'HEC-RAS Zona 1 — DxV', 'LiDAR 2025'],
  };
}

function generateMultitemporal(_query: string, _context: any): MockResponse {
  return {
    content: `**Análisis multitemporal del Río Salí — Migración del cauce (1944-2025):**

El Comité de Emergencias Hídricas realizó un análisis comparativo del trazado del cauce principal del Río Salí en 5 épocas, con referencia al B° Las Piedritas:

| Época | Fuente | Ancho estimado |
|---|---|---|
| **1944** | Mosaico aéreo | ~200 m (múltiples brazos activos) |
| **1968** | Mosaico aéreo | ~150 m (cauce ya reducido) |
| **2000** | Mosaico aéreo | ~100 m (urbanización avanzada) |
| **2013** | Satelital | ~80 m (cauce confinado) |
| **2025** | LiDAR | ~75 m (situación actual) |

**Hallazgo clave:** El cauce se redujo de ~200m a ~75m en 80 años. La diferencia (~125m de ancho) es terreno que **hoy está urbanizado** — barrios enteros como Las Piedritas están construidos sobre lo que era el cauce activo.

**Implicancia para el riesgo:** Donde el río estuvo, puede volver. En un evento extremo (Escenario 3), el Río Salí podría expandirse de 75m a 400-600m de ancho, reocupando parte de su antigua planicie de inundación activa.

Este análisis valida la clasificación de riesgo geomorfológico de los barrios RENABAP ubicados sobre terrazas bajas e inestables dentro de la línea de ribera geomorfológica.

**Limitaciones:** Las trazas anteriores a 2025 son interpretaciones sobre imágenes históricas con resolución variable. El ancho es estimativo. Las coordenadas exactas de referencia corresponden al sector próximo al B° Las Piedritas y Av. Circunvalación.`,
    certainty: 'dato_confirmado',
    sources: ['Análisis Multitemporal Río Salí — Comité Emergencias Hídricas', 'LiDAR 2025', 'Mosaicos aéreos 1944/1968/2000', 'Satelital 2013'],
  };
}

function generateDefault(_query: string, _context: any): MockResponse {
  return {
    content: `Entiendo tu consulta. Con la informacion disponible en el sistema, puedo indicar lo siguiente:

El sistema LluvIA esta operando con datos actualizados hasta las 06:00h del 12 de marzo de 2026. El estado general es de **alerta** con monitoreo activo.

Si necesitas un analisis mas especifico, puedo ayudarte con:
- Escenarios de lluvia ("si caen X mm...")
- Comparacion con eventos historicos
- Resumen tecnico de la situacion actual
- Identificacion de datos faltantes
- Borrador de texto para informes
- **Sistema de drenaje urbano** (colectores, Alberdi Norte, Panamá)
- **Modelos hidráulicos** (HEC-RAS, HEC-HMS, tirante, D×V)
- **Análisis multitemporal** del cauce del Río Salí (1944-2025)

**Limitacion:** Las respuestas generadas son exploratorias y se basan en umbrales simplificados. No reemplazan el criterio tecnico de un ingeniero hidraulico ni un modelo calibrado.`,
    certainty: 'estimacion_preliminar',
    sources: ['Sistema LluvIA'],
  };
}

// --- Funcion principal ---

/**
 * Genera una respuesta mock de IA basada en el query del usuario.
 *
 * En una integracion futura, esta funcion se reemplazaria por una
 * llamada a una API de LLM (Claude, GPT, etc.) con el contexto
 * del dashboard como system prompt.
 *
 * @param query - Pregunta o instruccion del usuario
 * @param context - Estado actual del dashboard (escenarios, mediciones, etc.)
 * @returns Mensaje de IA con contenido, certeza y fuentes
 */
export async function generateAIResponse(query: string, context: any = {}): Promise<AIMessage> {
  // Simular latencia de red
  await simulateDelay();

  const intent = detectIntent(query);

  let response: MockResponse;

  switch (intent) {
    case 'rainfall_scenario':
      response = generateRainfallScenario(query, context);
      break;
    case 'historical_comparison':
      response = generateHistoricalComparison(query, context);
      break;
    case 'technical_summary':
      response = generateTechnicalSummary(query, context);
      break;
    case 'missing_data':
      response = generateMissingData(query, context);
      break;
    case 'report_text':
      response = generateReportText(query, context);
      break;
    case 'drainage_system':
      response = generateDrainageSystem(query, context);
      break;
    case 'hydraulic_model':
      response = generateHydraulicModel(query, context);
      break;
    case 'multitemporal':
      response = generateMultitemporal(query, context);
      break;
    default:
      response = generateDefault(query, context);
  }

  return {
    id: createId(),
    role: 'assistant',
    content: response.content,
    timestamp: now(),
    sources: response.sources,
    certainty: response.certainty,
  };
}
