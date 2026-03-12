import type {
  HydrologicalMeasurement,
  RainfallEvent,
  CriticalPoint,
  Neighborhood,
  InfrastructureAsset,
  HistoricalFloodZone,
  Alert,
  SystemState,
  ScenarioConfig,
  TechnicalNote,
  HydraulicModelOutput,
  DrainageInfrastructure,
  MultitemporalTrace,
} from '../types';

// ============================================================
// Datos del sistema hídrico — Basados en información verificada
// Dique El Cadillal / Río Salí / AMeT
// Marzo 2026
// ============================================================

export const SYSTEM_CONSTANTS = {
  embalse: {
    nombre: 'Dique Celestino Gelsi (El Cadillal)',
    capacidad_hm3: 300,
    vertedero_max_m3s: 1300,
    altura_presa_m: 85,
    cota_espera_crecientes: 605.5,
    cota_vertedero: 648.0,
  },
  rio_sali: {
    capacidad_cauce_m3s: 250,
    umbral_desborde_m3s: 315,
    ancho_medio_m: 75,
    pendiente_media: 0.0035,
    tirante_250m3s: 1.92,
    velocidad_media_ms: 2.06,
    diametro_coraza_mm: 65,
    distancia_cadillal_lucas_cordoba_km: 30,
    tiempo_viaje_onda_h_min: 3.5,
    tiempo_viaje_onda_h_max: 5.0,
  },
};

// --- Estado actual del sistema ---
export const currentSystemState: SystemState = {
  status: 'alerta',
  lastUpdate: '2026-03-12T08:37:00-03:00',
  alerts: [
    {
      id: 'a1',
      type: 'warning',
      title: 'Compuertas abiertas en El Cadillal',
      message: 'Las compuertas del dique se mantienen abiertas. Se registró paso de agua sobre RP 347 en zona de central hidroeléctrica.',
      timestamp: '2026-03-12T08:37:00-03:00',
      certainty: 'dato_confirmado',
      active: true,
    },
    {
      id: 'a2',
      type: 'info',
      title: 'Diferencial ingreso-egreso positivo',
      message: 'El embalse retiene ~50 m³/s (ingreso ~200, erogación ~150). Función de laminación activa.',
      timestamp: '2026-03-11T09:58:00-03:00',
      certainty: 'inferencia_tecnica',
      active: true,
    },
    {
      id: 'a3',
      type: 'warning',
      title: 'Dique Escaba en cota de vertedero',
      message: 'El Dique Escaba perdió capacidad de atenuación. Erogación ~250 m³/s. Desbordes severos en río Marapa.',
      timestamp: '2026-03-11T09:58:00-03:00',
      certainty: 'dato_confirmado',
      active: true,
    },
    {
      id: 'a4',
      type: 'danger',
      title: 'Sin telemetría en tiempo real en tramo urbano',
      message: 'No se detectan estaciones fluviométricas con reporte público en tiempo real sobre puentes críticos del Río Salí en SMT.',
      timestamp: '2026-03-12T00:00:00-03:00',
      certainty: 'dato_confirmado',
      active: true,
    },
  ],
  observations: [
    'Situación reportada oficialmente como controlada por el Ministerio de Obras Públicas.',
    'La cota 605,50 msnm corresponde a "espera de crecientes" — permite maniobrabilidad.',
    'El Canal Sur y el Canal Norte presentan deterioro avanzado y sección insuficiente.',
    'Se identifican 31 puntos de colapso urbano en el Plan de Contingencia 2025.',
  ],
};

// --- Mediciones hidrológicas (serie temporal simulada) ---
export const hydrologicalMeasurements: HydrologicalMeasurement[] = [
  { id: 'h1', timestamp: '2026-03-08T06:00:00', caudal_ingreso: 85, caudal_egreso: 80, nivel_embalse: 604.2, lluvia_mm: 12, diferencia: 5, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h2', timestamp: '2026-03-08T12:00:00', caudal_ingreso: 95, caudal_egreso: 85, nivel_embalse: 604.3, lluvia_mm: 18, diferencia: 10, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h3', timestamp: '2026-03-08T18:00:00', caudal_ingreso: 110, caudal_egreso: 90, nivel_embalse: 604.5, lluvia_mm: 25, diferencia: 20, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h4', timestamp: '2026-03-09T00:00:00', caudal_ingreso: 130, caudal_egreso: 95, nivel_embalse: 604.7, lluvia_mm: 32, diferencia: 35, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h5', timestamp: '2026-03-09T06:00:00', caudal_ingreso: 145, caudal_egreso: 100, nivel_embalse: 604.9, lluvia_mm: 28, diferencia: 45, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h6', timestamp: '2026-03-09T12:00:00', caudal_ingreso: 160, caudal_egreso: 110, nivel_embalse: 605.0, lluvia_mm: 35, diferencia: 50, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h7', timestamp: '2026-03-09T18:00:00', caudal_ingreso: 175, caudal_egreso: 120, nivel_embalse: 605.1, lluvia_mm: 42, diferencia: 55, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h8', timestamp: '2026-03-10T00:00:00', caudal_ingreso: 185, caudal_egreso: 130, nivel_embalse: 605.2, lluvia_mm: 55, diferencia: 55, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h9', timestamp: '2026-03-10T06:00:00', caudal_ingreso: 195, caudal_egreso: 135, nivel_embalse: 605.3, lluvia_mm: 48, diferencia: 60, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h10', timestamp: '2026-03-10T12:00:00', caudal_ingreso: 200, caudal_egreso: 140, nivel_embalse: 605.35, lluvia_mm: 38, diferencia: 60, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h11', timestamp: '2026-03-10T18:00:00', caudal_ingreso: 205, caudal_egreso: 145, nivel_embalse: 605.4, lluvia_mm: 30, diferencia: 60, fuente: 'DPA Tucumán', certainty: 'dato_historico' },
  { id: 'h12', timestamp: '2026-03-11T00:00:00', caudal_ingreso: 210, caudal_egreso: 145, nivel_embalse: 605.42, lluvia_mm: 22, diferencia: 65, fuente: 'Min. Obras Públicas', certainty: 'dato_historico' },
  { id: 'h13', timestamp: '2026-03-11T06:00:00', caudal_ingreso: 205, caudal_egreso: 148, nivel_embalse: 605.45, lluvia_mm: 15, diferencia: 57, fuente: 'Min. Obras Públicas', certainty: 'dato_historico' },
  { id: 'h14', timestamp: '2026-03-11T09:58:00', caudal_ingreso: 200, caudal_egreso: 150, nivel_embalse: 605.5, lluvia_mm: 10, diferencia: 50, fuente: 'Min. Obras Públicas (oficial)', certainty: 'dato_confirmado', observaciones: 'Dato oficial publicado por Secretaría de Comunicación Pública' },
  { id: 'h15', timestamp: '2026-03-11T18:00:00', caudal_ingreso: 195, caudal_egreso: 150, nivel_embalse: 605.5, lluvia_mm: 18, diferencia: 45, fuente: 'Estimación', certainty: 'estimacion_preliminar' },
  { id: 'h16', timestamp: '2026-03-12T00:00:00', caudal_ingreso: 190, caudal_egreso: 150, nivel_embalse: 605.48, lluvia_mm: 20, diferencia: 40, fuente: 'Estimación', certainty: 'estimacion_preliminar' },
  { id: 'h17', timestamp: '2026-03-12T06:00:00', caudal_ingreso: 188, caudal_egreso: 150, nivel_embalse: 605.48, lluvia_mm: 15, diferencia: 38, fuente: 'Estimación', certainty: 'estimacion_preliminar' },
];

