import React from 'react';
import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import type { AppScreen } from '../types/internship';

export interface MobileTabItem {
  id: AppScreen;
  label: string;
  icon: LucideIcon;
}

interface LiquidGlassTabBarProps {
  tabs: MobileTabItem[];
  activeTabId: AppScreen;
  onSelect: (screen: AppScreen) => void;
}

export const LiquidGlassTabBar: React.FC<LiquidGlassTabBarProps> = ({
  tabs,
  activeTabId,
  onSelect,
}) => {
  return (
    <div className="lg:hidden fixed bottom-3.5 inset-x-4 z-30 flex justify-center pointer-events-none pb-[env(safe-area-inset-bottom)]">
      <nav
        aria-label="Navegación móvil"
        className="pointer-events-auto w-full max-w-[356px] p-[5px] rounded-full liquid-glass-pill grid grid-cols-4 items-center relative overflow-hidden"
      >
        {/* Top rim specular sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-7 top-0 h-px bg-linear-to-r from-transparent via-white/95 dark:via-white/40 to-transparent"
        />

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeTabId;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              className={`relative z-10 min-h-[48px] px-1 flex flex-col items-center justify-center gap-0.5 rounded-full transition-colors duration-200 active:scale-[0.94] cursor-pointer ${
                active
                  ? 'accent-strong'
                  : 'text-zinc-700/80 dark:text-zinc-300/75 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {/* Soft radial illumination glow for active tab */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{
                  opacity: active ? 1 : 0,
                  scale: active ? 1 : 0.72,
                }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 rounded-full accent-tab-glow"
              />

              <motion.span
                animate={{
                  scale: active ? 1.08 : 1,
                  y: active ? -0.5 : 0,
                }}
                transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                className={`relative z-10 flex items-center justify-center transition-[filter] duration-200 ${
                  active ? 'accent-tab-icon-shadow' : ''
                }`}
              >
                <Icon
                  className={`w-[19px] h-[19px] ${
                    active ? 'stroke-[2.15]' : 'stroke-[1.7]'
                  }`}
                />
              </motion.span>
              <span
                className="relative z-10 text-[10.5px] font-medium tracking-tight whitespace-nowrap transition-[text-shadow] duration-200"
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
