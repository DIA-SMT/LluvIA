import { useState, useCallback, useRef } from 'react';
import {
  Upload,
  FileJson,
  FileSpreadsheet,
  MapPin,
  CheckCircle,
  AlertCircle,
  X,
  ArrowRight,
  Table2,
} from 'lucide-react';
import UncertaintyBadge from '../common/UncertaintyBadge';

type DataType = 'mediciones' | 'lluvias' | 'zonas_inundadas' | 'puntos_observacion' | 'barrios' | 'escenarios' | 'equipamiento';

const DATA_TYPES: { value: DataType; label: string; description: string }[] = [
  { value: 'mediciones', label: 'Mediciones hidrológicas', description: 'Caudales, niveles, lluvia' },
  { value: 'lluvias', label: 'Eventos de lluvia', description: 'Registros pluviométricos' },
  { value: 'zonas_inundadas', label: 'Zonas inundadas', description: 'Áreas anegadas históricas' },
  { value: 'puntos_observacion', label: 'Puntos de observación', description: 'Monitoreo, control' },
  { value: 'barrios', label: 'Barrios y sectores', description: 'Datos demográficos/vulnerabilidad' },
  { value: 'escenarios', label: 'Escenarios manuales', description: 'Configuraciones hipotéticas' },
  { value: 'equipamiento', label: 'Equipamiento crítico', description: 'Infraestructura, CAPS, escuelas' },
];

const FIELD_OPTIONS = [
  'fecha', 'hora', 'timestamp', 'ubicacion', 'latitud', 'longitud',
  'lluvia_mm', 'caudal_entrada', 'caudal_salida', 'nivel', 'diferencia',
  'tipo_evento', 'observaciones', 'nombre', 'descripcion', 'riesgo',
  'familias', 'personas', 'vulnerabilidad', 'municipio', 'profundidad',
  'duracion', 'intensidad', 'estacion', 'fuente', 'no_importar',
];