// --- Eventos de lluvia ---
export const rainfallEvents: RainfallEvent[] = [
  { id: 'r1', fecha: '2026-03-08', duracion_horas: 6, acumulado_mm: 45, intensidad_max_mm_h: 22, estacion: 'El Cadillal', certainty: 'dato_historico' },
  { id: 'r2', fecha: '2026-03-09', duracion_horas: 14, acumulado_mm: 85, intensidad_max_mm_h: 35, estacion: 'El Cadillal', certainty: 'dato_historico' },
  { id: 'r3', fecha: '2026-03-10', duracion_horas: 18, acumulado_mm: 120, intensidad_max_mm_h: 48, estacion: 'El Cadillal', certainty: 'dato_historico' },
  { id: 'r4', fecha: '2026-03-11', duracion_horas: 8, acumulado_mm: 55, intensidad_max_mm_h: 30, estacion: 'SMT Centro', certainty: 'dato_historico' },
  { id: 'r5', fecha: '2026-03-12', duracion_horas: 4, acumulado_mm: 35, intensidad_max_mm_h: 25, estacion: 'SMT Centro', certainty: 'estimacion_preliminar' },
  // Históricos
  { id: 'r6', fecha: '2025-03-15', duracion_horas: 10, acumulado_mm: 95, intensidad_max_mm_h: 40, estacion: 'El Cadillal', certainty: 'dato_historico' },
  { id: 'r7', fecha: '2025-02-20', duracion_horas: 16, acumulado_mm: 130, intensidad_max_mm_h: 55, estacion: 'El Cadillal', certainty: 'dato_historico' },
  { id: 'r8', fecha: '2024-03-10', duracion_horas: 12, acumulado_mm: 110, intensidad_max_mm_h: 42, estacion: 'SMT Centro', certainty: 'dato_historico' },
  { id: 'r9', fecha: '2024-01-28', duracion_horas: 20, acumulado_mm: 150, intensidad_max_mm_h: 60, estacion: 'El Cadillal', certainty: 'dato_historico' },
  { id: 'r10', fecha: '2023-12-05', duracion_horas: 8, acumulado_mm: 75, intensidad_max_mm_h: 38, estacion: 'SMT Centro', certainty: 'dato_historico' },
];

