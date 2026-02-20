import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import {
  heightForAgeBoys, heightForAgeGirls,
  weightForAgeBoys, weightForAgeGirls,
  headCircForAgeBoys, headCircForAgeGirls,
} from '../../data/whoGrowthData';
import {
  getLMS, calculateZScore, valueFromZScore,
  formatZScore, classifyZScore, zToPercentile,
} from '../../utils/lmsCalculations';
import { Card, InputField, SelectField, ResultBadge, Alert } from '../shared/Card';

type ChartType = 'height' | 'weight' | 'hc';
type Sex = 'M' | 'F';

interface Measurement {
  id: string;
  ageMonths: number;
  value: number;
}

const SD_COLORS = {
  sd3neg: '#ef4444',
  sd2neg: '#f97316',
  sd1neg: '#a3a3a3',
  p50:    '#374151',
  sd1pos: '#a3a3a3',
  sd2pos: '#f97316',
  sd3pos: '#ef4444',
};

const SD_LABELS: Record<string, string> = {
  sd3neg: '-3 DP', sd2neg: '-2 DP', sd1neg: '-1 DP',
  p50: 'P50', sd1pos: '+1 DP', sd2pos: '+2 DP', sd3pos: '+3 DP',
};

export function GrowthChart() {
  const [sex, setSex] = useState<Sex>('M');
  const [chartType, setChartType] = useState<ChartType>('height');
  const [ageMonths, setAgeMonths] = useState('');
  const [value, setValue] = useState('');
  const [measurements, setMeasurements] = useState<Measurement[]>([]);

  const table = useMemo(() => {
    if (chartType === 'height') return sex === 'M' ? heightForAgeBoys : heightForAgeGirls;
    if (chartType === 'weight') return sex === 'M' ? weightForAgeBoys : weightForAgeGirls;
    return sex === 'M' ? headCircForAgeBoys : headCircForAgeGirls;
  }, [chartType, sex]);

  const sdLines = useMemo(() => {
    const lines: Record<string, { age: number; value: number }[]> = {
      sd3neg: [], sd2neg: [], sd1neg: [], p50: [], sd1pos: [], sd2pos: [], sd3pos: [],
    };
    table.forEach((lms) => {
      const zMap: [string, number][] = [
        ['sd3neg', -3], ['sd2neg', -2], ['sd1neg', -1],
        ['p50', 0], ['sd1pos', 1], ['sd2pos', 2], ['sd3pos', 3],
      ];
      zMap.forEach(([key, z]) => {
        lines[key].push({ age: lms.age, value: parseFloat(valueFromZScore(z, lms).toFixed(1)) });
      });
    });
    return lines;
  }, [table]);

  const result = useMemo(() => {
    const age = parseFloat(ageMonths);
    const val = parseFloat(value);
    if (isNaN(age) || isNaN(val) || age < 0 || val <= 0) return null;
    const lms = getLMS(table, age);
    if (!lms) return null;
    const z = calculateZScore(val, lms);
    const percentile = zToPercentile(z);
    const classification = classifyZScore(z, chartType === 'weight' ? 'weight' : chartType === 'hc' ? 'hc' : 'height');
    return { z, percentile, classification, lms };
  }, [ageMonths, value, table, chartType]);

  function addMeasurement() {
    const age = parseFloat(ageMonths);
    const val = parseFloat(value);
    if (!isNaN(age) && !isNaN(val) && val > 0) {
      setMeasurements((prev) => [
        ...prev,
        { id: Date.now().toString(), ageMonths: age, value: val },
      ]);
    }
  }

  function clearMeasurements() {
    setMeasurements([]);
  }

  const chartLabels: Record<ChartType, { label: string; unit: string }> = {
    height: { label: 'Estatura / Comprimento', unit: 'cm' },
    weight: { label: 'Peso', unit: 'kg' },
    hc: { label: 'Perímetro Cefálico', unit: 'cm' },
  };

  // Prepare chart data
  const allAges = table.map((p) => p.age);
  const chartData = allAges.map((age) => {
    const row: Record<string, number> = { age };
    Object.entries(sdLines).forEach(([key, pts]) => {
      const pt = pts.find((p) => p.age === age);
      if (pt) row[key] = pt.value;
    });
    return row;
  });

  // Patient scatter data
  const patientData = measurements.map((m) => ({ age: m.ageMonths, value: m.value }));
  if (result && parseFloat(ageMonths) >= 0 && parseFloat(value) > 0) {
    const existing = patientData.find(
      (p) => p.age === parseFloat(ageMonths) && p.value === parseFloat(value)
    );
    if (!existing) {
      patientData.push({ age: parseFloat(ageMonths), value: parseFloat(value) });
    }
  }

  const yLabel = chartLabels[chartType];
  const maxAge = table[table.length - 1].age;

  return (
    <div className="space-y-6">
      <Card title="Curva de Crescimento WHO" subtitle="Padrão OMS 2006 / Referência OMS 2007" accent="#6366f1">
        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <SelectField
            label="Sexo"
            value={sex}
            onChange={(v) => setSex(v as Sex)}
            options={[{ value: 'M', label: 'Masculino' }, { value: 'F', label: 'Feminino' }]}
          />
          <SelectField
            label="Medida"
            value={chartType}
            onChange={(v) => setChartType(v as ChartType)}
            options={[
              { value: 'height', label: 'Estatura / Comprimento' },
              { value: 'weight', label: 'Peso' },
              { value: 'hc', label: 'Perímetro Cefálico' },
            ]}
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Faixa exibida</label>
            <div className="px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-500">
              0 – {maxAge >= 228 ? '19 anos' : `${maxAge} meses`}
            </div>
          </div>
        </div>

        {/* Growth Chart */}
        <ResponsiveContainer width="100%" height={380}>
          <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="age"
              label={{ value: 'Idade (meses)', position: 'insideBottom', offset: -2, fontSize: 11 }}
              tickFormatter={(v) => v % 12 === 0 ? `${v/12}a` : `${v}m`}
              interval="preserveStartEnd"
              tick={{ fontSize: 10 }}
            />
            <YAxis
              label={{ value: `${yLabel.label} (${yLabel.unit})`, angle: -90, position: 'insideLeft', offset: 10, fontSize: 11 }}
              tick={{ fontSize: 10 }}
            />
            <Tooltip
              formatter={(v, name) => [
                `${v} ${yLabel.unit}`,
                typeof name === 'string' ? (SD_LABELS[name] || name) : name,
              ]}
              labelFormatter={(l) => `Idade: ${l} meses (${(l/12).toFixed(1)} anos)`}
            />
            {Object.entries(SD_COLORS).map(([key, color]) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={color}
                strokeWidth={key === 'p50' ? 2.5 : key.includes('1') ? 1 : 1.5}
                strokeDasharray={key.includes('3') ? '6 3' : key.includes('1') ? '3 3' : undefined}
                dot={false}
                name={key}
                legendType="none"
              />
            ))}
            {/* Patient measurements */}
            {patientData.map((pt, i) => (
              <ReferenceLine
                key={i}
                x={pt.age}
                stroke="#6366f1"
                strokeWidth={0}
                label={{ value: '●', position: 'insideTop', fill: '#6366f1', fontSize: 16 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>

        <div className="flex gap-4 flex-wrap text-xs mt-2 justify-center">
          {Object.entries(SD_LABELS).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1">
              <div
                className="w-6 h-0.5"
                style={{
                  background: SD_COLORS[key as keyof typeof SD_COLORS],
                  border: `1px solid ${SD_COLORS[key as keyof typeof SD_COLORS]}`,
                }}
              />
              <span className="text-gray-500">{label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Measurement Input */}
      <Card title="Calcular Z-score e Percentil" accent="#6366f1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <InputField
            label="Idade"
            value={ageMonths}
            onChange={setAgeMonths}
            unit="meses"
            min={0}
            max={240}
            step={1}
            placeholder="Ex: 24"
            hint="Para anos, multiplique por 12"
          />
          <InputField
            label={chartLabels[chartType].label}
            value={value}
            onChange={setValue}
            unit={chartLabels[chartType].unit}
            min={0}
            step={0.1}
            placeholder="Ex: 87.5"
          />
        </div>

        {result && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <ResultBadge label="Z-score" value={formatZScore(result.z)} color="#6366f1" size="lg" />
              <ResultBadge
                label="Percentil"
                value={`P${result.percentile < 0.1 ? '<0.1' : result.percentile > 99.9 ? '>99.9' : result.percentile.toFixed(1)}`}
                color="#0891b2"
                size="lg"
              />
              <ResultBadge label="Mediana (P50)" value={`${result.lms.M.toFixed(1)} ${yLabel.unit}`} color="#374151" />
              <ResultBadge label="Classificação" value={result.classification.label} color={result.classification.color} />
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <ResultBadge label="-2 DP (P2,3)" value={`${valueFromZScore(-2, result.lms).toFixed(1)} ${yLabel.unit}`} color="#f97316" size="sm" />
              <ResultBadge label="-1 DP (P15,9)" value={`${valueFromZScore(-1, result.lms).toFixed(1)} ${yLabel.unit}`} color="#a3a3a3" size="sm" />
              <ResultBadge label="+2 DP (P97,7)" value={`${valueFromZScore(2, result.lms).toFixed(1)} ${yLabel.unit}`} color="#f97316" size="sm" />
            </div>
            {Math.abs(result.z) > 2 && (
              <Alert type={Math.abs(result.z) > 3 ? 'error' : 'warning'}>
                {Math.abs(result.z) > 3
                  ? '⚠️ Resultado além de ±3 DP — avaliação clínica urgente recomendada.'
                  : '⚠️ Resultado além de ±2 DP — atenção clínica recomendada.'}
              </Alert>
            )}
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <button
            onClick={addMeasurement}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
          >
            Adicionar à curva
          </button>
          {measurements.length > 0 && (
            <button
              onClick={clearMeasurements}
              className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              Limpar medidas ({measurements.length})
            </button>
          )}
        </div>

        {measurements.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2 font-medium">Idade (m)</th>
                  <th className="pb-2 font-medium">{yLabel.label} ({yLabel.unit})</th>
                  <th className="pb-2 font-medium">Z-score</th>
                  <th className="pb-2 font-medium">Percentil</th>
                </tr>
              </thead>
              <tbody>
                {measurements.map((m) => {
                  const lms = getLMS(table, m.ageMonths);
                  if (!lms) return null;
                  const z = calculateZScore(m.value, lms);
                  const pct = zToPercentile(z);
                  return (
                    <tr key={m.id} className="border-b border-gray-50">
                      <td className="py-2">{m.ageMonths}m ({(m.ageMonths / 12).toFixed(1)}a)</td>
                      <td className="py-2">{m.value}</td>
                      <td className="py-2" style={{ color: classifyZScore(z).color }}>{formatZScore(z)}</td>
                      <td className="py-2">P{pct.toFixed(1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Alert type="info">
        <strong>Fonte dos dados:</strong> WHO Child Growth Standards 2006 (0–60 meses) e WHO Growth Reference 2007 (5–19 anos).
        Sempre confirme com as curvas de crescimento oficiais da OMS. Para diagnósticos de baixa estatura ou sobrepeso,
        considerar avaliação clínica completa e contexto familiar.
      </Alert>
    </div>
  );
}
