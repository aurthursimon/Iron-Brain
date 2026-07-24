import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { generateWorkoutPlan } from '../lib/grok'
import { saveWorkoutPlan } from '../lib/supabase'
import {
  Dumbbell, Zap, Loader2, ChevronDown, ChevronUp,
  Clock, Flame, Target, Check, Save, AlertCircle, TrendingUp
} from 'lucide-react'

const fitnessGoals = ['Weight Loss', 'Muscle Gain', 'Strength', 'Endurance', 'Flexibility', 'Overall Fitness']
const fitnessLevels = ['Beginner', 'Intermediate', 'Advanced', 'Athlete']
const equipmentOptions = ['No Equipment (Bodyweight)', 'Dumbbells Only', 'Full Gym', 'Resistance Bands', 'Home Gym']
const dayOptions = [3, 4, 5, 6]

const muscleGroupColors = {
  chest: 'bg-red-500/20 text-red-400',
  back: 'bg-blue-500/20 text-blue-400',
  shoulders: 'bg-purple-500/20 text-purple-400',
  arms: 'bg-yellow-500/20 text-yellow-400',
  biceps: 'bg-yellow-500/20 text-yellow-400',
  triceps: 'bg-orange-500/20 text-orange-400',
  legs: 'bg-green-500/20 text-green-400',
  glutes: 'bg-pink-500/20 text-pink-400',
  core: 'bg-cyan-500/20 text-cyan-400',
  cardio: 'bg-primary-500/20 text-primary-400',
}

const getMuscleColor = (group) => {
  const key = (group || '').toLowerCase()
  for (const [k, v] of Object.entries(muscleGroupColors)) {
    if (key.includes(k)) return v
  }
  return 'bg-gray-500/20 text-gray-400'
}

