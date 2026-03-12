// ============================================================
// Registro de imágenes — Mapeo de datos a archivos visuales
// Fuente: PDFs del Comité de Emergencias Hídricas convertidos a JPG
// ============================================================

export interface ImageRef {
  src: string;
  title: string;
  description?: string;
  tags: string[]; // IDs de datos relacionados
}

export interface ImageGroup {
  id: string;
  label: string;
  description: string;
  fuente: string;
  images: ImageRef[];
}

// --- HEC-HMS: Tirante Sector Sur ---
export const hecHmsImages: ImageGroup = {
  id: 'hec-hms-sector-sur',
  label: 'HEC-HMS — Tirante Sector Sur SMT',
  description: 'Resultado de modelación HEC-HMS: tirante de agua (0–0.7m) para evento de recurrencia 25 años. Sector Sur de San Miguel de Tucumán.',
  fuente: 'Comité de Emergencias Hídricas — MSMTuc, sobre LiDAR 2025',
  images: [
    {
      src: '/images/hec-hms/tirante-sector-sur-1.jpg',
      title: 'HEC-HMS Tirante — Sector Sur SMT',
      description: 'Mapa raster de tirante de agua. Evento de diseño: 177.6 mm/h pico, T=25 años (Yerba Buena 12/02/2021). DEM: LiDAR 2025.',
      tags: ['hm1'],
    },
  ],
};

// --- HEC-RAS: Tirante Zona 1 ---
export const hecRasTiranteImages: ImageGroup = {
  id: 'hec-ras-tirante-zona1',
  label: 'HEC-RAS — Tirante Zona 1 (Colector Norte Panamá)',
  description: 'Tirante de agua (0.20–0.80m) en la cuenca del Colector Norte Panamá. Situación actual sin obras.',
  fuente: 'Comité de Emergencias Hídricas — MSMTuc, sobre LiDAR 2025',
  images: [
    {
      src: '/images/hec-ras-tirante/tirante-zona1-1.jpg',
      title: 'HEC-RAS Tirante — Zona 1 Sector Oeste',
      description: 'Mapa raster de tirante. Zona: Cuenca Colector Norte Panamá. Rango: 0.20–0.80m. Condición actual (sin colector propuesto).',
      tags: ['hm2', 'd6'],
    },
  ],
};

// --- HEC-RAS: D×V Zona 1 ---
export const hecRasDxvImages: ImageGroup = {
  id: 'hec-ras-dxv-zona1',
  label: 'HEC-RAS — Índice de Sumergencia D×V Zona 1',
  description: 'Índice D×V (profundidad × velocidad) en m²/s. Umbrales: >0.25 difícil caminar, >0.50 peligroso para personas, >1.0 arrastra vehículos.',
  fuente: 'Comité de Emergencias Hídricas — MSMTuc, sobre LiDAR 2025',
  images: [
    {
      src: '/images/hec-ras-dxv/dxv-zona1-1.jpg',
      title: 'HEC-RAS D×V — Zona 1 Sector Oeste',
      description: 'Mapa raster del Índice de Sumergencia (D×V). Rango: 0–0.8 m²/s. Condición actual. Valores >0.50 indican peligro para personas de pie.',
      tags: ['hm3', 'd6'],
    },
  ],
};

// --- Análisis Multitemporal ---
export const multitemporalImages: ImageGroup = {
  id: 'multitemporal-riosali',
  label: 'Análisis Multitemporal — Río Salí (1944–2025)',
  description: 'Superposición de trazados históricos del cauce del Río Salí desde 1944 hasta 2025. Evidencia migración y reducción del ancho por urbanización.',
  fuente: 'Comité de Emergencias Hídricas — MSMTuc',
  images: [
    {
      src: '/images/multitemporal/multitemporal-riosali-1.jpg',
      title: 'Análisis Multitemporal del Río Salí (1944–2025)',
      description: 'Superposición de trazados del cauce: 1944 (~200m), 1968 (~150m), 2000 (~120m), 2013 (~100m), 2025 (~75m). Barrios construidos sobre antiguo cauce.',
      tags: ['mt1', 'mt2', 'mt3', 'mt4', 'mt5'],
    },
  ],
};

