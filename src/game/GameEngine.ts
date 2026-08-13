import * as THREE from 'three';
import { ActiveDailyBonus, CameraMode, CollectibleType, DistrictInfo, GameSettings, GameStats, PlayerPhysics, PowerUpState, QualityLevel, WeatherConfig, WeatherState, WeatherType } from '../types';
import { soundEngine } from '../utils/audio';
import { Character } from './Character';
import { CityGenerator, DISTRICTS, ObstacleEntity } from './CityGenerator';
import { ParticleSystem } from './ParticleSystem';

export const WEATHER_CONFIGS: Record<WeatherType, WeatherConfig> = {
  clear_sunset: {
    type: 'clear_sunset',
    name: 'Clear Sunset',
    subTitle: 'Twilight Over Cairo',
    icon: '🌅',
    fogColor: '#a84c24',
    fogDensity: 0.011,
    ambientColor: '#ffcaa0',
    ambientIntensity: 0.85,
    dirLightColor: '#ffea75',
    dirLightIntensity: 1.8,
    hemiSkyColor: '#ffb580',
    hemiGroundColor: '#5a2d1d',
    sunColor: '#ffea75',
    sunScale: 1.0,
    sandParticleSpeed: 0.8,
    sandParticleDensity: 0,
    hazeGlowIntensity: 0,
    windForceX: 0,
  },
  light_sandstorm: {
    type: 'light_sandstorm',
    name: 'Khamaseen Sandstorm',
    subTitle: 'Desert Winds Awaken',
    icon: '🌪️',
    fogColor: '#b86835',
    fogDensity: 0.024,
    ambientColor: '#deb887',
    ambientIntensity: 1.05,
    dirLightColor: '#f4a261',
    dirLightIntensity: 1.35,
    hemiSkyColor: '#d28c46',
    hemiGroundColor: '#5c3116',
    sunColor: '#ffd79e',
    sunScale: 0.85,
    sandParticleSpeed: 1.8,
    sandParticleDensity: 1.0,
    hazeGlowIntensity: 0.15,
    windForceX: -6.0,
  },
  golden_hour_haze: {
    type: 'golden_hour_haze',
    name: 'Golden Hour Haze',
    subTitle: 'Radiant Solar Blessing',
    icon: '☀️',
    fogColor: '#df8230',
    fogDensity: 0.016,
    ambientColor: '#ffe4b5',
    ambientIntensity: 1.0,
    dirLightColor: '#fff099',
    dirLightIntensity: 2.2,
    hemiSkyColor: '#ffd073',
    hemiGroundColor: '#6e2b1b',
    sunColor: '#fff4cc',
    sunScale: 1.35,
    sandParticleSpeed: 0.5,
    sandParticleDensity: 0.05,
    hazeGlowIntensity: 1.0,
    windForceX: 1.2,
  },
};

export class GameEngine {
  public container: HTMLElement;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;

  // Subsystems
  public character: Character;
  public city: CityGenerator;
  public particles: ParticleSystem;

  // Lighting
  private dirLight: THREE.DirectionalLight;
  private ambientLight: THREE.AmbientLight;
  private hemiLight: THREE.HemisphereLight;

  // Game Stats & State
  public stats: GameStats;
  public powerUps: PowerUpState;
  public physics: PlayerPhysics;
  public settings: GameSettings;
  public activeDailyBonus: ActiveDailyBonus | null = null;
  public weatherState: WeatherState;

  // Camera Shake & Dynamic FOV
  private cameraTrauma: number = 0;
  private baseFOV: number = 60;
  private targetFOV: number = 60;

  // Callbacks to React UI
  public onStatsUpdate?: (stats: GameStats, powerUps: PowerUpState) => void;
  public onGameOver?: (stats: GameStats) => void;
  public onDistrictChange?: (district: DistrictInfo) => void;
  public onWeatherChange?: (weatherState: WeatherState) => void;

  // Clock
  private clock: THREE.Clock;
  private isRunning: boolean = false;
  private animationFrameId: number | null = null;

  // Jump Input Buffering & Coyote Time for silky smooth responsive controls
  private jumpBufferTimer: number = 0;
  private coyoteTimer: number = 0;