export default function WorkoutPage() {
  const { user, profile } = useAuth()
  const [form, setForm] = useState({
    age: profile?.age || '',
    weight: profile?.weight || '',
    height: profile?.height || '',
    fitnessGoal: 'Muscle Gain',
    fitnessLevel: 'Intermediate',
    availableDays: 4,
    equipment: 'Full Gym',
  })
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [expandedDay, setExpandedDay] = useState(0)

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleGenerate = async () => {
    if (!form.age || !form.weight || !form.height) {
      setError('Please fill in your age, weight, and height.')
      return
    }
    setError('')
    setLoading(true)
    setPlan(null)
    setSaved(false)

    const { plan: generated, error: err } = await generateWorkoutPlan(form)
    if (err) setError(err)
    else { setPlan(generated); setExpandedDay(0) }
    setLoading(false)
  }

  const handleSave = async () => {
    if (!plan || !user) return
    const { error: err } = await saveWorkoutPlan(user.id, {
      name: plan.planName,
      data: plan,
      fitness_goal: form.fitnessGoal,
      fitness_level: form.fitnessLevel,
    })
    if (!err) setSaved(true)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Form */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-primary-400" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">Generate AI Workout Plan</h2>
            <p className="text-gray-500 text-sm">Powered by Grok AI — personalized for your goals</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Age</label>
            <input type="number" value={form.age} onChange={e => update('age', e.target.value)}
              placeholder="25" className="input-field" min="13" max="80" />
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Weight (kg)</label>
            <input type="number" value={form.weight} onChange={e => update('weight', e.target.value)}
              placeholder="75" className="input-field" />
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Height (cm)</label>
            <input type="number" value={form.height} onChange={e => update('height', e.target.value)}
              placeholder="175" className="input-field" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Fitness Goal</label>
            <select value={form.fitnessGoal} onChange={e => update('fitnessGoal', e.target.value)} className="input-field">
              {fitnessGoals.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Fitness Level</label>
            <select value={form.fitnessLevel} onChange={e => update('fitnessLevel', e.target.value)} className="input-field">
              {fitnessLevels.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Days per Week</label>
            <div className="flex gap-2">
              {dayOptions.map(d => (
                <button key={d} onClick={() => update('availableDays', d)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-all
                    ${form.availableDays === d ? 'bg-primary-500 border-primary-500 text-white' : 'border-white/10 text-gray-400 hover:border-primary-500/50'}`}
                >{d}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Equipment</label>
            <select value={form.equipment} onChange={e => update('equipment', e.target.value)} className="input-field">
              {equipmentOptions.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full justify-center py-3.5 disabled:opacity-60">
          {loading ? (
            <><Loader2 className="w-5 h-5 spinner" /> Generating with Grok AI...</>
          ) : (
            <><Zap className="w-5 h-5" /> Generate My Workout Plan</>
          )}
        </button>
      </div>

      {/* Results */}
      {plan && (
        <div className="animate-slide-up space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white font-bold text-xl">{plan.planName}</h2>
              <p className="text-gray-500 text-sm">{plan.weeklySchedule?.length}-day plan • {form.fitnessGoal}</p>
            </div>
            <button onClick={handleSave} disabled={saved}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${saved ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'btn-secondary py-2'}`}
            >
              {saved ? <><Check className="w-4 h-4" /> Saved!</> : <><Save className="w-4 h-4" /> Save Plan</>}
            </button>
          </div>

          {/* Weekly goals */}
          {plan.weeklyGoals?.length > 0 && (
            <div className="card bg-primary-500/5 border-primary-500/20">
              <h3 className="text-primary-400 font-semibold text-sm mb-3 flex items-center gap-2">
                <Target className="w-4 h-4" /> Weekly Goals
              </h3>
              <div className="space-y-1.5">
                {plan.weeklyGoals.map((goal, i) => (
                  <div key={i} className="flex items-start gap-2 text-gray-300 text-sm">
                    <Check className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                    {goal}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Day accordion */}
          <div className="space-y-3">
            {plan.weeklySchedule?.map((dayPlan, i) => (
              <div key={i} className="card">
                <button
                  onClick={() => setExpandedDay(expandedDay === i ? -1 : i)}
                  className="w-full flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center">
                      <span className="text-primary-400 font-bold text-sm">{dayPlan.day?.slice(0, 3).toUpperCase()}</span>
                    </div>
                    <div className="text-left">
                      <p className="text-white font-semibold">{dayPlan.day}</p>
                      <p className="text-gray-500 text-sm">{dayPlan.focus}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1 text-gray-500">
                        <Clock className="w-3.5 h-3.5" /> {dayPlan.estimatedDuration}
                      </span>
                      <span className="flex items-center gap-1 text-orange-400">
                        <Flame className="w-3.5 h-3.5" /> {dayPlan.caloriesBurn} kcal
                      </span>
                    </div>
                    {expandedDay === i ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </div>
                </button>

                {expandedDay === i && (
                  <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                    {dayPlan.exercises?.map((ex, j) => (
                      <div key={j} className="flex gap-4 p-3 bg-white/3 rounded-lg">
                        <div className="w-8 h-8 bg-primary-500/20 rounded-lg flex items-center justify-center flex-shrink-0 text-primary-400 font-bold text-sm">
                          {j + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-white font-semibold text-sm">{ex.name}</span>
                            <span className={`badge text-xs ${getMuscleColor(ex.muscleGroup)}`}>{ex.muscleGroup}</span>
                          </div>
                          <div className="flex gap-4 text-xs text-gray-500 mb-1">
                            <span><span className="text-white font-medium">{ex.sets}</span> sets</span>
                            <span><span className="text-white font-medium">{ex.reps}</span> reps</span>
                            <span>Rest <span className="text-white font-medium">{ex.rest}</span></span>
                          </div>
                          {ex.tips && <p className="text-gray-600 text-xs italic">💡 {ex.tips}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {plan.progressionTips && (
            <div className="card bg-blue-500/5 border border-blue-500/20">
              <h3 className="text-blue-400 font-semibold text-sm mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Progression Tips
              </h3>
              <p className="text-gray-300 text-sm">{plan.progressionTips}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
