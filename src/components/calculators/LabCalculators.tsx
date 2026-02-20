import { useState, useMemo } from 'react';
import { Card, InputField, SelectField, ResultBadge, Alert } from '../shared/Card';

export function LabCalculators() {
  const [activeTab, setActiveTab] = useState<'calcium' | 'renal' | 'thyroid' | 'adrenal' | 'lipids'>('calcium');

  // ── Calcium ──────────────────────────────────────────────────────
  const [totalCa, setTotalCa] = useState('');
  const [albumin, setAlbumin] = useState('');
  const [ionizedCa, setIonizedCa] = useState('');
  const [pth, setPth] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [vitD25, setVitD25] = useState('');

  const calciumCalc = useMemo(() => {
    const ca = parseFloat(totalCa);
    const alb = parseFloat(albumin);
    if (isNaN(ca) || ca <= 0) return null;

    const corrected = isNaN(alb) ? null : ca + 0.8 * (4.0 - alb); // Payne formula (mg/dL)
    const status = (corrected ?? ca);
    const caStatus = status < 8.5 ? 'Hipocalcemia' : status > 10.5 ? 'Hipercalcemia' : 'Normal';
    const caColor = status < 8.5 ? '#ef4444' : status > 10.5 ? '#ef4444' : '#22c55e';

    return { corrected, status, caStatus, caColor };
  }, [totalCa, albumin]);

  const caTimesP = useMemo(() => {
    const ca = parseFloat(totalCa);
    const p = parseFloat(phosphorus);
    if (isNaN(ca) || isNaN(p)) return null;
    return ca * p;
  }, [totalCa, phosphorus]);

  // ── Renal (Schwartz) ─────────────────────────────────────────────
  const [creatinine, setCreatinine] = useState('');
  const [heightRenal, setHeightRenal] = useState('');
  const [ageRenal, setAgeRenal] = useState('');
  const [sexRenal, setSexRenal] = useState('M');

  const gfr = useMemo(() => {
    const cr = parseFloat(creatinine);
    const h = parseFloat(heightRenal);
    const age = parseFloat(ageRenal);
    if (isNaN(cr) || isNaN(h) || cr <= 0 || h <= 0) return null;

    // Schwartz formula (revised 2009): GFR = 0.413 × height(cm) / Cr(mg/dL)
    // Original 1976 formula used k factor:
    // k: 0.33 (preterm), 0.45 (term-1yr), 0.55 (2-12yr girls/boys), 0.7 (13-21yr boys)
    const k =
      age < 1 ? 0.45 :
      age < 13 ? 0.55 :
      sexRenal === 'M' ? 0.7 : 0.55;

    const schwartz1976 = k * h / cr;
    const schwartz2009 = 0.413 * h / cr;

    const stage =
      schwartz2009 >= 90 ? { label: 'Estágio 1 (normal)', color: '#22c55e' } :
      schwartz2009 >= 60 ? { label: 'Estágio 2 (leve)', color: '#4ade80' } :
      schwartz2009 >= 30 ? { label: 'Estágio 3 (moderado)', color: '#f97316' } :
      schwartz2009 >= 15 ? { label: 'Estágio 4 (grave)', color: '#ef4444' } :
      { label: 'Estágio 5 (falência renal)', color: '#7f1d1d' };

    return { schwartz1976, schwartz2009, stage };
  }, [creatinine, heightRenal, ageRenal, sexRenal]);

  // ── Thyroid ──────────────────────────────────────────────────────
  const [tsh, setTsh] = useState('');
  const [ft4, setFt4] = useState('');
  const [ageThyroid, setAgeThyroid] = useState('');
  const [levoThyrWeight, setLevoThyrWeight] = useState('');
  const [levoThyrAge, setLevoThyrAge] = useState('');

  // TSH reference ranges by age (µUI/mL)
  const tshRanges: [string, number, number][] = [
    ['0–4 dias', 1.0, 39.0],
    ['2–20 semanas', 1.7, 9.1],
    ['21 sem–20 meses', 0.7, 5.7],
    ['21 meses–5 anos', 0.7, 5.0],
    ['5–10 anos', 0.6, 4.8],
    ['11–15 anos', 0.5, 4.3],
    ['16–20 anos', 0.5, 4.2],
    ['Adulto', 0.4, 4.0],
  ];

  const thyroidResult = useMemo(() => {
    const tshVal = parseFloat(tsh);
    const ft4Val = parseFloat(ft4);
    if (isNaN(tshVal) && isNaN(ft4Val)) return null;

    // Simplified interpretation
    let diagnosis = 'Normal';
    let color = '#22c55e';

    if (!isNaN(tshVal) && !isNaN(ft4Val)) {
      if (tshVal > 5 && ft4Val < 0.9) { diagnosis = 'Hipotireoidismo primário'; color = '#ef4444'; }
      else if (tshVal > 5 && ft4Val >= 0.9) { diagnosis = 'Hipotireoidismo subclínico'; color = '#f97316'; }
      else if (tshVal < 0.4 && ft4Val > 1.7) { diagnosis = 'Hipertireoidismo'; color = '#ef4444'; }
      else if (tshVal < 0.4 && ft4Val >= 0.9 && ft4Val <= 1.7) { diagnosis = 'Hipertireoidismo subclínico'; color = '#f97316'; }
      else if (tshVal < 0.4 && ft4Val < 0.9) { diagnosis = 'Hipotireoidismo central'; color = '#8b5cf6'; }
    }

    return { diagnosis, color };
  }, [tsh, ft4, ageThyroid]);

  // L-Thyroxine dosing
  const levoThyrDose = useMemo(() => {
    const w = parseFloat(levoThyrWeight);
    const age = parseFloat(levoThyrAge);
    if (isNaN(w) || isNaN(age) || w <= 0) return null;

    // µg/kg/day by age
    const dosePerKg =
      age < 0.25 ? 12 :  // 0–3 months: 10-15 µg/kg
      age < 0.5  ? 10 :  // 3–6 months
      age < 1    ? 8  :  // 6–12 months
      age < 3    ? 6  :  // 1–3 years
      age < 10   ? 4  :  // 3–10 years
      age < 16   ? 3  :  // 10–16 years
      2;                  // adolescent/adult

    const total = w * dosePerKg;
    // Round to nearest 12.5 µg (practical tablet sizes: 12.5, 25, 37.5, 50, 75, 88, 100, 112, 125, 137, 150, 175, 200 µg)
    const rounded = Math.round(total / 12.5) * 12.5;
    return { perKg: dosePerKg, total, rounded };
  }, [levoThyrWeight, levoThyrAge]);

  // ── Adrenal ───────────────────────────────────────────────────────
  const [stressWeight, setStressWeight] = useState('');

  const adrenalCalc = useMemo(() => {
    const w = parseFloat(stressWeight);
    if (isNaN(w) || w <= 0) return null;

    // Physiologic replacement
    const physioLow = 8 * w;
    const physioHigh = 10 * w;

    // Stress doses
    const stressMild = 30 * w;
    const stressModerate = 50 * w;
    const stressSevere = 100 * w;
    const maxStress = 100; // mg (max cap for children)

    return { physioLow, physioHigh, stressMild, stressModerate, stressSevere, maxStress };
  }, [stressWeight]);

  // Glucocorticoid equivalences
  const gcEquiv = [
    { drug: 'Hidrocortisona', potencia: 1, dose: '1×', mineralocort: '+++' },
    { drug: 'Prednisona/Prednisolona', potencia: 4, dose: '0,25×', mineralocort: '+' },
    { drug: 'Metilprednisolona', potencia: 5, dose: '0,2×', mineralocort: '+/-' },
    { drug: 'Dexametasona', potencia: 25, dose: '0,04×', mineralocort: '0' },
    { drug: 'Budesonida (inalatória)', potencia: 1000, dose: 'variável', mineralocort: '0' },
  ];

  // ── Lipids ────────────────────────────────────────────────────────
  const [totalChol, setTotalChol] = useState('');
  const [ldl, setLdl] = useState('');
  const [hdl, setHdl] = useState('');
  const [triglycerides, setTriglycerides] = useState('');

  const lipidCalc = useMemo(() => {
    const tc = parseFloat(totalChol);
    const hdlVal = parseFloat(hdl);
    const tg = parseFloat(triglycerides);

    if (isNaN(tc) || isNaN(hdlVal)) return null;

    // Friedewald LDL (if TG < 400 mg/dL)
    const ldlFriedewald = !isNaN(tg) && tg < 400 ? tc - hdlVal - tg / 5 : null;
    const nonHDL = tc - hdlVal;
    const cholRatio = tc / hdlVal;

    return { ldlFriedewald, nonHDL, cholRatio };
  }, [totalChol, hdl, triglycerides, ldl]);

  const tabs = [
    { id: 'calcium', label: 'Cálcio / Vit D' },
    { id: 'renal', label: 'TFG (Schwartz)' },
    { id: 'thyroid', label: 'Tireoide' },
    { id: 'adrenal', label: 'Adrenal / GC' },
    { id: 'lipids', label: 'Lipídeos' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === t.id
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* CALCIUM */}
      {activeTab === 'calcium' && (
        <div className="space-y-4">
          <Card title="Cálcio — Correção para Albumina" subtitle="Cálcio total corrigido e produto Ca×P" accent="#e11d48">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <InputField label="Cálcio total" value={totalCa} onChange={setTotalCa} unit="mg/dL" min={0} max={20} step={0.1} />
              <InputField label="Albumina sérica" value={albumin} onChange={setAlbumin} unit="g/dL" min={0} max={6} step={0.1} />
              <InputField label="Fósforo" value={phosphorus} onChange={setPhosphorus} unit="mg/dL" min={0} max={20} step={0.1} />
            </div>

            {calciumCalc && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <ResultBadge label="Ca total" value={`${parseFloat(totalCa).toFixed(1)} mg/dL`} color="#374151" />
                  {calciumCalc.corrected !== null && (
                    <ResultBadge label="Ca corrigido" value={`${calciumCalc.corrected.toFixed(1)} mg/dL`} color={calciumCalc.caColor} size="lg" />
                  )}
                  <ResultBadge label="Status" value={calciumCalc.caStatus} color={calciumCalc.caColor} />
                  {caTimesP && (
                    <ResultBadge
                      label="Produto Ca×P"
                      value={`${caTimesP.toFixed(1)}`}
                      color={caTimesP > 55 ? '#ef4444' : '#22c55e'}
                    />
                  )}
                </div>
                {caTimesP && caTimesP > 55 && (
                  <Alert type="warning">⚠️ Produto Ca×P {'>'} 55 — risco de calcificações metastáticas (especialmente em DRC).</Alert>
                )}
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InputField label="Cálcio ionizado" value={ionizedCa} onChange={setIonizedCa} unit="mmol/L" min={0} max={3} step={0.01} />
              <InputField label="PTH" value={pth} onChange={setPth} unit="pg/mL" min={0} max={1000} step={1} />
              <InputField label="25-OH-Vitamina D" value={vitD25} onChange={setVitD25} unit="ng/mL" min={0} max={200} step={1} />
            </div>

            {(ionizedCa || pth || vitD25) && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                {ionizedCa && (
                  <ResultBadge
                    label="Ca ionizado"
                    value={`${parseFloat(ionizedCa).toFixed(2)} mmol/L`}
                    color={parseFloat(ionizedCa) < 1.12 ? '#ef4444' : parseFloat(ionizedCa) > 1.32 ? '#ef4444' : '#22c55e'}
                  />
                )}
                {pth && (
                  <ResultBadge
                    label="PTH"
                    value={`${parseFloat(pth).toFixed(0)} pg/mL`}
                    color={parseFloat(pth) < 15 ? '#ef4444' : parseFloat(pth) > 65 ? '#f97316' : '#22c55e'}
                  />
                )}
                {vitD25 && (
                  <ResultBadge
                    label="Vitamina D 25-OH"
                    value={
                      parseFloat(vitD25) < 12 ? `${parseFloat(vitD25)} — Deficiente` :
                      parseFloat(vitD25) < 20 ? `${parseFloat(vitD25)} — Insuficiente` :
                      parseFloat(vitD25) < 100 ? `${parseFloat(vitD25)} — Suficiente` :
                      `${parseFloat(vitD25)} — Toxicidade`
                    }
                    color={
                      parseFloat(vitD25) < 12 ? '#ef4444' :
                      parseFloat(vitD25) < 20 ? '#f97316' :
                      parseFloat(vitD25) < 100 ? '#22c55e' :
                      '#ef4444'
                    }
                  />
                )}
              </div>
            )}

            <Alert type="info">
              <strong>Referências:</strong> Ca total: 8,5–10,5 mg/dL | Ca ionizado: 1,12–1,32 mmol/L | PTH: 15–65 pg/mL
              <br />Vitamina D: {'<'}12 Deficiente | 12–20 Insuficiente | {'>'} 20 Suficiente | {'>'} 100 Toxicidade (ng/mL)
            </Alert>
          </Card>
        </div>
      )}

      {/* RENAL / GFR */}
      {activeTab === 'renal' && (
        <Card title="Taxa de Filtração Glomerular — Fórmula de Schwartz" subtitle="TFG estimada em crianças e adolescentes" accent="#e11d48">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4">
            <InputField label="Creatinina sérica" value={creatinine} onChange={setCreatinine} unit="mg/dL" min={0} max={20} step={0.01} />
            <InputField label="Estatura" value={heightRenal} onChange={setHeightRenal} unit="cm" min={40} max={220} step={0.5} />
            <InputField label="Idade" value={ageRenal} onChange={setAgeRenal} unit="anos" min={0} max={18} step={0.5} />
            <SelectField
              label="Sexo"
              value={sexRenal}
              onChange={setSexRenal}
              options={[{ value: 'M', label: 'Masculino' }, { value: 'F', label: 'Feminino' }]}
            />
          </div>

          {gfr && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <ResultBadge label="TFG (Schwartz 2009)" value={`${gfr.schwartz2009.toFixed(1)} mL/min/1,73m²`} color="#e11d48" size="lg" />
                <ResultBadge label="TFG (Schwartz 1976)" value={`${gfr.schwartz1976.toFixed(1)} mL/min/1,73m²`} color="#6366f1" />
                <ResultBadge label="Classificação DRC" value={gfr.stage.label} color={gfr.stage.color} />
              </div>
              <Alert type="info">
                <strong>Schwartz 2009 (revisada):</strong> TFG = 0,413 × Estatura(cm) / Creatinina(mg/dL) — mais acurada que a versão original.
                <br /><strong>Stages DRC-KDIGO:</strong> G1 ≥90 | G2: 60–89 | G3a: 45–59 | G3b: 30–44 | G4: 15–29 | G5: {'<'}15 mL/min/1,73m²
              </Alert>
            </div>
          )}
        </Card>
      )}

      {/* THYROID */}
      {activeTab === 'thyroid' && (
        <div className="space-y-4">
          <Card title="Tireoide — Interpretação e Dosagem" subtitle="TSH, T4 livre e levotiroxina" accent="#e11d48">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <InputField label="TSH" value={tsh} onChange={setTsh} unit="µUI/mL" min={0} max={100} step={0.01} />
              <InputField label="T4 livre" value={ft4} onChange={setFt4} unit="ng/dL" min={0} max={6} step={0.01} />
              <InputField label="Idade" value={ageThyroid} onChange={setAgeThyroid} unit="anos" min={0} max={20} step={0.5} />
            </div>

            {thyroidResult && (
              <div className="mb-4">
                <ResultBadge label="Diagnóstico provável" value={thyroidResult.diagnosis} color={thyroidResult.color} size="lg" />
              </div>
            )}

            {/* Reference ranges table */}
            <div className="overflow-x-auto mt-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Valores de referência TSH por faixa etária</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b border-gray-200">
                    <th className="pb-2 font-medium text-gray-600">Faixa etária</th>
                    <th className="pb-2 font-medium text-gray-600">TSH min (µUI/mL)</th>
                    <th className="pb-2 font-medium text-gray-600">TSH max (µUI/mL)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {tshRanges.map(([label, min, max]) => (
                    <tr key={label}>
                      <td className="py-1.5">{label}</td>
                      <td className="py-1.5">{min}</td>
                      <td className="py-1.5">{max}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Alert type="info">
              <strong>T4 livre — referência geral:</strong> 0,9–1,7 ng/dL (0,8–2,4 em RN até 4 semanas)
              <br /><strong>Triagem neonatal (TSH papel de filtro):</strong> {'<'}10 mUI/L — normal (varia por laboratório)
            </Alert>
          </Card>

          <Card title="Dose de Levotiroxina (L-T4)" subtitle="Dosagem por peso e faixa etária" accent="#e11d48">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <InputField label="Peso" value={levoThyrWeight} onChange={setLevoThyrWeight} unit="kg" min={2} max={150} step={0.5} />
              <InputField label="Idade" value={levoThyrAge} onChange={setLevoThyrAge} unit="anos" min={0} max={20} step={0.5} hint="Para seleção da dose por kg/dia" />
            </div>

            {levoThyrDose && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <ResultBadge label="µg/kg/dia" value={`${levoThyrDose.perKg} µg/kg/dia`} color="#e11d48" />
                  <ResultBadge label="Dose calculada" value={`${levoThyrDose.total.toFixed(1)} µg/dia`} color="#6366f1" size="lg" />
                  <ResultBadge label="Dose arredondada" value={`${levoThyrDose.rounded} µg/dia`} color="#22c55e" size="lg" />
                </div>
                <Alert type="info">
                  Administrar em jejum, 30–60 min antes do café da manhã. Evitar com ferro, cálcio, soja (reduzem absorção).
                  Comprimidos: 25, 50, 75, 88, 100, 112, 125, 150, 175, 200 µg.
                </Alert>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ADRENAL */}
      {activeTab === 'adrenal' && (
        <div className="space-y-4">
          <Card title="Dose de Glicocorticóide (Hidrocortisona)" subtitle="Dose fisiológica e de estresse" accent="#e11d48">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <InputField label="Peso" value={stressWeight} onChange={setStressWeight} unit="kg" min={2} max={150} step={0.5} />
            </div>

            {adrenalCalc && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <ResultBadge label="Reposição fisiológica" value={`${adrenalCalc.physioLow.toFixed(1)}–${adrenalCalc.physioHigh.toFixed(1)} mg/dia`} color="#22c55e" size="lg" />
                  <ResultBadge label="Dose estresse leve (febre)" value={`${Math.min(adrenalCalc.stressMild, adrenalCalc.maxStress * 3).toFixed(0)} mg/dia`} color="#eab308" />
                  <ResultBadge label="Estresse moderado (cirurgia)" value={`${Math.min(adrenalCalc.stressModerate, adrenalCalc.maxStress * 3).toFixed(0)} mg/dia`} color="#f97316" />
                  <ResultBadge label="Estresse grave (CAR, sepse)" value={`${Math.min(adrenalCalc.stressSevere, adrenalCalc.maxStress * 3).toFixed(0)} mg/dia`} color="#ef4444" />
                </div>
                <Alert type="warning">
                  <strong>Dose de estresse:</strong> Triplicar dose habitual em febre {'>'} 38,5°C, vômito, diarreia intensa, cirurgia.
                  <br />Em emergências/sepse: Hidrocortisona {Math.min(adrenalCalc.stressSevere, 100).toFixed(0)} mg IV (máx 100 mg/dose).
                  <br /><br />
                  <strong>Reposição fisiológica:</strong> 8–10 mg/m²/dia ou 8–10 mg/kg/dia em 2–3 tomadas.
                  <br />Maior dose pela manhã (simulando pico cortisol matinal): ex. 50% manhã, 25% meio-dia, 25% tarde.
                </Alert>
              </div>
            )}
          </Card>

          <Card title="Equivalência de Glicocorticóides" subtitle="Potências anti-inflamatórias comparadas" accent="#e11d48">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b border-gray-200">
                    <th className="pb-2 font-medium text-gray-600">Medicamento</th>
                    <th className="pb-2 font-medium text-gray-600">Potência GC</th>
                    <th className="pb-2 font-medium text-gray-600">Equiv. HC</th>
                    <th className="pb-2 font-medium text-gray-600">Atividade MC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {gcEquiv.map((row) => (
                    <tr key={row.drug}>
                      <td className="py-2 font-medium">{row.drug}</td>
                      <td className="py-2">{row.potencia}×</td>
                      <td className="py-2">{row.dose}</td>
                      <td className="py-2">{row.mineralocort}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Alert type="info">
              <strong>CAH (Hiperplasia Adrenal Congênita):</strong>
              <br />• HC 10–15 mg/m²/dia em 3 doses | Fludrocortisona 50–100 µg/dia (para forma perdedora de sal)
              <br />• 17-OHP alvo: 200–1200 ng/dL (não suprimir totalmente para não prejudicar crescimento)
            </Alert>
          </Card>
        </div>
      )}

      {/* LIPIDS */}
      {activeTab === 'lipids' && (
        <Card title="Perfil Lipídico Pediátrico" subtitle="Interpretação e cálculo de não-HDL" accent="#e11d48">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <InputField label="Colesterol total" value={totalChol} onChange={setTotalChol} unit="mg/dL" min={0} max={500} step={1} />
            <InputField label="LDL-c" value={ldl} onChange={setLdl} unit="mg/dL" min={0} max={400} step={1} />
            <InputField label="HDL-c" value={hdl} onChange={setHdl} unit="mg/dL" min={0} max={200} step={1} />
            <InputField label="Triglicerídeos" value={triglycerides} onChange={setTriglycerides} unit="mg/dL" min={0} max={2000} step={1} />
          </div>

          {lipidCalc && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {lipidCalc.ldlFriedewald !== null && (
                  <ResultBadge
                    label="LDL-c (Friedewald)"
                    value={`${lipidCalc.ldlFriedewald.toFixed(0)} mg/dL`}
                    color={lipidCalc.ldlFriedewald >= 130 ? '#ef4444' : lipidCalc.ldlFriedewald >= 110 ? '#f97316' : '#22c55e'}
                    size="lg"
                  />
                )}
                <ResultBadge
                  label="Não-HDL"
                  value={`${lipidCalc.nonHDL.toFixed(0)} mg/dL`}
                  color={lipidCalc.nonHDL >= 145 ? '#ef4444' : '#22c55e'}
                />
                <ResultBadge
                  label="Razão CT/HDL"
                  value={lipidCalc.cholRatio.toFixed(1)}
                  color={lipidCalc.cholRatio >= 4 ? '#ef4444' : '#22c55e'}
                />
              </div>
            </div>
          )}

          <div className="mt-4 overflow-x-auto">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Referências — Pediatria (NCEP / SBC)</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200">
                  <th className="pb-2 font-medium text-gray-600">Parâmetro</th>
                  <th className="pb-2 font-medium text-gray-600">Desejável</th>
                  <th className="pb-2 font-medium text-gray-600">Limítrofe</th>
                  <th className="pb-2 font-medium text-gray-600">Elevado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {[
                  ['Colesterol total', '<150', '150–169', '≥170'],
                  ['LDL-c', '<100', '100–129', '≥130'],
                  ['HDL-c', '≥45 (bom)', '40–45', '<40 (baixo)'],
                  ['Triglicerídeos (0-9a)', '<75', '75–99', '≥100'],
                  ['Triglicerídeos (10-19a)', '<90', '90–129', '≥130'],
                  ['Não-HDL', '<120', '120–144', '≥145'],
                ].map(([param, des, lim, alt]) => (
                  <tr key={param}>
                    <td className="py-1.5 font-medium">{param}</td>
                    <td className="py-1.5 text-green-600">{des}</td>
                    <td className="py-1.5 text-yellow-600">{lim}</td>
                    <td className="py-1.5 text-red-600">{alt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
