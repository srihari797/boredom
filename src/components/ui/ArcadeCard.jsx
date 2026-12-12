import { motion } from 'framer-motion';

const ACCENT_BORDERS = {
  purple: 'hover:border-[#8B5CF6]/60',
  pink: 'hover:border-[#EC4899]/60',
  cyan: 'hover:border-[#22D3EE]/60',
  yellow: 'hover:border-[#FACC15]/60',
};

export function ArcadeCard({
  children,
  className = '',
  accent = 'purple',
  interactive = false,
  onClick,
}) {
  const borderAccent = ACCENT_BORDERS[accent] || ACCENT_BORDERS.purple;

  return (
    <motion.div
      whileHover={interactive ? { y: -4, scale: 1.01 } : undefined}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      onClick={onClick}
      className={`relative rounded-2xl bg-gradient-to-br from-[#211D38] to-[#1A1630] border border-white/10 ${borderAccent} shadow-[0_12px_32px_rgba(8,6,18,0.45)] transition-colors duration-200 ${
        interactive ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
