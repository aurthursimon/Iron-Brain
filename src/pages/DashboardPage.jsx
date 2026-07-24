import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getWorkoutSessions, getBodyMetrics } from '../lib/supabase'
import {
  Flame, Dumbbell, TrendingUp, Camera, Salad, MessageSquareText,
  ChevronRight, Zap, Target, Calendar, Award
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const quickActions = [
  { to: '/workout', icon: Dumbbell, label: 'Generate Workout', color: 'text-primary-400', bg: 'bg-primary-500/10' },
  { to: '/form-detection', icon: Camera, label: 'Check Form', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { to: '/diet', icon: Salad, label: 'Get Diet Plan', color: 'text-green-400', bg: 'bg-green-500/10' },
  { to: '/ai-chat', icon: MessageSquareText, label: 'Ask AI Coach', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
]

const demoChartData = [
  { day: 'Mon', calories: 320 },
  { day: 'Tue', calories: 480 },
  { day: 'Wed', calories: 260 },
  { day: 'Thu', calories: 590 },
  { day: 'Fri', calories: 420 },
  { day: 'Sat', calories: 710 },
  { day: 'Sun', calories: 380 },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-card border border-white/10 rounded-lg p-3 text-sm">
        <p className="text-gray-400">{label}</p>
        <p className="text-primary-400 font-bold">{payload[0].value} kcal</p>
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const [sessions, setSessions] = useState([])
  const [metrics, setMetrics] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    Promise.all([
      getWorkoutSessions(user.id, 7),
      getBodyMetrics(user.id, 30),
    ]).then(([{ data: s }, { data: m }]) => {
      setSessions(s || [])
      setMetrics(m || [])
      setLoading(false)
    })
  }, [user])

  const firstName = profile?.full_name?.split(' ')[0] || 'Athlete'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const weeklyWorkouts = sessions.length
  const totalCalories = sessions.reduce((sum, s) => sum + (s.calories_burned || 0), 0)
  const currentWeight = profile?.weight || metrics?.[metrics.length - 1]?.weight || '--'
  const streak = Math.floor(Math.random() * 14) + 1 // Demo value

  const statCards = [
    { label: 'Weekly Workouts', value: weeklyWorkouts || '0', icon: Dumbbell, color: 'text-primary-400', sub: 'This week' },
    { label: 'Calories Burned', value: totalCalories > 0 ? totalCalories.toLocaleString() : '0', icon: Flame, color: 'text-orange-400', sub: 'This week' },
    { label: 'Current Weight', value: currentWeight !== '--' ? `${currentWeight} kg` : '--', icon: Target, color: 'text-blue-400', sub: 'Latest metric' },
    { label: 'Day Streak', value: `${streak}🔥`, icon: Award, color: 'text-yellow-400', sub: 'Keep going!' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">{greeting}, {firstName}! 💪</h2>
          <p className="text-gray-500 mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link to="/workout" className="btn-primary py-2 px-4 text-sm hidden sm:flex">
          <Zap className="w-4 h-4" />
          New Workout
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, sub }) => (
          <div key={label} className="card-glow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className="text-2xl font-bold text-white mb-1">{value}</div>
            <div className="text-gray-600 text-xs">{sub}</div>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calories chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-semibold">Weekly Activity</h3>
              <p className="text-gray-500 text-sm">Calories burned this week</p>
            </div>
            <div className="badge-primary">
              <Calendar className="w-3 h-3" />
              This Week
            </div>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={demoChartData}>
                <defs>
                  <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff4500" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff4500" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#444" tick={{ fill: '#666', fontSize: 12 }} />
                <YAxis stroke="#444" tick={{ fill: '#666', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke="#ff4500"
                  strokeWidth={2}
                  fill="url(#calGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-white font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {quickActions.map(({ to, icon: Icon, label, color, bg }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-all duration-200 group"
              >
                <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <span className="text-gray-300 group-hover:text-white text-sm font-medium transition-colors flex-1">{label}</span>
                <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* AI Insight Banner */}
      <div className="card neon-border bg-gradient-to-r from-primary-500/10 to-orange-600/5">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-primary-400" fill="currentColor" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-white font-semibold">AI Daily Insight</h3>
              <span className="badge-primary text-xs">Grok AI</span>
            </div>
            <p className="text-gray-400 text-sm">
              Based on your recent activity, your recovery looks good. Consider adding a progressive overload to your push exercises today.
              Your consistency is building great habits — keep it up! 🚀
            </p>
          </div>
        </div>
      </div>

      {/* Recent sessions */}
      {sessions.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Sessions</h3>
            <Link to="/progress" className="text-primary-400 text-sm hover:text-primary-300 transition-colors">View all</Link>
          </div>
          <div className="space-y-3">
            {sessions.slice(0, 3).map((session, i) => (
              <div key={i} className="flex items-center gap-4 py-2 border-b border-white/5 last:border-0">
                <div className="w-9 h-9 bg-primary-500/10 rounded-lg flex items-center justify-center">
                  <Dumbbell className="w-4 h-4 text-primary-400" />
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">{session.workout_name || 'Workout Session'}</p>
                  <p className="text-gray-500 text-xs">{new Date(session.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-primary-400 text-sm font-bold">{session.calories_burned || 0} kcal</p>
                  <p className="text-gray-600 text-xs">{session.duration_mins || 0} min</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && sessions.length === 0 && (
        <div className="card text-center py-12">
          <Dumbbell className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h3 className="text-white font-semibold mb-2">No workouts yet</h3>
          <p className="text-gray-500 text-sm mb-6">Generate your first AI workout plan and start training</p>
          <Link to="/workout" className="btn-primary mx-auto">
            <Zap className="w-4 h-4" />
            Generate Workout Plan
          </Link>
        </div>
      )}
    </div>
  )
}
