import React from 'react';

export interface DrinkType {
  id: string;
  name: string;
  icon: string; // Changed to string for serialization (icon name or base64)
  amount: number; // default amount in ml
  color: string;
  isCustom?: boolean;
}

export interface HydrationLog {
  id: string;
  amount: number;
  timestamp: Date;
  typeId: string;
}

export interface DailyStats {
  totalMl: number;
  goalMl: number;
  percentage: number;
}

export interface UserProfile {
  name: string;
  level: string;
  avatarId: string;
  bottleColor: string;
  dailyGoal: number;
  remindersEnabled: boolean;
  reminderFrequency: string;
}

export type ViewType = 'home' | 'history' | 'leaderboard' | 'profile';