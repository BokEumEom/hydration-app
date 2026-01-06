import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus, GlassWater, Droplets, Trophy, Sparkles, Bell, Moon, ChevronRight, CheckCircle2, AlarmClock, Star, Clock } from 'lucide-react';

interface OnboardingViewProps {
  onComplete: (initialGoal: number) => void;
}

interface Step {
  id: string;
  title: string;
  highlight: string;
  description: string;
  type: 'intro' | 'goal' | 'personalize' | 'summary';
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  
  // Step 2 State (Goal) - 기본값을 2000으로 설정
  const [dailyGoal, setDailyGoal] = useState(2000);
  const [goalUnit, setGoalUnit] = useState<'L' | 'ML'>('L');
  const [selectedContainer, setSelectedContainer] = useState(250);

  // Step 3 State (Personalize)
  const [systemUnit, setSystemUnit] = useState<'ML' | 'OZ'>('ML');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [reminderFrequency, setReminderFrequency] = useState('1 hour');

  const steps: Step[] = [
    {
      id: 'intro',
      type: 'intro',
      title: "Stay Hydrated,",
      highlight: "Feel Amazing",
      description: "Track your daily water intake and build healthy habits with personalized reminders.",
    },
    {
      id: 'goal',
      type: 'goal',
      title: "Set Your",
      highlight: "Daily Goal",
      description: "How much water do you want to drink every day? We recommend starting with 2.0L.",
    },
    {
      id: 'personalize',
      type: 'personalize',
      title: "Personalize",
      highlight: "Experience",
      description: "Choose your preferred units and set up reminders to stay hydrated throughout the day.",
    },
    {
      id: 'summary',
      type: 'summary',
      title: "You're",
      highlight: "All Set!",
      description: "Your personalized hydration plan is ready. Let's start building healthy habits together.",
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(dailyGoal);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const adjustGoal = (amount: number) => {
    setDailyGoal(prev => Math.max(500, Math.min(10000, prev + amount)));
  };

  const currentStepData = steps[currentStep];
  const glassesPerDay = Math.ceil(dailyGoal / selectedContainer);

  return (
    <div className="fixed inset-0 bg-white z-[200] flex flex-col items-center p-8 text-center animate-in fade-in duration-500 overflow-y-auto">
      {/* Top Navigation - Dots at top for all steps per Image 2, 3, 4 */}
      <div className="w-full flex justify-between items-center mb-8 shrink-0">
        <button 
          onClick={handleBack}
          className={`p-2.5 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors ${currentStep === 0 ? 'invisible' : 'visible'}`}
        >
          <ArrowLeft size={20} className="text-slate-400" />
        </button>

        <div className="flex gap-2">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`h-2 rounded-full transition-all duration-500 ${
                i === currentStep ? 'w-6 bg-[#33C2E1]' : 'w-2 bg-[#E2E8F0]'
              }`} 
            />
          ))}
        </div>
        
        <div className="w-10"></div>
      </div>

      <div className="w-full flex-1 flex flex-col items-center max-sm mx-auto">
        {/* Step Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-black text-[#1E293B] tracking-tight leading-tight">
            {currentStepData.title} <span className="text-[#33C2E1]">{currentStepData.highlight}</span>
          </h1>
          <p className="mt-3 text-slate-400 font-bold text-sm px-4 leading-relaxed">
            {currentStepData.description}
          </p>
        </div>

        {/* Step Specific Illustration / Form */}
        {currentStepData.type === 'intro' && (
          <div className="flex-1 flex flex-col items-center justify-center animate-in zoom-in-95 duration-700">
             <div className="relative w-72 h-72 flex items-center justify-center">
               <div className="absolute inset-0 bg-[#E0F7FA]/40 rounded-full scale-110"></div>
               <div className="relative w-48 h-56 bg-[#33C2E1] rounded-full shadow-lg" style={{ borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' }}>
                  <div className="absolute top-[15%] left-[20%] w-[18%] h-[35%] bg-white/40 rounded-full rotate-[15deg]"></div>
               </div>
            </div>
          </div>
        )}

        {currentStepData.type === 'goal' && (
          <div className="w-full space-y-6 animate-in slide-in-from-right-8 duration-500">
            {/* Bottle Illustration per Image 2 */}
            <div className="relative w-48 h-48 flex items-center justify-center mx-auto">
              <div className="absolute inset-0 bg-[#F0FBFF] rounded-full"></div>
              <div className="relative z-10 w-24 h-32">
                <svg viewBox="0 0 100 200" className="w-full h-full drop-shadow-md">
                   <path d="M30,15 L70,15 Q75,15 75,20 L75,45 Q75,55 85,65 L85,180 Q85,195 70,195 L30,195 Q15,195 15,180 L15,65 Q25,55 25,45 L25,20 Q25,15 30,15 Z" className="fill-[#33C2E1]" />
                   <path d="M40,30 L60,30" className="stroke-white/40 stroke-[4px] stroke-linecap-round" />
                </svg>
              </div>
            </div>

            {/* Amount Card */}
            <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/50">
               <div className="flex justify-between items-center mb-6">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Total Amount</span>
                  <div className="bg-slate-50 p-1 rounded-full flex shadow-inner border border-slate-100">
                    <button onClick={() => setGoalUnit('L')} className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all ${goalUnit === 'L' ? 'bg-white text-[#33C2E1] shadow-md border border-slate-100' : 'text-slate-300'}`}>LITERS</button>
                    <button onClick={() => setGoalUnit('ML')} className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all ${goalUnit === 'ML' ? 'bg-white text-[#33C2E1] shadow-md border border-slate-100' : 'text-slate-300'}`}>ML</button>
                  </div>
               </div>
               
               <div className="flex items-center justify-between gap-4">
                  <button onClick={() => adjustGoal(-100)} className="w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center text-[#33C2E1] border border-slate-50 active:scale-90 transition-transform"><Minus size={20} strokeWidth={3} /></button>
                  <div className="flex flex-col items-center">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black text-slate-800 tracking-tighter">{goalUnit === 'L' ? (dailyGoal / 1000).toFixed(1) : dailyGoal}</span>
                      <span className="text-xl font-black text-slate-400 uppercase">{goalUnit === 'L' ? 'L' : 'ml'}</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 mt-1">Recommended for you</span>
                  </div>
                  <button onClick={() => adjustGoal(100)} className="w-12 h-12 bg-[#33C2E1] rounded-full shadow-lg shadow-cyan-100 flex items-center justify-center text-white active:scale-90 transition-transform"><Plus size={20} strokeWidth={3} /></button>
               </div>
            </div>

            {/* Container Grid per Image 2 */}
            <div className="space-y-4">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block text-left">Select Container Size</span>
               <div className="grid grid-cols-3 gap-3">
                  {[
                    { size: 250, label: '250ml', icon: GlassWater },
                    { size: 500, label: '500ml', icon: Droplets },
                    { size: 1000, label: '1L', icon: Droplets }
                  ].map((item) => (
                    <button key={item.size} onClick={() => setSelectedContainer(item.size)} className={`flex flex-col items-center justify-center p-4 rounded-[1.8rem] border-2 transition-all ${selectedContainer === item.size ? 'bg-white border-[#33C2E1] shadow-lg shadow-cyan-50' : 'bg-slate-50 border-transparent text-slate-300'}`}>
                      <item.icon size={22} className={`mb-2 ${selectedContainer === item.size ? 'text-[#33C2E1]' : 'text-slate-200'}`} />
                      <span className={`text-[11px] font-black ${selectedContainer === item.size ? 'text-slate-800' : 'text-slate-400'}`}>{item.label}</span>
                    </button>
                  ))}
               </div>
               <p className="text-slate-400 text-xs font-bold">That's about <span className="text-[#33C2E1] font-black">{glassesPerDay} {selectedContainer === 250 ? 'glasses' : 'bottles'}</span> a day</p>
            </div>
          </div>
        )}

        {currentStepData.type === 'personalize' && (
          <div className="w-full space-y-6 animate-in slide-in-from-right-8 duration-500">
            {/* Unit Preference Card per Image 3 */}
            <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/50 flex items-center justify-between">
              <div className="text-left">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-1">Water Units</span>
                <h4 className="text-base font-black text-slate-800">Preferred System</h4>
              </div>
              <div className="bg-slate-50 p-1 rounded-full flex shadow-inner border border-slate-100">
                <button onClick={() => setSystemUnit('ML')} className={`px-5 py-2 rounded-full text-[11px] font-black transition-all ${systemUnit === 'ML' ? 'bg-white text-[#33C2E1] shadow-md border border-slate-100' : 'text-slate-400'}`}>ML</button>
                <button onClick={() => setSystemUnit('OZ')} className={`px-5 py-2 rounded-full text-[11px] font-black transition-all ${systemUnit === 'OZ' ? 'bg-white text-[#33C2E1] shadow-md border border-slate-100' : 'text-slate-400'}`}>OZ</button>
              </div>
            </div>

            {/* Reminders Card per Image 3 */}
            <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-1">Daily Reminders</span>
                  <h4 className="text-base font-black text-slate-800">Enable Notifications</h4>
                </div>
                <button 
                  onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                  className={`w-14 h-8 rounded-full transition-all duration-300 relative ${notificationsEnabled ? 'bg-[#33C2E1]' : 'bg-slate-200'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-all duration-300 ${notificationsEnabled ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              <div className="space-y-4">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest block text-left">Reminder Frequency</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {['30 min', '1 hour', '2 hours', '3 hours', '4 hours', 'Custom'].map((freq) => (
                    <button key={freq} onClick={() => setReminderFrequency(freq)} className={`py-3 rounded-[1.25rem] text-[10px] font-black transition-all border-2 ${reminderFrequency === freq ? 'bg-white border-[#33C2E1] text-slate-800 shadow-md' : 'bg-slate-50/50 border-transparent text-slate-300'}`}>
                      {freq}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quiet Hours Section per Image 3 */}
            <div className="bg-white rounded-[1.8rem] p-5 border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] flex items-center justify-center text-[#166534]">
                <Moon size={22} className="fill-current" />
              </div>
              <div className="flex-1 text-left">
                <h4 className="text-sm font-black text-slate-800">Quiet Hours</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">10 PM - 7 AM</p>
              </div>
              <ChevronRight size={18} className="text-slate-300" />
            </div>
          </div>
        )}

        {currentStepData.type === 'summary' && (
          <div className="w-full flex-1 flex flex-col animate-in slide-in-from-bottom-8 duration-500">
            {/* Trophy Illustration per Image 4 */}
            <div className="relative w-64 h-64 flex items-center justify-center mx-auto mb-6">
              <div className="absolute inset-0 bg-[#F0FBFF] rounded-full"></div>
              <div className="relative z-10 w-40 h-40 bg-white/40 rounded-full flex items-center justify-center border-[6px] border-white shadow-xl">
                 <Trophy size={80} className="text-[#33C2E1]" strokeWidth={2.2} />
              </div>
              <div className="absolute -left-2 bottom-12 w-14 h-14 bg-[#84CC16] rounded-2xl flex items-center justify-center shadow-lg transform -rotate-12 animate-pulse">
                <CheckCircle2 size={30} className="text-white" strokeWidth={3} />
              </div>
              <div className="absolute -right-2 top-10 w-12 h-12 bg-[#DCFCE7] rounded-2xl flex items-center justify-center shadow-md transform rotate-12">
                <Star size={24} className="text-[#166534] fill-[#166534]" />
              </div>
            </div>

            {/* Summary Cards per Image 4 */}
            <div className="w-full space-y-3">
              <div className="bg-slate-50/60 rounded-[1.8rem] p-4 flex items-center gap-4 border border-slate-100/50">
                <div className="w-11 h-11 bg-[#E0F7FA] rounded-2xl flex items-center justify-center">
                  <Droplets size={22} className="text-[#33C2E1]" />
                </div>
                <div className="text-left flex-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Daily Goal</span>
                  <p className="text-base font-black text-[#1E293B]">{dailyGoal.toLocaleString()} ML / Day</p>
                </div>
              </div>
              <div className="bg-slate-50/60 rounded-[1.8rem] p-4 flex items-center gap-4 border border-slate-100/50">
                <div className="w-11 h-11 bg-[#DCFCE7] rounded-2xl flex items-center justify-center">
                  <Clock size={22} className="text-[#166534] stroke-[2.5]" />
                </div>
                <div className="text-left flex-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Reminders</span>
                  <p className="text-base font-black text-[#1E293B]">Every {reminderFrequency}</p>
                </div>
              </div>
              <div className="bg-slate-50/60 rounded-[1.8rem] p-4 flex items-center gap-4 border border-slate-100/50">
                <div className="w-11 h-11 bg-[#FEF3C7] rounded-2xl flex items-center justify-center">
                  <Moon size={22} className="text-[#D97706] fill-current" />
                </div>
                <div className="text-left flex-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Quiet Hours</span>
                  <p className="text-base font-black text-[#1E293B]">10 PM - 7 AM</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Bottom Controls */}
      <div className="w-full max-w-sm shrink-0 pb-4 mt-8">
        <button 
          onClick={handleNext}
          className="w-full bg-[#33C2E1] hover:bg-[#2db2cf] text-white py-5 rounded-[2rem] font-black text-lg tracking-wide shadow-xl shadow-cyan-100 flex items-center justify-center gap-2 active:scale-95 transition-all group"
        >
          {currentStep === 0 ? "Get Started" : currentStep === steps.length - 1 ? "Start Tracking" : "Next"}
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>

        <div className="flex flex-col items-center mt-6">
            <p className="text-sm font-bold text-slate-400">
                Already have an account? <button onClick={() => onComplete(dailyGoal)} className="text-[#33C2E1] font-black ml-1">Log in</button>
            </p>
        </div>
      </div>
    </div>
  );
};