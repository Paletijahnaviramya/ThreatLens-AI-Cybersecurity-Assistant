
import { useEffect, useState } from 'react'
import {
  Shield,
  ShieldAlert,
  Link2,
  Mail,
  MonitorSmartphone,
  Activity,
  History as HistoryIcon,
  ScanSearch,
  RefreshCw,
  Menu,
  X,
  LockKeyhole,
  ArrowUpRight
} from 'lucide-react'

import { api } from './api'
import ResultCard from './components/ResultCard'

const tabs = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'url', label: 'URL scanner', icon: Link2 },
  { id: 'email', label: 'Email analyzer', icon: Mail },
  { id: 'login', label: 'Login monitor', icon: MonitorSmartphone },
  { id: 'history', label: 'Threat history', icon: HistoryIcon }
]

function Stat({ label, value, note, icon: Icon }) {
  return (
    <div className="panel">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{label}</span>
        <Icon size={18} className="text-sky-300" />
      </div>
      <div className="mt-3 text-3xl font-semibold">{value}</div>
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  )
}

function App() {
  const [tab, setTab] = useState('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [url, setUrl] = useState('')
  const [email, setEmail] = useState({
    subject: '',
    sender: '',
    body: ''
  })
  const [login, setLogin] = useState({
    location: 'Hyderabad, India',
    known_location: 'Vijayawada, India',
    device: 'Windows laptop - new browser',
    known_device: 'Android phone',
    failed_attempts: 5,
    impossible_travel: false
  })
  const [online, setOnline] = useState(false)

  async function refresh() {
    try {
      const [s, h] = await Promise.all([
        api.stats(),
        api.history()
      ])
      setStats(s)
      setHistory(h)
      setOnline(true)
    } catch {
      setOnline(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function runScan(fn) {
    setBusy(true)
    setError('')
    setResult(null)

    try {
      const r = await fn()
      setResult(r)
      await refresh()
    } catch (e) {
      setError(
        e.message ||
        'Could not complete analysis. Check that the backend is running.'
      )
    } finally {
      setBusy(false)
    }
  }

  function navigate(id) {
    setTab(id)
    setResult(null)
    setError('')
    setMobileOpen(false)
  }

  const active = tabs.find(t => t.id === tab)

  return (
    <div className="min-h-screen bg-[#080f1c]">

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-800 bg-[#0b1423] p-5 transition-transform lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-sky-500/15 p-2.5 text-sky-300">
            <Shield size={24} />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">
              ThreatLens
            </div>
            <div className="text-xs text-slate-500">
              AI Cybersecurity Assistant
            </div>
          </div>
        </div>

        <div className="mt-10 text-[10px] font-semibold uppercase tracking-[.2em] text-slate-500">
          Workspace
        </div>

        <nav className="mt-3 space-y-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                tab === id
                  ? 'bg-sky-500/15 text-sky-200'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
            <LockKeyhole size={14} />
            Demo protection mode
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Educational prototype. No live account monitoring.
          </p>
        </div>
      </aside>

      {mobileOpen && (
        <button
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
        />
      )}

      <main className="min-h-screen lg:pl-64">

        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-800/80 bg-[#080f1c]/90 px-5 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button
              className="text-slate-300 lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </button>

            <div>
              <p className="text-xs text-slate-500">
                Security workspace / {active?.label}
              </p>
              <h1 className="text-lg font-semibold">
                {active?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`h-2 w-2 rounded-full ${
                online ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
            <span className="hidden text-xs text-slate-400 sm:inline">
              {online ? 'API connected' : 'API offline'}
            </span>
            <button
              onClick={refresh}
              className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white"
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl p-5 md:p-9">

          {tab === 'overview' && (
            <Overview
              stats={stats}
              history={history}
              go={navigate}
            />
          )}

          {tab === 'url' && (
            <div>
              <Intro
                icon={Link2}
                title="Smart URL scanner"
                text="Inspect a suspicious web address for common warning signs. The scanner uses local heuristics and does not open the submitted website."
              />

              <form
                onSubmit={e => {
                  e.preventDefault()
                  runScan(() => api.url(url))
                }}
                className="panel mt-6"
              >
                <label className="label">Website URL</label>
                <input
                  className="field"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="https://example.com/verify-account"
                  required
                />
                <p className="mt-2 text-xs text-slate-500">
                  Tip: paste the full address, but do not visit it to test it.
                </p>
                <Submit busy={busy}>Analyze URL</Submit>
              </form>

              <Error text={error} />
              <ResultCard result={result} />
            </div>
          )}

          {tab === 'email' && (
            <div>
              <Intro
                icon={Mail}
                title="Phishing email analyzer"
                text="Paste the text of a suspicious email to check for pressure tactics, credential requests and embedded links. Use fictional or redacted content."
              />

              <form
                onSubmit={e => {
                  e.preventDefault()
                  runScan(() => api.email(email))
                }}
                className="panel mt-6 space-y-4"
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="label">Email subject</label>
                    <input
                      className="field"
                      value={email.subject}
                      onChange={e =>
                        setEmail({ ...email, subject: e.target.value })
                      }
                      placeholder="Account verification required"
                    />
                  </div>

                  <div>
                    <label className="label">
                      Sender address (optional)
                    </label>
                    <input
                      className="field"
                      value={email.sender}
                      onChange={e =>
                        setEmail({ ...email, sender: e.target.value })
                      }
                      placeholder="support@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Email content</label>
                  <textarea
                    className="field min-h-40"
                    value={email.body}
                    onChange={e =>
                      setEmail({ ...email, body: e.target.value })
                    }
                    placeholder="Paste the email text here..."
                    required
                  />
                </div>

                <Submit busy={busy}>Analyze email</Submit>
              </form>

              <Error text={error} />
              <ResultCard result={result} />
            </div>
          )}

          {tab === 'login' && (
            <div>
              <Intro
                icon={MonitorSmartphone}
                title="Suspicious login monitor"
                text="Evaluate a sample login event against a user's usual location and device. This is a demo analyzer, not a connection to real accounts."
              />

              <form
                onSubmit={e => {
                  e.preventDefault()
                  runScan(() =>
                    api.login({
                      ...login,
                      failed_attempts: Number(login.failed_attempts)
                    })
                  )
                }}
                className="panel mt-6 grid gap-4 md:grid-cols-2"
              >
                {[
                  ['location', 'Current location'],
                  ['known_location', 'Usual location'],
                  ['device', 'Current device'],
                  ['known_device', 'Usual device']
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="label">{label}</label>
                    <input
                      className="field"
                      value={login[key]}
                      onChange={e =>
                        setLogin({ ...login, [key]: e.target.value })
                      }
                    />
                  </div>
                ))}

                <div>
                  <label className="label">Failed attempts</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="field"
                    value={login.failed_attempts}
                    onChange={e =>
                      setLogin({
                        ...login,
                        failed_attempts: e.target.value
                      })
                    }
                  />
                </div>

                <label className="flex items-center gap-3 self-end rounded-xl border border-slate-700 p-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={login.impossible_travel}
                    onChange={e =>
                      setLogin({
                        ...login,
                        impossible_travel: e.target.checked
                      })
                    }
                  />
                  Impossible-travel flag in sample event
                </label>

                <div className="md:col-span-2">
                  <Submit busy={busy}>
                    Analyze login activity
                  </Submit>
                </div>
              </form>

              <Error text={error} />
              <ResultCard result={result} />
            </div>
          )}

          {tab === 'history' && (
            <History items={history} refresh={refresh} />
          )}

        </div>

        <footer className="border-t border-slate-800 px-5 py-5 text-center text-xs text-slate-600 md:px-9">
          ThreatLens · Hackathon prototype · Use as an educational aid, not as a security guarantee.
        </footer>
      </main>
    </div>
  )
}

function Intro({ icon: Icon, title, text }) {
  return (
    <div className="flex items-start gap-4">
      <div className="rounded-xl border border-sky-400/20 bg-sky-400/10 p-3 text-sky-300">
        <Icon size={23} />
      </div>
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">
          {text}
        </p>
      </div>
    </div>
  )
}

function Submit({ busy, children }) {
  return (
    <button
      disabled={busy}
      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-950/30 hover:bg-sky-400 disabled:opacity-60"
    >
      {busy ? 'Analyzing…' : children}
      <ArrowUpRight size={16} />
    </button>
  )
}

function Error({ text }) {
  return text ? (
    <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
      {text}
    </div>
  ) : null
}

function Overview({ stats, history, go }) {
  return (
    <div>
      <div className="mb-7">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs text-sky-200">
          <ScanSearch size={13} />
          AI-assisted threat awareness
        </div>

        <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
          See the threat.
          <br />
          <span className="text-sky-300">Understand the risk.</span>
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          Analyze suspicious links, messages and sample login events. Get an understandable risk assessment and practical next steps.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total scans"
          value={stats?.total_scans ?? '—'}
          note="Saved analyses"
          icon={ScanSearch}
        />
        <Stat
          label="High / critical"
          value={stats?.high_risk_scans ?? '—'}
          note="Scans needing attention"
          icon={ShieldAlert}
        />
        <Stat
          label="Average risk"
          value={stats ? `${stats.average_risk}/100` : '—'}
          note="Across saved scans"
          icon={Activity}
        />
        <Stat
          label="Scan categories"
          value={stats?.by_type?.length ?? 0}
          note="URL, email and login"
          icon={Shield}
        />
      </div>

      <div className="mt-7 grid gap-4 lg:grid-cols-3">
        <QuickCard
          icon={Link2}
          title="Scan a URL"
          text="Check common suspicious address patterns."
          action="Open URL scanner"
          onClick={() => go('url')}
        />
        <QuickCard
          icon={Mail}
          title="Analyze an email"
          text="Look for phishing language and risky requests."
          action="Open email analyzer"
          onClick={() => go('email')}
        />
        <QuickCard
          icon={MonitorSmartphone}
          title="Review login activity"
          text="Compare a sample sign-in with normal behavior."
          action="Open login monitor"
          onClick={() => go('login')}
        />
      </div>

      <div className="panel mt-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Recent threat activity</h3>
            <p className="mt-1 text-xs text-slate-500">
              Latest saved analyses
            </p>
          </div>
          <button
            onClick={() => go('history')}
            className="text-xs font-semibold text-sky-300 hover:text-sky-200"
          >
            View history →
          </button>
        </div>
        <HistoryTable items={history.slice(0, 5)} />
      </div>
    </div>
  )
}

function QuickCard({ icon: Icon, title, text, action, onClick }) {
  return (
    <button
      onClick={onClick}
      className="panel text-left transition hover:-translate-y-0.5 hover:border-sky-500/40"
    >
      <div className="mb-4 inline-flex rounded-xl bg-sky-400/10 p-3 text-sky-300">
        <Icon size={21} />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 min-h-10 text-sm leading-5 text-slate-400">
        {text}
      </p>
      <p className="mt-4 text-xs font-semibold text-sky-300">
        {action} ↗
      </p>
    </button>
  )
}

function History({ items, refresh }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Threat history</h2>
          <p className="mt-1 text-sm text-slate-400">
            Previously submitted analyses stored in the local database.
          </p>
        </div>

        <button
          onClick={refresh}
          className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300"
        >
          Refresh
        </button>
      </div>

      <div className="panel mt-6">
        <HistoryTable items={items} />
      </div>
    </div>
  )
}

function HistoryTable({ items }) {
  if (!items?.length) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        No scans yet. Run a URL, email or login analysis to see results here.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead className="text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="pb-3">Type / subject</th>
            <th className="pb-3">Risk</th>
            <th className="pb-3">Score</th>
            <th className="pb-3">Date</th>
          </tr>
        </thead>

        <tbody>
          {items.map(x => (
            <tr key={x.id} className="border-t border-slate-800">
              <td className="py-3 pr-4">
                <span className="font-medium text-slate-200">
                  {x.scan_type}
                </span>
                <p className="mt-1 max-w-sm truncate text-xs text-slate-500">
                  {x.subject}
                </p>
              </td>

              <td className="py-3">
                <Risk level={x.risk_level} />
              </td>

              <td className="py-3 font-semibold tabular-nums">
                {x.risk_score}/100
              </td>

              <td className="py-3 text-xs text-slate-500">
                {x.created_at}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Risk({ level }) {
  const c = {
    Critical: 'text-rose-300 bg-rose-500/10',
    High: 'text-orange-300 bg-orange-500/10',
    Medium: 'text-amber-200 bg-amber-500/10',
    Low: 'text-emerald-300 bg-emerald-500/10'
  }

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        c[level] || c.Medium
      }`}
    >
      {level}
    </span>
  )
}

export default App