// --- Puntos críticos ---
export const criticalPoints: CriticalPoint[] = [
  // Puentes
  { id: 'cp1', nombre: 'Puente Lucas Córdoba', tipo: 'puente', lat: -26.8213, lon: -65.1739, descripcion: 'Puente principal sobre Río Salí. Sección de control crítica. Efecto de estrangulamiento por terraplenes de aproximación.', riesgo: 'alto', capacidad_m3s: 315, certainty: 'dato_confirmado', observaciones: 'Riesgo de obstrucción por empalizadas y acumulación de sedimentos en pilas' },
  { id: 'cp2', nombre: 'Puente Oscar Barros', tipo: 'puente', lat: -26.8350, lon: -65.1680, descripcion: 'Puente sobre Río Salí. Constricción artificial del cauce.', riesgo: 'alto', certainty: 'dato_confirmado' },
  { id: 'cp3', nombre: 'Puente San Cayetano', tipo: 'puente', lat: -26.8450, lon: -65.1620, descripcion: 'Puente sobre Río Salí. Punto de estrechamiento crítico.', riesgo: 'alto', certainty: 'dato_confirmado', observaciones: 'En escenario extremo, lámina de agua podría alcanzar intradós del tablero' },
  { id: 'cp4', nombre: 'Puente Ferroviario (antiguo)', tipo: 'puente', lat: -26.8150, lon: -65.1760, descripcion: 'Estructura antigua. Efecto vertedero de pared gruesa.', riesgo: 'medio', certainty: 'dato_confirmado' },
  // Canales
  { id: 'cp5', nombre: 'Descarga Canal Sur al Río Salí', tipo: 'canal', lat: -26.8500, lon: -65.1600, descripcion: 'Punto de descarga del Canal Sur. Vulnerable a efecto remanso cuando sube el nivel del río.', riesgo: 'critico', certainty: 'dato_confirmado', observaciones: 'Canal en estado de deterioro avanzado y sección insuficiente' },
  { id: 'cp6', nombre: 'Descarga Canal Norte al Río Salí', tipo: 'canal', lat: -26.8000, lon: -65.1800, descripcion: 'Descarga del Canal Norte. Capacidad frecuentemente superada.', riesgo: 'alto', certainty: 'dato_confirmado' },
  // Puntos de anegamiento urbano (del Plan de Contingencia)
  { id: 'cp7', nombre: 'Av. Roca y Lincoln', tipo: 'punto_anegamiento', lat: -26.8280, lon: -65.2050, descripcion: 'Punto crítico identificado en Plan de Contingencia 2025. Anegamiento recurrente.', riesgo: 'alto', certainty: 'dato_confirmado' },
  { id: 'cp8', nombre: 'Av. Colón y Canal Sur', tipo: 'punto_anegamiento', lat: -26.8420, lon: -65.1950, descripcion: 'Intersección crítica. Colapso de drenaje por interferencia con Canal Sur deteriorado.', riesgo: 'critico', certainty: 'dato_confirmado' },
  { id: 'cp9', nombre: 'Diagonal Sur entre Olleros y Canal Sur', tipo: 'punto_anegamiento', lat: -26.8380, lon: -65.1980, descripcion: 'Zona baja con drenaje deficiente. Afectación por remanso del Canal Sur.', riesgo: 'alto', certainty: 'dato_confirmado' },
  { id: 'cp10', nombre: 'Pedro M. Aráoz y Peirano', tipo: 'punto_anegamiento', lat: -26.8350, lon: -65.2020, descripcion: 'Punto de anegamiento recurrente identificado en Plan de Contingencia.', riesgo: 'medio', certainty: 'dato_confirmado' },
  { id: 'cp11', nombre: 'Av. Tarulli', tipo: 'punto_anegamiento', lat: -26.8300, lon: -65.1900, descripcion: 'Avenida con registros de inundación en eventos intensos.', riesgo: 'medio', certainty: 'dato_confirmado' },
  { id: 'cp12', nombre: '24 de Septiembre y Bernabé Aráoz', tipo: 'punto_anegamiento', lat: -26.8250, lon: -65.2080, descripcion: 'Nodo urbano con acumulación pluvial.', riesgo: 'medio', certainty: 'dato_confirmado' },
  // Monitoreo
  { id: 'cp13', nombre: 'Estación INA Salí - RP Nº323', tipo: 'monitoreo', lat: -26.7800, lon: -65.1900, descripcion: 'Estación hidrométrica del INA. Serie de altura en metros. Última actualización: 11/03/2026.', riesgo: 'bajo', certainty: 'dato_confirmado', observaciones: 'Único punto de control verificado en el sistema INA para el río en Tucumán' },
  { id: 'cp14', nombre: 'Dique El Cadillal - Salida', tipo: 'monitoreo', lat: -26.5730, lon: -65.2030, descripcion: 'Punto de control de erogación del sistema de presa.', riesgo: 'bajo', certainty: 'dato_confirmado' },
  // Equipamientos críticos
  { id: 'cp15', nombre: 'CAPS Eva Perón (La Cerámica, BRS)', tipo: 'equipamiento', lat: -26.8320, lon: -65.1550, descripcion: 'Centro de Atención Primaria en zona ribereña. Debe ser evacuado preventivamente en Escenario 2+.', riesgo: 'alto', certainty: 'dato_confirmado' },
  // Zona de RP 347
  { id: 'cp16', nombre: 'RP 347 - Central Hidroeléctrica', tipo: 'punto_anegamiento', lat: -26.6200, lon: -65.2100, descripcion: 'Zona donde se reportó paso de agua sobre calzada con compuertas abiertas (12/03/2026).', riesgo: 'alto', certainty: 'dato_confirmado', observaciones: 'Primer corredor de afectación aguas abajo del dique' },
  // --- Puntos críticos de drenaje urbano (Informe Ing. Bravo 19/11/2025) ---
  { id: 'cp17', nombre: 'Descarga Alberdi Norte en Calle 12 de Octubre', tipo: 'drenaje', lat: -26.8180, lon: -65.2050, descripcion: 'Punto donde el Colector Alberdi Norte (10 m³/s) descarga a cielo abierto en Calle 12 de Octubre. La calle no tiene capacidad para conducir el caudal. Aguas residuales vierten al canal.', riesgo: 'critico', certainty: 'dato_confirmado', observaciones: 'Foto 3: reja obstruida, olor insoportable. Debe insertarse en futuro Colector Panamá.' },
  { id: 'cp18', nombre: 'Plazoleta Suipacha y Bolivia', tipo: 'punto_anegamiento', lat: -26.8220, lon: -65.2090, descripcion: 'Plazoleta inundable en intersección Bolivia/Suipacha. Actúa como laguna de laminación involuntaria. Mezcla de tuberías cloacales y pluviales. Agua ingresa por ventanas de viviendas.', riesgo: 'critico', certainty: 'dato_confirmado', observaciones: 'Foto 5 del informe Ing. Bravo. Gran cantidad de irregularidades.' },
  { id: 'cp19', nombre: 'Reja captación Don Orione (obstruida)', tipo: 'obstruccion', lat: -26.8130, lon: -65.2135, descripcion: 'Reja de captación en entrada del Colector Alberdi Norte. Completamente obstruida por basura y sedimentos.', riesgo: 'alto', certainty: 'dato_confirmado', observaciones: 'Foto 1 del informe. Reduce severamente capacidad de ingreso al colector.' },
  { id: 'cp20', nombre: 'Paso bajo terraplén FFCC (sección insuficiente)', tipo: 'estrechamiento', lat: -26.8200, lon: -65.2110, descripcion: 'Pasaje del canal bajo el terraplén del Ferrocarril. Sección insuficiente. Aguas del Colector Alberdi Norte deben pasar por aquí.', riesgo: 'alto', certainty: 'dato_confirmado', observaciones: 'Foto 6: vista interior del entubamiento con sección reducida.' },
  { id: 'cp21', nombre: 'Canales estrangulados post-FFCC', tipo: 'obstruccion', lat: -26.8210, lon: -65.2095, descripcion: 'Laberinto de canales después del terraplén FFCC. Varios tramos tapados por casas, virtualmente estrangulados. Alto nivel de basura.', riesgo: 'critico', certainty: 'dato_confirmado', observaciones: 'Foto 7: canales entre viviendas con sección mínima.' },
  { id: 'cp22', nombre: 'Calle 12 de Octubre — flujo hasta Perú/Bolivia', tipo: 'drenaje', lat: -26.8230, lon: -65.2030, descripcion: 'Gran caudal desciende por Calle 12 de Octubre desde descarga Alberdi Norte hasta intersección Perú/Bolivia. Sin capacidad de conducción.', riesgo: 'alto', certainty: 'dato_confirmado', observaciones: 'El colector debe ser captado para desaguar en Colector Norte o Colector Panamá.' },
  // --- Puntos del Proyecto Colector Norte Panamá (numerados en planos HEC-RAS) ---
  { id: 'cp23', nombre: 'Pto. 10 — Sector Este / Delfín Gallo', tipo: 'punto_anegamiento', lat: -26.8120, lon: -65.1980, descripcion: 'Punto crítico 10 del Proyecto Colector Norte Panamá. Sector Este, zona Delfín Gallo. Tirante >0.60m en modelo HEC-RAS.', riesgo: 'alto', certainty: 'dato_confirmado' },
  { id: 'cp24', nombre: 'Pto. 11 — República de Siria / El Líbano', tipo: 'punto_anegamiento', lat: -26.8140, lon: -65.2000, descripcion: 'Punto crítico 11. Zona Avda. República de Siria / El Líbano. Acumulación significativa en modelo.', riesgo: 'alto', certainty: 'dato_confirmado' },
  { id: 'cp25', nombre: 'Pto. 12 — Pje. Sta. María de Monserrat', tipo: 'punto_anegamiento', lat: -26.8160, lon: -65.2060, descripcion: 'Punto crítico 12. Zona Pasaje Santa María de Monserrat. Colector existente insuficiente.', riesgo: 'alto', certainty: 'dato_confirmado' },
  { id: 'cp26', nombre: 'Pto. 13 — Don Orione / Monserrat', tipo: 'punto_anegamiento', lat: -26.8150, lon: -65.2100, descripcion: 'Punto crítico 13. Intersección Don Orione y Monserrat. Reja de captación obstruida.', riesgo: 'critico', certainty: 'dato_confirmado' },
  { id: 'cp27', nombre: 'Pto. 14 — Pje. Holmberg / Colombia', tipo: 'punto_anegamiento', lat: -26.8220, lon: -65.2200, descripcion: 'Punto crítico 14. Zona Pje. Holmberg y Colombia. Próximo a espacio de laminación Campo Norte.', riesgo: 'alto', certainty: 'dato_confirmado' },
  { id: 'cp28', nombre: 'Pto. 15 — Campo Norte (laminación)', tipo: 'drenaje', lat: -26.8200, lon: -65.2230, descripcion: 'Punto crítico 15. Espacio de laminación tentativo en Campo Norte. Elemento clave del proyecto Colector Norte Panamá.', riesgo: 'medio', certainty: 'inferencia_tecnica' },
  { id: 'cp29', nombre: 'Pto. 16 — Méjico / Sáenz Peña', tipo: 'punto_anegamiento', lat: -26.8170, lon: -65.2180, descripcion: 'Punto crítico 16. Zona Avda. Méjico y Luis Sáenz Peña. Reja de captación con errores de peralte.', riesgo: 'alto', certainty: 'dato_confirmado' },
];

