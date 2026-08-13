export type GameState = 'START' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type QualityLevel = 'low' | 'medium' | 'ultra';

export type CameraMode = 'chase' | 'cinematic' | 'close';

export type ObstacleType = 
  | 'low_pots' 
  | 'high_clothesline' 
  | 'ac_unit' 
  | 'scaffolding' 
  | 'water_tower' 
  | 'satellite_dish' 
  | 'gap_drop' 
  | 'wooden_barrier';

export type CollectibleType = 
  | 'scarab_gold' 
  | 'scarab_turquoise' 
  | 'ankh_invincible' 
  | 'eye_magnet' 
  | 'bastet_feather' 
  | 'health_lotus';

export interface PowerUpState {
  invincibleTime: number; // seconds remaining
  magnetTime: number;
  doubleJumpTime: number;
  speedBoostTime: number;
}

export interface DistrictInfo {
  id: number;
  name: string;
  subTitle: string;
  distanceThreshold: number;
  baseSpeed: number;
  skyColors: {
    top: string;
    bottom: string;
    sun: string;
    fog: string;
    ambient: string;
  };
  obstacleDensity: number;
  description: string;
}

export interface GameStats {
  score: number;
  highScore: number;
  scarabs: number;
  distance: number;
  health: number;
  maxHealth: number;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  currentDistrictIndex: number;
  jumpsDone: number;
  slidesDone: number;
  powerUpsCollected: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number;
  quality: QualityLevel;
  cameraMode: CameraMode;
  showFPS: boolean;
  touchControlsVisible: boolean;
}

export interface PlayerPhysics {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  lane: number; // -1 (Left), 0 (Center), 1 (Right)
  targetLane: number;
  isGrounded: boolean;
  isJumping: boolean;
  isSliding: boolean;
  slideTimer: number;
  canDoubleJump: boolean;
  invulnerableTimer: number;
}

export type MissionType =
  | 'collect_scarabs'
  | 'run_distance'
  | 'perform_jumps'
  | 'perform_slides'
  | 'reach_combo'
  | 'collect_powerups'
  | 'reach_district'
  | 'single_score';

export interface DailyMission {
  id: string;
  type: MissionType;
  title: string;
  description: string;
  target: number;
  current: number;
  rewardPoints: number;
  completed: boolean;
  claimed: boolean;
  unit: string;
  icon: 'scarab' | 'distance' | 'jump' | 'slide' | 'combo' | 'relic' | 'district' | 'score';
}

export interface DailyStreakData {
  currentStreak: number;
  maxStreak: number;
  lastPlayedDate: string | null;
  todayRecorded: boolean;
  streakMilestoneBonus: number;
}

export type WeatherType = 'clear_sunset' | 'light_sandstorm' | 'golden_hour_haze';

export interface WeatherConfig {
  type: WeatherType;
  name: string;
  subTitle: string;
  icon: string;
  fogColor: string;
  fogDensity: number;
  ambientColor: string;
  ambientIntensity: number;
  dirLightColor: string;
  dirLightIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  sunColor: string;
  sunScale: number;
  sandParticleSpeed: number;
  sandParticleDensity: number;
  hazeGlowIntensity: number;
  windForceX: number;
}

export interface WeatherState {
  currentWeather: WeatherType;
  targetWeather: WeatherType;
  transitionProgress: number; // 0 to 1
  currentConfig: WeatherConfig;
  weatherName: string;
}

export type LoginRewardPowerUp = 'none' | 'invincible' | 'magnet' | 'doubleJump' | 'speedBoost';

export interface DailyLoginRewardTier {
  day: number; // 1 to 7
  title: string;
  subtitle: string;
  scarabs: number;
  scoreMultiplier: number;
  powerUp: LoginRewardPowerUp;
  powerUpDuration: number;
  isGrandPrize?: boolean;
}

export interface ActiveDailyBonus {
  day: number;
  title: string;
  scarabsBonus: number;
  scoreMultiplier: number;
  powerUp: LoginRewardPowerUp;
  powerUpDuration: number;
  claimedDate: string;
}

export interface DailyLoginRewardsData {
  streakDays: number;
  currentDay: number;
  lastClaimDate: string | null;
  claimedToday: boolean;
  activeBonus: ActiveDailyBonus | null;
  totalRewardsClaimed: number;
}
