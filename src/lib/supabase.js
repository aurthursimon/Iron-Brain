import { createClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const isValidUrl = (s) => { try { return Boolean(new URL(s)) } catch { return false } }
const supabaseUrl = isValidUrl(rawUrl) ? rawUrl : 'https://placeholder.supabase.co'
const supabaseAnonKey = (rawKey && rawKey.length > 20) ? rawKey : 'placeholder-key'

if (!isValidUrl(rawUrl) || !rawKey || rawKey.length <= 20) {
  console.warn('Supabase env vars not configured. Running in demo mode — auth and data will not persist.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helpers
export const signUp = async (email, password, fullName) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  })
  return { data, error }
}

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const getUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Profile helpers
export const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return { data, error }
}

export const upsertProfile = async (profile) => {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profile)
    .select()
  return { data, error }
}

// Workout helpers
export const saveWorkoutPlan = async (userId, plan) => {
  const { data, error } = await supabase
    .from('workout_plans')
    .insert({ user_id: userId, ...plan })
    .select()
  return { data, error }
}

export const getWorkoutPlans = async (userId) => {
  const { data, error } = await supabase
    .from('workout_plans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const logWorkoutSession = async (session) => {
  const { data, error } = await supabase
    .from('workout_sessions')
    .insert(session)
    .select()
  return { data, error }
}

export const getWorkoutSessions = async (userId, limit = 30) => {
  const { data, error } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

// Diet helpers
export const saveDietPlan = async (userId, plan) => {
  const { data, error } = await supabase
    .from('diet_plans')
    .insert({ user_id: userId, ...plan })
    .select()
  return { data, error }
}

export const getDietPlans = async (userId) => {
  const { data, error } = await supabase
    .from('diet_plans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(5)
  return { data, error }
}

// Progress helpers
export const saveBodyMetrics = async (metrics) => {
  const { data, error } = await supabase
    .from('body_metrics')
    .insert(metrics)
    .select()
  return { data, error }
}

export const getBodyMetrics = async (userId, limit = 30) => {
  const { data, error } = await supabase
    .from('body_metrics')
    .select('*')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: true })
    .limit(limit)
  return { data, error }
}