// --- Drenaje: Informe Ing. Bravo ---
export const drainageImages: ImageGroup = {
  id: 'drenaje-alvarez-condarco',
  label: 'Informe de Drenaje — Cuenca Álvarez Condarco / Alberdi Norte',
  description: 'Relevamiento de campo del sistema de drenaje urbano, cuenca superior Álvarez Condarco y Barrio Alberdi Norte. Ing. Claudio Bravo, 19/11/2025.',
  fuente: 'Ing. Claudio Bravo — Relevamiento de campo 13/11/2025',
  images: [
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-01.jpg',
      title: 'Pág. 1 — Carátula y plano general de cuenca',
      description: 'Ubicación general de la cuenca superior Álvarez Condarco y Barrio Alberdi Norte.',
      tags: ['d1', 'd2'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-02.jpg',
      title: 'Pág. 2 — Foto 1: Reja de captación Calle Don Orione',
      description: 'Reja de captación obstruida en la entrada del Colector Alberdi Norte.',
      tags: ['d4'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-03.jpg',
      title: 'Pág. 3 — Foto 2: Reja captación Avda. Méjico',
      description: 'Reja limpia pero con errores de peralte. El agua drena hacia predio ATSA.',
      tags: ['d5'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-04.jpg',
      title: 'Pág. 4 — Foto 3-4: Colector Alberdi Norte (PROMEBA)',
      description: 'Canal HºAº 2.5×1.2m del colector PROMEBA. Viviendas drenan aguas servidas al canal.',
      tags: ['d1'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-05.jpg',
      title: 'Pág. 5 — Foto 5-6: Plazoleta Bolivia/Suipacha',
      description: 'Zona de acumulación de agua. Mezcla de cloaca y pluvial. Paso bajo terraplén FFCC insuficiente.',
      tags: ['d3', 'd8'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-06.jpg',
      title: 'Pág. 6 — Foto 7-8: Desembocadura Calle 12 de Octubre',
      description: 'Descarga del Colector Alberdi Norte en Calle 12 de Octubre. Calle sin capacidad para conducir ~10 m³/s.',
      tags: ['d1'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-07.jpg',
      title: 'Pág. 7 — Diagnóstico y recomendaciones',
      description: 'Diagnóstico del sistema: colector Uruguay-Álvarez Condarco colapsado. Propuesta de ordenamiento.',
      tags: ['d2', 'd6'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-08.jpg',
      title: 'Pág. 8 — Plano de propuesta de solución',
      description: 'Propuesta: ordenar espacio Suipacha-Perú (150m), conducir colector hasta Avda. Siria, conectar con FFCC Mitre.',
      tags: ['d6', 'd7'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-09.jpg',
      title: 'Pág. 9 — Foto 9-10: Predio Cerveceros',
      description: 'Canal del predio de Cerveceros. Posible espacio de laminación.',
      tags: ['d9'],
    },
    {
      src: '/images/drenaje/cuenca-alvarez-condarco-10.jpg',
      title: 'Pág. 10 — Plano resumen de cuenca',
      description: 'Plano resumen del sistema de drenaje con propuestas de intervención.',
      tags: ['d1', 'd2', 'd6', 'd7', 'd8', 'd9'],
    },
  ],
};

// --- Lookup helpers ---

/** All image groups */
export const allImageGroups: ImageGroup[] = [
  hecHmsImages,
  hecRasTiranteImages,
  hecRasDxvImages,
  multitemporalImages,
  drainageImages,
];

/** Find images by a data ID tag (e.g. 'hm1', 'd3', 'mt1') */
export function getImagesByTag(tag: string): ImageRef[] {
  return allImageGroups.flatMap((g) => g.images.filter((img) => img.tags.includes(tag)));
}

/** Find image groups that contain a specific tag */
export function getGroupsByTag(tag: string): ImageGroup[] {
  return allImageGroups.filter((g) => g.images.some((img) => img.tags.includes(tag)));
}
