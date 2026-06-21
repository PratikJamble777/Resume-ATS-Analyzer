import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

const choices = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

function applyTheme(theme) {
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

export default function ThemeToggle({ compact = false }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('resume_theme') || 'system');
  useEffect(() => {
    applyTheme(theme); localStorage.setItem('resume_theme', theme);
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => theme === 'system' && applyTheme('system');
    media.addEventListener('change', update); return () => media.removeEventListener('change', update);
  }, [theme]);
  if (compact) {
    const index = choices.findIndex((choice) => choice.value === theme); const next = choices[(index + 1) % choices.length];
    const Current = choices[index].Icon;
    return <button className="grid size-9 place-items-center rounded-xl bg-white text-slate-500 shadow-sm hover:text-teal-500" title={`Theme: ${choices[index].label}. Switch to ${next.label}.`} onClick={() => setTheme(next.value)}><Current size={16}/></button>;
  }
  return <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm" aria-label="Color theme">{choices.map(({ value, label, Icon }) => <button key={value} title={label} onClick={() => setTheme(value)} className={`grid size-8 place-items-center rounded-lg transition ${theme === value ? 'bg-ink text-white' : 'text-slate-400 hover:text-ink'}`}><Icon size={15}/></button>)}</div>;
}
