import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { chatWithAssistant } from '../lib/grok'
import { MessageSquareText, Send, Zap, Loader2, User, Bot, Trash2 } from 'lucide-react'

const STARTER_PROMPTS = [
  'What should I eat before a workout?',
  'How many rest days do I need per week?',
  'Explain progressive overload for beginners',
  'Best exercises for fat loss?',
  'How to improve my squat form?',
  'What supplements should I consider?',
]

export default function AIChatPage() {
  const { user, profile } = useAuth()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hey ${profile?.full_name?.split(' ')[0] || 'Athlete'}! 👋 I'm your IronBrain AI fitness coach, powered by Grok. I can help you with:\n\n• Workout programming & exercise technique\n• Nutrition & meal planning\n• Recovery & injury prevention\n• Motivation & goal setting\n\nWhat would you like to know?`,
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const userContext = {
    name: profile?.full_name,
    age: profile?.age,
    weight: profile?.weight,
    height: profile?.height,
    fitnessGoal: profile?.fitness_goal,
    fitnessLevel: profile?.fitness_level,
  }

  const sendMessage = async (text = input) => {
    const content = text.trim()
    if (!content || loading) return
    setInput('')

    const userMsg = { role: 'user', content }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setLoading(true)

    const chatHistory = newMessages.map(m => ({ role: m.role, content: m.content }))
    const { content: reply, error } = await chatWithAssistant(chatHistory, userContext)

    setMessages(m => [...m, {
      role: 'assistant',
      content: error ? `Sorry, I couldn't process that. Error: ${error}` : reply,
    }])
    setLoading(false)
    inputRef.current?.focus()
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! What fitness question can I help you with?",
    }])
  }

  const formatContent = (content) => {
    return content.split('\n').map((line, i) => (
      <span key={i}>
        {line}
        {i < content.split('\n').length - 1 && <br />}
      </span>
    ))
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center relative">
            <MessageSquareText className="w-5 h-5 text-yellow-400" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0a0a0a]" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">IronBrain AI Coach</h2>
            <p className="text-gray-500 text-sm flex items-center gap-1">
              <Zap className="w-3 h-3 text-yellow-400" /> Powered by Grok AI • Online
            </p>
          </div>
        </div>
        <button onClick={clearChat} className="flex items-center gap-2 px-3 py-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg text-sm transition-all">
          <Trash2 className="w-4 h-4" /> Clear
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-hide">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1
              ${msg.role === 'user'
                ? 'bg-primary-500/30'
                : 'bg-yellow-500/20'
              }`}
            >
              {msg.role === 'user'
                ? <User className="w-4 h-4 text-primary-400" />
                : <Zap className="w-4 h-4 text-yellow-400" fill="currentColor" />
              }
            </div>

            {/* Bubble */}
            <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed
              ${msg.role === 'user'
                ? 'bg-primary-500/20 text-white rounded-tr-sm border border-primary-500/20'
                : 'bg-surface-card text-gray-200 rounded-tl-sm border border-white/5'
              }`}
            >
              {formatContent(msg.content)}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-1">
              <Zap className="w-4 h-4 text-yellow-400" fill="currentColor" />
            </div>
            <div className="bg-surface-card rounded-2xl rounded-tl-sm border border-white/5 px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-gray-500 spinner" />
              <span className="text-gray-500 text-sm">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Starter prompts */}
      {messages.length <= 1 && (
        <div className="flex-shrink-0 mt-4 mb-3">
          <p className="text-gray-600 text-xs mb-2 text-center">Quick questions</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {STARTER_PROMPTS.map(prompt => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white rounded-lg text-xs transition-all"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex-shrink-0 mt-4">
        <div className="flex gap-3 bg-surface-card border border-white/10 rounded-xl p-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask your AI coach anything about fitness..."
            className="flex-1 bg-transparent text-white placeholder-gray-600 text-sm px-2 focus:outline-none"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="w-9 h-9 bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-all flex-shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 text-white spinner" /> : <Send className="w-4 h-4 text-white" />}
          </button>
        </div>
        <p className="text-gray-700 text-xs text-center mt-2">AI responses are for educational purposes only.</p>
      </div>
    </div>
  )
}
