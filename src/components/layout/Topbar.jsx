import { Menu, Bell, Zap } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/workout': 'Workout Plans',
  '/form-detection': 'Form Detection',
  '/diet': 'Diet Plans',
  '/progress': 'Progress Tracker',
  '/ai-chat': 'AI Assistant',
  '/profile': 'Profile',
}

export default function Topbar({ onMenuClick }) {
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'IronBrain AI'

  return (
    <header className="h-16 border-b border-white/5 bg-surface-card/50 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-white font-semibold text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="badge-primary hidden sm:flex">
          <Zap className="w-3 h-3" />
          <span>Powered by Grok AI</span>
        </div>
        <button className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full" />
        </button>
      </div>
    </header>
  )
}