// --- Barrios vulnerables ---
export const neighborhoods: Neighborhood[] = [
  // SMT - Margen derecha - Alta densidad crítica
  { id: 'n1', nombre: 'Alejandro Heredia', municipio: 'SMT', margen: 'derecha', familias_estimadas: 2500, personas_estimadas: 10000, vulnerabilidad: 'critica', distancia_rio_m: 50, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado', observaciones: 'Mayor exponente de riesgo. Ocupación >470.000 m²' },
  { id: 'n2', nombre: 'San Aníbal', municipio: 'SMT', margen: 'derecha', familias_estimadas: 1500, personas_estimadas: 6750, vulnerabilidad: 'critica', distancia_rio_m: 100, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n3', nombre: 'El Salvador', municipio: 'SMT', margen: 'derecha', familias_estimadas: 1200, personas_estimadas: 5400, vulnerabilidad: 'alta', distancia_rio_m: 150, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n4', nombre: 'Ampliación Alejandro Heredia', municipio: 'SMT', margen: 'derecha', familias_estimadas: 840, personas_estimadas: 3780, vulnerabilidad: 'critica', distancia_rio_m: 80, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n5', nombre: 'Autopista Sur', municipio: 'SMT', margen: 'derecha', familias_estimadas: 800, personas_estimadas: 3600, vulnerabilidad: 'alta', distancia_rio_m: 200, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n6', nombre: 'Barrio ATE', municipio: 'SMT', margen: 'derecha', familias_estimadas: 650, personas_estimadas: 2925, vulnerabilidad: 'alta', distancia_rio_m: 250, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n7', nombre: 'Las Palmeras', municipio: 'SMT', margen: 'derecha', familias_estimadas: 641, personas_estimadas: 2885, vulnerabilidad: 'alta', distancia_rio_m: 180, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n8', nombre: 'Costanera Norte', municipio: 'SMT', margen: 'derecha', familias_estimadas: 600, personas_estimadas: 2700, vulnerabilidad: 'critica', distancia_rio_m: 20, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado', observaciones: 'Peligro inminente por desmoronamiento de barrancas en sector no consolidado' },
  { id: 'n9', nombre: 'San Miguel', municipio: 'SMT', margen: 'derecha', familias_estimadas: 600, personas_estimadas: 2700, vulnerabilidad: 'alta', distancia_rio_m: 300, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n10', nombre: 'Néstor Kirchner', municipio: 'SMT', margen: 'derecha', familias_estimadas: 600, personas_estimadas: 2700, vulnerabilidad: 'alta', distancia_rio_m: 250, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n11', nombre: 'Las Piedritas', municipio: 'SMT', margen: 'derecha', familias_estimadas: 550, personas_estimadas: 2475, vulnerabilidad: 'alta', distancia_rio_m: 200, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n12', nombre: 'Francisco 1', municipio: 'SMT', margen: 'derecha', familias_estimadas: 500, personas_estimadas: 2250, vulnerabilidad: 'alta', distancia_rio_m: 220, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  // SMT - Mediana densidad
  { id: 'n13', nombre: 'Canal Norte 2', municipio: 'SMT', margen: 'derecha', familias_estimadas: 400, personas_estimadas: 1800, vulnerabilidad: 'alta', distancia_rio_m: 400, en_planicie_inundacion: false, renabap: true, certainty: 'dato_confirmado', observaciones: 'Condicionado por sistema Canal Norte colapsado' },
  { id: 'n14', nombre: 'Canal Norte', municipio: 'SMT', margen: 'derecha', familias_estimadas: 350, personas_estimadas: 1575, vulnerabilidad: 'alta', distancia_rio_m: 350, en_planicie_inundacion: false, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n15', nombre: 'Ciudadela Norte', municipio: 'SMT', margen: 'derecha', familias_estimadas: 350, personas_estimadas: 1575, vulnerabilidad: 'media', distancia_rio_m: 500, en_planicie_inundacion: false, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n16', nombre: 'Barrio Bienestar', municipio: 'SMT', margen: 'derecha', familias_estimadas: 350, personas_estimadas: 1575, vulnerabilidad: 'media', distancia_rio_m: 450, en_planicie_inundacion: false, renabap: true, certainty: 'dato_confirmado' },
  // BRS - Margen izquierda
  { id: 'n17', nombre: 'Ampliación Cancha Caro', municipio: 'BRS', margen: 'izquierda', familias_estimadas: 80, personas_estimadas: 360, vulnerabilidad: 'critica', distancia_rio_m: 100, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado', observaciones: '>40% población infanto-juvenil (0-14 años). Requiere protocolos de evacuación pediátrica.' },
  { id: 'n18', nombre: 'Presidente Perón', municipio: 'BRS', margen: 'izquierda', familias_estimadas: 300, personas_estimadas: 1350, vulnerabilidad: 'critica', distancia_rio_m: 80, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado', observaciones: 'Identificado como núcleo a relocalizar en planes directores' },
  // Alderetes - Margen izquierda
  { id: 'n19', nombre: '130 Viviendas', municipio: 'Alderetes', margen: 'izquierda', familias_estimadas: 33, personas_estimadas: 150, vulnerabilidad: 'alta', distancia_rio_m: 200, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
  { id: 'n20', nombre: 'Barrio Antena', municipio: 'Alderetes', margen: 'izquierda', familias_estimadas: 200, personas_estimadas: 900, vulnerabilidad: 'alta', distancia_rio_m: 150, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado', observaciones: 'Impactado históricamente por erosión y desbordes recurrentes' },
  { id: 'n21', nombre: 'Ampliación Güemes', municipio: 'Alderetes', margen: 'izquierda', familias_estimadas: 180, personas_estimadas: 810, vulnerabilidad: 'alta', distancia_rio_m: 180, en_planicie_inundacion: true, renabap: true, certainty: 'dato_confirmado' },
];

// --- Infraestructura ---
export const infrastructure: InfrastructureAsset[] = [
  { id: 'i1', nombre: 'Dique Celestino Gelsi (El Cadillal)', tipo: 'defensa', lat: -26.5730, lon: -65.2030, estado: 'operativo', capacidad: '300 hm³ / Vertedero 1300 m³/s', descripcion: 'Sistema de presa principal. Cota actual 605.50 msnm. Operación de laminación activa.', certainty: 'dato_confirmado' },
  { id: 'i2', nombre: 'Canal Sur - SMT', tipo: 'canal', lat: -26.8450, lon: -65.1900, estado: 'deteriorado', descripcion: 'Colector pluvial principal del sur de SMT. Sección insuficiente. Estado de deterioro avanzado y obsolescencia funcional.', certainty: 'dato_confirmado' },
  { id: 'i3', nombre: 'Canal Norte - SMT', tipo: 'canal', lat: -26.8050, lon: -65.1850, estado: 'deteriorado', descripcion: 'Colector pluvial del norte. Capacidad frecuentemente superada endógenamente.', certainty: 'dato_confirmado' },
  { id: 'i4', nombre: 'RN 9 - Tramo metropolitano', tipo: 'ruta', lat: -26.8300, lon: -65.1700, estado: 'operativo', descripcion: 'Ruta nacional que cruza el corredor metropolitano.', certainty: 'dato_confirmado' },
  { id: 'i5', nombre: 'RP 347 - Zona central hidroeléctrica', tipo: 'ruta', lat: -26.6200, lon: -65.2100, estado: 'critico', descripcion: 'Ruta donde se reportó paso de agua sobre calzada (12/03/2026).', certainty: 'dato_confirmado' },
  // --- Infraestructura de drenaje (nuevas fuentes) ---
  { id: 'i6', nombre: 'Colector Alberdi Norte (PROMEBA 2006)', tipo: 'colector', lat: -26.8110, lon: -65.2150, estado: 'deteriorado', capacidad: '~10 m³/s — Sección 2.5×1.2m HºAº — 1300m', descripcion: 'Colector de hormigón armado construido por PROMEBA en 2006. Desemboca en Calle 12 de Octubre sin continuidad. Canal recibe aguas servidas domiciliarias.', certainty: 'dato_confirmado' },
  { id: 'i7', nombre: 'Colector Uruguay-Álvarez Condarco', tipo: 'canal', lat: -26.8250, lon: -65.2100, estado: 'colapsado', descripcion: 'Colector existente totalmente colapsado. Imbornales funcionan de manera inversa. Aguas drenan hacia Avda. Siria y calles Bolivia, Chile, Uruguay.', certainty: 'dato_confirmado' },
  { id: 'i8', nombre: 'Colector Norte Panamá (propuesto)', tipo: 'colector', lat: -26.8080, lon: -65.2300, estado: 'propuesto', descripcion: 'Colector principal propuesto por Plan de Emergencia Hídrica MSMTuc 2025. Incluye colectores secundarios y espacios de laminación. Modelado con HEC-RAS sobre LiDAR 2025.', certainty: 'dato_confirmado' },
  { id: 'i9', nombre: 'Campo Norte — Laguna de laminación tentativa', tipo: 'espacio_laminacion', lat: -26.8200, lon: -65.2230, estado: 'propuesto', descripcion: 'Espacio de laminación tentativo con posible laguna. Elemento clave del Proyecto Colector Norte Panamá para atenuación de caudales pico.', certainty: 'inferencia_tecnica' },
  { id: 'i10', nombre: 'Espacios verdes laminación PROMEBA 2004 (no construidos)', tipo: 'espacio_laminacion', lat: -26.8155, lon: -65.2080, estado: 'no_construido', descripcion: 'Espacios verdes de laminación previstos en PROMEBA 2004 para sistema Alberdi Norte. Nunca se materializaron. Predio ATSA ocupó parte del espacio. Su ausencia causa inundación en sector Bolivia/Suipacha.', certainty: 'dato_confirmado' },
];

// --- Zonas inundadas históricas ---
export const historicalFloodZones: HistoricalFloodZone[] = [
  {
    id: 'fz1',
    nombre: 'Anegamiento zona sur SMT - Marzo 2025',
    fecha_evento: '2025-03-15',
    tipo: 'anegamiento_pluvial',
    profundidad_estimada_m: 0.6,
    duracion_horas: 8,
    familias_afectadas: 450,
    certainty: 'dato_historico',
    observaciones: 'Colapso del Canal Sur por lluvias de 95mm en 10h',
  },
  {
    id: 'fz2',
    nombre: 'Crecida Río Salí - Febrero 2025',
    fecha_evento: '2025-02-20',
    tipo: 'desborde_rio',
    profundidad_estimada_m: 0.8,
    duracion_horas: 14,
    familias_afectadas: 800,
    certainty: 'dato_historico',
    observaciones: 'Erogación elevada desde Cadillal combinada con lluvias locales de 130mm',
  },
  {
    id: 'fz3',
    nombre: 'Anegamiento Canal Norte - Enero 2024',
    fecha_evento: '2024-01-28',
    tipo: 'mixto',
    profundidad_estimada_m: 0.5,
    duracion_horas: 6,
    familias_afectadas: 300,
    certainty: 'dato_historico',
    observaciones: 'Remanso por crecida del Salí bloqueó descarga del Canal Norte',
  },
  {
    id: 'fz4',
    nombre: 'Inundación Banda del Río Salí - Marzo 2024',
    fecha_evento: '2024-03-10',
    tipo: 'desborde_rio',
    profundidad_estimada_m: 1.0,
    duracion_horas: 18,
    familias_afectadas: 600,
    certainty: 'dato_historico',
    observaciones: 'Escasa pendiente en margen izquierda favoreció retención prolongada',
  },
  {
    id: 'fz5',
    nombre: 'Anegamiento masivo SMT - Diciembre 2023',
    fecha_evento: '2023-12-05',
    tipo: 'anegamiento_pluvial',
    profundidad_estimada_m: 0.4,
    duracion_horas: 5,
    familias_afectadas: 250,
    certainty: 'dato_historico',
    observaciones: 'Tormenta convectiva intensa. 31 puntos de anegamiento activados simultáneamente.',
  },
];

// --- Escenarios preconfigurados ---
export const defaultScenarios: ScenarioConfig[] = [
  {
    id: 'esc1',
    nombre: 'Escenario 1: Aumento moderado de erogación',
    tipo: 'conservador',
    descripcion: 'El Cadillal iguala erogación a ingreso (200-250 m³/s). Lluvias locales cesan. Flujo confinado en cauce principal.',
    fecha_creacion: '2026-03-12T10:00:00',
    lluvia_mm: 30,
    duracion_lluvia_h: 6,
    caudal_ingreso: 200,
    caudal_egreso: 250,
    nivel_embalse: 605.5,
    saturacion_terreno: 70,
    aporte_cuencas_intermedias: 30,
    pesos: { lluvia: 0.2, hidrologico: 0.3, territorial: 0.2, historico: 0.15, vulnerabilidad: 0.15 },
    certainty: 'inferencia_tecnica',
    resultado: {
      score_total: 35,
      score_lluvia: 25,
      score_hidrologico: 40,
      score_territorial: 30,
      score_historico: 35,
      score_vulnerabilidad: 40,
      nivel_riesgo: 'moderado',
      caudal_total_estimado: 280,
      supera_capacidad_cauce: true,
      supera_umbral_desborde: false,
      sectores_vigilar: [
        'Costanera Norte (erosión marginal)',
        'Estribos Puente Lucas Córdoba',
        'Asentamientos sobre terrazas bajas del cauce activo',
      ],
      descripcion_tecnica: 'El flujo se mantiene confinado dentro de la trinchera del cauce principal (75-90m de ancho). Velocidad media ~2.06 m/s. No se proyectan desbordes hacia la trama urbana consolidada. Se advierte erosión marginal intensa que afectaría asentamientos precarios sobre terrazas bajas e inestables dentro de la línea de ribera geomorfológica.',
      limitaciones: [
        'No se cuenta con batimetría actualizada del cauce',
        'Aportes de cuencas intermedias estimados, no medidos',
        'Sin curva de gasto calibrada en tramo urbano',
      ],
      recomendaciones: [
        'Mantener monitoreo continuo de la estación INA Salí - RP Nº323',
        'Vigilar estabilidad de barrancas en Costanera Norte',
        'Preparar alerta preventiva para barrios ribereños directos',
      ],
      certainty: 'inferencia_tecnica',
    },
  },
  {
    id: 'esc2',
    nombre: 'Escenario 2: Aumento fuerte con tormenta urbana',
    tipo: 'intermedio',
    descripcion: 'Erogación de emergencia (315-500 m³/s) + precipitación convectiva intensa (>80 mm/h). Activación de planicies y efecto remanso.',
    fecha_creacion: '2026-03-12T10:00:00',
    lluvia_mm: 100,
    duracion_lluvia_h: 8,
    caudal_ingreso: 350,
    caudal_egreso: 400,
    nivel_embalse: 605.8,
    saturacion_terreno: 90,
    aporte_cuencas_intermedias: 120,
    pesos: { lluvia: 0.2, hidrologico: 0.3, territorial: 0.2, historico: 0.15, vulnerabilidad: 0.15 },
    certainty: 'escenario_exploratorio',
    resultado: {
      score_total: 72,
      score_lluvia: 75,
      score_hidrologico: 85,
      score_territorial: 70,
      score_historico: 60,
      score_vulnerabilidad: 80,
      nivel_riesgo: 'alto',
      caudal_total_estimado: 520,
      supera_capacidad_cauce: true,
      supera_umbral_desborde: true,
      sectores_vigilar: [
        'Zona Sur y Sureste de SMT (falta de pendiente Canal Sur)',
        'Av. Colón y Canal Sur (punto crítico urbano)',
        'Av. Roca y Lincoln',
        'B° Alejandro Heredia (2500 familias)',
        'B° Costanera Norte (erosión + desborde)',
        'B° Presidente Perón, BRS',
        'B° Ampliación Cancha Caro, BRS (>40% infanto-juvenil)',
        'Barrio Antena, Alderetes',
        'CAPS Eva Perón - evacuar preventivamente',
        'Descargas Canal Norte y Canal Sur (efecto remanso)',
      ],
      descripcion_tecnica: 'Se supera el umbral trigonométrico de desborde (315 m³/s). El exceso abandona el cauce primario y se expande lateralmente sobre planicies de inundación. El remanso urbano bloquea las descargas del Canal Norte y Canal Sur, induciendo anegamientos retrógrados hacia el interior de la trama urbana. Población evacuable potencial: 12.500-13.500 familias (~50.000-60.000 personas).',
      limitaciones: [
        'Sin DEM LiDAR para determinar cota batimétrica exacta de lámina de agua',
        'Batimetría del cauce no actualizada post-temporales 2026',
        'Sin aforos telemétricos en descargas Canal Norte y Canal Sur',
        'Curvas de gasto locales no calibradas',
      ],
      recomendaciones: [
        'Activar protocolo COEM',
        'Evacuar preventivamente CAPS Eva Perón (La Cerámica)',
        'Cortar accesos a puentes si nivel supera umbral',
        'Desplegar alerta en 31 puntos críticos del Plan de Contingencia',
        'Preparar evacuación de barrios ribereños RENABAP',
      ],
      certainty: 'escenario_exploratorio',
    },
  },
  {
    id: 'esc3',
    nombre: 'Escenario 3: Extremo hipotético',
    tipo: 'severo',
    descripcion: 'Coincidencia catastrófica: PMP sostenida + apertura total de válvulas + rebalse por vertedero. Caudales >1000-1500 m³/s.',
    fecha_creacion: '2026-03-12T10:00:00',
    lluvia_mm: 200,
    duracion_lluvia_h: 20,
    caudal_ingreso: 800,
    caudal_egreso: 1000,
    nivel_embalse: 648.0,
    saturacion_terreno: 100,
    aporte_cuencas_intermedias: 500,
    pesos: { lluvia: 0.2, hidrologico: 0.3, territorial: 0.2, historico: 0.15, vulnerabilidad: 0.15 },
    certainty: 'escenario_exploratorio',
    resultado: {
      score_total: 95,
      score_lluvia: 100,
      score_hidrologico: 100,
      score_territorial: 90,
      score_historico: 85,
      score_vulnerabilidad: 98,
      nivel_riesgo: 'critico',
      caudal_total_estimado: 1500,
      supera_capacidad_cauce: true,
      supera_umbral_desborde: true,
      sectores_vigilar: [
        'TODA la planicie de inundación del Río Salí en tramo metropolitano',
        'Puentes Lucas Córdoba y San Cayetano (actúan como "presas no diseñadas")',
        'Casco Histórico de Banda del Río Salí',
        'Todos los asentamientos RENABAP en ambas márgenes',
        'Red completa de macrodrenaje urbano',
        'Estaciones transformadoras de energía eléctrica',
        'Redes troncales de saneamiento',
        'Desconexión metropolitana en dos mitades',
      ],
      descripcion_tecnica: 'Colapso tridimensional del sistema. La lámina de agua alcanza el intradós de los puentes viales. El Río Salí pasa de 75m a potencialmente 400-600m de ancho. Los puentes pasan a actuar como presas no diseñadas, acumulando empalizadas. Emergencia sanitaria inmediata por colapso masivo de pozos ciegos. Este escenario es un límite de estrés para diseño de planes de evacuación máxima.',
      limitaciones: [
        'Escenario de probabilidad muy baja pero no nula',
        'Sin modelo hidráulico calibrado para caudales de esta magnitud',
        'Las estimaciones de extensión son exploratorias',
        'Sin protocolos de evacuación masiva georreferenciados verificados',
      ],
      recomendaciones: [
        'Activar emergencia máxima - evacuación masiva',
        'Suspender circulación sobre todos los puentes del Río Salí',
        'Desplegar "Rutas Azules" (no tránsito) y "Rutas Verdes" (escape)',
        'Activar centros de evacuación en zonas no inundables',
        'Preparar respuesta sanitaria masiva (leptospirosis, enfermedades entéricas)',
      ],
      certainty: 'escenario_exploratorio',
    },
  },
];

// --- Notas técnicas ---
export const technicalNotes: TechnicalNote[] = [
  {
    id: 'tn1',
    timestamp: '2026-03-12T09:00:00',
    autor: 'Sistema',
    contenido: 'El incremento del caudal no genera una subida lineal del nivel hidrométrico; la relación (curva de gasto) es potencial y se aplana al desbordar sobre la planicie.',
    tipo: 'metodologica',
    certainty: 'dato_confirmado',
  },
  {
    id: 'tn2',
    timestamp: '2026-03-12T09:00:00',
    autor: 'Sistema',
    contenido: 'La celeridad de la onda de crecida (propagación del disturbio hidrodinámico) es siempre mayor a la velocidad física de la masa de agua.',
    tipo: 'metodologica',
    certainty: 'dato_confirmado',
  },
  {
    id: 'tn3',
    timestamp: '2026-03-12T09:00:00',
    autor: 'Sistema',
    contenido: 'El Canal Sur y Canal Norte se encuentran en estado de deterioro avanzado y obsolescencia funcional. El efecto de remanso del Río Salí puede bloquear sus descargas e inducir anegamientos retrógrados kilómetros adentro de la trama urbana.',
    tipo: 'alerta',
    certainty: 'dato_confirmado',
  },
  {
    id: 'tn4',
    timestamp: '2026-03-12T09:30:00',
    autor: 'Sistema',
    contenido: 'Se dispone de modelación HEC-RAS y HEC-HMS sobre relevamiento LiDAR 2025 para dos sectores: Sector Sur SMT (tirante, recurrencia 25 años) y Sector Oeste/Colector Norte Panamá (tirante + D×V). Estos modelos permiten validar escenarios con datos calibrados.',
    tipo: 'metodologica',
    certainty: 'dato_confirmado',
  },
  {
    id: 'tn5',
    timestamp: '2026-03-12T09:30:00',
    autor: 'Ing. Claudio Bravo',
    contenido: 'El Colector Uruguay-Álvarez Condarco se encuentra totalmente colapsado. El Colector Alberdi Norte (PROMEBA 2006) descarga ~10 m³/s en Calle 12 de Octubre sin continuidad. Los espacios verdes de laminación del PROMEBA 2004 nunca se construyeron. Se recomienda: ordenar espacio Suipacha-Perú (150m), conducir colector hasta Avda. Siria, y conectar con vía FFCC Mitre hacia calles Perú y Panamá.',
    tipo: 'observacion',
    certainty: 'dato_confirmado',
    vinculado_a: 'Informe 19/11/2025',
  },
  {
    id: 'tn6',
    timestamp: '2026-03-12T09:30:00',
    autor: 'Sistema',
    contenido: 'Análisis multitemporal del Río Salí (1944-2025) demuestra migración significativa del cauce y reducción del ancho de ~200m a ~75m. Barrios como Las Piedritas están construidos sobre lo que era el cauce activo en 1944. Riesgo geomorfológico: donde el río estuvo, puede volver.',
    tipo: 'alerta',
    certainty: 'dato_confirmado',
  },
  {
    id: 'tn7',
    timestamp: '2026-03-12T09:30:00',
    autor: 'Sistema',
    contenido: 'Índice de Sumergencia (D×V): Profundidad × Velocidad del flujo. Umbrales de peligrosidad: D×V > 0.25 m²/s = difícil caminar; D×V > 0.50 m²/s = peligroso para personas de pie; D×V > 1.0 m²/s = arrastra vehículos. El modelo HEC-RAS Zona 1 muestra valores de hasta 0.8 m²/s en condiciones actuales (sin Colector Norte Panamá).',
    tipo: 'metodologica',
    certainty: 'dato_confirmado',
  },
];

// ============================================================
// MODELOS HIDRÁULICOS — HEC-RAS / HEC-HMS
// Fuente: Comité de Emergencias Hídricas, MSMTuc
// Basados en relevamiento LiDAR 2025
// ============================================================

export const hydraulicModels: HydraulicModelOutput[] = [
  {
    id: 'hm1',
    nombre: 'HEC-HMS Tirante — Sector Sur SMT',
    modelo: 'HEC-HMS',
    tipo_resultado: 'tirante',
    zona: 'Sector Sur SMT',
    fuente_datos: 'Comité de Emergencias Hídricas — MSMTuc',
    fecha_modelo: '2025',
    parametros: {
      lluvia_mm: 177.6,
      intensidad_pico_mm_h: 177.6,
      recurrencia_anos: 25,
      dem_fuente: 'LiDAR 2025',
      estacion_referencia: 'Yerba Buena (12/02/2021)',
    },
    rango_valores: { min: 0.0, max: 0.7, unidad: 'm' },
    cobertura_espacial: {
      bbox: [-26.86, -65.22, -26.80, -65.16],
      zonas_afectadas: [
        'Av. Roca y Lincoln', 'Av. Colón y Canal Sur', 'Av. Tarulli',
        'Diagonal Sur', 'Pedro M. Aráoz', 'Sector completo Costanera Sur',
      ],
    },
    certainty: 'dato_confirmado',
    observaciones: 'Imagen raster resultante del modelo HEC-HMS a partir del relevamiento LiDAR 2025. Evento de diseño: lluvia con recurrencia de 25 años.',
  },
  {
    id: 'hm2',
    nombre: 'HEC-RAS Tirante — Zona 1 Colector Norte Panamá (Sector Oeste)',
    modelo: 'HEC-RAS',
    tipo_resultado: 'tirante',
    zona: 'Sector Oeste — Cuenca Colector Norte Panamá',
    fuente_datos: 'Comité de Emergencias Hídricas — MSMTuc',
    fecha_modelo: '2025',
    parametros: {
      lluvia_mm: 177.6,
      intensidad_pico_mm_h: 177.6,
      recurrencia_anos: 25,
      dem_fuente: 'LiDAR 2025',
      estacion_referencia: 'Yerba Buena (12/02/2021)',
    },
    rango_valores: { min: 0.20, max: 0.80, unidad: 'm' },
    cobertura_espacial: {
      bbox: [-26.835, -65.235, -26.805, -65.195],
      zonas_afectadas: [
        'Barrio Alberdi Norte', 'Campo Norte', 'Sector Suipacha-Bolivia',
        'Calle 12 de Octubre', 'Av. Francisco de Aguirre', 'Sector Este',
      ],
    },
    certainty: 'dato_confirmado',
    observaciones: 'Situación actual (sin Colector Norte Panamá). Tirante de agua entre 0.20m y >0.80m. Referencias: colectores existentes Alvarez-Condarco, división de cuencas.',
  },
  {
    id: 'hm3',
    nombre: 'HEC-RAS DxV — Zona 1 Colector Norte Panamá (Sector Oeste)',
    modelo: 'HEC-RAS',
    tipo_resultado: 'dxv',
    zona: 'Sector Oeste — Cuenca Colector Norte Panamá',
    fuente_datos: 'Comité de Emergencias Hídricas — MSMTuc',
    fecha_modelo: '2025',
    parametros: {
      lluvia_mm: 177.6,
      intensidad_pico_mm_h: 177.6,
      recurrencia_anos: 25,
      dem_fuente: 'LiDAR 2025',
      estacion_referencia: 'Yerba Buena (12/02/2021)',
    },
    rango_valores: { min: 0.0, max: 0.8, unidad: 'm²/s' },
    cobertura_espacial: {
      bbox: [-26.835, -65.235, -26.805, -65.195],
      zonas_afectadas: [
        'Barrio Alberdi Norte', 'Campo Norte', 'Sector Suipacha-Bolivia',
        'Calle 12 de Octubre', 'Av. Francisco de Aguirre',
      ],
    },
    certainty: 'dato_confirmado',
    observaciones: 'Índice de Sumergencia (D×V = profundidad × velocidad). DxV > 0.5 m²/s = peligroso para personas de pie. DxV > 1.0 m²/s = arrastra vehículos. Sector Oeste situación actual.',
  },
];

// ============================================================
// INFRAESTRUCTURA DE DRENAJE URBANO
// Fuente: Informe Ing. Claudio Bravo (19/11/2025)
// + Proyecto Colector Norte Panamá (Comité Emergencias Hídricas)
// ============================================================

export const drainageInfrastructure: DrainageInfrastructure[] = [
  // --- Existentes ---
  {
    id: 'd1',
    nombre: 'Colector Alberdi Norte (PROMEBA)',
    tipo: 'colector',
    estado: 'deteriorado',
    lat: -26.8110,
    lon: -65.2150,
    lat_fin: -26.8180,
    lon_fin: -65.2050,
    capacidad_m3s: 10,
    seccion: '2.5 x 1.2 m (HºAº)',
    longitud_m: 1300,
    cuenca: 'Uruguay-Alvarez Condarco (Cuenca Superior)',
    proyecto_origen: 'PROMEBA 2004',
    anio_construccion: 2006,
    problemas: [
      'Desemboca en Calle 12 de Octubre que no tiene capacidad para conducir ~10 m³/s',
      'Viviendas drenan aguas servidas al canal',
      'Reja de captación en Calle Don Orione obstruida',
      'Canal a lo largo del recorrido recibe aguas servidas domiciliarias',
    ],
    descripcion: 'Canal de hormigón armado de 1300m. Desemboca en Calle 12 de Octubre. Caudal ~10 m³/s. La calle no tiene capacidad para conducirlo — se deduce que era primera etapa de un proyecto mayor.',
    certainty: 'dato_confirmado',
    observaciones: 'Relevamiento de campo Ing. Claudio Bravo, 13/11/2025',
  },
  {
    id: 'd2',
    nombre: 'Colector Uruguay-Álvarez Condarco',
    tipo: 'colector',
    estado: 'colapsado',
    lat: -26.8250,
    lon: -65.2100,
    capacidad_m3s: undefined,
    cuenca: 'Uruguay-Alvarez Condarco',
    problemas: [
      'Totalmente colapsado',
      'Imbornales que funcionan de manera inversa',
      'Entubamiento obstruido',
      'Calles ocupadas y/o usurpadas',
    ],
    descripcion: 'Colector existente que recibe aguas del sistema Alberdi Norte. Se encuentra totalmente colapsado. Las aguas drenan de manera inversa por imbornales hacia Avda. Siria y desaguan por calles Bolivia, Chile y Uruguay.',
    certainty: 'dato_confirmado',
    observaciones: 'Relevamiento Ing. Bravo 13/11/2025. Participó Sr. Luciano Cinccarini.',
  },
  {
    id: 'd3',
    nombre: 'Paso bajo terraplén FFCC — Suipacha/Bolivia',
    tipo: 'entubamiento',
    estado: 'deteriorado',
    lat: -26.8220,
    lon: -65.2090,
    cuenca: 'Uruguay-Alvarez Condarco (Cuenca Superior)',
    problemas: [
      'Sección insuficiente de pasaje bajo terraplén',
      'Sector actúa como laguna de laminación de gran escala',
      'Agua llega a ingresar por ventanas de viviendas',
      'Mezcla de tuberías de cloacas y desagüe pluvial',
    ],
    descripcion: 'En el terraplén del FFCC desembocan como canales a cielo abierto las aguas del Colector Alberdi Norte. Sección insuficiente. La intersección Suipacha-Bolivia concentra irregularidades graves.',
    certainty: 'dato_confirmado',
    observaciones: 'Foto 5 y 6 del informe: plazoleta Bolivia/Suipacha con mezcla cloacal-pluvial',
  },
  {
    id: 'd4',
    nombre: 'Reja de captación — Calle Don Orione',
    tipo: 'reja_captacion',
    estado: 'colapsado',
    lat: -26.8130,
    lon: -65.2135,
    cuenca: 'Uruguay-Alvarez Condarco (Cuenca Superior)',
    problemas: ['Reja completamente obstruida por basura y sedimentos'],
    descripcion: 'Reja de captación en la entrada del Colector Alberdi Norte. Se encuentra obstruida, reduciendo severamente la capacidad de ingreso.',
    certainty: 'dato_confirmado',
    observaciones: 'Foto 1 del informe Ing. Bravo',
  },
  {
    id: 'd5',
    nombre: 'Reja de captación — Avda. Méjico',
    tipo: 'reja_captacion',
    estado: 'operativo',
    lat: -26.8165,
    lon: -65.2100,
    cuenca: 'Uruguay-Alvarez Condarco (Cuenca Superior)',
    problemas: [
      'Rejas limpias pero errores de peralte impiden captación efectiva',
      'Necesidad de reubicar captación en Calle San Miguel / Calle Venezuela',
    ],
    descripcion: 'Reja de captación en Avda. Méjico. Limpia pero con problemas de diseño (errores de peralte). El agua drena hacia el predio de ATSA en vez de ser captada.',
    certainty: 'dato_confirmado',
    observaciones: 'Foto 2 del informe: vista desde acera sur mirando al este',
  },
  // --- Propuestos ---
  {
    id: 'd6',
    nombre: 'Colector Norte Panamá (propuesto)',
    tipo: 'colector',
    estado: 'propuesto',
    lat: -26.8080,
    lon: -65.2300,
    lat_fin: -26.8300,
    lon_fin: -65.1950,
    cuenca: 'Norte Panamá',
    proyecto_origen: 'Plan de Emergencia Hídrica MSMTuc 2025',
    problemas: [],
    descripcion: 'Colector principal propuesto por el Plan de Emergencia Hídrica. Atraviesa Sector Oeste de norte a sur. Incluye colectores secundarios y espacios de laminación.',
    certainty: 'dato_confirmado',
    observaciones: 'Proyecto con modelación HEC-RAS sobre LiDAR 2025. Incluye laguna de laminación tentativa en Campo Norte.',
  },
  {
    id: 'd7',
    nombre: 'Campo Norte — Espacio de laminación tentativo',
    tipo: 'espacio_laminacion',
    estado: 'propuesto',
    lat: -26.8200,
    lon: -65.2230,
    cuenca: 'Norte Panamá',
    proyecto_origen: 'Plan de Emergencia Hídrica MSMTuc 2025',
    problemas: [],
    descripcion: 'Espacio de laminación tentativo identificado en el sector de Campo Norte. Incluye posible laguna de laminación. Aparece en modelación HEC-RAS como elemento clave del Colector Norte Panamá.',
    certainty: 'inferencia_tecnica',
    observaciones: 'Marcado como "tentativo" en planos del proyecto',
  },
  {
    id: 'd8',
    nombre: 'Espacios verdes de laminación PROMEBA 2004 (no construidos)',
    tipo: 'espacio_laminacion',
    estado: 'no_construido',
    lat: -26.8155,
    lon: -65.2080,
    cuenca: 'Uruguay-Alvarez Condarco',
    proyecto_origen: 'PROMEBA 2004',
    problemas: [
      'Nunca fueron materializados',
      'Predio ATSA ocupó parte del espacio previsto',
      'Sin estos espacios, el sistema de Alberdi Norte no puede funcionar correctamente',
    ],
    descripcion: 'Espacios verdes de laminación previstos en el proyecto PROMEBA 2004 para Alberdi Norte. Nunca se construyeron. El predio de ATSA ocupa parte del espacio previsto.',
    certainty: 'dato_confirmado',
    observaciones: 'Su ausencia es causa directa de la inundación en la plazoleta Bolivia/Suipacha',
  },
  {
    id: 'd9',
    nombre: 'Predio Cerveceros — Posible laminación',
    tipo: 'espacio_laminacion',
    estado: 'propuesto',
    lat: -26.8240,
    lon: -65.2060,
    cuenca: 'Uruguay-Alvarez Condarco',
    problemas: ['Se debe averiguar titularidad para posible expropiación'],
    descripcion: 'Canal del predio de Cerveceros. Se propone como espacio de laminación. Requiere verificación de titularidad para proceder a expropiación.',
    certainty: 'inferencia_tecnica',
    observaciones: 'Foto 9 y 10 del informe Ing. Bravo',
  },
];

// ============================================================
// ANÁLISIS MULTITEMPORAL DEL RÍO SALÍ
// Fuente: Comité de Emergencias Hídricas — MSMTuc
// Trazado del cauce principal 1944-2025
// ============================================================

export const multitemporalTraces: MultitemporalTrace[] = [
  {
    id: 'mt1',
    anio: 1944,
    fuente: 'mosaico_aereo',
    rio: 'Río Salí',
    coordinates: [
      [-26.800, -65.180],
      [-26.810, -65.174],
      [-26.820, -65.170],
      [-26.830, -65.166],
      [-26.840, -65.160],
      [-26.850, -65.152],
      [-26.860, -65.146],
    ],
    ancho_estimado_m: 200,
    observaciones: 'Cauce amplio y sinuoso con múltiples brazos activos. Gran planicie de inundación sin urbanización.',
    certainty: 'dato_historico',
  },
  {
    id: 'mt2',
    anio: 1968,
    fuente: 'mosaico_aereo',
    rio: 'Río Salí',
    coordinates: [
      [-26.800, -65.179],
      [-26.810, -65.175],
      [-26.820, -65.171],
      [-26.830, -65.167],
      [-26.840, -65.161],
      [-26.850, -65.154],
      [-26.860, -65.148],
    ],
    ancho_estimado_m: 150,
    observaciones: 'Cauce ya reducido respecto a 1944. Inicio de urbanización en márgenes.',
    certainty: 'dato_historico',
  },
  {
    id: 'mt3',
    anio: 2000,
    fuente: 'mosaico_aereo',
    rio: 'Río Salí',
    coordinates: [
      [-26.800, -65.178],
      [-26.810, -65.175],
      [-26.820, -65.172],
      [-26.830, -65.168],
      [-26.840, -65.162],
      [-26.850, -65.155],
      [-26.860, -65.149],
    ],
    ancho_estimado_m: 100,
    observaciones: 'Avance significativo de urbanización sobre planicie de inundación. Barrio Las Piedritas ya consolidado.',
    certainty: 'dato_historico',
  },
  {
    id: 'mt4',
    anio: 2013,
    fuente: 'satelital',
    rio: 'Río Salí',
    coordinates: [
      [-26.800, -65.177],
      [-26.810, -65.175],
      [-26.820, -65.173],
      [-26.830, -65.169],
      [-26.840, -65.163],
      [-26.850, -65.156],
      [-26.860, -65.150],
    ],
    ancho_estimado_m: 80,
    observaciones: 'Cauce confinado. Asentamientos ocupan terrenos que eran parte del cauce activo en 1944.',
    certainty: 'dato_confirmado',
  },
  {
    id: 'mt5',
    anio: 2025,
    fuente: 'lidar',
    rio: 'Río Salí',
    coordinates: [
      [-26.800, -65.177],
      [-26.810, -65.175],
      [-26.820, -65.174],
      [-26.830, -65.170],
      [-26.840, -65.163],
      [-26.850, -65.156],
      [-26.860, -65.150],
    ],
    ancho_estimado_m: 75,
    observaciones: 'Relevamiento LiDAR 2025. Cauce actual de ~75m de ancho. Referencia B° Las Piedritas — barrios construidos directamente sobre ex-cauce.',
    certainty: 'dato_confirmado',
  },
];

// Coordenadas del Río Salí (tramo aproximado)
export const rioSaliCoordinates: [number, number][] = [
  [-26.5730, -65.2030], // Cadillal
  [-26.5900, -65.2000],
  [-26.6200, -65.2100], // RP 347
  [-26.6500, -65.2050],
  [-26.6800, -65.2000],
  [-26.7100, -65.1950],
  [-26.7400, -65.1920],
  [-26.7600, -65.1900],
  [-26.7800, -65.1880], // Est. INA
  [-26.8000, -65.1820],
  [-26.8150, -65.1760], // Pte Ferroviario
  [-26.8213, -65.1739], // Pte Lucas Córdoba
  [-26.8350, -65.1680], // Pte Oscar Barros
  [-26.8450, -65.1620], // Pte San Cayetano
  [-26.8600, -65.1550],
  [-26.8800, -65.1480],
  [-26.9000, -65.1400],
];
