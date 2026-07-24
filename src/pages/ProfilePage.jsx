import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { upsertProfile } from '../lib/supabase'
import { User, Save, Check, Loader2, Zap, Target, Scale, Ruler, Calendar } from 'lucide-react'

const fitnessGoals = ['Weight Loss', 'Muscle Gain', 'Strength', 'Endurance', 'Flexibility', 'Overall Fitness']
const fitnessLevels = ['Beginner', 'Intermediate', 'Advanced', 'Athlete']
const genders = ['Male', 'Female', 'Non-binary', 'Prefer not to say']

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    full_name: '',
    age: '',
    weight: '',
    height: '',
    gender: 'Male',
    fitness_goal: 'Muscle Gain',
    fitness_level: 'Intermediate',
    bio: '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        age: profile.age || '',
        weight: profile.weight || '',
        height: profile.height || '',
        gender: profile.gender || 'Male',
        fitness_goal: profile.fitness_goal || 'Muscle Gain',
        fitness_level: profile.fitness_level || 'Intermediate',
        bio: profile.bio || '',
      })
    } else if (user) {
      setForm(f => ({ ...f, full_name: user.user_metadata?.full_name || '' }))
    }
  }, [profile, user])

  const update = (k, v) => { setForm(f => ({ ...f, [k]: v })); setSaved(false) }

  const handleSave = async () => {
    if (!form.full_name) { setError('Please enter your name.'); return }
    setError('')
    setSaving(true)

    const { error: err } = await upsertProfile({
      id: user.id,
      ...form,
      age: form.age ? parseInt(form.age) : null,
      weight: form.weight ? parseFloat(form.weight) : null,
      height: form.height ? parseFloat(form.height) : null,
      updated_at: new Date().toISOString(),
    })

    if (err) setError(err.message)
    else { setSaved(true); refreshProfile() }
    setSaving(false)
  }

  const bmi = form.weight && form.height
    ? (form.weight / ((form.height / 100) ** 2)).toFixed(1)
    : null

  const bmiCategory = bmi
    ? bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'
    : null

  const bmiColor = bmi
    ? bmi < 18.5 ? 'text-blue-400' : bmi < 25 ? 'text-green-400' : bmi < 30 ? 'text-yellow-400' : 'text-red-400'
    : 'text-gray-500'

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Profile header */}
      <div className="card flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-orange-600 flex items-center justify-center text-white font-bold text-3xl flex-shrink-0">
          {(form.full_name || user?.email || 'U')[0].toUpperCase()}
        </div>
        <div>
          <h2 className="text-white font-bold text-xl">{form.full_name || 'Your Profile'}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="badge-primary">{form.fitness_level || 'Beginner'}</span>
            <span className="badge bg-white/10 text-gray-300">{form.fitness_goal || 'No Goal Set'}</span>
          </div>
        </div>
      </div>

      {/* BMI Card */}
      {bmi && (
        <div className="card bg-surface-light">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Body Mass Index (BMI)</p>
              <div className={`text-4xl font-bold ${bmiColor}`}>{bmi}</div>
              <p className={`text-sm font-medium mt-1 ${bmiColor}`}>{bmiCategory}</p>
            </div>
            <div className="text-right text-xs text-gray-500 space-y-1">
              <p>Underweight: &lt;18.5</p>
              <p>Normal: 18.5–24.9</p>
              <p>Overweight: 25–29.9</p>
              <p>Obese: ≥30</p>
            </div>
          </div>
          <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-700 ${bmiColor.replace('text-', 'bg-')}`}
              style={{ width: `${Math.min((bmi / 40) * 100, 100)}%` }} />
          </div>
        </div>
      )}

      {/* Form */}
      <div className="card">
        <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
          <User className="w-5 h-5 text-primary-400" /> Personal Information
        </h3>

        <div className="space-y-4">
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Full Name</label>
            <input type="text" value={form.full_name} onChange={e => update('full_name', e.target.value)}
              placeholder="Your full name" className="input-field" />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="text-gray-400 text-sm font-medium block mb-2">
                <Calendar className="w-3.5 h-3.5 inline mr-1" />Age
              </label>
              <input type="number" value={form.age} onChange={e => update('age', e.target.value)}
                placeholder="25" className="input-field" min="13" max="100" />
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium block mb-2">
                <Scale className="w-3.5 h-3.5 inline mr-1" />Weight (kg)
              </label>
              <input type="number" step="0.1" value={form.weight} onChange={e => update('weight', e.target.value)}
                placeholder="75" className="input-field" />
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium block mb-2">
                <Ruler className="w-3.5 h-3.5 inline mr-1" />Height (cm)
              </label>
              <input type="number" value={form.height} onChange={e => update('height', e.target.value)}
                placeholder="175" className="input-field" />
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Gender</label>
            <select value={form.gender} onChange={e => update('gender', e.target.value)} className="input-field">
              {genders.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
          <Target className="w-5 h-5 text-primary-400" /> Fitness Profile
        </h3>

        <div className="space-y-4">
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Primary Fitness Goal</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {fitnessGoals.map(g => (
                <button key={g} onClick={() => update('fitness_goal', g)}
                  className={`py-2.5 px-3 rounded-lg text-sm font-medium border transition-all text-left
                    ${form.fitness_goal === g ? 'bg-primary-500/20 text-primary-400 border-primary-500/40' : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-gray-300'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Fitness Level</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {fitnessLevels.map(l => (
                <button key={l} onClick={() => update('fitness_level', l)}
                  className={`py-2.5 px-3 rounded-lg text-sm font-medium border transition-all
                    ${form.fitness_level === l ? 'bg-primary-500/20 text-primary-400 border-primary-500/40' : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-gray-300'}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Bio / Notes</label>
            <textarea value={form.bio} onChange={e => update('bio', e.target.value)}
              placeholder="Any notes about your fitness journey, injuries, preferences..."
              className="input-field min-h-[80px] resize-none"
              rows={3}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg">
          {error}
        </div>
      )}

      <button onClick={handleSave} disabled={saving}
        className="btn-primary w-full justify-center py-3.5 disabled:opacity-60"
      >
        {saving ? (
          <><Loader2 className="w-5 h-5 spinner" /> Saving...</>
        ) : saved ? (
          <><Check className="w-5 h-5" /> Profile Saved!</>
        ) : (
          <><Save className="w-5 h-5" /> Save Profile</>
        )}
      </button>

      <div className="text-center pb-4">
        <div className="flex items-center justify-center gap-2 text-gray-600 text-xs">
          <Zap className="w-3 h-3 text-primary-500" />
          Your profile data is stored securely in Supabase and used to personalize AI recommendations.
        </div>
      </div>
    </div>
  )
}
