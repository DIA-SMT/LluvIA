import { useState, useRef, useEffect } from 'react';
import {
  Brain,
  Send,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  RotateCcw,
  Copy,
  ChevronRight,
} from 'lucide-react';
import UncertaintyBadge from '../common/UncertaintyBadge';
import type { CertaintyLevel } from '../../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  certainty?: CertaintyLevel;
}

const SUGGESTED_QUERIES = [
  'Si caen 120 mm en 12 horas y el dique aumenta erogación a 300 m³/s, ¿qué zonas deberían vigilarse primero?',
  '¿Qué antecedentes históricos se parecen más al escenario actual?',
  '¿Qué variables faltan para tener mayor precisión en el análisis?',
  'Redactá una conclusión preliminar para el informe técnico.',
  'Resumí el estado actual del sistema Cadillal-Salí.',
  '¿Cuál es el margen de seguridad actual antes de un desborde?',
];

// Mock AI response generator (prepared for real API integration)
async function generateMockResponse(query: string): Promise<{ content: string; certainty: CertaintyLevel }> {
  await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));

  const q = query.toLowerCase();

  if (q.includes('120 mm') || q.includes('lluvia') || q.includes('caen')) {
    return {
      content: `**Análisis de escenario: Lluvia intensa con incremento de erogación**

Ante un escenario de 120 mm en 12 horas combinado con erogación incrementada:

**Sectores prioritarios de vigilancia (por orden):**
1. **Descarga Canal Sur al Río Salí** — El efecto remanso bloquearía la descarga por gravedad, induciendo anegamientos retrógrados hacia el interior de la trama urbana.
2. **Av. Colón y Canal Sur** — Punto crítico identificado en el Plan de Contingencia 2025. Colapso de drenaje por interferencia con canal deteriorado.
3. **Barrio Alejandro Heredia** (~2.500 familias) — Directamente sobre la planicie de inundación, a 50m del río.
4. **Barrio Costanera Norte** (~600 familias) — Peligro de desmoronamiento de barrancas en sector no consolidado.
5. **CAPS Eva Perón (BRS)** — Requiere evacuación preventiva en escenario de erogación > 315 m³/s.

**Caudal total estimado:** Con erogación de 300 m³/s + aportes intermedios de cuencas no reguladas (~80-120 m³/s por escorrentía de ladera), el caudal total podría aproximarse a 380-420 m³/s, **superando el umbral de desborde de 315 m³/s**.

**Tiempo de respuesta:** La onda de crecida llegaría al Puente Lucas Córdoba en 3,5 a 5 horas desde el incremento de erogación.

⚠️ **Limitaciones:** Esta estimación es heurística. No se dispone de batimetría actualizada del cauce ni de modelo hidráulico 2D calibrado. La relación caudal-altura no es lineal.`,
      certainty: 'escenario_exploratorio',
    };
  }

  if (q.includes('antecedente') || q.includes('histórico') || q.includes('parecen')) {
    return {
      content: `**Comparación con antecedentes históricos**

El escenario actual (ingreso ~200 m³/s, erogación 150 m³/s, cota 605.50) presenta similitudes con:

1. **Febrero 2025** — Lluvia de 130 mm, erogación elevada desde Cadillal. Resultó en desborde del Río Salí con 800 familias afectadas, profundidad estimada 0.8m, duración 14h. *Similitud: ALTA (por combinación de caudal + lluvia local)*

2. **Marzo 2025** — Colapso del Canal Sur por 95mm en 10h, 450 familias afectadas. *Similitud: MEDIA (componente pluvial urbano sin desborde del río)*

3. **Marzo 2024** — Inundación en Banda del Río Salí, 600 familias, 18h de duración. La escasa pendiente de la margen izquierda favoreció retención prolongada. *Similitud: MEDIA-ALTA (patrón de margen oriental)*

**Patrón recurrente detectado:** Los eventos con mayor afectación combinan erogación incrementada del Cadillal + lluvia convectiva local simultánea + Canal Sur colapsado. Esa combinación "triple" es la que mayor riesgo representa.

⚠️ La correlación es exploratoria. Se necesitan series temporales más largas y modelo calibrado.`,
      certainty: 'inferencia_tecnica',
    };
  }

  if (q.includes('faltan') || q.includes('variable') || q.includes('precisión') || q.includes('vacío')) {
    return {
      content: `**Vacíos de información críticos**

Para transformar este análisis exploratorio en un modelo operativo confiable, se requiere subsanar:

1. **Topografía de alta resolución (MDT LiDAR)** — Vacío más invalidante. Los MDE satelitales (SRTM/ALOS, 30m) tienen error vertical de 2-5m. Los tirantes de inundación urbana que causan estragos miden 0.5-1.5m. Sin LiDAR, las manchas de anegamiento son ficticias.

2. **Batimetría actualizada del Río Salí** — El cauce modifica su sección transversal tras cada avenida. Sin conocer la forma actual del "recipiente", es imposible calcular alturas precisas.

3. **Curva cota-erogación del Cadillal** — No se dispone públicamente del hidrograma de erogación proyectado ni la curva cota-volumen actualizada.

4. **Estaciones fluviométricas en tramo urbano** — Vacancia inexplicable de limígrafos con reporte en tiempo real sobre Puente Lucas Córdoba o San Cayetano.

5. **Aforos telemétricos en Canal Norte y Canal Sur** — Imposibilita balance de masa exacto.

6. **Coeficientes de Manning espacializados** — Sin mapas de fricción bidimensionales, no se puede determinar velocidad del agua entre polígonos habitacionales.

7. **Estado As-Built de defensas** — Cota real de coronamiento de terraplenes y gaviones post-daños.`,
      certainty: 'dato_confirmado',
    };
  }

  if (q.includes('conclusión') || q.includes('informe') || q.includes('redact')) {
    return {
      content: `**Conclusión técnica preliminar — Borrador para informe**

---

*Fecha de análisis: 12 de marzo de 2026*

El sistema de regulación del Dique Celestino Gelsi (El Cadillal) se encuentra operativo en cota de espera de crecientes (605,50 msnm), con un diferencial positivo entre ingreso (~200 m³/s) y erogación (150 m³/s), lo cual indica función de laminación activa. La erogación actual, aun sumada a aportes intermedios estimados (~30 m³/s), transita dentro de los márgenes de seguridad geométrica del canal estable del Río Salí (capacidad formativa: 250 m³/s; umbral desborde: 315 m³/s).

No obstante, la vulnerabilidad sistémica radica en tres factores concurrentes: (a) la posibilidad de incremento abrupto de erogación; (b) el aporte de cuencas intermedias no reguladas; y (c) el efecto de remanso sobre colectores urbanos en estado de deterioro avanzado (Canal Sur, Canal Norte).

La exposición social es crítica: más de 12.500 familias (~50.000-60.000 personas) en asentamientos precarios se ubican sobre el valle de inundación geomorfológico del Río Salí en el corredor metropolitano.

El riesgo actual se categoriza como **moderado bajo control operativo**, con capacidad de escalar a **alto** ante incremento de erogación combinado con tormenta convectiva local.

**Se recomienda:** mantener monitoreo continuo, preparar activación de COEM ante cambio de tendencia, y avanzar con la adquisición de MDT LiDAR para posibilitar modelación hidrodinámica 2D.

---

⚠️ Este texto es un borrador preliminar. Requiere revisión por profesional habilitado y validación con datos instrumentales actualizados.`,
      certainty: 'estimacion_preliminar',
    };
  }

  if (q.includes('estado') || q.includes('resum') || q.includes('situación')) {
    return {
      content: `**Resumen del estado actual del sistema**

🔵 **Dique El Cadillal:** Cota 605.50 msnm (espera de crecientes). Ingreso ~200 m³/s, erogación 150 m³/s. Retención neta: 50 m³/s (~4.3 hm³/día). Compuertas abiertas.

🟡 **Río Salí (tramo urbano):** Caudal total estimado ~180 m³/s (erogación + aportes). Dentro de capacidad de cauce (250 m³/s). Margen de seguridad: ~135 m³/s hasta desborde.

🔴 **Canales urbanos:** Canal Sur y Canal Norte en deterioro avanzado. 31 puntos de colapso identificados. Vulnerables a efecto remanso si sube el nivel del Salí.

🟠 **Población expuesta:** ~12.500 familias en corredor ribereño metropolitano. >90% sin cloacas formales.

📊 **Estado general:** ALERTA — Sistema controlado pero con baja resiliencia ante escenario de incremento rápido.`,
      certainty: 'inferencia_tecnica',
    };
  }

  if (q.includes('margen') || q.includes('seguridad') || q.includes('desborde')) {
    return {
      content: `**Análisis de margen de seguridad**

Con la erogación actual de 150 m³/s y aportes intermedios estimados en ~30 m³/s:

- **Caudal total actual estimado:** ~180 m³/s
- **Capacidad cauce formativo:** 250 m³/s → **Margen: 70 m³/s**
- **Umbral de desborde:** 315 m³/s → **Margen: 135 m³/s**
- **Capacidad máx. vertedero Cadillal:** 1.300 m³/s

Para alcanzar desborde (315 m³/s), se necesitaría una combinación de:
- Erogación de ~250 m³/s + aportes intermedios de ~65 m³/s, O
- Erogación de 200 m³/s + tormenta convectiva local generando ~115 m³/s de escorrentía

El tiempo de viaje de la onda desde el Cadillal al Puente Lucas Córdoba es de 3.5 a 5 horas, lo que da ventana de anticipación.

⚠️ Estos márgenes son geométricos y no contemplan variaciones de sección por sedimentación, obstrucciones en puentes ni saturación del drenaje urbano.`,
      certainty: 'inferencia_tecnica',
    };
  }

  return {
    content: `He analizado tu consulta en el contexto del sistema Cadillal-Salí. Para una respuesta más precisa, puedo profundizar en:

- Análisis de escenarios específicos (lluvia + caudal)
- Comparación con antecedentes históricos
- Identificación de vacíos de información
- Generación de textos para informes técnicos
- Evaluación de márgenes de seguridad

¿En qué dirección querés que avance?

⚠️ Recordá que las respuestas se basan en datos parciales y lógica heurística. No sustituyen modelación hidráulica calibrada.`,
    certainty: 'estimacion_preliminar',
  };
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Soy el asistente de análisis de **LluvIA**. Puedo ayudarte a interpretar datos del sistema Cadillal-Salí, comparar con antecedentes históricos, identificar vacíos de información y generar textos técnicos preliminares.\n\n⚠️ Mis respuestas son estimaciones basadas en datos parciales y lógica heurística. No sustituyen modelación hidrodinámica calibrada ni juicio profesional.',
      timestamp: new Date(),
      certainty: 'inferencia_tecnica',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await generateMockResponse(input);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content,
        timestamp: new Date(),
        certainty: response.certainty,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (query: string) => {
    setInput(query);
  };

  return (
    <div className="animate-fade-in flex h-[calc(100vh-7.5rem)] flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-cyan">
            <Brain size={20} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Análisis Asistido por IA</h2>
            <p className="text-xs text-gray-500">
              Motor: Mock local — Preparado para integración con API (OpenAI / Anthropic / local)
            </p>
          </div>
        </div>
      </div>

      {/* API integration notice */}
      <div className="mb-4 rounded-lg border border-brand-blue/20 bg-brand-blue/5 p-3">
        <p className="flex items-center gap-2 text-xs text-brand-cyan">
          <Sparkles size={14} />
          Las respuestas actuales provienen de un motor mock local con conocimiento del sistema.
          La arquitectura está preparada para conectar una API de IA real.
        </p>
      </div>

      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Chat area */}
        <div className="flex flex-1 flex-col rounded-xl border border-white/5 bg-surface-800">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-brand-blue/20 text-white'
                      : 'border border-white/5 bg-surface-700'
                  }`}
                >
                  <div className="prose prose-invert prose-sm max-w-none text-xs leading-relaxed text-gray-200">
                    {msg.content.split('\n').map((line, i) => {
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <p key={i} className="font-semibold text-white mt-2 mb-1">{line.replace(/\*\*/g, '')}</p>;
                      }
                      if (line.startsWith('⚠️')) {
                        return <p key={i} className="text-brand-yellow mt-2">{line}</p>;
                      }
                      if (line.startsWith('---')) {
                        return <hr key={i} className="border-white/10 my-2" />;
                      }
                      if (line.match(/^\d+\.\s/)) {
                        return <p key={i} className="ml-2 mt-1">{line}</p>;
                      }
                      if (line.startsWith('🔵') || line.startsWith('🟡') || line.startsWith('🔴') || line.startsWith('🟠') || line.startsWith('📊')) {
                        return <p key={i} className="mt-1">{line}</p>;
                      }
                      return line ? <p key={i} className="mt-1">{line}</p> : null;
                    })}
                  </div>
                  {msg.certainty && (
                    <div className="mt-2 flex items-center justify-between">
                      <UncertaintyBadge level={msg.certainty} size="sm" />
                      <button
                        onClick={() => navigator.clipboard.writeText(msg.content)}
                        className="text-gray-600 hover:text-gray-400"
                      >
                        <Copy size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-white/5 bg-surface-700 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-brand-cyan" />
                    Analizando...
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/5 p-4">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Preguntá sobre el sistema, escenarios, datos..."
                className="flex-1 rounded-lg border border-white/10 bg-surface-700 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-brand-cyan"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="flex items-center gap-2 rounded-lg bg-brand-blue px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-blue/80 disabled:opacity-50"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Suggested queries */}
        <div className="w-72 flex-shrink-0 space-y-3">
          <h4 className="flex items-center gap-2 text-xs font-semibold text-gray-400">
            <Lightbulb size={14} className="text-brand-yellow" />
            Consultas sugeridas
          </h4>
          {SUGGESTED_QUERIES.map((query, i) => (
            <button
              key={i}
              onClick={() => handleSuggestion(query)}
              className="flex w-full items-start gap-2 rounded-lg border border-white/5 bg-surface-700/50 p-3 text-left text-[11px] text-gray-400 transition-colors hover:border-brand-cyan/20 hover:text-gray-200"
            >
              <ChevronRight size={12} className="mt-0.5 flex-shrink-0 text-brand-cyan" />
              {query}
            </button>
          ))}

          <div className="mt-4 rounded-lg border border-white/5 bg-surface-700/30 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-600">
              Integración futura
            </p>
            <p className="mt-1 text-[10px] text-gray-500">
              Esta interfaz está preparada para conectar con APIs de IA (OpenAI, Anthropic, modelos locales).
              Solo se requiere reemplazar la función generateMockResponse por una llamada HTTP real.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
