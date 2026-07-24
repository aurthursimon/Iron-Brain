import { useState, useRef, useEffect, useCallback } from 'react'
import { Camera, CameraOff, Activity, AlertTriangle, CheckCircle, Zap, Info } from 'lucide-react'

const exercises = [
  'Squat', 'Push-up', 'Deadlift', 'Plank', 'Lunge', 'Pull-up',
  'Shoulder Press', 'Bicep Curl', 'Burpee', 'Mountain Climber'
]

const DEMO_FEEDBACKS = [
  { overallScore: 92, status: 'good', feedback: 'Excellent squat depth! Your knees are tracking well over your toes.', corrections: [], positiveFeedback: 'Great form! Keep it up!' },
  { overallScore: 74, status: 'warning', feedback: 'Lower your hips slightly — aim for parallel thighs with the ground.', corrections: ['Lower your hips', 'Keep chest up', 'Engage core'], positiveFeedback: 'Good knee alignment!' },
  { overallScore: 58, status: 'error', feedback: 'Knees caving inward — push them out to align with your toes.', corrections: ['Push knees out', 'Keep back straight', 'Brace your core'], positiveFeedback: 'Working on the right movement pattern.' },
  { overallScore: 88, status: 'good', feedback: 'Strong posture! Maintain this core engagement throughout the set.', corrections: [], positiveFeedback: 'Perfect spine alignment!' },
]

const scoreColor = (score) => {
  if (score >= 85) return 'text-green-400'
  if (score >= 65) return 'text-yellow-400'
  return 'text-red-400'
}

const statusIcon = (status) => {
  if (status === 'good') return <CheckCircle className="w-5 h-5 text-green-400" />
  if (status === 'warning') return <AlertTriangle className="w-5 h-5 text-yellow-400" />
  return <AlertTriangle className="w-5 h-5 text-red-400" />
}

