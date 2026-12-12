import { NavLink } from 'react-router-dom';
import {
  Flame,
  Gamepad2,
  Home,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const MOBILE_NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/challenges', label: 'Quests', icon: Flame },
  { to: '/multiplayer', label: '2P/Room', icon: Users },
  { to: '/daily', label: 'Daily', icon: Trophy },
];

export function MobileHeader() {
  const { isMuted, toggleMute, currentDaily, sound } = useApp();

  return (
    <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#171329]/90 backdrop-blur-md border-b border-white/10">
      <NavLink
        to="/"
        onClick={() => sound.playClick()}
        className="flex items-center gap-2.5"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-[#FACC15]" />
        </div>
        <span className="font-extrabold text-base text-white">
          Boredom<span className="text-[#EC4899]">.exe</span>
        </span>
      </NavLink>

      <div className="flex items-center gap-2">
        <span className="px-2.5 py-1 rounded-full bg-[#211D38] border border-white/10 text-xs font-mono font-bold text-[#FACC15]">
          {currentDaily.xp} XP
        </span>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="p-2 rounded-xl bg-[#211D38] border border-white/10 text-slate-200"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#22D3EE]" />
          )}
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  const { sound } = useApp();

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#1B1630]/95 backdrop-blur-md border-t border-white/10 px-2 py-1.5"
    >
      <div className="grid grid-cols-5 gap-1">
        {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => sound.playClick()}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-white bg-[#8B5CF6]/25 border border-[#8B5CF6]/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
