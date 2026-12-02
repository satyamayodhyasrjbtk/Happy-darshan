import React from 'react';
import { Compass, Map, CalendarCheck, ShieldCheck } from 'lucide-react';
import { AppTab } from '../types';

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onPrimaryBook: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'explore', label: 'Explore', shortLabel: 'Explore', icon: Compass },
  { id: 'map', label: 'Sacred Map', shortLabel: 'Map', icon: Map },
  { id: 'dashboard', label: 'My Yatra', shortLabel: 'My Yatra', icon: CalendarCheck },
  { id: 'vault', label: 'Vault & Tools', shortLabel: 'Vault', icon: ShieldCheck },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab, onPrimaryBook }) => {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-stone-200 dark:border-stone-800 bg-[#FAFAF7]/95 dark:bg-[#0E1116]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[54px] md:h-16 max-w-7xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('explore')}
            className="font-display text-sm sm:text-base lg:text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap truncate max-w-[215px] sm:max-w-none shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600"
          >
            Happy Darshan Tour Travel Ayodhya
          </button>

          {/* Zone 2: 4 concise single-line text nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    active
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-amber-700 dark:bg-amber-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onPrimaryBook}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600"
            >
              Book Darshan
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-stone-200 dark:border-stone-800 bg-[#FAFAF7]/95 dark:bg-[#0E1116]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-amber-700 dark:text-amber-400 font-semibold'
                    : 'text-stone-500 dark:text-stone-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] leading-tight whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
