import { useState } from 'react';
import { Card, Alert, SelectField, InputField, ResultBadge } from '../shared/Card';

export function TannerStaging() {
  const [sex, setSex] = useState<'M' | 'F'>('M');
  const [activeTab, setActiveTab] = useState<'tanner' | 'puberty' | 'gnrh' | 'bone'>('tanner');
  const [currentAge, setCurrentAge] = useState('');
  const [menarcheAge, setMenarcheAge] = useState('');

  // Tanner stages data
  const tannerBoys = [
    {
      stage: 1,
      label: 'Pré-puberal',
      genital: 'Testículo < 4 mL (< 2,5 cm). Pênis infantil.',
      pubic: 'Ausência de pelos pubianos.',
      other: 'Testículo < 4 mL pelo orquidômetro de Prader.',
      ageRange: '< 9 anos',
    },
    {
      stage: 2,
      label: 'Início puberdade',
      genital: 'Testículo 4–8 mL (2,5–3,2 cm). Pênis levemente aumentado.',
      pubic: 'Pelos esparsos, longos, levemente pigmentados na base do pênis.',
      other: 'Marcos: aumento testicular é o primeiro sinal puberal masculino.',
      ageRange: '9–11 anos (média 11,5a)',
    },
    {
      stage: 3,
      label: 'Progressão',
      genital: 'Testículo 8–12 mL (3,2–4,0 cm). Pênis mais longo.',
      pubic: 'Pelos mais escuros, grossos, curvos. Cobre maior área.',
      other: 'Início da aceleração da estatura. Voz começa a mudar.',
      ageRange: '11–13 anos',
    },
    {
      stage: 4,
      label: 'Maturação avançada',
      genital: 'Testículo 12–15 mL (4,0–4,5 cm). Pênis mais largo e comprido. Glande desenvolvida.',
      pubic: 'Padrão adulto, mas não até a face interna das coxas.',
      other: 'Acne. Axilas. Pico de velocidade de crescimento (VC ~ 10 cm/ano). Espermatozo presentes na urina.',
      ageRange: '12–14 anos',
    },
    {
      stage: 5,
      label: 'Adulto',
      genital: 'Testículo > 15 mL (> 4,5 cm). Genitália adulta.',
      pubic: 'Padrão adulto, incluindo face interna das coxas.',
      other: 'Crescimento completo. Barba.',
      ageRange: '14–17 anos',
    },
  ];

  const tannerGirls = [
    {
      stage: 1,
      label: 'Pré-puberal',
      breast: 'Apenas mamilo elevado. Sem tecido glandular palpável.',
      pubic: 'Ausência de pelos pubianos.',
      other: 'Ovários < 1 mL ao USG.',
      ageRange: '< 8 anos',
    },
    {
      stage: 2,
      label: 'Início puberdade (telarca)',
      breast: 'Broto mamário: pequena elevação da aréola. Aréola aumentada.',
      pubic: 'Pelos esparsos, longos, levemente pigmentados nos grandes lábios.',
      other: 'Telarca é o primeiro sinal puberal feminino (média 10,4 anos).',
      ageRange: '8–10 anos (média 10,4a)',
    },
    {
      stage: 3,
      label: 'Progressão',
      breast: 'Mama e aréola aumentadas. Contorno mama-aréola sem separação.',
      pubic: 'Pelos mais escuros, grossos, curvos. Cobre sínfise púbica.',
      other: 'Pico de velocidade de crescimento (VC ~ 8 cm/ano). Corrimento vaginal fisiológico.',
      ageRange: '10–12 anos',
    },
    {
      stage: 4,
      label: 'Maturação avançada',
      breast: 'Projeção secundária da aréola acima do contorno da mama.',
      pubic: 'Padrão adulto, não até a face interna das coxas.',
      other: 'Menarca ocorre geralmente em T3–T4 (média 12,5 anos no Brasil).',
      ageRange: '11–14 anos',
    },
    {
      stage: 5,
      label: 'Adulto',
      breast: 'Apenas mamilo proeminente; aréola recua para contorno da mama.',
      pubic: 'Padrão adulto, incluindo face interna das coxas (triângulo invertido).',
      other: 'Crescimento completo (~2 cm após menarca).',
      ageRange: '13–17 anos',
    },
  ];

  // Precocious/delayed puberty assessment
  const [pubertyAge, setPubertyAge] = useState('');
  const [pubertyStage, setPubertyStage] = useState('2');

  const pubertyAssessment = (() => {
    const age = parseFloat(pubertyAge);
    const stage = parseInt(pubertyStage);
    if (isNaN(age) || age <= 0) return null;

    if (sex === 'F') {
      if (stage >= 2 && age < 8) return { label: 'Puberdade Precoce Central (PPC) provável', color: '#ef4444', action: 'Investigar: RM hipotálamo-hipófise, LH, FSH, Estradiol, USG pélvica' };
      if (stage >= 2 && age >= 8 && age < 9) return { label: 'Puberdade início limítrofe', color: '#f97316', action: 'Acompanhar velocidade de progressão' };
      if (stage < 2 && age >= 13) return { label: 'Puberdade atrasada', color: '#f97316', action: 'Investigar: FSH, LH, Estradiol, cariótipo (síndrome de Turner?)' };
      if (stage < 2 && age >= 14) return { label: 'Puberdade ausente — investigação obrigatória', color: '#ef4444', action: 'FSH, LH, Estradiol, RM, cariótipo, USG pélvica' };
      return { label: 'Progressão puberal dentro do esperado', color: '#22c55e', action: null };
    } else {
      if (stage >= 2 && age < 9) return { label: 'Puberdade Precoce Central (PPC) provável', color: '#ef4444', action: 'Investigar: RM hipotálamo-hipófise, LH, FSH, Testosterona' };
      if (stage < 2 && age >= 14) return { label: 'Puberdade atrasada', color: '#f97316', action: 'Investigar: FSH, LH, Testosterona, cariótipo (Klinefelter?), RM hipofisária' };
      if (stage < 2 && age >= 16) return { label: 'Puberdade ausente — investigação obrigatória', color: '#ef4444', action: 'FSH, LH, Testosterona, RM, cariótipo' };
      return { label: 'Progressão puberal dentro do esperado', color: '#22c55e', action: null };
    }
  })();

  // GnRH/Leuprolide stimulation interpretation
  const [lhBasal, setLhBasal] = useState('');
  const [lhPeak, setLhPeak] = useState('');
  const [fshBasal, setFshBasal] = useState('');
  const [estradiol, setEstradiol] = useState('');
  const [testosterone, setTestosterone] = useState('');

  const gnrhResult = (() => {
    const lhB = parseFloat(lhBasal);
    const lhP = parseFloat(lhPeak);
    if (isNaN(lhB) && isNaN(lhP)) return null;

    // Criteria for central precocious puberty (GnRH/Leuprolide test)
    const lhBasalCentral = lhB >= 0.3; // LH basal ≥ 0.3 UI/L (ultrassensível) é sugestivo
    const lhPeakCentral = lhP >= 5; // Pico de LH ≥ 5 UI/L após GnRH/leuprolide

    if (lhPeakCentral || lhBasalCentral) {
      return {
        label: 'Sugestivo de PPC (ativação central)',
        color: '#ef4444',
        detail: `LH basal ${lhB || '?'} UI/L | LH pico ${lhP || '?'} UI/L — ativação gonadotrófica central`,
      };
    }
    return {
      label: 'Não sugestivo de PPC (resposta pré-puberal)',
      color: '#22c55e',
      detail: `LH pico < 5 UI/L — investigar causas periféricas (gonadotropina-independente)`,
    };
  })();

  // Bone age interpretation
  const [boneAge, setBoneAge] = useState('');
  const [chronoAge, setChronoAge] = useState('');

  const boneAgeDiff = (() => {
    const ba = parseFloat(boneAge);
    const ca = parseFloat(chronoAge);
    if (isNaN(ba) || isNaN(ca)) return null;
    const diff = ba - ca;
    return {
      diff,
      label: Math.abs(diff) <= 2 ? 'Normal (±2 anos da IC)' : diff > 2 ? 'Avançada' : 'Atrasada',
      color: Math.abs(diff) <= 2 ? '#22c55e' : '#f97316',
    };
  })();

  const tabs = [
    { id: 'tanner', label: 'Estadiamento Tanner' },
    { id: 'puberty', label: 'Avaliação Puberal' },
    { id: 'gnrh', label: 'Teste GnRH/Leuprolide' },
    { id: 'bone', label: 'Idade Óssea' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap items-center">
        <SelectField
          label=""
          value={sex}
          onChange={(v) => setSex(v as 'M' | 'F')}
          options={[{ value: 'M', label: 'Masculino' }, { value: 'F', label: 'Feminino' }]}
        />
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === t.id
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tanner Staging */}
      {activeTab === 'tanner' && (
        <Card
          title={`Estadiamento de Tanner — ${sex === 'M' ? 'Masculino' : 'Feminino'}`}
          subtitle="Critérios de Marshall & Tanner"
          accent="#7c3aed"
        >
          <div className="space-y-4">
            {(sex === 'M' ? tannerBoys : tannerGirls).map((stage) => (
              <div key={stage.stage} className="border border-gray-100 rounded-xl p-4 hover:border-purple-200 transition">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold text-sm">
                    {stage.stage}
                  </div>
                  <div>
                    <span className="font-semibold text-gray-800">{stage.label}</span>
                    <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{stage.ageRange}</span>
                  </div>
                </div>
                <div className="ml-11 space-y-1 text-sm text-gray-600">
                  {sex === 'M' ? (
                    <>
                      <p><span className="font-medium text-gray-700">Genitália:</span> {(stage as typeof tannerBoys[0]).genital}</p>
                      <p><span className="font-medium text-gray-700">Pelos pubianos:</span> {stage.pubic}</p>
                    </>
                  ) : (
                    <>
                      <p><span className="font-medium text-gray-700">Mamas:</span> {(stage as typeof tannerGirls[0]).breast}</p>
                      <p><span className="font-medium text-gray-700">Pelos pubianos:</span> {stage.pubic}</p>
                    </>
                  )}
                  <p><span className="font-medium text-gray-700">Outros:</span> {stage.other}</p>
                </div>
              </div>
            ))}
          </div>

          <Alert type="info">
            <strong>Orquidômetro de Prader:</strong> Volume testicular &lt; 4 mL = pré-puberal | 4 mL = início puberdade
            <br />Testículos &gt; 25 mL = adulto. Macroorquidismo ({'>'}25 mL pré-puberal): pensar Síndrome do X-frágil.
          </Alert>
        </Card>
      )}

      {/* Puberty assessment */}
      {activeTab === 'puberty' && (
        <Card title="Avaliação — Puberdade Precoce / Atrasada" subtitle="Critérios clínicos para investigação" accent="#7c3aed">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <InputField label="Idade cronológica" value={pubertyAge} onChange={setPubertyAge} unit="anos" min={0} max={20} step={0.25} />
            <SelectField
              label="Estadio Tanner atual"
              value={pubertyStage}
              onChange={setPubertyStage}
              options={[
                { value: '1', label: 'Tanner 1 (pré-puberal)' },
                { value: '2', label: 'Tanner 2 (início)' },
                { value: '3', label: 'Tanner 3' },
                { value: '4', label: 'Tanner 4' },
                { value: '5', label: 'Tanner 5 (adulto)' },
              ]}
            />
          </div>

          {pubertyAssessment && (
            <div className="space-y-3">
              <ResultBadge label="Avaliação" value={pubertyAssessment.label} color={pubertyAssessment.color} size="lg" />
              {pubertyAssessment.action && (
                <Alert type="warning">
                  <strong>Conduta sugerida:</strong> {pubertyAssessment.action}
                </Alert>
              )}
            </div>
          )}

          <Alert type="info">
            <strong>Definições:</strong>
            <br />• <strong>PPC feminina:</strong> Caracteres puberais antes dos 8 anos
            <br />• <strong>PPC masculina:</strong> Caracteres puberais antes dos 9 anos
            <br />• <strong>Puberdade atrasada feminina:</strong> Ausência de telarca aos 13 anos OU menarca {'>'} 15 anos
            <br />• <strong>Puberdade atrasada masculina:</strong> Testículos {'<'} 4 mL aos 14 anos
            <br /><br />
            <strong>Variantes normais:</strong> Telarca prematura isolada, adrenarca prematura isolada — geralmente benignas,
            mas merecem acompanhamento.
          </Alert>

          {sex === 'F' && (
            <div className="mt-4 space-y-3">
              <h3 className="text-sm font-semibold text-gray-700">Menarca</h3>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Idade da menarca" value={menarcheAge} onChange={setMenarcheAge} unit="anos" min={8} max={18} step={0.25} />
                <InputField label="Idade atual" value={currentAge} onChange={setCurrentAge} unit="anos" min={8} max={20} step={0.25} />
              </div>
              {menarcheAge && currentAge && (
                <Alert type="info">
                  Após a menarca, o crescimento adicional esperado é de ~2–7 cm (média 5 cm).
                  Menarca {'<'} 10 anos: precoce | {'>'} 16 anos: tardia.
                </Alert>
              )}
            </div>
          )}
        </Card>
      )}

      {/* GnRH test */}
      {activeTab === 'gnrh' && (
        <Card title="Teste de Estímulo com GnRH / Leuprolide" subtitle="Diferenciação PPC vs. puberdade periférica" accent="#7c3aed">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <InputField label="LH basal" value={lhBasal} onChange={setLhBasal} unit="UI/L" min={0} max={100} step={0.01} hint="Método ultrassensível" />
            <InputField label="LH pico (60–120 min)" value={lhPeak} onChange={setLhPeak} unit="UI/L" min={0} max={200} step={0.01} />
            <InputField label="FSH basal" value={fshBasal} onChange={setFshBasal} unit="UI/L" min={0} max={200} step={0.01} />
            {sex === 'F' ? (
              <InputField label="Estradiol" value={estradiol} onChange={setEstradiol} unit="pg/mL" min={0} max={1000} step={0.1} />
            ) : (
              <InputField label="Testosterona" value={testosterone} onChange={setTestosterone} unit="ng/dL" min={0} max={1000} step={0.1} />
            )}
          </div>

          {gnrhResult && (
            <div className="space-y-3">
              <ResultBadge label="Interpretação" value={gnrhResult.label} color={gnrhResult.color} size="lg" />
              <Alert type={gnrhResult.color === '#ef4444' ? 'warning' : 'success'}>{gnrhResult.detail}</Alert>
            </div>
          )}

          <Alert type="info">
            <strong>Protocolo:</strong>
            <br />• GnRH (Lupron/Leuprolide) 20 µg/kg IM (máx 500 µg) — colher LH e FSH basal, 30, 60 e 120 min
            <br />• OU Leuprolide depot 3,75 mg IM — colher 24h e 4 semanas após
            <br /><br />
            <strong>Critérios de PPC (GnRH test):</strong>
            <br />• LH pico ≥ 5 UI/L (método ultrassensível ICMA/IFMA)
            <br />• Razão LH/FSH pico {'>'} 0,6–1 (dependente do método)
            <br />• LH basal ≥ 0,3 UI/L já é altamente sugestivo de ativação central
            <br /><br />
            <strong>Causas de pseudopuberdade precoce (periférica):</strong>
            <br />• McCune-Albright, tumor adrenal/gonadal, hipotireoidismo grave, testotoxicose familiar
          </Alert>
        </Card>
      )}

      {/* Bone age */}
      {activeTab === 'bone' && (
        <Card title="Idade Óssea — Interpretação" subtitle="Método de Greulich-Pyle e TW3" accent="#7c3aed">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <InputField label="Idade óssea (IO)" value={boneAge} onChange={setBoneAge} unit="anos" min={0} max={20} step={0.5} />
            <InputField label="Idade cronológica (IC)" value={chronoAge} onChange={setChronoAge} unit="anos" min={0} max={20} step={0.25} />
          </div>

          {boneAgeDiff && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <ResultBadge label="Diferença IO − IC" value={`${boneAgeDiff.diff >= 0 ? '+' : ''}${boneAgeDiff.diff.toFixed(1)} anos`} color={boneAgeDiff.color} size="lg" />
                <ResultBadge label="Classificação" value={boneAgeDiff.label} color={boneAgeDiff.color} />
              </div>
              {Math.abs(boneAgeDiff.diff) > 2 && (
                <Alert type="warning">
                  {boneAgeDiff.diff > 2
                    ? '⚠️ IO avançada: comum em PPC, obesidade, hipotireoidismo tratado. Impacta negativamente a estatura final.'
                    : '⚠️ IO atrasada: comum em baixa estatura constitucional, hipotireoidismo, DGH, desnutrição. Pode ser favorável para prognóstico de estatura.'}
                </Alert>
              )}
            </div>
          )}

          <div className="mt-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Referência — Método de Greulich-Pyle</h3>
            <Alert type="info">
              <strong>Radiografia:</strong> Mão e punho esquerdo PA.
              <br />
              <strong>Método GP:</strong> Comparação com atlas de referência (1959). Avalia epífises, carpais, metacarpais e falanges.
              <br />
              <strong>Método TW3:</strong> Score baseado em 13 ossos individuais — mais preciso, menos usado na prática.
              <br />
              <strong>Método BASF/Sauvegrain:</strong> Para adolescentes — avalia joelho (para seguimento durante puberdade).
              <br /><br />
              <strong>IO = IC:</strong> Amadurecimento ósseo adequado para a idade
              <br />
              <strong>IO {'>'} IC + 2 anos:</strong> Avançada — reduz potencial de crescimento
              <br />
              <strong>IO {'<'} IC − 2 anos:</strong> Atrasada — aumenta potencial de crescimento
            </Alert>

            <Alert type="info">
              <strong>Previsão de estatura final — Bayley-Pinneau:</strong>
              <br />Use o calculador "Estatura Alvo" para obter a previsão de estatura final usando a IO.
            </Alert>
          </div>
        </Card>
      )}
    </div>
  );
}
