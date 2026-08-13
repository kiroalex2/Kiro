import { ActiveDailyBonus, DailyLoginRewardTier, DailyLoginRewardsData, LoginRewardPowerUp } from '../types';
import { getDaysDifference, getTodayDateString, streakManager } from './streakManager';

export const REWARD_TIERS: DailyLoginRewardTier[] = [
  {
    day: 1,
    title: 'Scarab Blessing',
    subtitle: 'Kickstart your expedition',
    scarabs: 25,
    scoreMultiplier: 1.1,
    powerUp: 'none',
    powerUpDuration: 0,
  },
  {
    day: 2,
    title: 'Nile Rush',
    subtitle: 'Swift golden breeze',
    scarabs: 50,
    scoreMultiplier: 1.25,
    powerUp: 'none',
    powerUpDuration: 0,
  },
  {
    day: 3,
    title: 'Eye of Horus',
    subtitle: 'Magnetic relic aura on run start',
    scarabs: 75,
    scoreMultiplier: 1.25,
    powerUp: 'magnet',
    powerUpDuration: 12,
  },
  {
    day: 4,
    title: "Bastet's Agility",
    subtitle: 'Feline double jump starter surge',
    scarabs: 100,
    scoreMultiplier: 1.35,
    powerUp: 'doubleJump',
    powerUpDuration: 15,
  },
  {
    day: 5,
    title: 'Ankh of Eternal Life',
    subtitle: 'Divine shield & massive scarabs',
    scarabs: 150,
    scoreMultiplier: 1.4,
    powerUp: 'invincible',
    powerUpDuration: 10,
  },
  {
    day: 6,
    title: 'Solar Radiance',
    subtitle: 'Blazing score amplification',
    scarabs: 200,
    scoreMultiplier: 1.5,
    powerUp: 'none',
    powerUpDuration: 0,
  },
  {
    day: 7,
    title: "Pharaoh's Ascension",
    subtitle: 'Double score & supreme starter relics',
    scarabs: 350,
    scoreMultiplier: 2.0,
    powerUp: 'invincible',
    powerUpDuration: 14,
    isGrandPrize: true,
  },
];

const STORAGE_KEY = 'cairo_runner_login_rewards_v1';

export class DailyRewardsManager {
  private static instance: DailyRewardsManager;

  private constructor() {}

  public static getInstance(): DailyRewardsManager {
    if (!DailyRewardsManager.instance) {
      DailyRewardsManager.instance = new DailyRewardsManager();
    }
    return DailyRewardsManager.instance;
  }

  public getRewardsData(): DailyLoginRewardsData {
    const today = getTodayDateString();
    const streakData = streakManager.getStreakData();
    const streakDays = Math.max(1, streakData.currentStreak || 1);
    const currentDay = ((streakDays - 1) % 7) + 1;

    const defaultState: DailyLoginRewardsData = {
      streakDays,
      currentDay,
      lastClaimDate: null,
      claimedToday: false,
      activeBonus: null,
      totalRewardsClaimed: 0,
    };

    if (typeof localStorage === 'undefined') {
      return defaultState;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return defaultState;
      }

      const parsed = JSON.parse(raw);
      const lastClaim = parsed.lastClaimDate;
      const claimedToday = lastClaim === today;
      let activeBonus: ActiveDailyBonus | null = null;

      if (claimedToday && parsed.activeBonus && parsed.activeBonus.claimedDate === today) {
        activeBonus = parsed.activeBonus;
      }

      return {
        streakDays,
        currentDay,
        lastClaimDate: lastClaim || null,
        claimedToday,
        activeBonus,
        totalRewardsClaimed: parsed.totalRewardsClaimed || 0,
      };
    } catch {
      return defaultState;
    }
  }

  public claimTodayReward(): { success: boolean; reward: DailyLoginRewardTier; data: DailyLoginRewardsData } {
    const today = getTodayDateString();
    const currentData = this.getRewardsData();
    const tier = REWARD_TIERS[currentData.currentDay - 1] || REWARD_TIERS[0];

    // Ensure streak is logged today when claiming
    streakManager.recordPlayToday();
    const updatedStreak = streakManager.getStreakData();
    const streakDays = Math.max(1, updatedStreak.currentStreak || 1);
    const currentDay = ((streakDays - 1) % 7) + 1;

    const activeBonus: ActiveDailyBonus = {
      day: currentDay,
      title: tier.title,
      scarabsBonus: tier.scarabs,
      scoreMultiplier: tier.scoreMultiplier,
      powerUp: tier.powerUp,
      powerUpDuration: tier.powerUpDuration,
      claimedDate: today,
    };

    const updatedData: DailyLoginRewardsData = {
      streakDays,
      currentDay,
      lastClaimDate: today,
      claimedToday: true,
      activeBonus,
      totalRewardsClaimed: (currentData.totalRewardsClaimed || 0) + 1,
    };

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
      } catch {}
    }

    return {
      success: true,
      reward: tier,
      data: updatedData,
    };
  }

  public getActiveBonus(): ActiveDailyBonus | null {
    const data = this.getRewardsData();
    if (data.claimedToday && data.activeBonus) {
      return data.activeBonus;
    }
    return null;
  }
}

export const dailyRewardsManager = DailyRewardsManager.getInstance();