export default function DataUpload() {
  const [step, setStep] = useState<'select' | 'upload' | 'mapping' | 'preview' | 'done'>('select');
  const [dataType, setDataType] = useState<DataType>('mediciones');
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);

    try {
      const text = await f.text();
      const ext = f.name.split('.').pop()?.toLowerCase();

      if (ext === 'csv') {
        const lines = text.split('\n').filter(Boolean);
        const h = lines[0].split(',').map((s) => s.trim().replace(/"/g, ''));
        const r = lines.slice(1, 11).map((line) => {
          const vals = line.split(',').map((s) => s.trim().replace(/"/g, ''));
          const obj: Record<string, string> = {};
          h.forEach((header, i) => { obj[header] = vals[i] || ''; });
          return obj;
        });
        setHeaders(h);
        setRows(r);
        // Auto-map obvious columns
        const autoMap: Record<string, string> = {};
        h.forEach((header) => {
          const lower = header.toLowerCase();
          if (lower.includes('fecha') || lower.includes('date')) autoMap[header] = 'fecha';
          else if (lower.includes('lat')) autoMap[header] = 'latitud';
          else if (lower.includes('lon') || lower.includes('lng')) autoMap[header] = 'longitud';
          else if (lower.includes('lluvia') || lower.includes('rain') || lower.includes('precipit')) autoMap[header] = 'lluvia_mm';
          else if (lower.includes('caudal') && lower.includes('in')) autoMap[header] = 'caudal_entrada';
          else if (lower.includes('caudal') && (lower.includes('out') || lower.includes('sal'))) autoMap[header] = 'caudal_salida';
          else if (lower.includes('nivel') || lower.includes('level')) autoMap[header] = 'nivel';
          else if (lower.includes('nombre') || lower.includes('name')) autoMap[header] = 'nombre';
          else autoMap[header] = 'no_importar';
        });
        setMapping(autoMap);
      } else if (ext === 'json' || ext === 'geojson') {
        const json = JSON.parse(text);
        const data = json.features ? json.features.map((f: any) => f.properties || {}) : Array.isArray(json) ? json : [json];
        const h = Object.keys(data[0] || {});
        setHeaders(h);
        setRows(data.slice(0, 10));
        const autoMap: Record<string, string> = {};
        h.forEach((header) => { autoMap[header] = 'no_importar'; });
        setMapping(autoMap);
      }

      setStep('mapping');
    } catch (err) {
      console.error('Error parsing file:', err);
    }
  }, []);

  const handleImport = () => {
    // In a real app, this would process the data and add it to the store
    setStep('done');
  };

  return (
    <div className="animate-fade-in mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">Carga de Datos</h2>
        <p className="mt-1 text-sm text-gray-400">
          Importá archivos CSV, JSON o GeoJSON para alimentar el análisis.
        </p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-3">
        {['Tipo', 'Archivo', 'Mapeo', 'Vista previa', 'Listo'].map((label, i) => {
          const stepNames = ['select', 'upload', 'mapping', 'preview', 'done'];
          const currentIdx = stepNames.indexOf(step);
          const isActive = i === currentIdx;
          const isDone = i < currentIdx;
          return (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  isDone
                    ? 'bg-green-500/20 text-green-400'
                    : isActive
                    ? 'bg-brand-blue/20 text-brand-cyan'
                    : 'bg-surface-600 text-gray-500'
                }`}
              >
                {isDone ? <CheckCircle size={14} /> : i + 1}
              </div>
              <span className={`text-xs ${isActive ? 'text-white' : 'text-gray-500'}`}>{label}</span>
              {i < 4 && <ArrowRight size={12} className="text-gray-600" />}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      {step === 'select' && (
        <div className="card-glow p-6">
          <h3 className="mb-4 text-sm font-semibold text-white">¿Qué tipo de datos vas a cargar?</h3>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {DATA_TYPES.map((dt) => (
              <button
                key={dt.value}
                onClick={() => { setDataType(dt.value); setStep('upload'); }}
                className={`rounded-lg border p-4 text-left transition-all ${
                  dataType === dt.value
                    ? 'border-brand-cyan/50 bg-brand-blue/10'
                    : 'border-white/5 bg-surface-600 hover:border-white/10'
                }`}
              >
                <p className="text-sm font-medium text-white">{dt.label}</p>
                <p className="mt-1 text-[10px] text-gray-500">{dt.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'upload' && (
        <div className="card-glow p-6">
          <h3 className="mb-4 text-sm font-semibold text-white">Seleccioná el archivo</h3>
          <div
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/10 bg-surface-600/50 p-12 transition-colors hover:border-brand-cyan/30"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={32} className="text-gray-500" />
            <p className="mt-3 text-sm text-gray-300">
              Hacé click o arrastrá un archivo
            </p>
            <p className="mt-1 text-xs text-gray-500">CSV, JSON, GeoJSON</p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.json,.geojson"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>
          <div className="mt-4 flex items-center gap-6 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <FileSpreadsheet size={12} /> CSV
            </span>
            <span className="flex items-center gap-1">
              <FileJson size={12} /> JSON
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={12} /> GeoJSON
            </span>
          </div>
          <button
            onClick={() => setStep('select')}
            className="mt-4 text-xs text-gray-500 hover:text-brand-cyan"
          >
            ← Volver
          </button>
        </div>
      )}

      {step === 'mapping' && (
        <div className="card-glow p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Mapeo de columnas</h3>
              <p className="mt-1 text-xs text-gray-500">
                Archivo: <span className="font-mono text-brand-cyan">{file?.name}</span> — {rows.length} filas de vista previa
              </p>
            </div>
            <UncertaintyBadge level="dato_faltante" size="sm" showTooltip={false} />
          </div>

          <div className="space-y-2">
            {headers.map((h) => (
              <div key={h} className="flex items-center gap-4 rounded-lg bg-surface-600/50 p-3">
                <span className="w-48 truncate font-mono text-xs text-gray-300">{h}</span>
                <ArrowRight size={12} className="text-gray-500" />
                <select
                  value={mapping[h] || 'no_importar'}
                  onChange={(e) => setMapping({ ...mapping, [h]: e.target.value })}
                  className="rounded-lg border border-white/10 bg-surface-700 px-3 py-1.5 text-xs text-gray-200 outline-none focus:border-brand-cyan"
                >
                  {FIELD_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <span className="flex-1 truncate text-[10px] text-gray-600">
                  ej: {rows[0]?.[h] || '–'}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setStep('upload')}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-400 hover:text-white"
            >
              ← Volver
            </button>
            <button
              onClick={() => setStep('preview')}
              className="rounded-lg bg-brand-blue px-6 py-2 text-xs font-medium text-white hover:bg-brand-blue/80"
            >
              Vista previa →
            </button>
          </div>
        </div>
      )}

      {step === 'preview' && (
        <div className="card-glow p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Vista previa de datos</h3>
            <span className="text-xs text-gray-500">{rows.length} filas mostradas</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/5">
                  {headers.filter((h) => mapping[h] !== 'no_importar').map((h) => (
                    <th key={h} className="px-3 py-2 text-left font-medium text-gray-400">
                      <div>{mapping[h]}</div>
                      <div className="font-normal text-gray-600">{h}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {headers.filter((h) => mapping[h] !== 'no_importar').map((h) => (
                      <td key={h} className="px-3 py-2 font-mono text-gray-300">
                        {row[h] || '–'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
            <p className="flex items-center gap-2 text-xs text-yellow-400">
              <AlertCircle size={14} />
              Los datos importados se clasificarán como "Dato Histórico" o "Estimación Preliminar" según origen.
            </p>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setStep('mapping')}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-400 hover:text-white"
            >
              ← Mapeo
            </button>
            <button
              onClick={handleImport}
              className="rounded-lg bg-green-600 px-6 py-2 text-xs font-medium text-white hover:bg-green-500"
            >
              <CheckCircle size={14} className="mr-1 inline" />
              Importar datos
            </button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="card-glow flex flex-col items-center p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
            <CheckCircle size={32} className="text-green-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">Datos importados correctamente</h3>
          <p className="mt-2 text-sm text-gray-400">
            {rows.length} registros cargados como <span className="text-brand-cyan">{dataType}</span>
          </p>
          <div className="mt-3">
            <UncertaintyBadge level="dato_historico" size="md" />
          </div>
          <button
            onClick={() => { setStep('select'); setFile(null); setHeaders([]); setRows([]); }}
            className="mt-6 rounded-lg bg-brand-blue/20 px-6 py-2 text-sm text-brand-cyan hover:bg-brand-blue/30"
          >
            Cargar más datos
          </button>
        </div>
      )}

      {/* Existing data summary */}
      <div className="card-glow p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <Table2 size={16} className="text-brand-cyan" />
          Datos actualmente cargados
        </h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Mediciones', count: 17, certainty: 'dato_historico' as const },
            { label: 'Eventos de lluvia', count: 10, certainty: 'dato_historico' as const },
            { label: 'Puntos críticos', count: 16, certainty: 'dato_confirmado' as const },
            { label: 'Barrios vulnerables', count: 21, certainty: 'dato_confirmado' as const },
            { label: 'Infraestructura', count: 5, certainty: 'dato_confirmado' as const },
            { label: 'Zonas inundadas hist.', count: 5, certainty: 'dato_historico' as const },
            { label: 'Escenarios', count: 3, certainty: 'escenario_exploratorio' as const },
            { label: 'Notas técnicas', count: 3, certainty: 'dato_confirmado' as const },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-surface-600/50 p-3">
              <p className="text-xs text-gray-400">{item.label}</p>
              <p className="mt-1 text-lg font-bold text-white">{item.count}</p>
              <UncertaintyBadge level={item.certainty} size="sm" showTooltip={false} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
