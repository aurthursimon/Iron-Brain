import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getBodyMetrics, getWorkoutSessions, saveBodyMetrics } from '../lib/supabase'
import { analyzeProgress } from '../lib/grok'
import {
  TrendingUp, Plus, Scale, Ruler, Activity, Zap, Loader2, Brain
} from 'lucide-react'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'

const demoMetrics = [
  { recorded_at: '2026-05-01', weight: 82, body_fat: 18 },
  { recorded_at: '2026-05-08', weight: 81.5, body_fat: 17.8 },
  { recorded_at: '2026-05-15', weight: 80.8, body_fat: 17.5 },
  { recorded_at: '2026-05-22', weight: 80.2, body_fat: 17.1 },
  { recorded_at: '2026-05-29', weight: 79.5, body_fat: 16.8 },
  { recorded_at: '2026-06-05', weight: 78.9, body_fat: 16.5 },
  { recorded_at: '2026-06-12', weight: 78.2, body_fat: 16.2 },
  { recorded_at: '2026-06-19', weight: 77.5, body_fat: 15.9 },
]

const demoSessions = [
  { day: 'Week 1', sessions: 3, calories: 980 },
  { day: 'Week 2', sessions: 4, calories: 1240 },
  { day: 'Week 3', sessions: 3, calories: 1050 },
  { day: 'Week 4', sessions: 5, calories: 1580 },
  { day: 'Week 5', sessions: 4, calories: 1320 },
  { day: 'Week 6', sessions: 5, calories: 1650 },
  { day: 'Week 7', sessions: 6, calories: 1900 },
]

const ChartTooltip = ({ active, payload, label, unit = '' }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-card border border-white/10 rounded-lg p-3 text-sm">
        <p className="text-gray-400 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-bold">{p.value}{unit}</p>
        ))}
      </div>
    )
  }
  return null
}

