import { motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { RightPanel } from './RightPanel';
import { MobileBottomNav, MobileHeader } from './MobileNav';

export function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#171329] text-slate-100 relative overflow-x-hidden arcade-grid-bg">
      {/* Subtle ambient background glows & floating shapes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <motion.div
          animate={{ y: [0, -18, 0], x: [0, 10, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-[#8B5CF6]/14 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 22, 0], x: [0, -14, 0] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 right-1/5 w-72 h-72 rounded-full bg-[#EC4899]/10 blur-3xl"
        />
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          className="hidden md:block absolute top-24 right-80 w-8 h-8 rounded-lg border border-[#22D3EE]/20"
        />
        <motion.div
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden md:block absolute bottom-32 left-72 w-4 h-4 rounded-full bg-[#FACC15]/20"
        />
      </div>

      <div className="relative z-10 flex min-h-screen">
        <Sidebar />

        <div className="flex-1 flex flex-col min-w-0">
          <MobileHeader />
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>

        <RightPanel />
      </div>

      <MobileBottomNav />
    </div>
  );
}
