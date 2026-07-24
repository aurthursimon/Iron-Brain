import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { generateDietPlan } from '../lib/grok'
import { saveDietPlan } from '../lib/supabase'
import { Salad, Zap, Loader2, Save, Check, AlertCircle, Droplets, Pill, Utensils } from 'lucide-react'

const goals = ['Weight Loss', 'Muscle Gain', 'Maintenance', 'Endurance', 'Lean Bulk']
const dietPrefs = ['No Preference', 'Vegetarian', 'Vegan', 'Keto', 'Paleo', 'Mediterranean']

const macroColors = {
  Protein: { bar: 'bg-blue-500', text: 'text-blue-400' },
  Carbs: { bar: 'bg-yellow-500', text: 'text-yellow-400' },
  Fats: { bar: 'bg-green-500', text: 'text-green-400' },
}

export default function DietPage() {
  const { user, profile } = useAuth()
  const [form, setForm] = useState({
    age: profile?.age || '',
    weight: profile?.weight || '',
    height: profile?.height || '',
    fitnessGoal: 'Muscle Gain',
    dietaryPreference: 'No Preference',
    allergies: '',
    mealsPerDay: 4,
  })
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const totalMacros = plan ? plan.macros.protein + plan.macros.carbs + plan.macros.fats : 0

  const handleGenerate = async () => {
    if (!form.age || !form.weight || !form.height) {
      setError('Please fill in age, weight, and height.')
      return
    }
    setError('')
    setLoading(true)
    setPlan(null)
    setSaved(false)

    const { plan: generated, error: err } = await generateDietPlan(form)
    if (err) setError(err)
    else setPlan(generated)
    setLoading(false)
  }

  const handleSave = async () => {
    if (!plan || !user) return
    const { error: err } = await saveDietPlan(user.id, { data: plan, goal: form.fitnessGoal })
    if (!err) setSaved(true)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
            <Salad className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">AI Diet Plan Generator</h2>
            <p className="text-gray-500 text-sm">Personalized nutrition powered by Grok AI</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Age</label>
            <input type="number" value={form.age} onChange={e => update('age', e.target.value)} placeholder="25" className="input-field" />
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Weight (kg)</label>
            <input type="number" value={form.weight} onChange={e => update('weight', e.target.value)} placeholder="75" className="input-field" />
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Height (cm)</label>
            <input type="number" value={form.height} onChange={e => update('height', e.target.value)} placeholder="175" className="input-field" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Fitness Goal</label>
            <select value={form.fitnessGoal} onChange={e => update('fitnessGoal', e.target.value)} className="input-field">
              {goals.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Dietary Preference</label>
            <select value={form.dietaryPreference} onChange={e => update('dietaryPreference', e.target.value)} className="input-field">
              {dietPrefs.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Allergies / Restrictions</label>
            <input type="text" value={form.allergies} onChange={e => update('allergies', e.target.value)} placeholder="e.g. nuts, dairy, gluten" className="input-field" />
          </div>
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Meals Per Day</label>
            <div className="flex gap-2">
              {[3, 4, 5, 6].map(n => (
                <button key={n} onClick={() => update('mealsPerDay', n)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-all
                    ${form.mealsPerDay === n ? 'bg-green-500 border-green-500 text-white' : 'border-white/10 text-gray-400 hover:border-green-500/50'}`}
                >{n}</button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        <button onClick={handleGenerate} disabled={loading} className="w-full flex items-center justify-center gap-2 py-3.5 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-all disabled:opacity-60">
          {loading ? <><Loader2 className="w-5 h-5 spinner" /> Generating with Grok AI...</> : <><Zap className="w-5 h-5" /> Generate My Diet Plan</>}
        </button>
      </div>

      {plan && (
        <div className="animate-slide-up space-y-4">
          {/* Macros overview */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-white font-bold text-lg">Daily Nutrition Plan</h3>
                <p className="text-gray-500 text-sm">{form.fitnessGoal} • {form.dietaryPreference}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">{plan.dailyCalories?.toLocaleString()}</div>
                  <div className="text-gray-500 text-xs">kcal / day</div>
                </div>
                <button onClick={handleSave} disabled={saved}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                    ${saved ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  {saved ? <><Check className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save</>}
                </button>
              </div>
            </div>

            {/* Macro bars */}
            {plan.macros && (
              <div className="space-y-3">
                {[
                  { label: 'Protein', value: plan.macros.protein, unit: 'g', ...macroColors.Protein },
                  { label: 'Carbs', value: plan.macros.carbs, unit: 'g', ...macroColors.Carbs },
                  { label: 'Fats', value: plan.macros.fats, unit: 'g', ...macroColors.Fats },
                ].map(({ label, value, unit, bar, text }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-medium ${text}`}>{label}</span>
                      <span className="text-white text-sm font-bold">{value}{unit}</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${bar} rounded-full transition-all duration-700`}
                        style={{ width: `${totalMacros > 0 ? (value / totalMacros) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Meals */}
          <div className="space-y-3">
            {plan.meals?.map((meal, i) => (
              <div key={i} className="card">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <Utensils className="w-4 h-4 text-green-400" />
                    </div>
                    <div>
                      <p className="text-white font-semibold">{meal.mealName}</p>
                      <p className="text-gray-500 text-xs">{meal.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{meal.totalCalories} kcal</p>
                    <p className="text-blue-400 text-xs">{meal.totalProtein}g protein</p>
                  </div>
                </div>
                <div className="space-y-1.5 pl-12">
                  {meal.foods?.map((food, j) => (
                    <div key={j} className="flex items-center justify-between text-sm">
                      <span className="text-gray-300">{food.item}</span>
                      <div className="flex items-center gap-4 text-gray-600">
                        <span className="text-gray-500">{food.amount}</span>
                        <span className="text-gray-400">{food.calories} kcal</span>
                        <span className="text-blue-400 text-xs">{food.protein}g P</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Hydration & Supplements */}
          <div className="grid sm:grid-cols-2 gap-4">
            {plan.hydration && (
              <div className="card bg-blue-500/5 border border-blue-500/20">
                <h3 className="text-blue-400 font-semibold text-sm mb-2 flex items-center gap-2">
                  <Droplets className="w-4 h-4" /> Hydration
                </h3>
                <p className="text-gray-300 text-sm">{plan.hydration}</p>
              </div>
            )}
            {plan.supplements?.length > 0 && (
              <div className="card bg-purple-500/5 border border-purple-500/20">
                <h3 className="text-purple-400 font-semibold text-sm mb-2 flex items-center gap-2">
                  <Pill className="w-4 h-4" /> Supplements
                </h3>
                <div className="space-y-1">
                  {plan.supplements.map((s, i) => (
                    <p key={i} className="text-gray-300 text-sm flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-purple-400 rounded-full flex-shrink-0" /> {s}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {plan.tips?.length > 0 && (
            <div className="card bg-yellow-500/5 border border-yellow-500/20">
              <h3 className="text-yellow-400 font-semibold text-sm mb-3">Nutrition Tips</h3>
              <div className="space-y-2">
                {plan.tips.map((tip, i) => (
                  <p key={i} className="text-gray-300 text-sm flex items-start gap-2">
                    <span className="text-yellow-400 mt-0.5">💡</span> {tip}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
