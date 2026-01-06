import React, { useState, useMemo, useRef } from 'react';
import { 
  ArrowLeft, Settings, PenLine, ChevronRight, Target, Bell, 
  Save, X, Check, CheckCircle, Upload, Camera, Clock, Moon
} from 'lucide-react';
import { UserProfile, HydrationLog } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  logs: HydrationLog[];
}

const PRESET_AVATARS = ['12', '32', '44', '58', '62', '69', '1', '5'];
const FREQUENCIES = ['30 min', '1 hour', '2 hours', '3 hours', '4 hours', 'Custom'];
const WEEK_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const ProfileView: React.FC<ProfileViewProps> = ({ profile, onUpdateProfile, logs }) => {
  // State for different editing modes
  const [activeModal, setActiveModal] = useState<'avatar' | 'goal' | 'reminders' | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  
  // Temporary state for edits
  const [editName, setEditName] = useState(profile.name);
  const [tempGoal, setTempGoal] = useState(profile.dailyGoal.toString());
  const [showSavedToast, setShowSavedToast] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerSaveFeedback = () => {
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2000);
  };

  const updateAndSave = (newProfile: UserProfile) => {
    onUpdateProfile(newProfile);
    triggerSaveFeedback();
  };

  const getAvatarSrc = (id: string) => {
    if (id.startsWith('data:image') || id.startsWith('http')) return id;
    return `https://i.pravatar.cc/150?img=${id}`;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 1.5 * 1024 * 1024) { 
        alert("Image is too large (max 1.5MB).");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateAndSave({ ...profile, avatarId: base64String });
        setActiveModal(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveName = () => {
    if (editName.trim()) {
      updateAndSave({ ...profile, name: editName.trim() });
      setIsEditingName(false);
    }
  };

  const handleSaveGoal = () => {
    const val = parseInt(tempGoal);
    if (!isNaN(val) && val >= 500 && val <= 10000) {
      updateAndSave({ ...profile, dailyGoal: val });
      setActiveModal(null);
    }
  };

  // Calculate stats
  const stats = useMemo(() => {
    const dailyIntake: Record<string, number> = {};
    logs.forEach(log => {
      const dateKey = new Date(log.timestamp).toDateString();
      dailyIntake[dateKey] = (dailyIntake[dateKey] || 0) + log.amount;
    });

    const dailyValues = Object.values(dailyIntake);
    const avgDailyMl = dailyValues.length > 0 
      ? dailyValues.reduce((a, b) => a + b, 0) / dailyValues.length 
      : 0;
    
    // Streak calculation
    const sortedDates = Object.keys(dailyIntake).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    let bestStreak = 0;
    let currentStreak = 0;
    if (sortedDates.length > 0) {
      const firstDate = new Date(sortedDates[0]);
      const lastDate = new Date();
      const dayDiff = Math.ceil((lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24));
      for (let i = 0; i <= dayDiff; i++) {
        const checkDate = new Date(firstDate);
        checkDate.setDate(checkDate.getDate() + i);
        const dateStr = checkDate.toDateString();
        if ((dailyIntake[dateStr] || 0) >= profile.dailyGoal) {
          currentStreak++;
          bestStreak = Math.max(bestStreak, currentStreak);
        } else {
          currentStreak = 0;
        }
      }
    }

    const totalGoalsMet = Object.values(dailyIntake).filter(v => v >= profile.dailyGoal).length;
    const GOALS_PER_LEVEL = 5;
    const level = Math.floor(totalGoalsMet / GOALS_PER_LEVEL) + 1;
    const progress = ((totalGoalsMet % GOALS_PER_LEVEL) / GOALS_PER_LEVEL) * 100;
    const goalsRemaining = GOALS_PER_LEVEL - (totalGoalsMet % GOALS_PER_LEVEL);

    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const val = dailyIntake[d.toDateString()] || 0;
        weeklyData.push(Math.min(100, Math.max(15, Math.round((val / profile.dailyGoal) * 100))));
    }

    return { 
        level, 
        progress,
        goalsRemaining,
        avgDaily: (avgDailyMl / 1000).toFixed(1), 
        bestStreak,
        weeklyData
    };
  }, [logs, profile.dailyGoal]);

  return (
    <div className="w-full max-w-lg mx-auto pb-32 px-6 pt-6 relative bg-white min-h-screen">
      {/* Save Feedback Toast */}
      <div className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-[150] transition-all duration-500 pointer-events-none ${showSavedToast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-8'}`}>
        <div className="bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-white/10 backdrop-blur-md">
          <CheckCircle size={18} className="text-[#33C2E1]" />
          <span className="text-xs font-black uppercase tracking-widest">Settings Updated</span>
        </div>
      </div>

      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <button className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:bg-slate-100 transition-all">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-black text-[#1E293B] tracking-tight">Profile</h2>
        <button className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:bg-slate-100 transition-all">
          <Settings size={20} />
        </button>
      </div>

      {/* Avatar Section */}
      <div className="flex flex-col items-center mb-10">
        <div className="relative mb-4 group cursor-pointer" onClick={() => setActiveModal('avatar')}>
            <div className="w-28 h-28 rounded-[2.5rem] bg-slate-100 overflow-hidden shadow-sm border-4 border-white transition-transform group-hover:scale-105">
                <img src={getAvatarSrc(profile.avatarId)} alt="User" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="text-white" size={24} />
                </div>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-[#33C2E1] text-white p-2 rounded-full border-4 border-white shadow-lg active:scale-90 transition-transform">
                <PenLine size={16} strokeWidth={3} />
            </div>
        </div>

        {isEditingName ? (
          <div className="flex items-center gap-2 mb-1 animate-in zoom-in duration-200">
            <input 
              type="text" 
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="text-2xl font-black text-slate-800 border-b-4 border-[#33C2E1] outline-none bg-transparent text-center w-48 pb-1"
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') handleSaveName(); if (e.key === 'Escape') setIsEditingName(false); }}
            />
            <button onClick={handleSaveName} className="p-2 bg-[#33C2E1] text-white rounded-full shadow-md"><Save size={16} /></button>
          </div>
        ) : (
          <h3 
            className="text-3xl font-black text-slate-800 tracking-tight mb-1 cursor-pointer hover:text-[#33C2E1] transition-colors"
            onClick={() => setIsEditingName(true)}
          >
            {profile.name}
          </h3>
        )}

        <div className="bg-[#DCFCE7] text-[#166534] text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest mb-4">
            LEVEL {stats.level} HYDRATOR
        </div>

        {/* Level Bar Restored */}
        <div className="w-full px-8 space-y-2 mb-2">
            <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">
                <span>LVL {stats.level}</span>
                <span className="text-[#33C2E1]">LVL {stats.level + 1}</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner relative">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-300 to-[#33C2E1] rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${stats.progress}%` }}
                />
            </div>
            <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
              {stats.goalsRemaining} {stats.goalsRemaining === 1 ? 'goal' : 'goals'} more to level up
            </p>
        </div>
      </div>

      {/* Hydration Stats Section */}
      <div className="mb-10">
        <div className="flex justify-between items-end mb-6">
            <h4 className="text-xl font-black text-[#1E293B] tracking-tight">Hydration Stats</h4>
            <button className="text-xs font-black text-[#33C2E1] tracking-wide">This Week</button>
        </div>

        {/* Bar Chart Card */}
        <div className="bg-slate-50/50 rounded-[2.5rem] p-8 mb-4 border border-slate-50 shadow-sm">
            <div className="h-32 flex items-end justify-between gap-2">
                {stats.weeklyData.map((percent, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-3">
                        <div className="w-full bg-[#E0F7FA] rounded-full relative overflow-hidden h-full">
                            <div 
                                style={{ height: `${percent}%` }} 
                                className="absolute bottom-0 left-0 right-0 bg-[#33C2E1] rounded-full transition-all duration-700 ease-out"
                            ></div>
                        </div>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{WEEK_DAYS[i]}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Small Stats Cards Row */}
        <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F0F9FF] p-6 rounded-[2rem] border border-blue-50/50 shadow-sm">
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Avg. Daily</h5>
                <p className="text-2xl font-black text-[#0369A1] tracking-tight">
                    {stats.avgDaily} <span className="text-xs font-black opacity-60">Liters</span>
                </p>
            </div>
            <div className="bg-[#E8FBF2] p-6 rounded-[2rem] border border-green-50/50 shadow-sm">
                <h5 className="text-[10px] font-black text-green-700/50 uppercase tracking-widest mb-2">Best Streak</h5>
                <p className="text-2xl font-black text-[#065F46] tracking-tight">
                    {stats.bestStreak} <span className="text-xs font-black opacity-60">Days</span>
                </p>
            </div>
        </div>
      </div>

      {/* Account Settings List */}
      <div className="mb-12">
        <h4 className="text-xl font-black text-[#1E293B] tracking-tight mb-4">Account Settings</h4>
        <div className="space-y-3">
            <button 
              onClick={() => { setTempGoal(profile.dailyGoal.toString()); setActiveModal('goal'); }}
              className="w-full bg-slate-50/50 rounded-[2rem] p-5 flex items-center gap-4 group active:scale-[0.98] transition-all border border-slate-50"
            >
                <div className="w-12 h-12 bg-[#E0F7FA] rounded-2xl flex items-center justify-center text-[#33C2E1] shadow-sm">
                    <Target size={24} strokeWidth={2.5} />
                </div>
                <div className="flex-1 text-left">
                    <h5 className="text-sm font-black text-slate-800 tracking-tight">Daily Goal</h5>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Current: {profile.dailyGoal}ml</p>
                </div>
                <ChevronRight size={18} className="text-slate-300 group-hover:text-[#33C2E1] transition-colors" />
            </button>

            <button 
              onClick={() => setActiveModal('reminders')}
              className="w-full bg-slate-50/50 rounded-[2rem] p-5 flex items-center gap-4 group active:scale-[0.98] transition-all border border-slate-50"
            >
                <div className="w-12 h-12 bg-[#FEF3C7] rounded-2xl flex items-center justify-center text-[#D97706] shadow-sm">
                    <Bell size={24} strokeWidth={2.5} className={profile.remindersEnabled ? 'fill-current' : ''} />
                </div>
                <div className="flex-1 text-left">
                    <h5 className="text-sm font-black text-slate-800 tracking-tight">Reminders</h5>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                      {profile.remindersEnabled ? `Every ${profile.reminderFrequency}` : 'Off'}
                    </p>
                </div>
                <ChevronRight size={18} className="text-slate-300 group-hover:text-[#33C2E1] transition-colors" />
            </button>
        </div>
      </div>

      {/* Modal Overlays */}
      {activeModal && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center px-4 pb-24 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-8 duration-500 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                {activeModal === 'avatar' && 'Change Avatar'}
                {activeModal === 'goal' && 'Daily Target'}
                {activeModal === 'reminders' && 'Reminders'}
              </h2>
              <button onClick={() => setActiveModal(null)} className="p-2 bg-slate-50 rounded-full text-slate-400"><X size={20}/></button>
            </div>

            {activeModal === 'avatar' && (
              <div className="space-y-6">
                <div className="flex justify-center mb-4">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-[10px] font-black text-[#33C2E1] bg-cyan-50 px-6 py-3 rounded-full shadow-sm hover:bg-cyan-100 transition-colors uppercase tracking-widest"
                  >
                    <Upload size={14} /> Upload Custom Photo
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {PRESET_AVATARS.map(id => (
                    <button
                      key={id}
                      onClick={() => { updateAndSave({ ...profile, avatarId: id }); setActiveModal(null); }}
                      className={`relative rounded-2xl overflow-hidden aspect-square border-2 transition-all ${
                        profile.avatarId === id ? 'border-[#33C2E1] scale-105 shadow-md' : 'border-transparent hover:scale-105'
                      }`}
                    >
                      <img src={`https://i.pravatar.cc/150?img=${id}`} className="w-full h-full object-cover" alt="Avatar" />
                      {profile.avatarId === id && (
                        <div className="absolute inset-0 bg-[#33C2E1]/20 flex items-center justify-center">
                          <Check className="text-white drop-shadow-md" size={20} strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeModal === 'goal' && (
              <div className="space-y-6">
                <div className="bg-slate-50 rounded-3xl p-8 flex flex-col items-center">
                  <div className="flex items-baseline gap-2 mb-2">
                    <input 
                      type="number" 
                      value={tempGoal}
                      onChange={(e) => setTempGoal(e.target.value)}
                      className="text-5xl font-black text-slate-800 bg-transparent w-32 text-center outline-none border-b-4 border-[#33C2E1] pb-2"
                      autoFocus
                    />
                    <span className="text-xl font-black text-slate-400 uppercase">ML</span>
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-4">We recommend 2.5 Liters</p>
                </div>
                <button 
                  onClick={handleSaveGoal}
                  className="w-full py-5 bg-[#33C2E1] text-white rounded-[2rem] font-black text-lg shadow-xl shadow-cyan-100 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Save size={20} /> Update Goal
                </button>
              </div>
            )}

            {activeModal === 'reminders' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="text-base font-black text-slate-800">Enable Notifications</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Push reminders to your phone</p>
                  </div>
                  <button 
                    onClick={() => updateAndSave({ ...profile, remindersEnabled: !profile.remindersEnabled })}
                    className={`w-14 h-8 rounded-full transition-all duration-300 relative ${profile.remindersEnabled ? 'bg-[#33C2E1]' : 'bg-slate-200'}`}
                  >
                    <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-all duration-300 ${profile.remindersEnabled ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block text-left px-1">Reminder Frequency</span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {FREQUENCIES.map((freq) => (
                      <button 
                        key={freq} 
                        onClick={() => updateAndSave({ ...profile, reminderFrequency: freq })} 
                        className={`py-3 rounded-[1.25rem] text-[10px] font-black transition-all border-2 ${
                          profile.reminderFrequency === freq 
                            ? 'bg-white border-[#33C2E1] text-slate-800 shadow-md' 
                            : 'bg-slate-50/50 border-transparent text-slate-300'
                        }`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50/60 rounded-[1.8rem] p-5 flex items-center gap-4 border border-slate-100/50">
                  <div className="w-11 h-11 bg-[#FEF3C7] rounded-2xl flex items-center justify-center">
                    <Moon size={22} className="text-[#D97706] fill-current" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Quiet Hours</span>
                    <p className="text-base font-black text-[#1E293B]">10 PM - 7 AM</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};