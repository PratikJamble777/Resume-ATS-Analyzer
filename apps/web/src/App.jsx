import { useState } from 'react';
import { FileSearch, ScanSearch, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import Analyzer from './components/Analyzer.jsx';
import Report from './components/Report.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';

function Header() {
  return <header className="site-header sticky top-0 z-20 border-b border-white/60 bg-paper/90 backdrop-blur-xl">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
      <div className="brand-lockup flex items-center gap-3 font-display text-lg font-extrabold tracking-tight">
        <span className="brand-icon shine grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-ink via-navy to-teal-700 text-mint shadow-lg"><FileSearch size={20}/></span>
        <span className="brand-name">Resume<span className="text-teal-600">Lab</span></span>
      </div>
      <div className="flex items-center gap-3">
        <span className="free-badge hidden rounded-full border border-teal-100 bg-teal-50/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-teal-700 sm:block">Rule-based · 100% free</span>
        <ThemeToggle compact/>
      </div>
    </div>
  </header>;
}

function Dashboard() {
  const [selected, setSelected] = useState(null);
  if (selected) return <div className="app-shell"><Header/><main className="mx-auto max-w-7xl px-5 py-8 sm:px-8"><Report data={selected} onBack={() => setSelected(null)}/></main></div>;

  const highlights = [[ScanSearch, '12 checks', 'Full ATS audit'], [Zap, 'Instant', 'No paid AI'], [ShieldCheck, 'Private', 'No sign-in']];
  return <div className="app-shell"><Header/><main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:pt-16">
    <section className="mb-10 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
      <div className="max-w-3xl">
        <div className="hero-kicker inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-[11px] font-bold uppercase tracking-[.18em] text-teal-700 backdrop-blur"><Sparkles size={14}/>Free, transparent ATS intelligence</div>
        <h1 className="brand-gradient mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-[-.04em] sm:text-6xl">Build a resume that<br className="hidden sm:block"/> earns the interview.</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-500 sm:text-lg">Upload once. Get a complete evidence-based audit, role-fit suggestions, and an actionable PDF report in seconds.</p>
      </div>
      <div className="feature-panel grid grid-cols-3 gap-2 rounded-2xl border border-white/80 bg-white/80 p-2 shadow-soft lg:grid-cols-1">
        {highlights.map(([Icon, value, label]) => <div className="feature-item flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 sm:px-4" key={label}><span className="feature-icon hidden size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet/15 to-mint/20 text-violet sm:grid"><Icon size={17}/></span><div><strong className="feature-value block text-xs sm:text-sm">{value}</strong><span className="feature-label block truncate text-[10px] text-slate-400 sm:text-xs">{label}</span></div></div>)}
      </div>
    </section>
    <Analyzer guest onComplete={setSelected}/>
  </main></div>;
}

export default function App() { return <Dashboard/>; }
