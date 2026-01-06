import React, { useState, useEffect, useMemo } from 'react';
import { HomeView } from './components/HomeView';
import { HistoryView } from './components/HistoryView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { BottomNav } from './components/BottomNav';
import { OnboardingView } from './components/OnboardingView';
import { HydrationLog, ViewType, UserProfile, DrinkType } from './types';

const App: React.FC = () => {
  // Check if onboarding is completed
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    return localStorage.getItem('hasCompletedOnboarding') === 'true';
  });

  // Persistence for Hydration Logs
  const [logs, setLogs] = useState<HydrationLog[]>(() => {
    const saved = localStorage.getItem('hydrationLogs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((log: any) => ({
          ...log,
          timestamp: new Date(log.timestamp)
        }));
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // Persistence for Custom Drinks
  const [customDrinks, setCustomDrinks] = useState<DrinkType[]>(() => {
    const saved = localStorage.getItem('customDrinks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // Persistence for User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('userProfile');
    const defaultProfile: UserProfile = {
      name: 'Alex Rivera',
      level: 'Level 1 Hydrator',
      avatarId: '12',
      bottleColor: '#22d3ee', // Default Cyan
      dailyGoal: 2000,
      remindersEnabled: true,
      reminderFrequency: '1 hour'
    };
    
    if (saved) {
      try {
        return { ...defaultProfile, ...JSON.parse(saved) };
      } catch (e) {
        return defaultProfile;
      }
    }
    return defaultProfile;
  });

  const [currentView, setCurrentView] = useState<ViewType>('home');

  useEffect(() => {
    localStorage.setItem('hydrationLogs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('customDrinks', JSON.stringify(customDrinks));
  }, [customDrinks]);

  useEffect(() => {
    try {
      localStorage.setItem('userProfile', JSON.stringify(userProfile));
    } catch (e) {
      console.error("Failed to save profile. Storage might be full.", e);
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        alert("Memory full! Please use a smaller profile picture.");
      }
    }
  }, [userProfile]);

  const todayLogs = useMemo(() => {
    const today = new Date().toDateString();
    return logs.filter(log => new Date(log.timestamp).toDateString() === today);
  }, [logs]);

  const totalIntakeToday = todayLogs.reduce((acc, log) => acc + log.amount, 0);
  const percentageToday = Math.min(100, Math.round((totalIntakeToday / userProfile.dailyGoal) * 100)); 

  const handleAddWater = (amount: number, typeId: string) => {
    const newLog: HydrationLog = {
      id: Date.now().toString(),
      amount,
      typeId,
      timestamp: new Date(),
    };
    setLogs([...logs, newLog]);
  };

  const handleRemoveLast = () => {
    if (logs.length === 0) return;
    setLogs(logs.slice(0, -1));
  };

  const handleAddCustomDrink = (drink: DrinkType) => {
    setCustomDrinks([...customDrinks, { ...drink, isCustom: true }]);
  };

  const handleOnboardingComplete = (initialGoal: number) => {
    // Note: In a real app, we'd pass reminder settings too, for now we set goal and defaults
    setUserProfile(prev => ({ ...prev, dailyGoal: initialGoal }));
    localStorage.setItem('hasCompletedOnboarding', 'true');
    setHasCompletedOnboarding(true);
  };

  if (!hasCompletedOnboarding) {
    return <OnboardingView onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-[#ecfeff] relative overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-64 h-64 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
      <div className="fixed bottom-20 right-0 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-x-1/2 translate-y-1/2 pointer-events-none"></div>

      <main className="min-h-screen">
        {currentView === 'home' && (
          <HomeView 
            totalIntake={totalIntakeToday} 
            percentage={percentageToday} 
            onAdd={handleAddWater} 
            onRemoveLast={handleRemoveLast}
            bottleColor={userProfile.bottleColor}
            dailyGoal={userProfile.dailyGoal}
            onViewChange={setCurrentView}
            customDrinks={customDrinks}
            onAddCustomDrink={handleAddCustomDrink}
          />
        )}
        {currentView === 'history' && (
          <HistoryView 
            logs={logs} 
            dailyGoal={userProfile.dailyGoal} 
            customDrinks={customDrinks}
          />
        )}
        {currentView === 'leaderboard' && (
          <LeaderboardView 
            profile={userProfile} 
            logs={logs} 
          />
        )}
        {currentView === 'profile' && (
          <ProfileView 
            profile={userProfile} 
            onUpdateProfile={setUserProfile}
            logs={logs}
          />
        )}
      </main>

      <BottomNav currentView={currentView} onChange={setCurrentView} />
    </div>
  );
};

export default App;