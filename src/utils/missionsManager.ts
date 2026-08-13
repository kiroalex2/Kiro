import { DailyMission, GameStats, MissionType, PowerUpState } from '../types';
import { soundEngine } from './audio';

interface MissionTemplate {
  type: MissionType;
  title: string;
  descriptionTemplate: string;
  targets: number[];
  rewards: number[];
  unit: string;
  icon: DailyMission['icon'];
  isSingleRunPeak?: boolean;
}

const MISSION_TEMPLATES: MissionTemplate[] = [
  {
    type: 'collect_scarabs',
    title: 'Scarab Collector',
    descriptionTemplate: 'Collect {target} Golden & Turquoise Scarabs',
    targets: [50, 100, 160],
    rewards: [1500, 3000, 5000],
    unit: 'Scarabs',
    icon: 'scarab',
  },
  {
    type: 'run_distance',
    title: 'Rooftop Marathon',
    descriptionTemplate: 'Sprint {target}m across Cairo rooftops',
    targets: [750, 1500, 2500],
    rewards: [2000, 4000, 6500],
    unit: 'm',
    icon: 'distance',
  },
  {
    type: 'perform_jumps',
    title: 'Skyline Acrobat',
    descriptionTemplate: 'Perform {target} Rooftop Leaps & Gaps',
    targets: [20, 40, 70],
    rewards: [1200, 2400, 4200],
    unit: 'Jumps',
    icon: 'jump',
  },
  {
    type: 'perform_slides',
    title: 'Low Clearance Master',
    descriptionTemplate: 'Execute {target} Low Slides under barriers',
    targets: [12, 25, 45],
    rewards: [1200, 2500, 4500],
    unit: 'Slides',
    icon: 'slide',
  },
  {
    type: 'reach_combo',
    title: 'Desert Flow Streak',
    descriptionTemplate: 'Achieve a {target}.0x Multiplier Combo streak',
    targets: [2, 3, 4],
    rewards: [1800, 3200, 5500],
    unit: 'x Combo',
    icon: 'combo',
    isSingleRunPeak: true,
  },
  {
    type: 'collect_powerups',
    title: 'Sacred Relic Seeker',
    descriptionTemplate: 'Claim {target} Divine Power-Up Relics',
    targets: [3, 6, 10],
    rewards: [2000, 3800, 6000],
    unit: 'Relics',
    icon: 'relic',
  },
  {
    type: 'reach_district',
    title: 'District Explorer',
    descriptionTemplate: 'Survive and reach District {target} in a run',
    targets: [2, 3, 4],
    rewards: [2500, 4500, 7500],
    unit: 'District',
    icon: 'district',
    isSingleRunPeak: true,
  },
  {
    type: 'single_score',
    title: 'Cairo Legend',
    descriptionTemplate: 'Score {target} Points in a single expedition',
    targets: [8000, 16000, 30000],
    rewards: [2500, 5000, 8500],
    unit: 'PTS',
    icon: 'score',
    isSingleRunPeak: true,
  },
];

const STORAGE_KEY = 'cairo_daily_missions_v1';

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// Simple deterministic pseudo-random hash from date string
function getDailySeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateDailyMissions(dateStr: string = getTodayDateString()): DailyMission[] {
  const seed = getDailySeed(dateStr);
  const shuffledTemplates = [...MISSION_TEMPLATES].sort((a, b) => {
    const hashA = (seed * 31 + a.type.charCodeAt(0) * 17) % 1000;
    const hashB = (seed * 31 + b.type.charCodeAt(0) * 17) % 1000;
    return hashA - hashB;
  });

  // Pick 3 diverse missions
  const selectedTemplates = shuffledTemplates.slice(0, 3);

  return selectedTemplates.map((template, idx) => {
    // Pick difficulty tier (0 = easy, 1 = med, 2 = hard)
    const tierIdx = (seed + idx * 7) % template.targets.length;
    const target = template.targets[tierIdx];
    const reward = template.rewards[tierIdx];
    const desc = template.descriptionTemplate.replace('{target}', target.toLocaleString());

    return {
      id: `mission_${dateStr}_${template.type}_${idx}`,
      type: template.type,
      title: template.title,
      description: desc,
      target,
      current: 0,
      rewardPoints: reward,
      completed: false,
      claimed: false,
      unit: template.unit,
      icon: template.icon,
    };
  });
}

export interface DailyMissionsState {
  date: string;
  missions: DailyMission[];
  totalBonusPointsEarned: number;
}

export class MissionsManager {
  private static instance: MissionsManager;
  private state: DailyMissionsState;
  private lastCheckedStats: {
    scarabs: number;
    distance: number;
    jumpsDone: number;
    slidesDone: number;
    powerUpsCollected: number;
  } = {
    scarabs: 0,
    distance: 0,
    jumpsDone: 0,
    slidesDone: 0,
    powerUpsCollected: 0,
  };

  private constructor() {
    this.state = this.loadState();
  }

  public static getInstance(): MissionsManager {
    if (!MissionsManager.instance) {
      MissionsManager.instance = new MissionsManager();
    }
    return MissionsManager.instance;
  }

