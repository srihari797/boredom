const BADGE_STYLES = {
  purple: 'bg-[#8B5CF6]/20 text-[#C4B5FD] border-[#8B5CF6]/40',
  pink: 'bg-[#EC4899]/20 text-[#F9A8D4] border-[#EC4899]/40',
  cyan: 'bg-[#22D3EE]/15 text-[#67E8F9] border-[#22D3EE]/35',
  yellow: 'bg-[#FACC15]/15 text-[#FDE047] border-[#FACC15]/35',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
};

export function Badge({ children, color = 'purple', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border tracking-wide ${
        BADGE_STYLES[color] || BADGE_STYLES.purple
      } ${className}`}
    >
      {children}
    </span>
  );
}
