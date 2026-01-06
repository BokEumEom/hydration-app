import React, { useState } from 'react';
import { WaterBottle } from './WaterBottle';
import { Controls } from './Controls';
import { Droplets, Sparkles, User, Trophy, Activity } from 'lucide-react';
import { getHydrationTip } from '../services/geminiService';
import { ViewType, DrinkType } from '../types';

interface HomeViewProps {
  totalIntake: number;
  percentage: number;
  onAdd: (amount: number, typeId: string) => void;
  onRemoveLast: () => void;
  bottleColor: string;
  dailyGoal: number;
  onViewChange: (view: ViewType) => void;
  customDrinks: DrinkType[];
  onAddCustomDrink: (drink: DrinkType) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ 
  totalIntake, 
  percentage, 
  onAdd, 
  onRemoveLast, 
  bottleColor, 
  dailyGoal,
  onViewChange,
  customDrinks,
  onAddCustomDrink
}) => {
  const [tip, setTip] = useState<string>("Drink water to stay healthy!");
  const [isLoadingTip, setIsLoadingTip] = useState(false);

  // 일일 목표의 절반을 각 보틀의 용량으로 설정
  const bottleCapacity = dailyGoal / 2;
  
  // 각 보틀의 채워짐 정도 계산 (0-100)
  const bottle1Fill = Math.min(100, (totalIntake / bottleCapacity) * 100);
  const bottle2Fill = totalIntake > bottleCapacity 
    ? Math.min(100, ((totalIntake - bottleCapacity) / bottleCapacity) * 100)
    : 0;

  // 보틀 내부 텍스트 라벨 (예: 1.2L, 2.5L)
  const label1 = `${(bottleCapacity / 1000).toFixed(1)}L`;
  const label2 = `${(dailyGoal / 1000).toFixed(1)}L`;

  const fetchTip = async () => {
    setIsLoadingTip(true);
    const newTip = await getHydrationTip(totalIntake);
    setTip(newTip);
    setIsLoadingTip(false);
  };

  const getTodayFormatted = () => {
    const today = new Date();
    const day = today.getDate().toString().padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    return `${day} ${month}`;
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto pb-24 relative z-10">
      {/* Header */}
      <header className="w-full px-6 pt-8 mb-4">
        <div className="flex justify-between items-center w-full mb-2">
          <button 
            onClick={() => onViewChange('profile')}
            className="w-12 h-12 bg-white/60 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-400 shadow-sm transition-transform active:scale-95"
          >
            <User size={24} />
          </button>
          
          <button 
            onClick={() => onViewChange('leaderboard')}
            className="w-12 h-12 bg-white/60 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-400 shadow-sm transition-transform active:scale-95"
          >
            <Trophy size={22} />
          </button>
        </div>

        <div className="text-center mt-2">
            <h1 className="text-6xl font-black text-[#33C2E1] tracking-tight flex items-center justify-center">
                {totalIntake}<span className="text-4xl ml-1 font-extrabold uppercase">ml</span>
            </h1>
            <p className="text-slate-400 font-bold text-lg mt-2 tracking-tight">
                Hydration • <span className="opacity-80">{percentage}% of your goal</span>
            </p>
        </div>
      </header>

      {/* Main Visuals */}
      <div className="flex-1 w-full flex items-center justify-center gap-6 md:gap-10 mb-8 mt-6">
        <WaterBottle 
            fillPercentage={bottle1Fill} 
            label={label1} 
            isActive={totalIntake < bottleCapacity}
            color={bottleColor}
            capacity={bottleCapacity}
        />
        <WaterBottle 
            fillPercentage={bottle2Fill} 
            label={label2} 
            isActive={totalIntake >= bottleCapacity}
            color={bottleColor}
            capacity={bottleCapacity}
        />
      </div>

      {/* Challenge Card */}
      <div className="w-full px-4 mb-8">
        <div className="bg-[#D1FAE5] rounded-[2.5rem] p-6 flex items-center gap-4 shadow-sm relative overflow-hidden group transition-all hover:shadow-md">
            <div className="w-14 h-14 bg-[#B1E7CB] rounded-2xl flex items-center justify-center text-[#065F46] shrink-0 shadow-sm">
                <Activity size={26} className="stroke-[2.5]" />
            </div>
            
            <div className="flex-1">
                <div className="flex justify-between items-end mb-2">
                    <h3 className="font-black text-[#065F46] text-xl leading-tight tracking-tight">
                        New Year Fresh Me
                    </h3>
                    <span className="text-[10px] font-black text-[#065F46] opacity-60 uppercase tracking-widest pb-0.5">
                        {getTodayFormatted()}
                    </span>
                </div>
                
                <div className="h-2.5 w-full bg-[#B1E7CB] rounded-full overflow-hidden shadow-inner">
                    <div 
                        className="h-full bg-[#065F46] rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(6,95,70,0.3)]"
                        style={{ width: `${Math.min(100, percentage)}%` }}
                    />
                </div>
            </div>
        </div>
      </div>

      {/* Controls */}
      <div className="w-full">
        <Controls 
          onAdd={onAdd} 
          onRemoveLast={onRemoveLast} 
          customDrinks={customDrinks}
          onAddCustomDrink={onAddCustomDrink}
        />
      </div>

      {/* AI Coach Hint */}
      <button 
        onClick={fetchTip}
        className="mt-8 flex items-center gap-2 text-[10px] font-black text-cyan-600/60 uppercase tracking-widest hover:text-cyan-500 transition-colors"
      >
        <Sparkles size={14} className={isLoadingTip ? 'animate-spin' : ''} />
        {isLoadingTip ? 'Consulting Coach...' : 'Tap for Hydration Advice'}
      </button>
    </div>
  );
};