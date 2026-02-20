import { useState, useMemo } from 'react';
import { Card, InputField, SelectField, ResultBadge, Alert } from '../shared/Card';



export function InsulinCalculator() {
  const [activeTab, setActiveTab] = useState<'dose' | 'hba1c' | 'dka' | 'hypo'>('dose');
  const [weight, setWeight] = useState('');
  const [phase, setPhase] = useState<'honeymoon' | 'established' | 'puberty'>('established');
  const [basalRatio, setBasalRatio] = useState('50');

  // ── Insulin Dose ────────────────────────────────────────────────
  const insulinDose = useMemo(() => {
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) return null;
    const factors: Record<string, number> = {
      honeymoon: 0.4,
      established: 0.7,
      puberty: 1.0,
    };
    const tdd = w * factors[phase];
    const basalPct = parseFloat(basalRatio) / 100;
    const basal = tdd * basalPct;
    const bolus = tdd * (1 - basalPct);
    const ic = 500 / tdd; // I:C ratio (500 rule)
    const cf = 1800 / tdd; // correction factor (1800 rule for regular insulin; some use 1700)
    return { tdd, basal, bolus, ic, cf };
  }, [weight, phase, basalRatio]);

  // ── HbA1c ────────────────────────────────────────────────────────
  const [hba1c, setHba1c] = useState('');
  const hba1cResult = useMemo(() => {
    const h = parseFloat(hba1c);
    if (isNaN(h) || h <= 0) return null;
    // IFCC formula: eAG (mg/dL) = 28.7 × A1C − 46.7
    const eAGmgdl = 28.7 * h - 46.7;
    const eAGmmol = (eAGmgdl - 18.016) / 18.016;
    const risk = h < 7 ? 'Meta ISPAD ≤7%' : h <= 7.5 ? 'Meta ADA ≤7,5%' : h <= 9 ? 'Acima da meta' : 'Controle muito ruim';
    const riskColor = h < 7 ? '#22c55e' : h <= 7.5 ? '#4ade80' : h <= 9 ? '#f97316' : '#ef4444';
    // Time in Range estimate (rough): TIR% ≈ 100 - 10*(A1C-6.5)*10... simplified
    // Using: TIR ≈ −24.4*A1C + 233.9 (Bergenstal 2018 approximation)
    const tirEst = Math.max(0, Math.min(100, -24.4 * h + 233.9));
    return { eAGmgdl, eAGmmol: eAGmmol * 18.016, risk, riskColor, tirEst };
  }, [hba1c]);

  // ── DKA Fluids ───────────────────────────────────────────────────
  const [dkaWeight, setDkaWeight] = useState('');
  const [dkaSeverity, setDkaSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate');

  const dkaCalc = useMemo(() => {
    const w = parseFloat(dkaWeight);
    if (isNaN(w) || w <= 0) return null;

    const deficitPct = dkaSeverity === 'mild' ? 0.05 : dkaSeverity === 'moderate' ? 0.07 : 0.10;
    const deficit = w * deficitPct * 1000; // mL

    // Maintenance (Holliday-Segar)
    const maintenance =
      w <= 10 ? w * 100 :
      w <= 20 ? 1000 + (w - 10) * 50 :
      1500 + (w - 20) * 20;

    // Replace over 48h
    const bolusVol = 10 * w; // 10 mL/kg isotonic bolus if in shock
    const replacementRate = (deficit + maintenance) / 48;

    // Insulin infusion (ISPAD guideline)
    const insulinRate = 0.05 * w; // 0.05-0.1 U/kg/h; start at 0.05

    return { deficit, maintenance, bolusVol, replacementRate, insulinRate };
  }, [dkaWeight, dkaSeverity]);

  // ── Hypoglycemia ─────────────────────────────────────────────────
  const [hypoWeight, setHypoWeight] = useState('');
  const hypoCalc = useMemo(() => {
    const w = parseFloat(hypoWeight);
    if (isNaN(w) || w <= 0) return null;
    const glucose10Ml = 2 * w; // 2 mL/kg of D10 (0.2 g/kg glucose)
    const glucose25Ml = 0.8 * w; // 0.8 mL/kg of D25 (0.2 g/kg)
    const glucose50Ml = 0.4 * w; // 0.4 mL/kg of D50 (0.2 g/kg)
    const glucagonDose = w < 20 ? 0.5 : 1.0; // mg IM/SC
    return { glucose10Ml, glucose25Ml, glucose50Ml, glucagonDose };
  }, [hypoWeight]);

  const tabs = [
    { id: 'dose', label: 'Dose Insulina' },
    { id: 'hba1c', label: 'HbA1c' },
    { id: 'dka', label: 'CAD' },
    { id: 'hypo', label: 'Hipoglicemia' },
  ];

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === t.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Dose de Insulina */}
      {activeTab === 'dose' && (
        <Card title="Dose de Insulina — DM1 Pediátrico" subtitle="TDD, relação I:C e fator de correção" accent="#10b981">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <InputField label="Peso" value={weight} onChange={setWeight} unit="kg" min={3} max={150} step={0.5} />
            <SelectField
              label="Fase do diabetes"
              value={phase}
              onChange={(v) => setPhase(v as typeof phase)}
              options={[
                { value: 'honeymoon', label: 'Lua-de-mel (0,4 U/kg)' },
                { value: 'established', label: 'Estabelecido (0,7 U/kg)' },
                { value: 'puberty', label: 'Puberdade (1,0 U/kg)' },
              ]}
            />
            <InputField label="% Basal" value={basalRatio} onChange={setBasalRatio} unit="%" min={30} max={70} step={5} hint="Geralmente 40–60% do TDD" />
          </div>

          {insulinDose && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <ResultBadge label="TDD (dose total diária)" value={`${insulinDose.tdd.toFixed(1)} U`} color="#10b981" size="lg" />
                <ResultBadge label="Basal (24h)" value={`${insulinDose.basal.toFixed(1)} U`} color="#0891b2" />
                <ResultBadge label="Bolus total/dia" value={`${insulinDose.bolus.toFixed(1)} U`} color="#6366f1" />
                <ResultBadge label="Relação I:C (Regra 500)" value={`1 U : ${insulinDose.ic.toFixed(0)} g CHO`} color="#8b5cf6" />
                <ResultBadge label="Fator de correção (Regra 1800)" value={`1 U ↓ ${insulinDose.cf.toFixed(0)} mg/dL`} color="#f97316" />
                <ResultBadge label="Bolus / refeição (3 ref.)" value={`${(insulinDose.bolus / 3).toFixed(1)} U`} color="#374151" />
              </div>
              <Alert type="info">
                <strong>Basal-Bolus:</strong> Glargina/Degludeca 1x/dia ou Detemir 1–2x/dia como basal.
                Análogos ultrarrápidos (Lispro, Asparte, Glulisina) ou ultrarrápido (Fiasp) às refeições.
                <br /><br />
                <strong>Bomba de insulina:</strong> Taxa basal horária = Basal total ÷ 24 = <strong>{(insulinDose.basal / 24).toFixed(2)} U/h</strong>
              </Alert>
            </div>
          )}
        </Card>
      )}

      {/* HbA1c */}
      {activeTab === 'hba1c' && (
        <Card title="HbA1c — Interpretação e Conversão" subtitle="Glicose média estimada e tempo no alvo" accent="#10b981">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <InputField label="HbA1c" value={hba1c} onChange={setHba1c} unit="%" min={4} max={15} step={0.1} />
          </div>

          {hba1cResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <ResultBadge label="HbA1c" value={`${parseFloat(hba1c).toFixed(1)}%`} color="#10b981" size="lg" />
                <ResultBadge label="Glicose média (mg/dL)" value={`${hba1cResult.eAGmgdl.toFixed(0)} mg/dL`} color="#0891b2" size="lg" />
                <ResultBadge label="Glicose média (mmol/L)" value={`${(hba1cResult.eAGmgdl / 18.016).toFixed(1)} mmol/L`} color="#6366f1" />
                <ResultBadge label="TIR estimado" value={`~${hba1cResult.tirEst.toFixed(0)}%`} color="#8b5cf6" />
              </div>
              <ResultBadge label="Avaliação do controle" value={hba1cResult.risk} color={hba1cResult.riskColor} size="lg" />
              <Alert type="info">
                <strong>Metas glicêmicas ISPAD 2022 (DM1 pediátrico):</strong>
                <br />• HbA1c {'<'} 7% (53 mmol/mol) — meta para todos
                <br />• Glicemia em jejum / pré-refeição: 70–130 mg/dL
                <br />• Glicemia pós-prandial (2h): {'<'}180 mg/dL
                <br />• Glicemia ao deitar: 90–150 mg/dL
                <br />• TIR (70–180 mg/dL): {'>'} 70% | TIR {'<'}54: {'<'}4%
                <br />• Hipoglicemia Nível 1 ({'<'}70 mg/dL): {'<'}4% | Nível 2 ({'<'}54 mg/dL): {'<'}1%
              </Alert>
            </div>
          )}

          {/* Conversion table */}
          <div className="mt-6 overflow-x-auto">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Tabela de conversão HbA1c × Glicose média</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200">
                  <th className="pb-2 font-medium text-gray-600">HbA1c (%)</th>
                  <th className="pb-2 font-medium text-gray-600">mmol/mol</th>
                  <th className="pb-2 font-medium text-gray-600">eAG (mg/dL)</th>
                  <th className="pb-2 font-medium text-gray-600">eAG (mmol/L)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 11, 12].map((a) => {
                  const mg = 28.7 * a - 46.7;
                  const mmol = 10.93 * a - 23.5; // IFCC formula
                  return (
                    <tr key={a} className={a === 7 ? 'bg-green-50' : ''}>
                      <td className="py-1.5 font-medium">{a}%</td>
                      <td className="py-1.5 text-gray-600">{Math.round(mmol)}</td>
                      <td className="py-1.5 text-gray-600">{mg.toFixed(0)}</td>
                      <td className="py-1.5 text-gray-600">{(mg / 18.016).toFixed(1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* DKA */}
      {activeTab === 'dka' && (
        <Card title="Cetoacidose Diabética (CAD) — Fluidoterapia" subtitle="Protocolo ISPAD 2022 / ISIPAD" accent="#10b981">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <InputField label="Peso" value={dkaWeight} onChange={setDkaWeight} unit="kg" min={3} max={150} step={0.5} />
            <SelectField
              label="Gravidade da CAD"
              value={dkaSeverity}
              onChange={(v) => setDkaSeverity(v as typeof dkaSeverity)}
              options={[
                { value: 'mild', label: 'Leve — pH 7,2–7,3 | déficit 5%' },
                { value: 'moderate', label: 'Moderada — pH 7,1–7,2 | déficit 7%' },
                { value: 'severe', label: 'Grave — pH < 7,1 | déficit 10%' },
              ]}
            />
          </div>

          {dkaCalc && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <ResultBadge label="Déficit estimado" value={`${dkaCalc.deficit.toFixed(0)} mL`} color="#ef4444" size="lg" />
                <ResultBadge label="Manutenção (24h)" value={`${dkaCalc.maintenance.toFixed(0)} mL`} color="#0891b2" />
                <ResultBadge label="Taxa de reposição (48h)" value={`${dkaCalc.replacementRate.toFixed(0)} mL/h`} color="#6366f1" size="lg" />
                <ResultBadge label="Bolus inicial (se choque)" value={`${dkaCalc.bolusVol.toFixed(0)} mL SF 0,9%`} color="#f97316" />
                <ResultBadge label="Insulina — início" value={`${dkaCalc.insulinRate.toFixed(2)} U/kg/h`} color="#10b981" />
                <ResultBadge label="Insulina — dose absoluta" value={`${(dkaCalc.insulinRate).toFixed(2)} U/h`} color="#8b5cf6" />
              </div>
              <Alert type="warning">
                <strong>Protocolo CAD ISPAD 2022:</strong>
                <br />
                1. <strong>Bolus:</strong> NÃO fazer rotineiramente. Apenas se choque: 10 mL/kg SF 0,9% em 30 min.
                <br />
                2. <strong>Fluidos:</strong> SF 0,9% → após 4–6h trocar para solução com NaCl 0,45% + KCl.
                <br />
                3. <strong>Potássio:</strong> Adicionar KCl 40 mEq/L se K {'<'} 5,5 mEq/L e diurese presente.
                <br />
                4. <strong>Insulina:</strong> Iniciar 1–2h APÓS fluidos. 0,05 U/kg/h (pode ir a 0,1 U/kg/h).
                <br />
                5. <strong>Glicose:</strong> Adicionar SG 5–10% quando glicemia {'<'} 250 mg/dL (manter 150–250 mg/dL).
                <br />
                6. <strong>Risco edema cerebral:</strong> Monitorizar neurológico a cada hora.
              </Alert>
            </div>
          )}
        </Card>
      )}

      {/* Hypoglycemia */}
      {activeTab === 'hypo' && (
        <Card title="Tratamento de Hipoglicemia" subtitle="Regras de reposição de glicose em pediatria" accent="#10b981">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <InputField label="Peso" value={hypoWeight} onChange={setHypoWeight} unit="kg" min={3} max={150} step={0.5} />
          </div>

          {hypoCalc && (
            <div className="space-y-4">
              <Alert type="warning">
                <strong>Meta:</strong> Repor 0,2 g/kg de glicose (2 mL/kg de SG10%)
              </Alert>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <ResultBadge label="SG 10% — volume" value={`${hypoCalc.glucose10Ml.toFixed(0)} mL IV`} color="#10b981" size="lg" />
                <ResultBadge label="SG 25% — volume" value={`${hypoCalc.glucose25Ml.toFixed(0)} mL IV`} color="#0891b2" />
                <ResultBadge label="SG 50% — volume" value={`${hypoCalc.glucose50Ml.toFixed(0)} mL IV`} color="#6366f1" />
                <ResultBadge label="Glucagon IM/SC" value={`${hypoCalc.glucagonDose} mg`} color="#f97316" />
              </div>
              <Alert type="info">
                <strong>Hipoglicemia leve-moderada (criança consciente):</strong>
                <br />• 15 g de carboidrato via oral (3 sachês de gel, 150 mL suco, 4 balas de caramelo)
                <br />• Verificar glicemia em 15 min. Repetir se {'<'} 70 mg/dL.
                <br /><br />
                <strong>Hipoglicemia grave (inconsciente, convulsão):</strong>
                <br />• SG 10% IV — {hypoCalc.glucose10Ml.toFixed(0)} mL em 5–10 min
                <br />• OU Glucagon {hypoCalc.glucagonDose} mg IM/SC se sem acesso venoso
                <br />• Verificar glicemia a cada 15–30 min até {'>'} 100 mg/dL
                <br /><br />
                <strong>Classificação ADA:</strong>
                <br />• Nível 1: 54–69 mg/dL | Nível 2: {'<'} 54 mg/dL | Nível 3: Grave (alteração consciência)
              </Alert>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