export default function ProgressPage() {
  const { user } = useAuth()
  const [metrics, setMetrics] = useState(demoMetrics)
  const [sessions, setSessions] = useState(demoSessions)
  const [analysis, setAnalysis] = useState(null)
  const [analyzeLoading, setAnalyzeLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newMetric, setNewMetric] = useState({ weight: '', body_fat: '', chest: '', waist: '', hips: '' })
  const [saving, setSaving] = useState(false)

  const latest = metrics[metrics.length - 1]
  const oldest = metrics[0]
  const weightChange = latest && oldest ? (latest.weight - oldest.weight).toFixed(1) : 0
  const fatChange = latest && oldest ? (latest.body_fat - oldest.body_fat).toFixed(1) : 0

  const handleAddMetric = async () => {
    if (!newMetric.weight) return
    setSaving(true)
    const metric = {
      user_id: user?.id,
      weight: parseFloat(newMetric.weight),
      body_fat: parseFloat(newMetric.body_fat) || null,
      chest: parseFloat(newMetric.chest) || null,
      waist: parseFloat(newMetric.waist) || null,
      hips: parseFloat(newMetric.hips) || null,
      recorded_at: new Date().toISOString(),
    }
    await saveBodyMetrics(metric)
    setMetrics(m => [...m, { ...metric, recorded_at: new Date().toLocaleDateString() }])
    setNewMetric({ weight: '', body_fat: '', chest: '', waist: '', hips: '' })
    setShowAddForm(false)
    setSaving(false)
  }

  const handleAnalyze = async () => {
    setAnalyzeLoading(true)
    const { analysis: a } = await analyzeProgress(metrics, sessions)
    setAnalysis(a)
    setAnalyzeLoading(false)
  }

  const statCards = [
    { label: 'Current Weight', value: `${latest?.weight ?? '--'} kg`, icon: Scale, color: 'text-blue-400', change: weightChange, positive: weightChange < 0 },
    { label: 'Body Fat', value: `${latest?.body_fat ?? '--'}%`, icon: Activity, color: 'text-yellow-400', change: fatChange, positive: fatChange < 0 },
    { label: 'Total Workouts', value: demoSessions.reduce((s, d) => s + d.sessions, 0), icon: TrendingUp, color: 'text-primary-400', change: null },
    { label: 'Calories Burned', value: `${(demoSessions.reduce((s, d) => s + d.calories, 0) / 1000).toFixed(1)}k`, icon: Activity, color: 'text-orange-400', change: null },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">Progress Tracker</h2>
            <p className="text-gray-500 text-sm">Visualize your fitness journey</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleAnalyze} disabled={analyzeLoading}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg text-sm font-medium hover:bg-purple-500/30 transition-all disabled:opacity-60"
          >
            {analyzeLoading ? <Loader2 className="w-4 h-4 spinner" /> : <Brain className="w-4 h-4" />}
            AI Analysis
          </button>
          <button onClick={() => setShowAddForm(s => !s)}
            className="flex items-center gap-2 px-4 py-2 btn-primary text-sm py-2"
          >
            <Plus className="w-4 h-4" /> Log Metrics
          </button>
        </div>
      </div>

      {/* Add metric form */}
      {showAddForm && (
        <div className="card animate-slide-up">
          <h3 className="text-white font-semibold mb-4">Log Today's Metrics</h3>
          <div className="grid sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Weight (kg) *</label>
              <input type="number" step="0.1" value={newMetric.weight} onChange={e => setNewMetric(m => ({ ...m, weight: e.target.value }))}
                placeholder="75.0" className="input-field text-sm py-2" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Body Fat (%)</label>
              <input type="number" step="0.1" value={newMetric.body_fat} onChange={e => setNewMetric(m => ({ ...m, body_fat: e.target.value }))}
                placeholder="18.0" className="input-field text-sm py-2" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Chest (cm)</label>
              <input type="number" value={newMetric.chest} onChange={e => setNewMetric(m => ({ ...m, chest: e.target.value }))}
                placeholder="100" className="input-field text-sm py-2" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Waist (cm)</label>
              <input type="number" value={newMetric.waist} onChange={e => setNewMetric(m => ({ ...m, waist: e.target.value }))}
                placeholder="80" className="input-field text-sm py-2" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Hips (cm)</label>
              <input type="number" value={newMetric.hips} onChange={e => setNewMetric(m => ({ ...m, hips: e.target.value }))}
                placeholder="95" className="input-field text-sm py-2" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleAddMetric} disabled={saving || !newMetric.weight}
              className="btn-primary py-2 text-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 spinner" /> : <Plus className="w-4 h-4" />}
              Save Metrics
            </button>
            <button onClick={() => setShowAddForm(false)} className="btn-ghost text-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, change, positive }) => (
          <div key={label} className="card-glow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-500 text-xs uppercase tracking-wider">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className="text-2xl font-bold text-white mb-1">{value}</div>
            {change !== null && (
              <div className={`text-xs font-medium ${parseFloat(change) === 0 ? 'text-gray-500' : positive ? 'text-green-400' : 'text-red-400'}`}>
                {parseFloat(change) > 0 ? '+' : ''}{change} {positive ? '↓' : '↑'} vs start
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weight chart */}
        <div className="card">
          <h3 className="text-white font-semibold mb-1">Weight Progress</h3>
          <p className="text-gray-500 text-xs mb-4">kg over time</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics}>
                <defs>
                  <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1a1a2e" vertical={false} />
                <XAxis dataKey="recorded_at" stroke="#333" tick={{ fill: '#555', fontSize: 10 }}
                  tickFormatter={v => new Date(v).toLocaleDateString('en', { month: 'short', day: 'numeric' })} />
                <YAxis stroke="#333" tick={{ fill: '#555', fontSize: 10 }} domain={['auto', 'auto']} />
                <Tooltip content={<ChartTooltip unit=" kg" />} />
                <Area type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={2} fill="url(#weightGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Body fat chart */}
        <div className="card">
          <h3 className="text-white font-semibold mb-1">Body Fat %</h3>
          <p className="text-gray-500 text-xs mb-4">percentage over time</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics}>
                <CartesianGrid stroke="#1a1a2e" vertical={false} />
                <XAxis dataKey="recorded_at" stroke="#333" tick={{ fill: '#555', fontSize: 10 }}
                  tickFormatter={v => new Date(v).toLocaleDateString('en', { month: 'short', day: 'numeric' })} />
                <YAxis stroke="#333" tick={{ fill: '#555', fontSize: 10 }} domain={['auto', 'auto']} />
                <Tooltip content={<ChartTooltip unit="%" />} />
                <Line type="monotone" dataKey="body_fat" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly sessions */}
        <div className="card">
          <h3 className="text-white font-semibold mb-1">Weekly Workouts</h3>
          <p className="text-gray-500 text-xs mb-4">sessions per week</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessions}>
                <CartesianGrid stroke="#1a1a2e" vertical={false} />
                <XAxis dataKey="day" stroke="#333" tick={{ fill: '#555', fontSize: 10 }} />
                <YAxis stroke="#333" tick={{ fill: '#555', fontSize: 10 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="sessions" fill="#ff4500" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly calories */}
        <div className="card">
          <h3 className="text-white font-semibold mb-1">Calories Burned</h3>
          <p className="text-gray-500 text-xs mb-4">kcal per week</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessions}>
                <CartesianGrid stroke="#1a1a2e" vertical={false} />
                <XAxis dataKey="day" stroke="#333" tick={{ fill: '#555', fontSize: 10 }} />
                <YAxis stroke="#333" tick={{ fill: '#555', fontSize: 10 }} />
                <Tooltip content={<ChartTooltip unit=" kcal" />} />
                <Bar dataKey="calories" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Analysis */}
      {analysis && (
        <div className="card animate-slide-up">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-purple-400" fill="currentColor" />
            </div>
            <div>
              <h3 className="text-white font-semibold">AI Progress Analysis</h3>
              <p className="text-gray-500 text-xs">Generated by Grok AI</p>
            </div>
          </div>

          <p className="text-gray-300 text-sm mb-4">{analysis.summary}</p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <h4 className="text-green-400 text-xs font-semibold mb-2 uppercase tracking-wider">Improvements</h4>
              <div className="space-y-1.5">
                {analysis.improvements?.map((item, i) => (
                  <p key={i} className="text-gray-300 text-sm flex items-start gap-2">
                    <span className="text-green-400 mt-0.5">✓</span> {item}
                  </p>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-yellow-400 text-xs font-semibold mb-2 uppercase tracking-wider">Areas to Improve</h4>
              <div className="space-y-1.5">
                {analysis.areasToImprove?.map((item, i) => (
                  <p key={i} className="text-gray-300 text-sm flex items-start gap-2">
                    <span className="text-yellow-400 mt-0.5">→</span> {item}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {analysis.motivationalMessage && (
            <div className="mt-4 p-3 bg-primary-500/10 border border-primary-500/20 rounded-lg">
              <p className="text-primary-300 text-sm italic">💪 {analysis.motivationalMessage}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
