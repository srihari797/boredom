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
  Heart,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getGameMeta } from '../../data/gamesMeta';

const NAV_ITEMS = [
  { to: '/', label: 'Home Hub', icon: Home },
  { to: '/games', label: 'Mini Games', icon: Gamepad2 },
  { to: '/challenges', label: 'Challenges', icon: Flame },
  { to: '/multiplayer', label: 'Multiplayer', icon: Users },
  { to: '/daily', label: 'Daily Fun', icon: Trophy },
];

export function Sidebar() {
  const { isMuted, toggleMute, sound, favorites, currentDaily } = useApp();

  return (
    <aside className="hidden lg:flex flex-col w-60 xl:w-64 shrink-0 border-r border-white/10 bg-[#1B1630]/90 backdrop-blur-md p-5 justify-between sticky top-0 h-screen">
      <div className="space-y-6">
        {/* Brand */}
        <NavLink
          to="/"
          onClick={() => sound.playClick()}
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#EC4899] to-[#22D3EE] p-[2px] shadow-lg group-hover:scale-105 transition-transform">
            <div className="w-full h-full rounded-[10px] bg-[#171329] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#FACC15]" />
            </div>
          </div>
          <div>
            <div className="font-extrabold text-lg tracking-tight text-white leading-none">
              Boredom<span className="text-[#EC4899]">.exe</span>
            </div>
            <div className="text-[11px] font-medium text-[#22D3EE] mt-1 tracking-wider uppercase">
              Arcade Universe
            </div>
          </div>
        </NavLink>

        {/* Navigation */}
        <nav className="space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => sound.playClick()}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#8B5CF6]/30 to-[#EC4899]/20 text-white border border-[#8B5CF6]/50 shadow-[0_4px_18px_rgba(139,92,246,0.25)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Favorite Games Quick Jump */}
        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 px-1">
            <span className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-[#EC4899]" /> Favorites
            </span>
            <span>{favorites.length}</span>
          </div>
          {favorites.length === 0 ? (
            <p className="text-xs text-slate-500 px-1">
              Star any mini-game to pin it here.
            </p>
          ) : (
            <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
              {favorites.map((gameId) => {
                const meta = getGameMeta(gameId);
                if (!meta) return null;
                return (
                  <NavLink
                    key={gameId}
                    to={`/games/${gameId}`}
                    onClick={() => sound.playClick()}
                    className="block px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 truncate transition-colors"
                  >
                    • {meta.title}
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer controls */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <div className="rounded-xl bg-[#211D38] border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Today’s XP</div>
            <div className="font-mono font-bold text-base text-[#FACC15]">
              {currentDaily.xp} XP
            </div>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/40">
            Local Save
          </span>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#211D38] hover:bg-[#2B2648] border border-white/10 text-sm font-medium text-slate-200 transition-colors"
        >
          <span className="flex items-center gap-2">
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#22D3EE]" />
            )}
            <span>{isMuted ? 'Sound Muted' : 'Arcade SFX On'}</span>
          </span>
          <span
            className={`w-2 h-2 rounded-full ${isMuted ? 'bg-rose-400' : 'bg-emerald-400'}`}
          />
        </button>
      </div>
    </aside>
  );
}
