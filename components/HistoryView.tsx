
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { ArrowLeft, Calendar as CalendarIcon, GlassWater, Coffee, CupSoda, Droplet, ChevronDown, CheckCircle2, Citrus, Milk, Wine, Beer, Soup, Check } from 'lucide-react';
import { HydrationLog, DrinkType } from '../types';

interface HistoryViewProps {
  logs: HydrationLog[];
  dailyGoal: number;
  customDrinks: DrinkType[];
}

const DEFAULT_DRINK_INFO: Record<string, { name: string; icon: string; color: string }> = {
  'water': { name: 'Water', icon: 'droplet', color: '#33C2E1' },
  'green_tea': { name: 'Green Tea', icon: 'cupsoda', color: '#81C744' },
  'coffee': { name: 'Coffee', icon: 'coffee', color: '#A0522D' },
  'juice': { name: 'Fruit Juice', icon: 'citrus', color: '#FFA500' },
};

const ICON_MAP: Record<string, React.FC<any>> = {
  'droplet': Droplet,
  'coffee': Coffee,
  'cupsoda': CupSoda,
  'citrus': Citrus,
  'milk': Milk,
  'wine': Wine,
  'beer': Beer,
  'soup': Soup,
};

export const HistoryView: React.FC<HistoryViewProps> = ({ logs, dailyGoal, customDrinks }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsMonthPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const stats = useMemo(() => {
    const targetMonth = viewDate.getMonth();
    const targetYear = viewDate.getFullYear();

    const sortedLogs = [...logs].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const monthLogs = sortedLogs.filter(log => {
      const d = new Date(log.timestamp);
      return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
    });

    const dailyMap: Record<string, number> = {};
    monthLogs.forEach(log => {
        const dateKey = new Date(log.timestamp).toDateString();
        dailyMap[dateKey] = (dailyMap[dateKey] || 0) + log.amount;
    });
    const monthGoalMetDays = Object.values(dailyMap).filter(total => total >= dailyGoal).length;

    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(targetYear, targetMonth - i, 1);
      const m = monthDate.getMonth();
      const y = monthDate.getFullYear();
      const periodLogs = logs.filter(log => {
        const d = new Date(log.timestamp);
        return d.getMonth() === m && d.getFullYear() === y;
      });
      const monthTotal = periodLogs.reduce((acc, log) => acc + log.amount, 0);
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const monthlyGoal = dailyGoal * daysInMonth;
      monthlyTrend.push({
        percent: Math.min(100, Math.round((monthTotal / monthlyGoal) * 100)) || 5,
        label: monthDate.toLocaleString('en-US', { month: 'short' }).toUpperCase()
      });
    }

    const groupedLogsByDay: { dateLabel: string, date: Date, logs: HydrationLog[], total: number }[] = [];
    const daysWithLogs = Array.from(new Set(monthLogs.map(l => new Date(l.timestamp).toDateString())));
    
    daysWithLogs.forEach(dateStr => {
      const date = new Date(dateStr);
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      
      let label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dateStr === today.toDateString()) label = `Today, ${label}`;
      else if (dateStr === yesterday.toDateString()) label = `Yesterday, ${label}`;
      else label = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

      const dayLogs = monthLogs.filter(l => new Date(l.timestamp).toDateString() === dateStr);
      const total = dayLogs.reduce((acc, l) => acc + l.amount, 0);
      
      groupedLogsByDay.push({
        dateLabel: label,
        date: date,
        logs: dayLogs,
        total
      });
    });

    return {
      monthlyTrend,
      monthGoalMetDays,
      groupedLogsByDay,
      totalMonthLiters: (monthLogs.reduce((acc, l) => acc + l.amount, 0) / 1000).toFixed(1)
    };
  }, [logs, dailyGoal, viewDate]);

  const getDrinkInfo = (typeId: string) => {
    const custom = customDrinks.find(d => d.id === typeId);
    if (custom) return { name: custom.name, icon: custom.icon, color: custom.color };
    return DEFAULT_DRINK_INFO[typeId] || { name: 'Water', icon: 'droplet', color: '#33C2E1' };
  };

  const renderActivityIcon = (iconData: string, color: string) => {
    if (iconData.startsWith('data:image')) {
      return (
        <div className="w-10 h-10 rounded-full overflow-hidden mr-4 border border-slate-100 shadow-sm">
          <img src={iconData} className="w-full h-full object-cover" alt="icon" />
        </div>
      );
    }
    const IconComp = ICON_MAP[iconData] || Droplet;
    return (
      <div className="w-10 h-10 rounded-full bg-[#E0F7FA]/40 flex items-center justify-center mr-4" style={{ color: color }}>
           <IconComp size={18} className="fill-current" />
      </div>
    );
  };

  const currentMonthLabel = viewDate.toLocaleString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
  const selectableMonths = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return d;
  });

  const displayedGroups = showAll ? stats.groupedLogsByDay : stats.groupedLogsByDay.slice(0, 2);

  return (
    <div className="w-full max-w-lg mx-auto pb-24 px-4 pt-4 relative bg-[#F8FAFC]/50 min-h-screen">
      <div className="flex justify-between items-center mb-6 px-2">
        <button className="p-2.5 bg-white rounded-2xl shadow-sm text-slate-400 hover:bg-slate-50 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-black text-slate-800 tracking-tight">History</h2>
        <button 
          onClick={() => setViewDate(new Date())}
          className="p-2.5 bg-white rounded-2xl shadow-sm text-slate-400 hover:text-[#33C2E1] transition-colors"
        >
          <CalendarIcon size={20} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8 px-1">
        <div className="bg-[#F0F9FF] p-6 rounded-[2rem] shadow-sm border border-blue-50">
            <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Month Total</h4>
            <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-[#0369A1]">{stats.totalMonthLiters}</span>
                <span className="text-[10px] font-black text-[#0369A1] opacity-70 uppercase tracking-tighter">Liters</span>
            </div>
        </div>
        <div className="bg-[#E8FBF2] p-6 rounded-[2rem] shadow-sm border border-green-50">
            <h4 className="text-[9px] font-black text-green-700/60 uppercase tracking-widest mb-2">Goal Met</h4>
            <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-[#065F46]">{stats.monthGoalMetDays}</span>
                <span className="text-[10px] font-black text-[#065F46] opacity-70 uppercase tracking-tighter">Days</span>
            </div>
        </div>
      </div>

      <div className="mb-8 px-1 relative">
        <div className="flex justify-between items-center mb-5">
            <h3 className="font-black text-slate-800 text-base tracking-tight">Monthly Trend</h3>
            <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setIsMonthPickerOpen(!isMonthPickerOpen)}
                  className={`flex items-center gap-2 bg-white shadow-sm px-4 py-2 rounded-full border transition-all ${isMonthPickerOpen ? 'border-cyan-300 ring-4 ring-cyan-50' : 'border-slate-50'}`}
                >
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{currentMonthLabel}</span>
                    <ChevronDown size={14} className={`text-slate-300 transition-transform duration-300 ${isMonthPickerOpen ? 'rotate-180 text-cyan-400' : ''}`} />
                </button>
                {isMonthPickerOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-[2rem] shadow-2xl border border-slate-100 z-[60] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-2 max-h-64 overflow-y-auto custom-scrollbar">
                      {selectableMonths.map((date, idx) => {
                        const isSelected = date.getMonth() === viewDate.getMonth() && date.getFullYear() === viewDate.getFullYear();
                        return (
                          <button
                            key={idx}
                            onClick={() => { setViewDate(date); setIsMonthPickerOpen(false); }}
                            className={`w-full text-left px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-colors ${isSelected ? 'bg-cyan-50 text-[#33C2E1]' : 'text-slate-500 hover:bg-slate-50'}`}
                          >
                            {date.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>
        </div>

        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-50">
            <div className="h-28 flex items-end justify-between gap-2">
                {stats.monthlyTrend.map((item, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-3">
                        <div className="w-full bg-slate-50 rounded-full relative overflow-hidden h-full">
                            <div 
                                style={{ height: `${item.percent}%` }} 
                                className="absolute bottom-0 left-0 right-0 bg-[#33C2E1] rounded-full transition-all duration-700 ease-out"
                            ></div>
                        </div>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>

      <div className="space-y-6 px-1">
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-black text-slate-800 text-lg tracking-tight">Recent Activity</h3>
            <button 
              onClick={() => setShowAll(!showAll)}
              className="text-xs font-black text-[#33C2E1] tracking-wide hover:opacity-80 transition-opacity"
            >
                {showAll ? 'Show Recent' : 'View All'}
            </button>
        </div>
        
        {displayedGroups.length > 0 ? (
          displayedGroups.map((group) => {
            const isGoalMet = group.total >= dailyGoal;
            return (
              <div key={group.dateLabel} className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-50 animate-in slide-in-from-bottom-2 duration-500 mb-4">
                  <div className="flex justify-between items-center mb-6">
                      <h4 className="font-black text-[#1E293B] text-[15px] tracking-tight">{group.dateLabel}</h4>
                      <div className="flex items-center gap-2">
                          {isGoalMet && (
                            <div className="w-5 h-5 bg-[#059669] rounded-full flex items-center justify-center">
                              <Check size={12} className="text-white" strokeWidth={4} />
                            </div>
                          )}
                          <span className={`font-black text-[13px] ${isGoalMet ? 'text-[#059669]' : 'text-[#33C2E1]'}`}>
                              {group.total.toLocaleString()} ml / {dailyGoal.toLocaleString()} ml
                          </span>
                      </div>
                  </div>
                  
                  <div className="space-y-5">
                      {group.logs.map((log) => {
                          const info = getDrinkInfo(log.typeId);
                          return (
                            <div key={log.id} className="flex items-center group">
                                {renderActivityIcon(info.icon, info.color)}
                                <div className="flex-1">
                                    <h5 className="font-black text-[#1E293B] text-[14px] tracking-tight">{info.name}</h5>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 opacity-60">
                                      {new Date(log.timestamp).toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit', hour12: true})}
                                    </p>
                                </div>
                                <div className="text-right">
                                  <span className="font-black text-[#1E293B] text-[14px] tracking-tight">{log.amount.toLocaleString()} ml</span>
                                </div>
                            </div>
                          );
                      })}
                  </div>
              </div>
            );
          })
        ) : (
          <div className="py-16 flex flex-col items-center justify-center bg-white/50 border-2 border-dashed border-slate-100 rounded-[2.5rem]">
               <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-4">
                  <GlassWater size={28} />
               </div>
               <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest text-center px-8">
                  No activity found for {currentMonthLabel.toLowerCase()}
               </p>
          </div>
        )}
      </div>
    </div>
  );
};
