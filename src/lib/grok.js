import OpenAI from 'openai'

const apiKey = import.meta.env.VITE_GROK_API_KEY

const client = apiKey
  ? new OpenAI({ apiKey, baseURL: 'https://api.x.ai/v1', dangerouslyAllowBrowser: true })
  : null

const GROK_MODEL = 'grok-3-mini'

// Generic chat completion
export const grokChat = async (messages, options = {}) => {
  if (!client) return { content: null, error: 'Grok API key not configured. Add VITE_GROK_API_KEY to .env' }
  try {
    const response = await client.chat.completions.create({
      model: GROK_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 2048,
      ...options,
    })
    return { content: response.choices[0].message.content, error: null }
  } catch (err) {
    return { content: null, error: err.message }
  }
}

// Generate personalized workout plan
export const generateWorkoutPlan = async (userProfile) => {
  const { age, weight, height, fitnessGoal, fitnessLevel, availableDays, equipment } = userProfile

  const prompt = `You are IronBrain AI, an elite fitness coach. Generate a detailed ${availableDays}-day weekly workout plan.

User Profile:
- Age: ${age} years
- Weight: ${weight} kg
- Height: ${height} cm
- Fitness Goal: ${fitnessGoal}
- Fitness Level: ${fitnessLevel}
- Available Days: ${availableDays} days/week
- Equipment: ${equipment}

Return a JSON object with this exact structure:
{
  "planName": "string",
  "weeklySchedule": [
    {
      "day": "Monday",
      "focus": "string",
      "exercises": [
        {
          "name": "string",
          "sets": number,
          "reps": "string",
          "rest": "string",
          "tips": "string",
          "muscleGroup": "string"
        }
      ],
      "estimatedDuration": "string",
      "caloriesBurn": number
    }
  ],
  "weeklyGoals": ["string"],
  "progressionTips": "string"
}

Only return valid JSON, no markdown.`

  const { content, error } = await grokChat([{ role: 'user', content: prompt }])
  if (error) return { plan: null, error }

  try {
    const plan = JSON.parse(content)
    return { plan, error: null }
  } catch {
    return { plan: null, error: 'Failed to parse workout plan from AI response' }
  }
}

// Generate diet plan
export const generateDietPlan = async (userProfile) => {
  const { age, weight, height, fitnessGoal, dietaryPreference, allergies, mealsPerDay } = userProfile

  const bmi = (weight / ((height / 100) ** 2)).toFixed(1)
  const tdee = Math.round(10 * weight + 6.25 * height - 5 * age + (fitnessGoal === 'weight loss' ? -500 : fitnessGoal === 'muscle gain' ? 500 : 0))

  const prompt = `You are IronBrain AI, an expert sports nutritionist. Create a personalized daily meal plan.

User Profile:
- Age: ${age}, Weight: ${weight}kg, Height: ${height}cm, BMI: ${bmi}
- Goal: ${fitnessGoal}
- Dietary Preference: ${dietaryPreference || 'No preference'}
- Allergies: ${allergies || 'None'}
- Meals per day: ${mealsPerDay || 3}
- Target Calories: ~${tdee} kcal

Return a JSON object with this exact structure:
{
  "dailyCalories": number,
  "macros": { "protein": number, "carbs": number, "fats": number },
  "meals": [
    {
      "time": "string",
      "mealName": "string",
      "foods": [
        { "item": "string", "amount": "string", "calories": number, "protein": number }
      ],
      "totalCalories": number,
      "totalProtein": number
    }
  ],
  "hydration": "string",
  "supplements": ["string"],
  "tips": ["string"]
}

Only return valid JSON, no markdown.`

  const { content, error } = await grokChat([{ role: 'user', content: prompt }])
  if (error) return { plan: null, error }

  try {
    const plan = JSON.parse(content)
    return { plan, error: null }
  } catch {
    return { plan: null, error: 'Failed to parse diet plan from AI response' }
  }
}

// Analyze exercise form feedback
export const analyzeFormFeedback = async (exercise, poseData) => {
  const prompt = `You are IronBrain AI, a biomechanics expert analyzing exercise form in real-time.

Exercise: ${exercise}
Pose Analysis Data: ${JSON.stringify(poseData, null, 2)}

Provide concise real-time form feedback. Return JSON:
{
  "overallScore": number (0-100),
  "status": "good" | "warning" | "error",
  "feedback": "string (one sentence, actionable)",
  "corrections": ["string"],
  "positiveFeedback": "string"
}

Only return valid JSON.`

  const { content, error } = await grokChat(
    [{ role: 'user', content: prompt }],
    { max_tokens: 512, temperature: 0.3 }
  )
  if (error) return { feedback: null, error }

  try {
    const feedback = JSON.parse(content)
    return { feedback, error: null }
  } catch {
    return { feedback: null, error: 'Failed to parse form feedback' }
  }
}

// AI fitness assistant chat
export const chatWithAssistant = async (messages, userContext) => {
  const systemPrompt = `You are IronBrain AI, an advanced fitness intelligence assistant. You are knowledgeable about:
- Exercise science and biomechanics
- Nutrition and sports dietetics
- Training programming and periodization
- Recovery and injury prevention

User Context: ${JSON.stringify(userContext)}

Be concise, evidence-based, and motivating. Format responses in clear paragraphs.`

  const { content, error } = await grokChat([
    { role: 'system', content: systemPrompt },
    ...messages,
  ])
  return { content, error }
}

// Generate progress analysis
export const analyzeProgress = async (metrics, workoutHistory) => {
  const prompt = `Analyze this fitness progress data and provide insights.

Body Metrics History: ${JSON.stringify(metrics)}
Workout History: ${JSON.stringify(workoutHistory)}

Return JSON:
{
  "summary": "string",
  "improvements": ["string"],
  "areasToImprove": ["string"],
  "nextGoals": ["string"],
  "motivationalMessage": "string"
}

Only return valid JSON.`

  const { content, error } = await grokChat([{ role: 'user', content: prompt }])
  if (error) return { analysis: null, error }

  try {
    const analysis = JSON.parse(content)
    return { analysis, error: null }
  } catch {
    return { analysis: null, error: 'Failed to parse analysis' }
  }
}
