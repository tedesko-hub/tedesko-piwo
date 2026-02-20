import { useState, useMemo } from 'react';
import { Card, InputField, SelectField, ResultBadge, Alert } from '../shared/Card';
import {
  heightForAgeBoys, heightForAgeGirls,
} from '../../data/whoGrowthData';
import {
  getLMS, calculateZScore, valueFromZScore,
  formatZScore, classifyZScore, zToPercentile,
} from '../../utils/lmsCalculations';

type Sex = 'M' | 'F';

export function TargetHeight() {
  const [sex, setSex] = useState<Sex>('M');
  const [fatherH, setFatherH] = useState('');
  const [motherH, setMotherH] = useState('');
  const [currentH, setCurrentH] = useState('');
  const [ageMonths, setAgeMonths] = useState('');
  const [boneAgeYears, setBoneAgeYears] = useState('');

  const targetHeight = useMemo(() => {
    const fh = parseFloat(fatherH);
    const mh = parseFloat(motherH);
    if (isNaN(fh) || isNaN(mh)) return null;

    // Mid-parental height
    const mph = sex === 'M' ? (fh + mh + 13) / 2 : (fh + mh - 13) / 2;
    const range = sex === 'M' ? 8.5 : 8;

    return {
      mph,
      low: mph - range,
      high: mph + range,
    };
  }, [sex, fatherH, motherH]);

  const currentZScore = useMemo(() => {
    const age = parseFloat(ageMonths);
    const height = parseFloat(currentH);
    if (isNaN(age) || isNaN(height) || age <= 0 || height <= 0) return null;
    const table = sex === 'M' ? heightForAgeBoys : heightForAgeGirls;
    const lms = getLMS(table, age);
    if (!lms) return null;
    const z = calculateZScore(height, lms);
    return { z, percentile: zToPercentile(z), lms };
  }, [sex, ageMonths, currentH]);

  // Predicted adult height (simple method: current height Z-score → adult height)
  const predictedHeight = useMemo(() => {
    if (!currentZScore) return null;
    const adultTable = sex === 'M' ? heightForAgeBoys : heightForAgeGirls;
    const adultLMS = getLMS(adultTable, 228); // 19 years
    if (!adultLMS) return null;
    return valueFromZScore(currentZScore.z, adultLMS);
  }, [currentZScore, sex]);

  // Bone-age based prediction (Bayley-Pinneau simplified)
  const boneAgePrediction = useMemo(() => {
    const ba = parseFloat(boneAgeYears);
    const height = parseFloat(currentH);
    if (isNaN(ba) || isNaN(height) || ba <= 0 || height <= 0) return null;

    // Simplified BP ratios (percentage of adult height achieved at given bone age)
    // Boys (BA in years → % of adult height achieved)
    const bpBoys: [number, number][] = [
      [6, 65.2], [7, 69.0], [8, 72.0], [9, 75.0], [10, 78.1],
      [11, 81.1], [12, 84.2], [13, 87.7], [14, 92.0], [15, 96.0],
      [16, 98.3], [17, 99.3], [18, 99.8],
    ];
    // Girls
    const bpGirls: [number, number][] = [
      [6, 70.3], [7, 74.0], [8, 77.5], [9, 81.0], [10, 84.4],
      [11, 88.4], [12, 92.6], [13, 96.3], [14, 98.5], [15, 99.5],
      [16, 99.9], [17, 100], [18, 100],
    ];

    const table = sex === 'M' ? bpBoys : bpGirls;
    // Linear interpolation
    let pct = 0;
    if (ba <= table[0][0]) pct = table[0][1];
    else if (ba >= table[table.length - 1][0]) pct = table[table.length - 1][1];
    else {
      for (let i = 0; i < table.length - 1; i++) {
        if (ba >= table[i][0] && ba <= table[i + 1][0]) {
          const t = (ba - table[i][0]) / (table[i + 1][0] - table[i][0]);
          pct = table[i][1] + t * (table[i + 1][1] - table[i][1]);
          break;
        }
      }
    }
    return (height / (pct / 100));
  }, [boneAgeYears, currentH, sex]);

  // Growth velocity formula (simplified annualized)
  const [ht1, setHt1] = useState('');
  const [ht2, setHt2] = useState('');
  const [months, setMonths] = useState('');

  const velocity = useMemo(() => {
    const h1 = parseFloat(ht1);
    const h2 = parseFloat(ht2);
    const m = parseFloat(months);
    if (isNaN(h1) || isNaN(h2) || isNaN(m) || m <= 0) return null;
    const delta = h2 - h1;
    const years = m / 12;
    const annual = delta / years;
    return { delta, annual };
  }, [ht1, ht2, months]);

  return (
    <div className="space-y-6">
      {/* Target Height */}
      <Card title="Estatura Alvo Familiar (EAF)" subtitle="Canal familiar de crescimento — Mid-parental height" accent="#8b5cf6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <SelectField
            label="Sexo da criança"
            value={sex}
            onChange={(v) => setSex(v as Sex)}
            options={[{ value: 'M', label: 'Masculino' }, { value: 'F', label: 'Feminino' }]}
          />
          <InputField label="Estatura do pai" value={fatherH} onChange={setFatherH} unit="cm" min={140} max={220} step={0.5} />
          <InputField label="Estatura da mãe" value={motherH} onChange={setMotherH} unit="cm" min={130} max={200} step={0.5} />
        </div>

        {targetHeight && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <ResultBadge label="EAF" value={`${targetHeight.mph.toFixed(1)} cm`} color="#8b5cf6" size="lg" />
              <ResultBadge label="Limite inferior" value={`${targetHeight.low.toFixed(1)} cm`} color="#f97316" />
              <ResultBadge label="Limite superior" value={`${targetHeight.high.toFixed(1)} cm`} color="#f97316" />
            </div>
            <Alert type="info">
              Canal familiar: <strong>{targetHeight.low.toFixed(1)} – {targetHeight.high.toFixed(1)} cm</strong>
              {sex === 'M' ? ' (EAF ± 8,5 cm)' : ' (EAF ± 8 cm)'}
              <br />
              Fórmula: {sex === 'M' ? '(Pai + Mãe + 13) / 2' : '(Pai + Mãe − 13) / 2'}
            </Alert>
          </div>
        )}
      </Card>

      {/* Current Z-score */}
      <Card title="Z-score de Estatura Atual" subtitle="Avaliação da estatura em relação à referência OMS" accent="#8b5cf6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <InputField label="Idade" value={ageMonths} onChange={setAgeMonths} unit="meses" min={0} max={240} step={1} />
          <InputField label="Estatura atual" value={currentH} onChange={setCurrentH} unit="cm" min={40} max={220} step={0.5} />
          <InputField label="Idade óssea" value={boneAgeYears} onChange={setBoneAgeYears} unit="anos" min={0} max={20} step={0.5} hint="Para previsão pelo método de Bayley-Pinneau" />
        </div>

        {currentZScore && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <ResultBadge label="Z-score estatura" value={formatZScore(currentZScore.z)} color="#8b5cf6" size="lg" />
              <ResultBadge label="Percentil" value={`P${currentZScore.percentile.toFixed(1)}`} color="#0891b2" size="lg" />
              <ResultBadge label="Classificação" value={classifyZScore(currentZScore.z).label} color={classifyZScore(currentZScore.z).color} />
              {predictedHeight && (
                <ResultBadge label="Estatura adulta prevista*" value={`${predictedHeight.toFixed(1)} cm`} color="#059669" />
              )}
            </div>
            {boneAgePrediction && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ResultBadge label="Previsão por Bayley-Pinneau (IO)" value={`${boneAgePrediction.toFixed(1)} cm`} color="#0891b2" />
                {targetHeight && (
                  <ResultBadge
                    label="BP dentro do canal familiar?"
                    value={boneAgePrediction >= targetHeight.low && boneAgePrediction <= targetHeight.high ? 'Sim ✓' : 'Não ✗'}
                    color={boneAgePrediction >= targetHeight.low && boneAgePrediction <= targetHeight.high ? '#22c55e' : '#ef4444'}
                  />
                )}
              </div>
            )}
            {currentZScore.z < -2 && (
              <Alert type="warning">
                ⚠️ Estatura abaixo de −2 DP. Considerar investigação de baixa estatura (hipotireoidismo, deficiência de GH,
                doenças sistêmicas, displasias esqueléticas, síndromes, etc.)
              </Alert>
            )}
          </div>
        )}
        <p className="text-xs text-gray-400 mt-3">*Previsão simplificada usando Z-score atual sobre tabela OMS adulto. Bayley-Pinneau requer avaliação de idade óssea.</p>
      </Card>

      {/* Growth Velocity */}
      <Card title="Velocidade de Crescimento" subtitle="Crescimento anualizado entre duas medidas" accent="#8b5cf6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <InputField label="Estatura inicial (H1)" value={ht1} onChange={setHt1} unit="cm" min={40} max={220} step={0.1} />
          <InputField label="Estatura final (H2)" value={ht2} onChange={setHt2} unit="cm" min={40} max={220} step={0.1} />
          <InputField label="Intervalo" value={months} onChange={setMonths} unit="meses" min={1} max={36} step={1} hint="Mínimo 6 meses para boa acurácia" />
        </div>

        {velocity && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <ResultBadge label="Ganho no período" value={`${velocity.delta.toFixed(1)} cm`} color="#8b5cf6" size="lg" />
              <ResultBadge label="Velocidade anual" value={`${velocity.annual.toFixed(1)} cm/ano`} color="#0891b2" size="lg" />
              <ResultBadge
                label="Avaliação"
                value={
                  velocity.annual >= 5
                    ? 'Normal'
                    : velocity.annual >= 3
                    ? 'Reduzida'
                    : 'Muito reduzida'
                }
                color={velocity.annual >= 5 ? '#22c55e' : velocity.annual >= 3 ? '#f97316' : '#ef4444'}
              />
            </div>
            <Alert type="info">
              <strong>Referência de velocidade de crescimento (cm/ano):</strong>
              <br />• 0–1 ano: ~25 cm/ano | 1–2 anos: ~12 cm/ano | 2–3 anos: ~8 cm/ano
              <br />• 3 anos–puberdade: ≥5 cm/ano | Puberdade: 8–12 cm/ano (pico)
              <br />• Velocidade {'<'}4 cm/ano após os 3 anos merece investigação
            </Alert>
          </div>
        )}
      </Card>

      <Alert type="info">
        <strong>Nota clínica:</strong> A estatura alvo familiar é uma estimativa estatística, não um determinismo biológico.
        Crianças com Z-score de estatura {'<'} −2 DP ou velocidade de crescimento reduzida devem ser investigadas
        independentemente do canal familiar.
      </Alert>
    </div>
  );
}