  constructor(container: HTMLElement, initialSettings: GameSettings) {
    this.container = container;
    this.settings = initialSettings;
    this.clock = new THREE.Clock();

    // High Score from localStorage
    const savedHighScore = parseInt(localStorage.getItem('cairo_high_score') || '0', 10);

    this.stats = {
      score: 0,
      highScore: isNaN(savedHighScore) ? 0 : savedHighScore,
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
    };

    this.powerUps = {
      invincibleTime: 0,
      magnetTime: 0,
      doubleJumpTime: 0,
      speedBoostTime: 0,
    };

    this.physics = {
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 18,
      lane: 0,
      targetLane: 0,
      isGrounded: true,
      isJumping: false,
      isSliding: false,
      slideTimer: 0,
      canDoubleJump: true,
      invulnerableTimer: 0,
    };

    this.weatherState = {
      currentWeather: 'clear_sunset',
      targetWeather: 'clear_sunset',
      transitionProgress: 1,
      currentConfig: WEATHER_CONFIGS.clear_sunset,
      weatherName: WEATHER_CONFIGS.clear_sunset.name,
    };

    // 1. Scene & Sunset Fog
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xa84c24, 0.011);

    // 2. Camera
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(this.baseFOV, aspect, 0.1, 400);
    this.camera.position.set(0, 4.5, -6.5);

    // 3. Renderer with antialias and tone mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: initialSettings.quality !== 'low',
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.applyQuality(initialSettings.quality);

    container.appendChild(this.renderer.domElement);

