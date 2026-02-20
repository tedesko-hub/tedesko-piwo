import { useState, useMemo } from 'react';
import { Card, InputField, SelectField, ResultBadge, Alert } from '../shared/Card';
import { bmiForAgeBoys, bmiForAgeGirls } from '../../data/whoGrowthData';
import {
  getLMS, calculateZScore, formatZScore, classifyZScore, zToPercentile,
} from '../../utils/lmsCalculations';

type Sex = 'M' | 'F';

export function BMICalculator() {
  const [sex, setSex] = useState<Sex>('M');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [ageMonths, setAgeMonths] = useState('');

  const bmi = useMemo(() => {
    const w = parseFloat(weight);
    const h = parseFloat(height) / 100; // cm → m
    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return null;
    return w / (h * h);
  }, [weight, height]);

  const bmiResult = useMemo(() => {
    const age = parseFloat(ageMonths);
    if (!bmi || isNaN(age) || age < 0) return null;
    const table = sex === 'M' ? bmiForAgeBoys : bmiForAgeGirls;
    const lms = getLMS(table, age);
    if (!lms) return null;
    const z = calculateZScore(bmi, lms);
    const percentile = zToPercentile(z);
    const classification = classifyZScore(z, 'bmi');
    return { z, percentile, classification, lms };
  }, [bmi, ageMonths, sex]);

  // Adult BMI classification (for adolescents ≥18 anos)
  function adultBMIClass(bmiVal: number) {
    if (bmiVal < 16) return { label: 'Magreza grau III (grave)', color: '#7f1d1d' };
    if (bmiVal < 17) return { label: 'Magreza grau II', color: '#ef4444' };
    if (bmiVal < 18.5) return { label: 'Magreza grau I', color: '#f97316' };
    if (bmiVal < 25) return { label: 'Eutrófico', color: '#22c55e' };
    if (bmiVal < 30) return { label: 'Sobrepeso', color: '#eab308' };
    if (bmiVal < 35) return { label: 'Obesidade grau I', color: '#f97316' };
    if (bmiVal < 40) return { label: 'Obesidade grau II', color: '#ef4444' };
    return { label: 'Obesidade grau III (mórbida)', color: '#7f1d1d' };
  }

  // Ideal weight range for a given height (BMI 18.5-24.9 for adults)
  const idealWeightRange = useMemo(() => {
    const h = parseFloat(height) / 100;
    if (isNaN(h) || h <= 0) return null;
    return { low: 18.5 * h * h, high: 24.9 * h * h };
  }, [height]);

  // Waist circumference reference
  const [waist, setWaist] = useState('');

  return (
    <div className="space-y-6">
      <Card title="IMC e Percentil para Idade" subtitle="Índice de Massa Corporal — padrão OMS" accent="#0891b2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <SelectField
            label="Sexo"
            value={sex}
            onChange={(v) => setSex(v as Sex)}
            options={[{ value: 'M', label: 'Masculino' }, { value: 'F', label: 'Feminino' }]}
          />
          <InputField label="Idade" value={ageMonths} onChange={setAgeMonths} unit="meses" min={0} max={228} step={1} />
          <InputField label="Peso" value={weight} onChange={setWeight} unit="kg" min={0} max={200} step={0.1} />
          <InputField label="Estatura" value={height} onChange={setHeight} unit="cm" min={40} max={220} step={0.5} />
        </div>

        {bmi && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <ResultBadge label="IMC" value={`${bmi.toFixed(2)} kg/m²`} color="#0891b2" size="lg" />
              {bmiResult ? (
                <>
                  <ResultBadge label="Z-score IMC/I" value={formatZScore(bmiResult.z)} color="#6366f1" size="lg" />
                  <ResultBadge
                    label="Percentil"
                    value={`P${bmiResult.percentile < 0.1 ? '<0.1' : bmiResult.percentile > 99.9 ? '>99.9' : bmiResult.percentile.toFixed(1)}`}
                    color="#0891b2"
                  />
                  <ResultBadge
                    label="Classificação (OMS)"
                    value={bmiResult.classification.label}
                    color={bmiResult.classification.color}
                  />
                </>
              ) : (
                <ResultBadge
                  label="Classificação adulto"
                  value={adultBMIClass(bmi).label}
                  color={adultBMIClass(bmi).color}
                />
              )}
            </div>

            {idealWeightRange && (
              <div className="grid grid-cols-2 gap-3">
                <ResultBadge
                  label="Peso adequado (IMC 18,5-24,9)"
                  value={`${idealWeightRange.low.toFixed(1)} – ${idealWeightRange.high.toFixed(1)} kg`}
                  color="#374151"
                  size="sm"
                />
                <ResultBadge
                  label="Excesso / Déficit de peso"
                  value={`${(parseFloat(weight) - idealWeightRange.low < 0 ? '' : '+')}${(parseFloat(weight) - ((idealWeightRange.low + idealWeightRange.high) / 2)).toFixed(1)} kg`}
                  color={parseFloat(weight) >= idealWeightRange.low && parseFloat(weight) <= idealWeightRange.high ? '#22c55e' : '#f97316'}
                  size="sm"
                />
              </div>
            )}

            {bmiResult && bmiResult.z > 2 && (
              <Alert type="error">
                ⚠️ IMC/I {'>'} +2 DP — Obesidade. Considerar avaliação de comorbidades (resistência à insulina, síndrome metabólica,
                dislipidemia, DRGE, apneia do sono, etc.)
              </Alert>
            )}
            {bmiResult && bmiResult.z > 1 && bmiResult.z <= 2 && (
              <Alert type="warning">
                ⚠️ IMC/I {'>'} +1 DP — Sobrepeso. Orientação nutricional e atividade física recomendadas.
              </Alert>
            )}
            {bmiResult && bmiResult.z < -2 && (
              <Alert type="warning">
                ⚠️ IMC/I {'<'} −2 DP — Magreza. Investigar causas: desnutrição, doenças crônicas, transtornos alimentares.
              </Alert>
            )}
          </div>
        )}
      </Card>

      {/* Waist circumference */}
      <Card title="Perímetro Abdominal" subtitle="Risco cardiometabólico em crianças e adolescentes" accent="#0891b2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <InputField label="Perímetro abdominal" value={waist} onChange={setWaist} unit="cm" min={40} max={160} step={0.5} />
          <InputField label="Estatura" value={height} onChange={setHeight} unit="cm" min={40} max={220} step={0.5} />
        </div>
        {waist && height && parseFloat(waist) > 0 && parseFloat(height) > 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <ResultBadge
                label="Razão Cintura/Estatura"
                value={(parseFloat(waist) / parseFloat(height)).toFixed(3)}
                color="#0891b2"
                size="lg"
              />
              <ResultBadge
                label="Risco cardiometabólico"
                value={parseFloat(waist) / parseFloat(height) >= 0.5 ? 'Aumentado' : 'Normal'}
                color={parseFloat(waist) / parseFloat(height) >= 0.5 ? '#ef4444' : '#22c55e'}
                size="lg"
              />
            </div>
            <Alert type="info">
              Razão Cintura/Estatura ≥ 0,5 é ponto de corte para risco cardiometabólico aumentado (válido para todas idades e etnias).
            </Alert>
          </div>
        )}
      </Card>

      {/* IMC Classification Table */}
      <Card title="Referência — Classificação de IMC" subtitle="Pontos de corte OMS para crianças e adolescentes" accent="#0891b2">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-gray-200">
                <th className="pb-3 font-semibold text-gray-700">Classificação</th>
                <th className="pb-3 font-semibold text-gray-700">Z-score IMC/I</th>
                <th className="pb-3 font-semibold text-gray-700">Adultos (IMC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {[
                { label: 'Magreza acentuada', z: '< −3 DP', adult: '< 16', color: '#7f1d1d' },
                { label: 'Magreza', z: '−3 a −2 DP', adult: '16–18,5', color: '#ef4444' },
                { label: 'Eutrofia', z: '−2 a +1 DP', adult: '18,5–24,9', color: '#22c55e' },
                { label: 'Sobrepeso', z: '+1 a +2 DP', adult: '25–29,9', color: '#f97316' },
                { label: 'Obesidade', z: '> +2 DP', adult: '≥ 30', color: '#ef4444' },
                { label: 'Obesidade grave', z: '> +3 DP', adult: '≥ 40', color: '#7f1d1d' },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 font-medium" style={{ color: row.color }}>{row.label}</td>
                  <td className="py-2.5 text-gray-600">{row.z}</td>
                  <td className="py-2.5 text-gray-600">{row.adult} kg/m²</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
