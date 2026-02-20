import { useState, useMemo } from 'react';
import { Card, InputField, SelectField, ResultBadge, Alert } from '../shared/Card';

type GHIndication =
  | 'ghd' | 'turner' | 'pws' | 'sga' | 'iss' | 'noonan'
  | 'shox' | 'ckd' | 'hiv' | 'aghd';

const indications: { value: GHIndication; label: string; doseKg: [number, number]; doseM2?: [number, number] }[] = [
  { value: 'ghd',    label: 'Deficiência de GH (DGH) pediátrica', doseKg: [0.025, 0.05],  doseM2: [0.7, 1.4] },
  { value: 'turner', label: 'Síndrome de Turner',                  doseKg: [0.045, 0.067], doseM2: [1.4, 1.7] },
  { value: 'pws',    label: 'Síndrome de Prader-Willi (SPW)',      doseKg: [0.035, 0.05] },
  { value: 'sga',    label: 'Pequeno para Idade Gestacional (PIG)', doseKg: [0.035, 0.067] },
  { value: 'iss',    label: 'Baixa Estatura Idiopática (BEI)',     doseKg: [0.037, 0.05] },
  { value: 'noonan', label: 'Síndrome de Noonan',                  doseKg: [0.033, 0.066] },
  { value: 'shox',   label: 'Deficiência de SHOX',                 doseKg: [0.045, 0.05] },
  { value: 'ckd',    label: 'Doença Renal Crônica (DRC)',          doseKg: [0.045, 0.05] },
  { value: 'hiv',    label: 'Lipodistrofia HIV',                   doseKg: [0.04, 0.06] },
  { value: 'aghd',   label: 'DGH adulto (transição)',              doseKg: [0.004, 0.008] },
];

