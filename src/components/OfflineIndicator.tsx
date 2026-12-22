import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.22 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-4 lg:bottom-5 lg:left-72 z-40 flex items-center gap-2 rounded-2xl bg-amber-500/95 backdrop-blur-md px-3.5 py-2 text-[12.5px] font-medium text-white shadow-lg border border-amber-300/30"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Modo sin conexión · Datos locales activos</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
