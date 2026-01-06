import React from 'react';
import { Home, Calendar, Trophy, User } from 'lucide-react';
import { ViewType } from '../types';

interface BottomNavProps {
  currentView: ViewType;
  onChange: (view: ViewType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, onChange }) => {
  const navItems: { id: ViewType; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'history', label: 'History', icon: Calendar },
    { id: 'leaderboard', label: 'Goals', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-50 px-4 py-3 pb-6 flex justify-around items-center z-50 shadow-[0_-8px_20px_-6px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
      {navItems.map((item) => {
        const isActive = currentView === item.id;
        const Icon = item.icon;
        
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`relative flex flex-col items-center gap-1.5 transition-all duration-300 active:scale-90 ${
              isActive ? 'text-[#33C2E1]' : 'text-slate-300'
            }`}
          >
            <div className={`transition-all duration-300 ${isActive ? 'scale-110' : 'scale-100'}`}>
              <Icon 
                size={22} 
                className={`${isActive ? 'fill-current' : 'fill-none'}`} 
                strokeWidth={isActive ? 3 : 2}
              />
            </div>
            <span className={`text-[9px] font-black uppercase tracking-[0.2em] transition-colors ${
              isActive ? 'text-[#33C2E1]' : 'text-slate-300'
            }`}>
              {item.label}
            </span>
            
            {isActive && (
              <div className="absolute -bottom-1.5 w-1 h-1 bg-[#33C2E1] rounded-full animate-in fade-in zoom-in duration-300" />
            )}
          </button>
        );
      })}
    </div>
  );
};