  private loadState(): DailyMissionsState {
    const today = getTodayDateString();
    if (typeof localStorage === 'undefined') {
      return { date: today, missions: generateDailyMissions(today), totalBonusPointsEarned: 0 };
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: DailyMissionsState = JSON.parse(raw);
        if (parsed.date === today && Array.isArray(parsed.missions) && parsed.missions.length === 3) {
          return parsed;
        }
      }
    } catch {
      // ignore JSON parse error
    }

    // New day or first time
    const newState: DailyMissionsState = {
      date: today,
      missions: generateDailyMissions(today),
      totalBonusPointsEarned: 0,
    };
    this.saveState(newState);
    return newState;
  }

  private saveState(state: DailyMissionsState = this.state) {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable
    }
  }

  public getMissions(): DailyMission[] {
    // Check if day rolled over
    const today = getTodayDateString();
    if (this.state.date !== today) {
      this.state = {
        date: today,
        missions: generateDailyMissions(today),
        totalBonusPointsEarned: 0,
      };
      this.saveState();
      this.resetRunDeltas();
    }
    return this.state.missions;
  }

  public resetRunDeltas() {
    this.lastCheckedStats = {
      scarabs: 0,
      distance: 0,
      jumpsDone: 0,
      slidesDone: 0,
      powerUpsCollected: 0,
    };
  }

  /**
   * Evaluates current live run stats against the 3 daily challenges.
   * Returns newly completed missions and any bonus points awarded.
   */
  public evaluateRun(
    stats: GameStats,
    powerUps: PowerUpState
  ): {
    missions: DailyMission[];
    newlyCompleted: DailyMission[];
    totalBonusPoints: number;
  } {
    const missions = this.getMissions();
    const newlyCompleted: DailyMission[] = [];
    let totalBonusPoints = 0;

    // Calculate incremental deltas since last evaluate tick
    const deltaScarabs = Math.max(0, stats.scarabs - this.lastCheckedStats.scarabs);
    const deltaDistance = Math.max(0, stats.distance - this.lastCheckedStats.distance);
    const deltaJumps = Math.max(0, stats.jumpsDone - this.lastCheckedStats.jumpsDone);
    const deltaSlides = Math.max(0, stats.slidesDone - this.lastCheckedStats.slidesDone);
    const deltaPowerUps = Math.max(0, stats.powerUpsCollected - this.lastCheckedStats.powerUpsCollected);

    this.lastCheckedStats = {
      scarabs: stats.scarabs,
      distance: stats.distance,
      jumpsDone: stats.jumpsDone,
      slidesDone: stats.slidesDone,
      powerUpsCollected: stats.powerUpsCollected,
    };

    let hasChanges = false;

    missions.forEach((mission) => {
      if (mission.completed) return;

      let progressAdded = 0;

      switch (mission.type) {
        case 'collect_scarabs':
          progressAdded = deltaScarabs;
          mission.current = Math.min(mission.target, mission.current + progressAdded);
          break;

        case 'run_distance':
          progressAdded = deltaDistance;
          mission.current = Math.min(mission.target, mission.current + progressAdded);
          break;

        case 'perform_jumps':
          progressAdded = deltaJumps;
          mission.current = Math.min(mission.target, mission.current + progressAdded);
          break;

        case 'perform_slides':
          progressAdded = deltaSlides;
          mission.current = Math.min(mission.target, mission.current + progressAdded);
          break;

        case 'collect_powerups':
          progressAdded = deltaPowerUps;
          mission.current = Math.min(mission.target, mission.current + progressAdded);
          break;

        case 'reach_combo':
          // Peak metric in run
          mission.current = Math.min(mission.target, Math.max(mission.current, Math.floor(stats.combo)));
          break;

        case 'reach_district':
          // District index is 0-indexed (0 = District 1, 1 = District 2, etc.)
          mission.current = Math.min(mission.target, Math.max(mission.current, stats.currentDistrictIndex + 1));
          break;

        case 'single_score':
          // Peak single score
          mission.current = Math.min(mission.target, Math.max(mission.current, Math.floor(stats.score)));
          break;
      }

      hasChanges = true;

      // Check if target reached!
      if (mission.current >= mission.target && !mission.completed) {
        mission.completed = true;
        mission.claimed = true;
        totalBonusPoints += mission.rewardPoints;
        newlyCompleted.push(mission);
        this.state.totalBonusPointsEarned += mission.rewardPoints;
        try {
          soundEngine.playMissionComplete();
        } catch {
          // audio fallback
        }
      }
    });

    if (hasChanges) {
      this.saveState();
    }

    return {
      missions: [...this.state.missions],
      newlyCompleted,
      totalBonusPoints,
    };
  }

  /**
   * For testing or manual reroll of daily missions
   */
  public rerollMissions(): DailyMission[] {
    const today = getTodayDateString();
    // Random salt
    const randomSalt = Math.floor(Math.random() * 10000);
    const newMissions = generateDailyMissions(`${today}_${randomSalt}`);
    this.state = {
      date: today,
      missions: newMissions,
      totalBonusPointsEarned: this.state.totalBonusPointsEarned,
    };
    this.saveState();
    this.resetRunDeltas();
    return this.state.missions;
  }
}

export const missionsManager = MissionsManager.getInstance();
