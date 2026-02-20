import { useState } from 'react';
import { GrowthChart } from './components/calculators/GrowthChart';
import { TargetHeight } from './components/calculators/TargetHeight';
import { BMICalculator } from './components/calculators/BMICalculator';
import { InsulinCalculator } from './components/calculators/InsulinCalculator';
import { GHDoseCalculator } from './components/calculators/GHDoseCalculator';
import { LabCalculators } from './components/calculators/LabCalculators';
import { TannerStaging } from './components/calculators/TannerStaging';

type TabId =
  | 'growth'
  | 'target'
  | 'bmi'
  | 'gh'
  | 'insulin'
  | 'tanner'
  | 'lab';

interface NavItem {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  description: string;
}

const navItems: NavItem[] = [
  {
    id: 'growth',
    label: 'Curva de Crescimento',
    shortLabel: 'Crescimento',
    icon: '📈',
    color: '#6366f1',
    description: 'Z-score, percentil e curva OMS',
  },
  {
    id: 'target',
    label: 'Estatura Alvo',
    shortLabel: 'Est. Alvo',
    icon: '🎯',
    color: '#8b5cf6',
    description: 'Canal familiar e velocidade',
  },
  {
    id: 'bmi',
    label: 'IMC / Obesidade',
    shortLabel: 'IMC',
    icon: '⚖️',
    color: '#0891b2',
    description: 'IMC para idade e percentil',
  },
  {
    id: 'gh',
    label: 'Hormônio de Crescimento',
    shortLabel: 'GH',
    icon: '💉',
    color: '#f59e0b',
    description: 'Dose, IGF-1 e teste de estímulo',
  },
  {
    id: 'insulin',
    label: 'Diabetes / Insulina',
    shortLabel: 'Diabetes',
    icon: '🩸',
    color: '#10b981',
    description: 'Dose, HbA1c, CAD, hipoglicemia',
  },
  {
    id: 'tanner',
    label: 'Puberdade / Tanner',
    shortLabel: 'Puberdade',
    icon: '🔬',
    color: '#7c3aed',
    description: 'Estadiamento e maturação sexual',
  },
  {
    id: 'lab',
    label: 'Laboratório',
    shortLabel: 'Lab',
    icon: '🧪',
    color: '#e11d48',
    description: 'Cálcio, TFG, tireoide, adrenal',
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('growth');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const active = navItems.find((n) => n.id === activeTab)!;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-xl transform transition-transform duration-200
          lg:relative lg:translate-x-0 lg:shadow-none lg:border-r lg:border-gray-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-md">
              Ep
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">EndoPed</h1>
              <p className="text-xs text-gray-400">Endocrinologia Pediátrica</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all
                ${activeTab === item.id
                  ? 'text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50'}
              `}
              style={activeTab === item.id ? { backgroundColor: item.color } : undefined}
            >
              <span className="text-lg">{item.icon}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-none truncate">{item.label}</p>
                <p className={`text-xs mt-0.5 truncate ${activeTab === item.id ? 'text-white/70' : 'text-gray-400'}`}>
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 px-6 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 leading-relaxed">
            Baseado em: OMS 2006/2007, ISPAD 2022, SBP, ESPE.
            <br />
            <strong className="text-gray-500">Uso exclusivo profissional.</strong>
          </p>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4 flex items-center gap-4 sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-3">
            <span className="text-xl">{active.icon}</span>
            <div>
              <h2 className="text-base font-semibold text-gray-900 leading-none">{active.label}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{active.description}</p>
            </div>
          </div>

          {/* Quick nav pills on desktop */}
          <div className="hidden xl:flex gap-1 ml-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeTab === item.id ? 'text-white' : 'text-gray-500 hover:bg-gray-100'
                }`}
                style={activeTab === item.id ? { backgroundColor: item.color } : undefined}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 lg:px-6 py-6 max-w-5xl mx-auto w-full">
          {activeTab === 'growth'  && <GrowthChart />}
          {activeTab === 'target'  && <TargetHeight />}
          {activeTab === 'bmi'     && <BMICalculator />}
          {activeTab === 'gh'      && <GHDoseCalculator />}
          {activeTab === 'insulin' && <InsulinCalculator />}
          {activeTab === 'tanner'  && <TannerStaging />}
          {activeTab === 'lab'     && <LabCalculators />}
        </main>

        {/* Disclaimer footer */}
        <footer className="bg-white border-t border-gray-100 px-6 py-3">
          <p className="text-xs text-center text-gray-400">
            EndoPed — Calculadora de Endocrinologia Pediátrica &nbsp;|&nbsp;
            Uso exclusivo para profissionais de saúde. Verificar doses e condutas com as diretrizes vigentes.
            &nbsp;|&nbsp; OMS 2006/2007 · ISPAD 2022 · ESPE · SBP
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
