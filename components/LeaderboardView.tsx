import React, { useState, useMemo } from 'react';
import { ArrowLeft, Share2, Crown, ChevronRight } from 'lucide-react';
import { UserProfile, HydrationLog } from '../types';

interface LeaderboardViewProps {
  profile: UserProfile;
  logs: HydrationLog[];
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ profile, logs }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Calculate current user's performance
  const userStats = useMemo(() => {
    const todayStr = new Date().toDateString();
    const todayLogs = logs.filter(l => new Date(l.timestamp).toDateString() === todayStr);
    const todayTotal = todayLogs.reduce((acc, l) => acc + l.amount, 0);

    // Mock ranking logic: rank improves as you drink more
    // 1st place is around 3200ml in mock data
    let rank = 12;
    if (todayTotal > 3200) rank = 1;
    else if (todayTotal > 2800) rank = 2;
    else if (todayTotal > 2600) rank = 3;
    else if (todayTotal > 2400) rank = 5;
    else if (todayTotal > 2000) rank = 8;
    else if (todayTotal > 1500) rank = 10;

    return { todayTotal, rank };
  }, [logs]);

  const getAvatarSrc = (id: string) => {
    if (id.startsWith('data:image') || id.startsWith('http')) return id;
    return `https://i.pravatar.cc/150?img=${id}`;
  };

  // Mock Data
  const topUsers = [
    { name: 'Alex Chen', amount: 3120, rank: 1, img: 'https://i.pravatar.cc/150?img=11', badgeColor: 'bg-[#33C2E1]', podiumColor: 'bg-[#E0F7FA]/40' },
    { name: 'Sarah L.', amount: 2850, rank: 2, img: 'https://i.pravatar.cc/150?img=32', badgeColor: 'bg-[#81C744]', podiumColor: 'bg-slate-50' },
    { name: 'Marcus V.', amount: 2640, rank: 3, img: 'https://i.pravatar.cc/150?img=53', badgeColor: 'bg-[#F59E0B]', podiumColor: 'bg-slate-50' },
  ];

  const listUsers = [
    { rank: 4, name: 'Jessica Miller', streak: 12, amount: 2450, change: '+12%', changeColor: 'text-green-500' },
    { rank: 5, name: 'David Wilson', streak: 5, amount: 2280, change: '--', changeColor: 'text-gray-300' },
    { rank: 6, name: 'Elena G.', streak: 8, amount: 2100, change: '-5%', changeColor: 'text-red-400' },
    { rank: 7, name: 'Mike Ross', streak: 3, amount: 1950, change: '+2%', changeColor: 'text-green-500' },
  ];

  return (
    <div className="w-full max-w-lg mx-auto pb-48 px-4 pt-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 px-2">
        <button className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 transition-colors"><ArrowLeft size={20} className="text-slate-600" /></button>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Leaderboard</h2>
        <button className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 transition-colors"><Share2 size={20} className="text-slate-600" /></button>
      </div>

      {/* Tabs */}
      <div className="bg-slate-100/80 rounded-[2rem] p-1.5 flex mb-12 shadow-inner">
        {['Daily', 'Weekly', 'Monthly'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p.toLowerCase() as any)}
            className={`flex-1 py-3 text-sm font-black rounded-[1.5rem] transition-all duration-300 uppercase tracking-widest ${
              period === p.toLowerCase() 
                ? 'bg-white shadow-md text-[#33C2E1]' 
                : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Podium Visuals */}
      <div className="flex justify-center items-end gap-2 mb-12 relative px-2">
        <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center gap-2 -z-10 h-48">
            <div className="w-1/3 h-[60%] bg-slate-100/50 rounded-[2rem]" />
            <div className="w-1/3 h-[100%] bg-cyan-50/50 rounded-[2rem]" />
            <div className="w-1/3 h-[45%] bg-slate-100/50 rounded-[2rem]" />
        </div>

        {/* 2nd Place */}
        <div className="flex-1 flex flex-col items-center mb-4">
            <div className="relative mb-3">
                <div className="w-20 h-20 rounded-full border-4 border-[#81C744]/20 p-1">
                    <img src={topUsers[1].img} className="w-full h-full rounded-full object-cover" alt={topUsers[1].name} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#81C744] rounded-full flex items-center justify-center text-white font-black text-xs border-2 border-white shadow-sm">
                  2
                </div>
            </div>
            <h3 className="font-black text-slate-700 text-xs tracking-tight">{topUsers[1].name}</h3>
            <p className="text-[#33C2E1] font-black text-sm">{topUsers[1].amount}ml</p>
        </div>

        {/* 1st Place */}
        <div className="flex-1 flex flex-col items-center mb-8 scale-110">
             <Crown size={32} className="text-[#F59E0B] mb-2 fill-[#F59E0B] drop-shadow-sm" />
             <div className="relative mb-3">
                <div className="w-24 h-24 rounded-full border-4 border-[#33C2E1]/20 p-1">
                    <img src={topUsers[0].img} className="w-full h-full rounded-full object-cover shadow-lg" alt={topUsers[0].name} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#33C2E1] rounded-full flex items-center justify-center text-white font-black text-sm border-2 border-white shadow-md">
                  1
                </div>
             </div>
             <h3 className="font-black text-slate-800 text-base tracking-tight">{topUsers[0].name}</h3>
             <p className="text-[#33C2E1] font-black text-base">{topUsers[0].amount}ml</p>
        </div>

        {/* 3rd Place */}
        <div className="flex-1 flex flex-col items-center mb-2">
            <div className="relative mb-3">
                <div className="w-18 h-18 rounded-full border-4 border-[#F59E0B]/20 p-1">
                    <img src={topUsers[2].img} className="w-18 h-18 rounded-full object-cover" alt={topUsers[2].name} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#F59E0B] rounded-full flex items-center justify-center text-white font-black text-xs border-2 border-white shadow-sm">
                  3
                </div>
            </div>
            <h3 className="font-black text-slate-700 text-sm tracking-tight">{topUsers[2].name}</h3>
            <p className="text-[#33C2E1] font-black text-sm">{topUsers[2].amount}ml</p>
        </div>
      </div>

      {/* User List */}
      <div className="space-y-4 px-2">
        {listUsers.map((user) => (
          <div key={user.rank} className="bg-white rounded-[1.5rem] p-4 flex items-center shadow-sm border border-slate-50 transition-transform active:scale-95">
            <span className="text-slate-300 font-black w-6 text-center text-sm">{user.rank}</span>
            <div className="w-12 h-12 rounded-full bg-slate-100 mx-4 overflow-hidden border-2 border-white shadow-sm">
                <img src={`https://i.pravatar.cc/150?img=${40+user.rank}`} className="w-full h-full object-cover" alt={user.name} />
            </div>
            <div className="flex-1">
                <h4 className="font-black text-slate-700 text-sm tracking-tight">{user.name}</h4>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Streak: {user.streak} days</p>
            </div>
            <div className="text-right">
                <p className="font-black text-[#33C2E1]">{user.amount}ml</p>
                <div className={`text-[10px] font-black ${user.changeColor} bg-slate-50 px-2 py-0.5 rounded-full inline-block mt-1 tracking-tighter`}>
                    {user.change}
                </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sticky REAL User Profile Rank - Matched to current user */}
      <div className="fixed bottom-24 left-4 right-4 max-w-lg mx-auto bg-slate-800 rounded-[2.5rem] p-5 flex items-center shadow-2xl text-white animate-in slide-in-from-bottom-8 duration-500 z-50 border border-white/10 backdrop-blur-md">
          <span className="font-black w-8 text-center text-xl text-[#33C2E1]">{userStats.rank}</span>
          <div className="w-14 h-14 rounded-[1.25rem] bg-white/10 border-2 border-white/20 mx-4 overflow-hidden shadow-lg">
             <img src={getAvatarSrc(profile.avatarId)} className="w-full h-full object-cover" alt="Me" />
          </div>
          <div className="flex-1">
              <h4 className="font-black text-base tracking-tight">{profile.name} (You)</h4>
              <p className="text-[10px] text-white/50 font-black uppercase tracking-widest mt-0.5">
                {userStats.rank <= 3 ? 'Top Tier Hydrator' : `Rank ${userStats.rank} this week`}
              </p>
          </div>
          <div className="flex items-center gap-3">
              <div className="text-right">
                  <span className="font-black text-xl text-[#33C2E1]">{userStats.todayTotal}</span>
                  <span className="text-[10px] text-white/40 block font-black uppercase tracking-tighter">ml today</span>
              </div>
              <ChevronRight size={20} className="text-white/30" />
          </div>
      </div>
    </div>
  );
};