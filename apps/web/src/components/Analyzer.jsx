import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Sparkles, UploadCloud, X } from 'lucide-react';
import { api } from '../lib/api.js';

export default function Analyzer({ onComplete, guest = false }) {
  const input = useRef(); const [file, setFile] = useState(); const [job, setJob] = useState('');
  const [dragging, setDragging] = useState(false); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  function choose(candidate) { if (candidate && candidate.size <= 5 * 1024 * 1024) { setFile(candidate); setError(''); } else if (candidate) setError('That file is larger than 5 MB.'); }
  async function analyze() {
    if (!file) return setError('Choose a resume first.');
    const body = new FormData(); body.append('resume', file); body.append('jobDescription', job);
    setLoading(true); setError('');
    try { const { analysis } = await api(guest ? '/analyses/guest' : '/analyses', { method: 'POST', body }); onComplete(analysis); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  return <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }} className="card overflow-hidden ring-1 ring-white/70">
    <div className="relative overflow-hidden border-b border-slate-100 px-6 py-6 sm:px-8"><div className="absolute right-0 top-0 h-32 w-80 bg-gradient-to-bl from-teal-100/60 via-violet/5 to-transparent"/><div className="relative flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-violet to-teal-500 text-white shadow-lg shadow-violet/20"><Sparkles size={20}/></span><div><h2 className="font-display text-xl font-extrabold">Start your resume audit</h2><p className="mt-0.5 text-xs text-slate-500">Two quick steps to a complete ATS report</p></div></div></div>
    <div className="grid gap-7 p-6 sm:p-8 lg:grid-cols-2">
      <div>
        <span className="label">1. Resume</span>
        <button type="button" onClick={() => input.current.click()} onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files[0]); }} className={`upload-grid relative flex min-h-64 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-7 text-center transition duration-300 ${dragging ? 'scale-[1.01] border-teal-400 bg-teal-50 shadow-xl shadow-teal-500/10' : 'border-violet/20 bg-slate-50/60 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50/40 hover:shadow-lg'}`}>
          <input ref={input} hidden type="file" accept=".pdf,.docx,.txt" onChange={(e) => choose(e.target.files[0])}/>
          <AnimatePresence mode="wait">{file ? <motion.div key="file" initial={{ scale: .94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center"><span className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-teal-50 to-violet/10 text-teal-600 shadow-lg"><FileText size={28}/></span><strong className="mt-4 max-w-xs truncate text-sm">{file.name}</strong><span className="mt-1 text-xs text-slate-400">{(file.size / 1024).toFixed(0)} KB · ready to analyze</span><span onClick={(e) => { e.stopPropagation(); setFile(null); }} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-500"><X size={14}/>Remove</span></motion.div> : <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><span className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-ink to-violet text-white shadow-xl shadow-violet/20"><UploadCloud size={28}/></span><strong className="mt-5 block font-display text-base">Drop your resume here</strong><span className="mt-2 block text-xs text-slate-400">or click to browse · PDF, DOCX, TXT</span></motion.div>}</AnimatePresence>
        </button>
      </div>
      <label className="flex flex-col"><span className="label">2. Target job description <em className="normal-case tracking-normal text-slate-400">— optional</em></span><textarea className="field min-h-64 flex-1 resize-none leading-6" value={job} onChange={(e) => setJob(e.target.value)} maxLength="30000" placeholder="Paste the role description here. We’ll extract skills, tools, technologies, and responsibility terms…"/><span className="mt-2 text-right text-[11px] text-slate-400">{job.length.toLocaleString()} / 30,000</span></label>
    </div>
    <div className="flex flex-col items-start gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p className="text-xs text-slate-500"><span className="font-semibold text-teal-600">100-point analysis</span> · instant and transparent</p><div className="flex items-center gap-3">{error && <span className="text-xs font-medium text-red-500">{error}</span>}<button onClick={analyze} disabled={loading || !file} className="button-primary shine min-w-44">{loading ? <><span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white"/>Analyzing…</> : 'Analyze my resume'}</button></div>
    </div>
  </motion.section>;
}
