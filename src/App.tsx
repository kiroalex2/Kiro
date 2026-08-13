import React, { useEffect, useRef, useState } from 'react';
import { ActiveDailyBonus, CameraMode, DailyLoginRewardsData, DailyLoginRewardTier, DailyMission, DailyStreakData, DistrictInfo, GameSettings, GameState, GameStats, PowerUpState, QualityLevel } from './types';
import { GameEngine } from './game/GameEngine';
import { soundEngine } from './utils/audio';
import { missionsManager } from './utils/missionsManager';
import { streakManager } from './utils/streakManager';
import { dailyRewardsManager } from './utils/dailyRewardsManager';
import { HUD } from './components/HUD';
import { TouchControls } from './components/TouchControls';
import { PauseMenu } from './components/PauseMenu';
import { GameOverModal } from './components/GameOverModal';
import { TutorialModal } from './components/TutorialModal';
import { StartScreen } from './components/StartScreen';
import { DistrictBanner } from './components/DistrictBanner';
import { MissionToast } from './components/MissionToast';
import { DailyRewardsModal } from './components/DailyRewardsModal';
import { WeatherBanner } from './components/WeatherBanner';
import { WeatherState } from './types';

export default function App() {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // App States
  const [gameState, setGameState] = useState<GameState>('START');
  const [showTutorial, setShowTutorial] = useState(false);
  const [showRewardsModal, setShowRewardsModal] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentDistrict, setCurrentDistrict] = useState<DistrictInfo | null>(null);
  const [weatherState, setWeatherState] = useState<WeatherState | null>(null);
  const [missions, setMissions] = useState<DailyMission[]>(() => missionsManager.getMissions());
  const [completedMissionToast, setCompletedMissionToast] = useState<DailyMission | null>(null);
  const [streakData, setStreakData] = useState<DailyStreakData>(() => streakManager.getStreakData());
  const [rewardsData, setRewardsData] = useState<DailyLoginRewardsData>(() => dailyRewardsManager.getRewardsData());

  // Settings
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    musicEnabled: true,
    volume: 0.5,
    quality: 'medium',
    cameraMode: 'chase',
    showFPS: false,
    touchControlsVisible: true,
  });

  // Live Game Stats
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    scarabs: 0,
    distance: 0,
    health: 3,
    maxHealth: 3,
    combo: 1,
    maxCombo: 1,
    comboTimer: 0,
    currentDistrictIndex: 0,
    jumpsDone: 0,
    slidesDone: 0,
    powerUpsCollected: 0,
  });

  const [powerUps, setPowerUps] = useState<PowerUpState>({
    invincibleTime: 0,
    magnetTime: 0,
    doubleJumpTime: 0,
    speedBoostTime: 0,
  });

  // 1. Initialize GameEngine on Mount
  useEffect(() => {
    if (!canvasContainerRef.current) return;

    const engine = new GameEngine(canvasContainerRef.current, settings);
    engineRef.current = engine;

    // Load initial high score
    setStats((prev) => ({ ...prev, highScore: engine.stats.highScore }));

    // Set Engine Callbacks
    engine.onStatsUpdate = (updatedStats, updatedPowerUps) => {
      // Evaluate daily missions against real-time progress
      const result = missionsManager.evaluateRun(updatedStats, updatedPowerUps);
      setMissions(result.missions);

      if (result.newlyCompleted.length > 0) {
        // Award bonus score directly to run
        if (result.totalBonusPoints > 0) {
          updatedStats.score += result.totalBonusPoints;
          engine.stats.score = updatedStats.score;
          if (updatedStats.score > updatedStats.highScore) {
            updatedStats.highScore = Math.floor(updatedStats.score);
            engine.stats.highScore = updatedStats.highScore;
            try {
              localStorage.setItem('cairo_high_score', updatedStats.highScore.toString());
            } catch {}
          }
        }
        setCompletedMissionToast(result.newlyCompleted[result.newlyCompleted.length - 1]);
      }

      setStats(updatedStats);
      setPowerUps(updatedPowerUps);
    };

    engine.onGameOver = (finalStats) => {
      setStats(finalStats);
      setGameState('GAMEOVER');
    };

    engine.onDistrictChange = (district) => {
      setCurrentDistrict(district);
    };

    engine.onWeatherChange = (weather) => {
      setWeatherState(weather);
    };

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // 2. Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      // Un-suspend AudioContext on first user interaction
      soundEngine.init();

      if (gameState === 'START') {
        if (e.code === 'Space' || e.code === 'Enter') {
          handleStartGame();
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameState === 'PLAYING') {
          handlePause();
        } else if (gameState === 'PAUSED') {
          handleResume();
        }
        return;
      }

      if (gameState !== 'PLAYING') return;

      // In-game controls
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        engine.moveLeft();
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        engine.moveRight();
      } else if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
        e.preventDefault();
        engine.jump();
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        engine.slide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  // 3. Real-time Zero-Latency Touch / Pointer Gestures on Canvas
  const pointerStartPos = useRef<{ x: number; y: number; time: number } | null>(null);
  const hasSwiped = useRef<boolean>(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    soundEngine.init();
    if (gameState !== 'PLAYING') return;
    pointerStartPos.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    hasSwiped.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerStartPos.current || gameState !== 'PLAYING' || !engineRef.current) return;
    const dx = e.clientX - pointerStartPos.current.x;
    const dy = e.clientY - pointerStartPos.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    // Responsive swipe trigger threshold (18px)
    const SWIPE_THRESHOLD = 18;

    if (Math.max(absDx, absDy) >= SWIPE_THRESHOLD) {
      if (absDx > absDy) {
        // Horizontal Swipe: Slide right -> move right, Slide left -> move left
        if (dx > 0) {
          engineRef.current.moveRight();
        } else {
          engineRef.current.moveLeft();
        }
      } else {
        // Vertical Swipe: Slide up -> jump, Slide down -> slide
        if (dy < 0) {
          engineRef.current.jump();
        } else {
          engineRef.current.slide();
        }
      }
      hasSwiped.current = true;
      // Reset origin to current coordinate so player can chain swipes seamlessly without lifting finger
      pointerStartPos.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    }
  };

  const handlePointerUp = () => {
    if (!pointerStartPos.current || gameState !== 'PLAYING' || !engineRef.current) return;
    const dt = Date.now() - pointerStartPos.current.time;

    // If quick tap without swiping, trigger Jump
    if (!hasSwiped.current && dt < 220) {
      engineRef.current.jump();
    }

    pointerStartPos.current = null;
    hasSwiped.current = false;
  };

  // 4. Game Control Handlers
  const handleStartGame = () => {
    soundEngine.init();
    missionsManager.resetRunDeltas();
    const updatedStreak = streakManager.recordPlayToday();
    setStreakData(updatedStreak);
    const updatedRewards = dailyRewardsManager.getRewardsData();
    setRewardsData(updatedRewards);
    setGameState('PLAYING');
    if (engineRef.current) {
      engineRef.current.activeDailyBonus = updatedRewards.activeBonus;
      engineRef.current.restart();
    }
  };

  const handlePause = () => {
    // Refresh missions on pause
    setMissions(missionsManager.getMissions());
    setGameState('PAUSED');
    if (engineRef.current) {
      engineRef.current.pause();
    }
  };

  const handleResume = () => {
    setGameState('PLAYING');
    if (engineRef.current) {
      engineRef.current.resume();
    }
  };

  const handleRestart = () => {
    soundEngine.init();
    missionsManager.resetRunDeltas();
    const updatedStreak = streakManager.recordPlayToday();
    setStreakData(updatedStreak);
    const updatedRewards = dailyRewardsManager.getRewardsData();
    setRewardsData(updatedRewards);
    setGameState('PLAYING');
    if (engineRef.current) {
      engineRef.current.activeDailyBonus = updatedRewards.activeBonus;
      engineRef.current.restart();
    }
  };

  const handleHome = () => {
    setStreakData(streakManager.getStreakData());
    setRewardsData(dailyRewardsManager.getRewardsData());
    setGameState('START');
    if (engineRef.current) {
      engineRef.current.pause();
    }
  };

  const handleClaimRewardSuccess = (
    claimedTier: DailyLoginRewardTier,
    updatedData: DailyLoginRewardsData
  ) => {
    setRewardsData(updatedData);
    setStreakData(streakManager.getStreakData());
    if (engineRef.current) {
      engineRef.current.activeDailyBonus = updatedData.activeBonus;
    }
  };

  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  const handleSetQuality = (q: QualityLevel) => {
    setSettings((prev) => ({ ...prev, quality: q }));
    if (engineRef.current) {
      engineRef.current.applyQuality(q);
    }
  };

  const handleCycleQuality = () => {
    const cycle: QualityLevel[] = ['low', 'medium', 'ultra'];
    const nextIdx = (cycle.indexOf(settings.quality) + 1) % cycle.length;
    handleSetQuality(cycle[nextIdx]);
  };

  const handleSetCamera = (c: CameraMode) => {
    setSettings((prev) => ({ ...prev, cameraMode: c }));
    if (engineRef.current) {
      engineRef.current.settings.cameraMode = c;
    }
  };

  const handleCycleCamera = () => {
    const cycle: CameraMode[] = ['chase', 'close', 'cinematic'];
    const nextIdx = (cycle.indexOf(settings.cameraMode) + 1) % cycle.length;
    handleSetCamera(cycle[nextIdx]);
  };

  const handleToggleTouchControls = () => {
    setSettings((prev) => ({
      ...prev,
      touchControlsVisible: !prev.touchControlsVisible,
    }));
  };

  const handleRerollMissions = () => {
    const newMissions = missionsManager.rerollMissions();
    setMissions(newMissions);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none touch-none">
      {/* 3D WebGL Canvas Viewport */}
      <div
        id="cairo-runner-canvas-container"
        ref={canvasContainerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      {/* Start Screen */}
      {gameState === 'START' && (
        <StartScreen
          highScore={stats.highScore}
          streakData={streakData}
          rewardsData={rewardsData}
          onStart={handleStartGame}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenRewards={() => setShowRewardsModal(true)}
          isMuted={isMuted}
          onToggleSound={handleToggleSound}
          quality={settings.quality}
          onSetQuality={handleSetQuality}
        />
      )}

      {/* Live Gameplay HUD */}
      {gameState === 'PLAYING' && (
        <>
          <HUD
            stats={stats}
            powerUps={powerUps}
            quality={settings.quality}
            cameraMode={settings.cameraMode}
            isMuted={isMuted}
            touchControlsVisible={settings.touchControlsVisible}
            activeDailyBonus={rewardsData.activeBonus}
            weatherState={weatherState}
            onPause={handlePause}
            onToggleSound={handleToggleSound}
            onCycleQuality={handleCycleQuality}
            onCycleCamera={handleCycleCamera}
            onToggleTouchControls={handleToggleTouchControls}
          />
          {settings.touchControlsVisible && (
            <TouchControls
              onMoveLeft={() => engineRef.current?.moveLeft()}
              onMoveRight={() => engineRef.current?.moveRight()}
              onJump={() => engineRef.current?.jump()}
              onSlide={() => engineRef.current?.slide()}
            />
          )}
          <DistrictBanner district={currentDistrict} />
          <WeatherBanner weather={weatherState} />
          <MissionToast
            mission={completedMissionToast}
            onDismiss={() => setCompletedMissionToast(null)}
          />
        </>
      )}

      {/* Pause Menu Modal with Daily Missions */}
      {gameState === 'PAUSED' && (
        <PauseMenu
          onResume={handleResume}
          onRestart={handleRestart}
          onOpenTutorial={() => setShowTutorial(true)}
          isMuted={isMuted}
          onToggleSound={handleToggleSound}
          quality={settings.quality}
          onSetQuality={handleSetQuality}
          cameraMode={settings.cameraMode}
          onSetCamera={handleSetCamera}
          touchControlsVisible={settings.touchControlsVisible}
          onToggleTouchControls={handleToggleTouchControls}
          missions={missions}
          onRerollMissions={handleRerollMissions}
        />
      )}

      {/* Game Over Modal with Missions Progress */}
      {gameState === 'GAMEOVER' && (
        <GameOverModal
          stats={stats}
          missions={missions}
          onRestart={handleRestart}
          onHome={handleHome}
        />
      )}

      {/* Illustrated Tutorial Modal */}
      {showTutorial && (
        <TutorialModal onClose={() => setShowTutorial(false)} />
      )}

      {/* Pharaoh's 7-Day Login Rewards Modal */}
      {showRewardsModal && (
        <DailyRewardsModal
          rewardsData={rewardsData}
          onClaimSuccess={handleClaimRewardSuccess}
          onClose={() => setShowRewardsModal(false)}
        />
      )}
    </div>
  );
}

