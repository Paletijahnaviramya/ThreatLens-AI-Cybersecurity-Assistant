import { ShieldAlert, ShieldCheck, AlertTriangle, Lightbulb } from 'lucide-react'
export default function ResultCard({ result }) {
  if (!result) return null
  const colors = { Critical: 'text-rose-300 border-rose-500/40 bg-rose-500/10', High: 'text-orange-300 border-orange-500/40 bg-orange-500/10', Medium: 'text-amber-200 border-amber-500/40 bg-amber-500/10', Low: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10' }
  const tone = colors[result.risk_level] || colors.Medium
  return <section className="panel mt-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-sm text-slate-400">Analysis result</p><h2 className="mt-1 text-xl font-semibold">{result.verdict}</h2></div>
      <div className={`rounded-xl border px-4 py-3 text-center ${tone}`}><div className="text-3xl font-bold">{result.risk_score}<span className="text-sm">/100</span></div><div className="text-xs font-semibold uppercase tracking-wider">{result.risk_level} risk</div></div>
    </div>
    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" style={{ width: `${result.risk_score}%` }} /></div>
    <div className="mt-6 grid gap-5 md:grid-cols-2">
      <div><h3 className="mb-3 flex items-center gap-2 font-semibold"><AlertTriangle size={17} className="text-amber-300"/> Warning signs</h3><ul className="space-y-2 text-sm text-slate-300">{(result.findings || []).map((x,i)=><li key={i} className="rounded-lg bg-slate-900/70 p-3">{x}</li>)}</ul></div>
      <div><h3 className="mb-3 flex items-center gap-2 font-semibold"><Lightbulb size={17} className="text-sky-300"/> Recommended actions</h3><ul className="space-y-2 text-sm text-slate-300">{(result.recommendations || []).map((x,i)=><li key={i} className="flex gap-2 rounded-lg bg-slate-900/70 p-3"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-300"/>{x}</li>)}</ul></div>
    </div>
    <div className="mt-5 rounded-lg border border-slate-700 bg-slate-900/50 p-4"><p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">AI explanation</p><p className="text-sm leading-6 text-slate-300">{result.explanation}</p></div>
    <p className="mt-4 text-xs text-slate-500">Prototype assessment only. A score is not proof that a resource or account is safe or compromised.</p>
  </section>
}
