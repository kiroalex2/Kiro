export interface DailyStreakData {
  currentStreak: number;
  maxStreak: number;
  lastPlayedDate: string | null;
  todayRecorded: boolean;
  streakMilestoneBonus: number; // e.g. bonus percentage or multiplier
}

const STORAGE_KEY = 'cairo_runner_streak_v1';

export function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getDaysDifference(earlierDateStr: string, laterDateStr: string): number {
  const [y1, m1, d1] = earlierDateStr.split('-').map(Number);
  const [y2, m2, d2] = laterDateStr.split('-').map(Number);
  const date1 = new Date(y1, m1 - 1, d1);
  const date2 = new Date(y2, m2 - 1, d2);
  const diffTime = date2.getTime() - date1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export class StreakManager {
  private static instance: StreakManager;

  private constructor() {}

  public static getInstance(): StreakManager {
    if (!StreakManager.instance) {
      StreakManager.instance = new StreakManager();
    }
    return StreakManager.instance;
  }

  public getStreakData(): DailyStreakData {
    const today = getTodayDateString();

    if (typeof localStorage === 'undefined') {
      return {
        currentStreak: 1,
        maxStreak: 1,
        lastPlayedDate: today,
        todayRecorded: true,
        streakMilestoneBonus: 0,
      };
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          currentStreak: 1,
          maxStreak: 1,
          lastPlayedDate: null,
          todayRecorded: false,
          streakMilestoneBonus: 0,
        };
      }

      const parsed = JSON.parse(raw);
      const lastDate = parsed.lastPlayedDate;

      if (!lastDate) {
        return {
          currentStreak: 1,
          maxStreak: 1,
          lastPlayedDate: null,
          todayRecorded: false,
          streakMilestoneBonus: 0,
        };
      }

      const diff = getDaysDifference(lastDate, today);

      if (diff === 0) {
        // Already played today
        const current = parsed.currentStreak || 1;
        const max = Math.max(parsed.maxStreak || 1, current);
        return {
          currentStreak: current,
          maxStreak: max,
          lastPlayedDate: lastDate,
          todayRecorded: true,
          streakMilestoneBonus: this.calculateBonus(current),
        };
      } else if (diff === 1) {
        // Played yesterday, waiting for today's run to record increment or currently active streak
        const current = parsed.currentStreak || 1;
        const max = Math.max(parsed.maxStreak || 1, current);
        return {
          currentStreak: current,
          maxStreak: max,
          lastPlayedDate: lastDate,
          todayRecorded: false,
          streakMilestoneBonus: this.calculateBonus(current),
        };
      } else {
        // Missed one or more days, streak reset
        return {
          currentStreak: 1,
          maxStreak: parsed.maxStreak || 1,
          lastPlayedDate: lastDate,
          todayRecorded: false,
          streakMilestoneBonus: 0,
        };
      }
    } catch {
      return {
        currentStreak: 1,
        maxStreak: 1,
        lastPlayedDate: null,
        todayRecorded: false,
        streakMilestoneBonus: 0,
      };
    }
  }

  public recordPlayToday(): DailyStreakData {
    const today = getTodayDateString();
    const currentData = this.getStreakData();

    if (currentData.todayRecorded && currentData.lastPlayedDate === today) {
      return currentData;
    }

    let newCurrentStreak = 1;
    let newMaxStreak = currentData.maxStreak || 1;

    if (currentData.lastPlayedDate) {
      const diff = getDaysDifference(currentData.lastPlayedDate, today);
      if (diff === 1) {
        // Consecutive day
        newCurrentStreak = (currentData.currentStreak || 0) + 1;
      } else if (diff === 0) {
        newCurrentStreak = currentData.currentStreak || 1;
      } else {
        // Streak broken
        newCurrentStreak = 1;
      }
    } else {
      newCurrentStreak = 1;
    }

    newMaxStreak = Math.max(newMaxStreak, newCurrentStreak);

    const updatedData: DailyStreakData = {
      currentStreak: newCurrentStreak,
      maxStreak: newMaxStreak,
      lastPlayedDate: today,
      todayRecorded: true,
      streakMilestoneBonus: this.calculateBonus(newCurrentStreak),
    };

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
      } catch {}
    }

    return updatedData;
  }

  private calculateBonus(streak: number): number {
    // 5% bonus score per day of streak up to +50%
    return Math.min(50, streak * 5);
  }
}

export const streakManager = StreakManager.getInstance();
