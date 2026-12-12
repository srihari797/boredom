import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] text-white shadow-[0_6px_22px_rgba(139,92,246,0.38)] hover:brightness-110',
  cyan:
    'bg-gradient-to-r from-[#06B6D4] to-[#3B82F6] text-slate-950 font-bold shadow-[0_6px_20px_rgba(34,211,238,0.3)] hover:brightness-110',
  yellow:
    'bg-gradient-to-r from-[#FACC15] to-[#F59E0B] text-slate-950 font-bold shadow-[0_6px_20px_rgba(250,204,21,0.3)] hover:brightness-110',
  pink:
    'bg-gradient-to-r from-[#EC4899] to-[#F43F5E] text-white shadow-[0_6px_20px_rgba(236,72,153,0.35)] hover:brightness-110',
  secondary:
    'bg-[#2A2548] hover:bg-[#352F59] text-slate-100 border border-white/10',
  ghost:
    'bg-transparent hover:bg-white/10 text-slate-300 hover:text-white border border-white/10',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-sm rounded-xl',
  md: 'px-5 py-2.5 text-sm sm:text-base rounded-xl',
  lg: 'px-7 py-3.5 text-base sm:text-lg rounded-2xl',
};

export function ArcadeButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 22 }}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