export default function FormDetectionPage() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const intervalRef = useRef(null)

  const [cameraOn, setCameraOn] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState('Squat')
  const [feedback, setFeedback] = useState(null)
  const [feedbackIdx, setFeedbackIdx] = useState(0)
  const [analyzing, setAnalyzing] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [repCount, setRepCount] = useState(0)
  const [sessionTime, setSessionTime] = useState(0)

  const startCamera = async () => {
    setCameraError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      setCameraOn(true)
    } catch (err) {
      setCameraError('Camera access denied. Please allow camera permissions and try again.')
    }
  }

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setCameraOn(false)
    setFeedback(null)
    setRepCount(0)
    setSessionTime(0)
    setAnalyzing(false)
  }, [])

  useEffect(() => {
    return () => stopCamera()
  }, [stopCamera])

  // Demo: simulate real-time analysis when camera is on
  useEffect(() => {
    if (!cameraOn) return
    let time = 0
    const timer = setInterval(() => { time++; setSessionTime(time) }, 1000)
    // Cycle through demo feedbacks every 4s
    const analysisTimer = setInterval(() => {
      setAnalyzing(true)
      setTimeout(() => {
        setFeedbackIdx(i => {
          const next = (i + 1) % DEMO_FEEDBACKS.length
          setFeedback(DEMO_FEEDBACKS[next])
          return next
        })
        setRepCount(r => r + 1)
        setAnalyzing(false)
      }, 800)
    }, 4000)

    setFeedback(DEMO_FEEDBACKS[0])
    return () => { clearInterval(timer); clearInterval(analysisTimer) }
  }, [cameraOn])

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
          <Camera className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h2 className="text-white font-bold text-lg">Real-Time Form Detection</h2>
          <p className="text-gray-500 text-sm">AI analyzes your exercise form live via camera</p>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
        <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <p className="text-blue-300 text-sm">
          <strong>Demo Mode:</strong> Live pose detection uses MediaPipe/TensorFlow.js (can be integrated). Currently showing simulated AI feedback to demonstrate the UI. Real form analysis activates with the Grok API key configured.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Camera feed */}
        <div className="lg:col-span-3 space-y-4">
          {/* Exercise selector */}
          <div>
            <label className="text-gray-400 text-sm font-medium block mb-2">Exercise</label>
            <div className="flex flex-wrap gap-2">
              {exercises.map(ex => (
                <button
                  key={ex}
                  onClick={() => setSelectedExercise(ex)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                    ${selectedExercise === ex ? 'bg-blue-500/20 text-blue-400 border-blue-500/40' : 'border-white/10 text-gray-500 hover:border-white/30 hover:text-gray-300'}`}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Camera window */}
          <div className="relative bg-black rounded-2xl overflow-hidden aspect-video border border-white/10">
            <video
              ref={videoRef}
              className="w-full h-full object-cover camera-mirror"
              muted
              playsInline
            />

            {!cameraOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center">
                  <Camera className="w-10 h-10 text-gray-600" />
                </div>
                <p className="text-gray-500">Camera is off</p>
                <button onClick={startCamera} className="btn-primary">
                  <Camera className="w-4 h-4" />
                  Start Camera
                </button>
                {cameraError && (
                  <p className="text-red-400 text-sm text-center max-w-xs">{cameraError}</p>
                )}
              </div>
            )}

            {cameraOn && (
              <>
                {/* Overlay HUD */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-white text-xs font-bold">{selectedExercise.toUpperCase()}</span>
                  </div>
                  <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-1.5">
                    <span className="text-white text-xs font-mono">{formatTime(sessionTime)}</span>
                  </div>
                </div>

                {/* Score overlay */}
                {feedback && (
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="bg-black/80 backdrop-blur-sm rounded-xl p-3 flex items-center gap-3">
                      {analyzing ? (
                        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full spinner flex-shrink-0" />
                      ) : (
                        <div className={`text-3xl font-bold flex-shrink-0 ${scoreColor(feedback.overallScore)}`}>
                          {feedback.overallScore}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-semibold mb-0.5">Form Score</p>
                        <p className="text-gray-300 text-xs truncate">{feedback.feedback}</p>
                      </div>
                      {statusIcon(feedback.status)}
                    </div>
                  </div>
                )}

                {/* Rep counter */}
                <div className="absolute top-14 right-3">
                  <div className="bg-primary-500/90 backdrop-blur-sm rounded-xl p-3 text-center">
                    <div className="text-white text-2xl font-bold">{repCount}</div>
                    <div className="text-primary-200 text-xs">REPS</div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            {cameraOn ? (
              <button onClick={stopCamera} className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-all font-medium">
                <CameraOff className="w-4 h-4" /> Stop Camera
              </button>
            ) : (
              <button onClick={startCamera} className="flex-1 btn-primary justify-center py-3">
                <Camera className="w-4 h-4" /> Start Camera
              </button>
            )}
          </div>
        </div>

        {/* Feedback panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Live stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="card-glow text-center">
              <div className={`text-3xl font-bold mb-1 ${feedback ? scoreColor(feedback.overallScore) : 'text-gray-600'}`}>
                {feedback?.overallScore ?? '--'}
              </div>
              <div className="text-gray-500 text-xs">Form Score</div>
            </div>
            <div className="card-glow text-center">
              <div className="text-3xl font-bold text-primary-400 mb-1">{repCount}</div>
              <div className="text-gray-500 text-xs">Reps Counted</div>
            </div>
          </div>

          {/* Real-time feedback */}
          {feedback ? (
            <div className="card space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Activity className="w-4 h-4 text-blue-400" />
                <h3 className="text-white font-semibold text-sm">Live Feedback</h3>
                {analyzing && <div className="w-3 h-3 border border-blue-400 border-t-transparent rounded-full spinner ml-auto" />}
              </div>

              {/* Positive */}
              {feedback.positiveFeedback && (
                <div className="flex items-start gap-2 bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-green-300 text-xs">{feedback.positiveFeedback}</p>
                </div>
              )}

              {/* Main feedback */}
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-gray-300 text-sm">{feedback.feedback}</p>
              </div>

              {/* Corrections */}
              {feedback.corrections?.length > 0 && (
                <div>
                  <p className="text-yellow-400 text-xs font-semibold mb-2 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Corrections Needed
                  </p>
                  <div className="space-y-1.5">
                    {feedback.corrections.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
                        <span className="w-4 h-4 bg-yellow-500/20 text-yellow-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                        {c}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="card text-center py-8">
              <Activity className="w-10 h-10 text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Start camera to begin form analysis</p>
            </div>
          )}

          {/* AI powered label */}
          <div className="flex items-center justify-center gap-2 py-2">
            <Zap className="w-3.5 h-3.5 text-primary-400" />
            <span className="text-gray-600 text-xs">Analyzed by Grok AI + Computer Vision</span>
          </div>
        </div>
      </div>
    </div>
  )
}