export function GHDoseCalculator() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [indication, setIndication] = useState<GHIndication>('ghd');
  const [igf1, setIgf1] = useState('');
  const [igf1Age, setIgf1Age] = useState('');
  const [igf1Sex, setIgf1Sex] = useState('M');

  const bsa = useMemo(() => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return null;
    // Mosteller formula: BSA = sqrt((H(cm) × W(kg)) / 3600)
    return Math.sqrt((h * w) / 3600);
  }, [weight, height]);

  const ind = indications.find((i) => i.value === indication)!;

  const dosing = useMemo(() => {
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) return null;
    const doseKgLow = ind.doseKg[0] * w;
    const doseKgHigh = ind.doseKg[1] * w;
    const doseM2Low = bsa && ind.doseM2 ? ind.doseM2[0] * bsa : null;
    const doseM2High = bsa && ind.doseM2 ? ind.doseM2[1] * bsa : null;

    // Convert mg to IU (1 IU = 0.33 mg; 1 mg = ~3 IU)
    const toIU = (mg: number) => mg * 3;

    return {
      kgLow: doseKgLow, kgHigh: doseKgHigh,
      m2Low: doseM2Low, m2High: doseM2High,
      iuLow: toIU(doseKgLow), iuHigh: toIU(doseKgHigh),
    };
  }, [weight, bsa, ind]);

  // IGF-1 Z-score (simplified reference values)
  const igf1ZScore = useMemo(() => {
    const val = parseFloat(igf1);
    const age = parseFloat(igf1Age);
    if (isNaN(val) || isNaN(age) || val <= 0 || age <= 0) return null;

    // Approximate reference medians and SD for IGF-1 (ng/mL)
    // Based on Bidlingmaier 2014 and general reference tables
    const refs: [number, number, number][] = [ // [age_years, median_boys, sd_boys], girls slightly lower
      [2, 87, 40],
      [4, 115, 52],
      [6, 140, 65],
      [8, 170, 75],
      [10, 210, 90],
      [12, 280, 110],
      [14, 380, 130],
      [16, 420, 140],
      [18, 380, 130],
      [20, 320, 120],
      [25, 260, 100],
    ];

    // Interpolate
    let median = 200, sd = 90;
    if (age <= refs[0][0]) { median = refs[0][1]; sd = refs[0][2]; }
    else if (age >= refs[refs.length - 1][0]) { median = refs[refs.length - 1][1]; sd = refs[refs.length - 1][2]; }
    else {
      for (let i = 0; i < refs.length - 1; i++) {
        if (age >= refs[i][0] && age <= refs[i + 1][0]) {
          const t = (age - refs[i][0]) / (refs[i + 1][0] - refs[i][0]);
          median = refs[i][1] + t * (refs[i + 1][1] - refs[i][1]);
          sd = refs[i][2] + t * (refs[i + 1][2] - refs[i][2]);
          break;
        }
      }
    }

    // Girls: ~10% lower at peak, similar otherwise
    if (igf1Sex === 'F') { median *= 0.95; }

    const z = (val - median) / sd;
    return { z, median, sd };
  }, [igf1, igf1Age, igf1Sex]);

  // GH stimulation test interpretation
  const [ghPeak, setGhPeak] = useState('');
  const ghInterpretation = useMemo(() => {
    const peak = parseFloat(ghPeak);
    if (isNaN(peak) || peak < 0) return null;
    if (peak < 7) return { label: 'DGH completa', color: '#ef4444', detail: 'Pico < 7 ng/mL (critério clássico)' };
    if (peak < 10) return { label: 'DGH parcial', color: '#f97316', detail: 'Pico 7–10 ng/mL (critério variável por laboratório)' };
    return { label: 'Resposta normal', color: '#22c55e', detail: 'Pico ≥ 10 ng/mL — DGH improvável' };
  }, [ghPeak]);

  return (
    <div className="space-y-6">
      <Card title="Dose de Hormônio de Crescimento (GH)" subtitle="Dosagem por indicação clínica" accent="#f59e0b">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <SelectField
            label="Indicação"
            value={indication}
            onChange={(v) => setIndication(v as GHIndication)}
            options={indications.map((i) => ({ value: i.value, label: i.label }))}
          />
          <InputField label="Peso" value={weight} onChange={setWeight} unit="kg" min={3} max={150} step={0.5} />
          <InputField label="Estatura" value={height} onChange={setHeight} unit="cm" min={50} max={220} step={0.5} hint="Para cálculo por m²" />
        </div>

        {bsa && (
          <div className="mb-4">
            <ResultBadge label="Superfície Corporal (Mosteller)" value={`${bsa.toFixed(2)} m²`} color="#374151" size="sm" />
          </div>
        )}

        {dosing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <ResultBadge
                label={`Dose mínima (${ind.doseKg[0]} mg/kg/dia)`}
                value={`${dosing.kgLow.toFixed(3)} mg/dia`}
                color="#f59e0b"
                size="lg"
              />
              <ResultBadge
                label={`Dose máxima (${ind.doseKg[1]} mg/kg/dia)`}
                value={`${dosing.kgHigh.toFixed(3)} mg/dia`}
                color="#f97316"
                size="lg"
              />
              <ResultBadge
                label="Em UI/dia"
                value={`${dosing.iuLow.toFixed(1)} – ${dosing.iuHigh.toFixed(1)} UI`}
                color="#8b5cf6"
              />
              {dosing.m2Low !== null && dosing.m2High !== null && (
                <>
                  <ResultBadge label={`Por m² (mín ${ind.doseM2![0]} mg/m²/dia)`} value={`${dosing.m2Low.toFixed(3)} mg/dia`} color="#0891b2" />
                  <ResultBadge label={`Por m² (máx ${ind.doseM2![1]} mg/m²/dia)`} value={`${dosing.m2High.toFixed(3)} mg/dia`} color="#0891b2" />
                </>
              )}
            </div>
            <Alert type="info">
              <strong>Administração:</strong> SC, 1x ao dia (preferencialmente à noite). Dose semanal = dose diária × 7.
              <br />
              <strong>Monitorização:</strong> IGF-1 a cada 6 meses (alvo: Z-score 0 a +2). Ajuste dose se IGF-1 {'>'} +2 DP.
            </Alert>
          </div>
        )}
      </Card>

      {/* IGF-1 */}
      <Card title="IGF-1 — Z-score" subtitle="Avaliação do IGF-1 sérico por idade e sexo" accent="#f59e0b">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <InputField label="IGF-1" value={igf1} onChange={setIgf1} unit="ng/mL" min={0} max={1000} step={1} />
          <InputField label="Idade" value={igf1Age} onChange={setIgf1Age} unit="anos" min={0} max={25} step={0.5} />
          <SelectField
            label="Sexo"
            value={igf1Sex}
            onChange={setIgf1Sex}
            options={[{ value: 'M', label: 'Masculino' }, { value: 'F', label: 'Feminino' }]}
          />
        </div>

        {igf1ZScore && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <ResultBadge label="IGF-1 Z-score" value={igf1ZScore.z >= 0 ? `+${igf1ZScore.z.toFixed(2)}` : igf1ZScore.z.toFixed(2)} color="#f59e0b" size="lg" />
              <ResultBadge label="Mediana esperada" value={`${igf1ZScore.median.toFixed(0)} ng/mL`} color="#374151" />
              <ResultBadge
                label="Interpretação"
                value={igf1ZScore.z < -2 ? 'Baixo' : igf1ZScore.z > 2 ? 'Elevado' : 'Normal'}
                color={igf1ZScore.z < -2 ? '#ef4444' : igf1ZScore.z > 2 ? '#f97316' : '#22c55e'}
              />
            </div>
            {igf1ZScore.z < -2 && (
              <Alert type="warning">
                IGF-1 {'<'} −2 DP: sugestivo de deficiência de GH, desnutrição ou doença hepática. Correlacionar clinicamente.
              </Alert>
            )}
            {igf1ZScore.z > 2 && (
              <Alert type="warning">
                IGF-1 {'>'} +2 DP durante terapia com GH: considerar redução da dose (risco de efeitos adversos).
                Se sem uso de GH, investigar acromegalia.
              </Alert>
            )}
          </div>
        )}
        <Alert type="info">
          <strong>Nota:</strong> Valores de referência são aproximados (Bidlingmaier 2014). Use os valores de referência
          do laboratório local quando disponível.
        </Alert>
      </Card>

      {/* GH stimulation test */}
      <Card title="Interpretação do Teste de Estímulo do GH" subtitle="Pico de GH em teste farmacológico" accent="#f59e0b">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <InputField label="Pico de GH" value={ghPeak} onChange={setGhPeak} unit="ng/mL" min={0} max={50} step={0.1} />
        </div>
        {ghInterpretation && (
          <div className="space-y-3">
            <ResultBadge label="Resultado" value={ghInterpretation.label} color={ghInterpretation.color} size="lg" />
            <Alert type="info">{ghInterpretation.detail}</Alert>
          </div>
        )}
        <Alert type="warning">
          <strong>Pontos de corte de referência:</strong>
          <br />• Maioria dos laboratórios: DGH se pico {'<'} 10 ng/mL em 2 testes
          <br />• Critério mais estrito: {'<'} 7 ng/mL | Critério para adultos: {'<'} 3–5 ng/mL
          <br />• Agentes: Clonidina, L-DOPA, Glucagon, Arginina, ITT (insulina — padrão ouro)
          <br />• ⚠️ Pré-puberal: considerar priming com estrogênio (meninas) ou testosterona (meninos) quando {'>'}10 anos
        </Alert>
      </Card>
    </div>
  );
}