    // 4. Lighting (Golden Egyptian Sunset)
    this.ambientLight = new THREE.AmbientLight(0xffcaa0, 0.85);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffb580, 0x5a2d1d, 0.6);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffea75, 1.8);
    this.dirLight.position.set(20, 35, 40);
    this.dirLight.castShadow = initialSettings.quality !== 'low';
    this.dirLight.shadow.mapSize.width = initialSettings.quality === 'ultra' ? 2048 : 1024;
    this.dirLight.shadow.mapSize.height = initialSettings.quality === 'ultra' ? 2048 : 1024;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 150;
    this.dirLight.shadow.camera.left = -20;
    this.dirLight.shadow.camera.right = 20;
    this.dirLight.shadow.camera.top = 20;
    this.dirLight.shadow.camera.bottom = -20;
    this.scene.add(this.dirLight);

    // 5. Initialize Subsystems
    this.character = new Character();
    this.scene.add(this.character.mesh);

    this.city = new CityGenerator(this.scene);
    this.particles = new ParticleSystem();
    this.scene.add(this.particles.group);

    // Resize Handler
    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
  }

  public applyQuality(quality: QualityLevel) {
    this.settings.quality = quality;
    if (quality === 'low') {
      this.renderer.setPixelRatio(1.0);
      this.renderer.shadowMap.enabled = false;
      if (this.dirLight) this.dirLight.castShadow = false;
    } else if (quality === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      if (this.dirLight) this.dirLight.castShadow = true;
    } else {
      this.renderer.setPixelRatio(window.devicePixelRatio);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (this.dirLight) this.dirLight.castShadow = true;
    }
  }

  public handleResize() {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public start() {
    this.isRunning = true;
    this.clock.start();
    this.loop();
    if (this.settings.soundEnabled && this.settings.musicEnabled) {
      soundEngine.startMusic();
    }
  }

  public pause() {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    soundEngine.stopMusic();
  }

  public resume() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.clock.start();
    this.loop();
    if (this.settings.soundEnabled && this.settings.musicEnabled) {
      soundEngine.startMusic();
    }
  }

  public restart() {
    // Save high score
    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = Math.floor(this.stats.score);
      localStorage.setItem('cairo_high_score', this.stats.highScore.toString());
    }

    this.stats = {
      score: 0,
      highScore: this.stats.highScore,
      scarabs: this.activeDailyBonus ? this.activeDailyBonus.scarabsBonus : 0,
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
    };

    this.powerUps = {
      invincibleTime: this.activeDailyBonus?.powerUp === 'invincible' ? this.activeDailyBonus.powerUpDuration : 0,
      magnetTime: this.activeDailyBonus?.powerUp === 'magnet' ? this.activeDailyBonus.powerUpDuration : 0,
      doubleJumpTime: this.activeDailyBonus?.powerUp === 'doubleJump' ? this.activeDailyBonus.powerUpDuration : 0,
      speedBoostTime: this.activeDailyBonus?.powerUp === 'speedBoost' ? this.activeDailyBonus.powerUpDuration : 0,
    };

    this.physics = {
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: DISTRICTS[0].baseSpeed,
      lane: 0,
      targetLane: 0,
      isGrounded: true,
      isJumping: false,
      isSliding: false,
      slideTimer: 0,
      canDoubleJump: true,
      invulnerableTimer: 0,
    };

    this.character.mesh.position.set(0, 0, 0);
    this.character.mesh.rotation.set(0, 0, 0);
    this.city.initWorld();
    
    // Reset weather
    this.weatherState = {
      currentWeather: 'clear_sunset',
      targetWeather: 'clear_sunset',
      transitionProgress: 1,
      currentConfig: WEATHER_CONFIGS.clear_sunset,
      weatherName: WEATHER_CONFIGS.clear_sunset.name,
    };
    this.applyWeatherDirect(WEATHER_CONFIGS.clear_sunset);

    this.resume();
  }

  // --- Controls Input Handling ---
  public moveLeft() {
    if (this.physics.targetLane > -1) {
      this.physics.targetLane -= 1;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(8); } catch {}
      }
    }
  }

  public moveRight() {
    if (this.physics.targetLane < 1) {
      this.physics.targetLane += 1;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(8); } catch {}
      }
    }
  }

  public jump() {
    // If grounded or in coyote time window
    if (this.physics.isGrounded || this.coyoteTimer > 0) {
      this.physics.vy = 14.0;
      this.physics.isGrounded = false;
      this.physics.isJumping = true;
      this.physics.isSliding = false;
      this.physics.slideTimer = 0;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.stats.jumpsDone++;
      soundEngine.playJump();
      this.particles.spawnDustPuff(new THREE.Vector3(this.physics.x, 0, this.physics.z));
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(12); } catch {}
      }
    } else if (this.physics.canDoubleJump || this.powerUps.doubleJumpTime > 0) {
      // Double Jump in mid-air
      this.physics.vy = 12.5;
      this.physics.canDoubleJump = false;
      this.physics.isSliding = false;
      this.physics.slideTimer = 0;
      this.jumpBufferTimer = 0;
      this.stats.jumpsDone++;
      soundEngine.playDoubleJump();
      this.particles.spawnScarabCollect(new THREE.Vector3(this.physics.x, this.physics.y, this.physics.z), true);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate([8, 20, 12]); } catch {}
      }
    } else {
      // Buffer jump input for up to 0.18s so if player presses early before landing, they jump immediately on touchdown
      this.jumpBufferTimer = 0.18;
    }
  }

  public slide() {
    if (this.physics.isGrounded) {
      this.physics.isSliding = true;
      this.physics.slideTimer = 0.75; // duration of slide
      this.stats.slidesDone++;
      soundEngine.playSlide();
      this.particles.spawnDustPuff(new THREE.Vector3(this.physics.x, 0, this.physics.z));
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(10); } catch {}
      }
    } else {
      // Fast drop / slam down to quickly slide under low clearance obstacles
      this.physics.vy = -22;
      this.physics.isSliding = true;
      this.physics.slideTimer = 0.85;
    }
  }

  // --- Main Update Loop ---
  private loop() {
    if (!this.isRunning) return;

    const delta = Math.min(this.clock.getDelta(), 0.1); // Clamp delta to avoid spiral
    this.update(delta);
    this.render();

    this.animationFrameId = requestAnimationFrame(() => this.loop());
  }

  private update(delta: number) {
    const currentDistrict = DISTRICTS[this.stats.currentDistrictIndex];

    // 1. Speed & Distance
    let targetSpeed = currentDistrict.baseSpeed + (this.stats.distance * 0.002);
    if (this.powerUps.invincibleTime > 0 || this.powerUps.speedBoostTime > 0) {
      targetSpeed *= 1.35;
    }
    this.physics.vz = THREE.MathUtils.lerp(this.physics.vz, targetSpeed, delta * 3);
    const forwardStep = this.physics.vz * delta;
    this.physics.z += forwardStep;
    this.stats.distance = Math.floor(this.physics.z);

    // Score Accumulation (Speed * Combo * Daily Multiplier Bonus)
    const scoreMult = this.activeDailyBonus?.scoreMultiplier || 1.0;
    this.stats.score += forwardStep * 1.5 * this.stats.combo * scoreMult;

    // Check District Progression
    const nextDistrictIndex = DISTRICTS.findIndex(
      (d, idx) => idx > this.stats.currentDistrictIndex && this.stats.distance >= d.distanceThreshold
    );
    if (nextDistrictIndex !== -1 && nextDistrictIndex !== this.stats.currentDistrictIndex) {
      this.stats.currentDistrictIndex = nextDistrictIndex;
      const newDistrict = DISTRICTS[nextDistrictIndex];
      this.updateDistrictAtmosphere(newDistrict);
      soundEngine.playDistrictTransition();
      if (this.onDistrictChange) {
        this.onDistrictChange(newDistrict);
      }
    }

    // 2. Power-up Timers
    if (this.powerUps.invincibleTime > 0) this.powerUps.invincibleTime = Math.max(0, this.powerUps.invincibleTime - delta);
    if (this.powerUps.magnetTime > 0) this.powerUps.magnetTime = Math.max(0, this.powerUps.magnetTime - delta);
    if (this.powerUps.doubleJumpTime > 0) this.powerUps.doubleJumpTime = Math.max(0, this.powerUps.doubleJumpTime - delta);
    if (this.powerUps.speedBoostTime > 0) this.powerUps.speedBoostTime = Math.max(0, this.powerUps.speedBoostTime - delta);
    if (this.physics.invulnerableTimer > 0) this.physics.invulnerableTimer = Math.max(0, this.physics.invulnerableTimer - delta);

    // Combo Timer Decay
    if (this.stats.combo > 1) {
      this.stats.comboTimer -= delta;
      if (this.stats.comboTimer <= 0) {
        this.stats.combo = 1;
      }
    }

    // 3. Lane Switching Physics (Fast & Smooth with Banking)
    const targetX = this.city.getLaneX(this.physics.targetLane);
    this.physics.x = THREE.MathUtils.lerp(this.physics.x, targetX, delta * 20);

    // 4. Vertical Jump & Slide Physics
    if (this.physics.isSliding) {
      this.physics.slideTimer -= delta;
      if (this.physics.slideTimer <= 0) {
        this.physics.isSliding = false;
      }
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - delta);
    }
    if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - delta);
    }

    const gravity = this.powerUps.doubleJumpTime > 0 ? 24 : 34;
    this.physics.vy -= gravity * delta;
    this.physics.y += this.physics.vy * delta;

    // Check Ground / Gap Collision
    const currentChunk = this.city.chunks.find((c) => this.physics.z >= c.startZ && this.physics.z < c.endZ);
    let floorHeight = 0;
    let inRooftopGap = false;

    if (currentChunk && currentChunk.hasGap) {
      if (this.physics.z >= currentChunk.gapStart && this.physics.z <= currentChunk.gapEnd) {
        inRooftopGap = true;
      }
    }

    const wasGrounded = this.physics.isGrounded;

    if (this.physics.y <= floorHeight) {
      if (inRooftopGap) {
        // Falling down gap between Cairo rooftops!
        if (this.physics.y < -5) {
          this.handleFallDamage();
        }
      } else {
        // Landed safely on rooftop
        if (!wasGrounded) {
          this.particles.spawnDustPuff(new THREE.Vector3(this.physics.x, 0, this.physics.z));
          this.cameraTrauma = Math.min(this.cameraTrauma + 0.12, 0.5);
        }
        this.physics.y = floorHeight;
        this.physics.vy = 0;
        this.physics.isGrounded = true;
        this.physics.isJumping = false;
        this.physics.canDoubleJump = true;

        // If player pressed jump right before touching ground, execute buffered jump immediately!
        if (this.jumpBufferTimer > 0) {
          this.jumpBufferTimer = 0;
          this.jump();
        }
      }
    } else {
      // Just left ground (e.g. walked over a gap edge) -> start coyote timer grace window
      if (wasGrounded && !this.physics.isJumping) {
        this.coyoteTimer = 0.12;
      }
      this.physics.isGrounded = false;
    }

    // 5. Update Character Mesh
    this.character.mesh.position.set(this.physics.x, this.physics.y, this.physics.z);
    // Smooth lane banking / tilt
    const laneDiff = (targetX - this.physics.x);
    this.character.mesh.rotation.z = -laneDiff * 0.12;

    this.character.update(
      delta,
      this.physics.vz,
      this.physics.isGrounded,
      this.physics.isJumping,
      this.physics.isSliding,
      this.powerUps.invincibleTime,
      this.powerUps.magnetTime,
      this.powerUps.doubleJumpTime,
      this.physics.invulnerableTimer
    );

    // 6. City & Collectibles & Obstacles Update
    this.city.update(this.physics.z, currentDistrict, delta);
    this.updateWeather(delta, currentDistrict);
    this.handleCollisions();
    this.handleCollectibles();

    // 7. Dynamic Camera Follow & FOV
    this.updateCamera(delta);

    // 8. Update UI State
    if (this.onStatsUpdate) {
      this.onStatsUpdate({ ...this.stats }, { ...this.powerUps });
    }
  }

  private updateCamera(delta: number) {
    // Dynamic FOV based on speed and Ankh powerup
    const isDashing = this.powerUps.invincibleTime > 0;
    this.targetFOV = this.baseFOV + (this.physics.vz - 18) * 0.45 + (isDashing ? 12 : 0);
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.targetFOV, delta * 5);
    this.camera.updateProjectionMatrix();

    // Camera follow modes
    let camTargetPos = new THREE.Vector3();
    let lookTarget = new THREE.Vector3();

    if (this.settings.cameraMode === 'close') {
      camTargetPos.set(this.physics.x * 0.4, this.physics.y + 2.8, this.physics.z - 4.5);
      lookTarget.set(this.physics.x * 0.6, this.physics.y + 1.6, this.physics.z + 12);
    } else if (this.settings.cameraMode === 'cinematic') {
      camTargetPos.set(this.physics.x * 0.3 + Math.sin(Date.now() * 0.001) * 2, this.physics.y + 5.5, this.physics.z - 8.5);
      lookTarget.set(this.physics.x * 0.5, this.physics.y + 1.2, this.physics.z + 16);
    } else {
      // Standard responsive 3rd person chase camera
      camTargetPos.set(this.physics.x * 0.5, this.physics.y + 4.2, this.physics.z - 6.8);
      lookTarget.set(this.physics.x * 0.6, this.physics.y + 1.8, this.physics.z + 14);
    }

    // Camera Trauma / Shake
    if (this.cameraTrauma > 0) {
      this.cameraTrauma = Math.max(0, this.cameraTrauma - delta * 1.8);
      const shakeAmount = this.cameraTrauma * this.cameraTrauma;
      camTargetPos.x += (Math.random() - 0.5) * shakeAmount * 0.8;
      camTargetPos.y += (Math.random() - 0.5) * shakeAmount * 0.8;
      camTargetPos.z += (Math.random() - 0.5) * shakeAmount * 0.8;
    }

    this.camera.position.lerp(camTargetPos, delta * 12);
    this.camera.lookAt(lookTarget);

    // Directional light follows player forward
    this.dirLight.position.set(this.physics.x + 20, 35, this.physics.z + 40);
    this.dirLight.target.position.set(this.physics.x, 0, this.physics.z + 20);
    this.dirLight.target.updateMatrixWorld();
  }

  private handleCollisions() {
    // Player bounding parameters
    const playerZ = this.physics.z;
    const playerX = this.physics.x;
    const playerY = this.physics.y;
    const isSliding = this.physics.isSliding;

    for (const chunk of this.city.chunks) {
      for (const obs of chunk.obstacles) {
        if (obs.hit || obs.passed) continue;

        // Passed obstacle
        if (obs.box.max.z < playerZ - 1.5) {
          obs.passed = true;
          continue;
        }

        // Proximity check
        const distZ = Math.abs(obs.mesh.position.z - playerZ);
        if (distZ < 1.4) {
          let hasCollided = false;

          if (obs.type === 'high_clothesline' || obs.type === 'scaffolding') {
            // Must slide under! If standing upright (head > 1.2), player hits
            if (!isSliding && playerY < 0.6) {
              hasCollided = true;
            }
          } else if (obs.type === 'low_pots') {
            // Must jump over! If feet < 1.0, player hits
            const obsX = this.city.getLaneX(obs.lane);
            if (Math.abs(playerX - obsX) < 1.1 && playerY < 1.0) {
              hasCollided = true;
            }
          } else if (obs.type === 'ac_unit' || obs.type === 'water_tower') {
            // Solid barrier: must dodge into different lane!
            const obsX = this.city.getLaneX(obs.lane);
            if (Math.abs(playerX - obsX) < 1.2 && playerY < 2.0) {
              hasCollided = true;
            }
          }

          if (hasCollided) {
            this.handleObstacleHit(obs);
          }
        }
      }
    }
  }

  private handleObstacleHit(obs: ObstacleEntity) {
    obs.hit = true;

    // If invincible via Ankh, smash through obstacle with explosion particles!
    if (this.powerUps.invincibleTime > 0) {
      this.particles.spawnHitSparks(obs.mesh.position);
      obs.mesh.visible = false;
      this.stats.score += 250;
      this.increaseCombo();
      soundEngine.playCollectScarab(this.stats.combo);
      return;
    }

    // If currently in invulnerability frames, ignore
    if (this.physics.invulnerableTimer > 0) return;

    // Take Damage
    this.stats.health -= 1;
    this.stats.combo = 1;
    this.physics.invulnerableTimer = 1.8; // 1.8 seconds iframe
    this.cameraTrauma = 0.8;
    this.particles.spawnHitSparks(new THREE.Vector3(this.physics.x, this.physics.y + 1, this.physics.z));
    soundEngine.playHit();

    if (this.stats.health <= 0) {
      this.triggerGameOver();
    }
  }

  private handleFallDamage() {
    this.stats.health -= 1;
    this.stats.combo = 1;
    soundEngine.playHit();

    if (this.stats.health <= 0) {
      this.triggerGameOver();
    } else {
      // Respawn ahead onto solid rooftop safely
      this.physics.y = 1.5;
      this.physics.vy = 4;
      this.physics.z += 16;
      this.physics.invulnerableTimer = 2.0;
      this.cameraTrauma = 0.6;
    }
  }

  private handleCollectibles() {
    const playerPos = new THREE.Vector3(this.physics.x, this.physics.y + 1.0, this.physics.z);
    const hasMagnet = this.powerUps.magnetTime > 0;
    const magnetRadius = 9.0;

    for (const chunk of this.city.chunks) {
      for (const col of chunk.collectibles) {
        if (col.collected) continue;

        const dist = playerPos.distanceTo(col.mesh.position);

        // Magnet attraction
        if (hasMagnet && dist < magnetRadius && (col.type === 'scarab_gold' || col.type === 'scarab_turquoise')) {
          col.mesh.position.lerp(playerPos, 0.18);
        }

        // Collection radius
        if (dist < 1.6) {
          this.city.collectAt(col);
          this.applyCollectibleEffect(col.type, col.mesh.position);
        }
      }
    }
  }

  private applyCollectibleEffect(type: CollectibleType, pos: THREE.Vector3) {
    const scoreMult = this.activeDailyBonus?.scoreMultiplier || 1.0;
    if (type === 'scarab_gold') {
      this.stats.scarabs += 1;
      this.stats.score += 100 * this.stats.combo * scoreMult;
      this.increaseCombo();
      soundEngine.playCollectScarab(this.stats.combo);
      this.particles.spawnScarabCollect(pos, false);
    } else if (type === 'scarab_turquoise') {
      this.stats.scarabs += 5;
      this.stats.score += 500 * this.stats.combo * scoreMult;
      this.increaseCombo();
      soundEngine.playCollectScarab(this.stats.combo + 2);
      this.particles.spawnScarabCollect(pos, true);
    } else if (type === 'ankh_invincible') {
      this.powerUps.invincibleTime = 7.0;
      this.stats.powerUpsCollected++;
      this.stats.score += 1000 * scoreMult;
      soundEngine.playPowerUp();
      this.particles.spawnScarabCollect(pos, false);
    } else if (type === 'eye_magnet') {
      this.powerUps.magnetTime = 9.0;
      this.stats.powerUpsCollected++;
      this.stats.score += 800 * scoreMult;
      soundEngine.playPowerUp();
      this.particles.spawnScarabCollect(pos, true);
    } else if (type === 'bastet_feather') {
      this.powerUps.doubleJumpTime = 10.0;
      this.stats.powerUpsCollected++;
      this.stats.score += 800 * scoreMult;
      soundEngine.playPowerUp();
      this.particles.spawnScarabCollect(pos, true);
    } else if (type === 'health_lotus') {
      this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + 1);
      this.stats.powerUpsCollected++;
      soundEngine.playPowerUp();
      this.particles.spawnScarabCollect(pos, true);
    }
  }

  private increaseCombo() {
    this.stats.combo = Math.min(5, this.stats.combo + 1);
    this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
    this.stats.comboTimer = 2.8; // 2.8s window to maintain combo
  }

  private applyWeatherDirect(cfg: WeatherConfig) {
    const fogColor = new THREE.Color(cfg.fogColor);
    if (this.scene.fog) {
      (this.scene.fog as THREE.FogExp2).color.copy(fogColor);
      (this.scene.fog as THREE.FogExp2).density = cfg.fogDensity;
    }
    this.ambientLight.color = new THREE.Color(cfg.ambientColor);
    this.ambientLight.intensity = cfg.ambientIntensity;
    this.hemiLight.color = new THREE.Color(cfg.hemiSkyColor);
    this.hemiLight.groundColor = new THREE.Color(cfg.hemiGroundColor);
    this.dirLight.color = new THREE.Color(cfg.dirLightColor);
    this.dirLight.intensity = cfg.dirLightIntensity;

    const sunColor = new THREE.Color(cfg.sunColor);
    this.city.updateSkylineWeather(cfg.type, sunColor, cfg.sunScale);
  }

  private updateWeather(delta: number, _currentDistrict: DistrictInfo) {
    const dist = this.stats.distance;
    const cycleLength = 1200;
    const cyclePos = dist % cycleLength;

    let fromWeather: WeatherType = 'clear_sunset';
    let toWeather: WeatherType = 'clear_sunset';
    let progress = 0;

    if (cyclePos < 350) {
      fromWeather = 'clear_sunset';
      toWeather = 'clear_sunset';
      progress = 1;
    } else if (cyclePos < 500) {
      fromWeather = 'clear_sunset';
      toWeather = 'light_sandstorm';
      progress = (cyclePos - 350) / 150;
    } else if (cyclePos < 750) {
      fromWeather = 'light_sandstorm';
      toWeather = 'light_sandstorm';
      progress = 1;
    } else if (cyclePos < 900) {
      fromWeather = 'light_sandstorm';
      toWeather = 'golden_hour_haze';
      progress = (cyclePos - 750) / 150;
    } else if (cyclePos < 1100) {
      fromWeather = 'golden_hour_haze';
      toWeather = 'golden_hour_haze';
      progress = 1;
    } else {
      fromWeather = 'golden_hour_haze';
      toWeather = 'clear_sunset';
      progress = (cyclePos - 1100) / 100;
    }

    const activeWeather = progress > 0.5 ? toWeather : fromWeather;
    if (this.weatherState.currentWeather !== activeWeather) {
      this.weatherState.currentWeather = activeWeather;
      this.weatherState.currentConfig = WEATHER_CONFIGS[activeWeather];
      this.weatherState.weatherName = WEATHER_CONFIGS[activeWeather].name;
      soundEngine.playWeatherShift(activeWeather);
      if (this.onWeatherChange) {
        this.onWeatherChange({ ...this.weatherState });
      }
    }

    this.weatherState.targetWeather = toWeather;
    this.weatherState.transitionProgress = progress;

    const fromCfg = WEATHER_CONFIGS[fromWeather];
    const toCfg = WEATHER_CONFIGS[toWeather];

    // Lerp Fog
    const fogFrom = new THREE.Color(fromCfg.fogColor);
    const fogTo = new THREE.Color(toCfg.fogColor);
    const curFogColor = fogFrom.lerp(fogTo, progress);
    const curFogDensity = THREE.MathUtils.lerp(fromCfg.fogDensity, toCfg.fogDensity, progress);

    if (this.scene.fog) {
      (this.scene.fog as THREE.FogExp2).color.copy(curFogColor);
      (this.scene.fog as THREE.FogExp2).density = curFogDensity;
    }

    // Lerp Ambient Light
    const ambFrom = new THREE.Color(fromCfg.ambientColor);
    const ambTo = new THREE.Color(toCfg.ambientColor);
    this.ambientLight.color.copy(ambFrom.lerp(ambTo, progress));
    this.ambientLight.intensity = THREE.MathUtils.lerp(fromCfg.ambientIntensity, toCfg.ambientIntensity, progress);

    // Lerp Hemisphere Light
    const hemiSkyFrom = new THREE.Color(fromCfg.hemiSkyColor);
    const hemiSkyTo = new THREE.Color(toCfg.hemiSkyColor);
    this.hemiLight.color.copy(hemiSkyFrom.lerp(hemiSkyTo, progress));

    const hemiGrdFrom = new THREE.Color(fromCfg.hemiGroundColor);
    const hemiGrdTo = new THREE.Color(toCfg.hemiGroundColor);
    this.hemiLight.groundColor.copy(hemiGrdFrom.lerp(hemiGrdTo, progress));

    // Lerp Directional Sun Light
    const dirFrom = new THREE.Color(fromCfg.dirLightColor);
    const dirTo = new THREE.Color(toCfg.dirLightColor);
    this.dirLight.color.copy(dirFrom.lerp(dirTo, progress));
    this.dirLight.intensity = THREE.MathUtils.lerp(fromCfg.dirLightIntensity, toCfg.dirLightIntensity, progress);

    // Lerp Sun Disc and Backdrop
    const sunFrom = new THREE.Color(fromCfg.sunColor);
    const sunTo = new THREE.Color(toCfg.sunColor);
    const curSunColor = sunFrom.lerp(sunTo, progress);
    const curSunScale = THREE.MathUtils.lerp(fromCfg.sunScale, toCfg.sunScale, progress);
    this.city.updateSkylineWeather(activeWeather, curSunColor, curSunScale);

    // Lerp Weather Particles
    const curSandDensity = THREE.MathUtils.lerp(fromCfg.sandParticleDensity, toCfg.sandParticleDensity, progress);
    const curSandSpeed = THREE.MathUtils.lerp(fromCfg.sandParticleSpeed, toCfg.sandParticleSpeed, progress);
    const curHazeGlow = THREE.MathUtils.lerp(fromCfg.hazeGlowIntensity, toCfg.hazeGlowIntensity, progress);
    const curWindX = THREE.MathUtils.lerp(fromCfg.windForceX, toCfg.windForceX, progress);

    this.particles.update(delta, this.physics.z, curSandDensity, curSandSpeed, curHazeGlow, curWindX);
  }

  private updateDistrictAtmosphere(_district: DistrictInfo) {
    // Atmosphere is seamlessly harmonized via updateWeather
  }

  private triggerGameOver() {
    this.pause();
    soundEngine.playGameOver();
    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = Math.floor(this.stats.score);
      localStorage.setItem('cairo_high_score', this.stats.highScore.toString());
    }
    if (this.onGameOver) {
      this.onGameOver({ ...this.stats });
    }
  }

  private render() {
    this.renderer.render(this.scene, this.camera);
  }

  public dispose() {
    this.pause();
    window.removeEventListener('resize', this.handleResize);
    if (this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
    this.character.dispose();
  }
}
