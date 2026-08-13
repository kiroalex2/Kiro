import * as THREE from 'three';

interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export class ParticleSystem {
  public group: THREE.Group;
  private particles: Particle[] = [];
  private pointsMesh: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private positions: Float32Array;
  private colors: Float32Array;
  private maxParticles = 400;

  // Ambient dust motes floating in sunset light
  private ambientPoints: THREE.Points;
  private ambientGeo: THREE.BufferGeometry;
  private ambientPositions: Float32Array;
  private ambientMat: THREE.PointsMaterial;

  // Weather: Sandstorm High-Velocity Grain Streaks
  private sandstormPoints: THREE.Points;
  private sandstormGeo: THREE.BufferGeometry;
  private sandstormPositions: Float32Array;
  private sandstormVelocities: Float32Array;
  private sandstormMat: THREE.PointsMaterial;
  private sandstormCount = 350;

  // Weather: Golden Hour Shimmering Haze Motes
  private goldenHazePoints: THREE.Points;
  private goldenHazeGeo: THREE.BufferGeometry;
  private goldenHazePositions: Float32Array;
  private goldenHazeMat: THREE.PointsMaterial;
  private goldenHazeCount = 180;

  constructor() {
    this.group = new THREE.Group();

    // 1. Dynamic Interactive SFX Particles
    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.maxParticles * 3);
    this.colors = new Float32Array(this.maxParticles * 3);

    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    // Particle sprite texture (circular glow)
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.4, 'rgba(255, 220, 150, 0.8)');
    grad.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const pTex = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      size: 0.35,
      map: pTex,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.pointsMesh = new THREE.Points(this.geometry, material);
    this.group.add(this.pointsMesh);

    // 2. Ambient Sunset Desert Dust Motes
    const ambientCount = 200;
    this.ambientGeo = new THREE.BufferGeometry();
    this.ambientPositions = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      this.ambientPositions[i * 3] = (Math.random() - 0.5) * 40;
      this.ambientPositions[i * 3 + 1] = Math.random() * 12 + 0.5;
      this.ambientPositions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    this.ambientGeo.setAttribute('position', new THREE.BufferAttribute(this.ambientPositions, 3));

    this.ambientMat = new THREE.PointsMaterial({
      size: 0.18,
      color: 0xffd27d,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ambientPoints = new THREE.Points(this.ambientGeo, this.ambientMat);
    this.group.add(this.ambientPoints);

    // 3. Sandstorm Gust Particles
    this.sandstormGeo = new THREE.BufferGeometry();
    this.sandstormPositions = new Float32Array(this.sandstormCount * 3);
    this.sandstormVelocities = new Float32Array(this.sandstormCount * 3);
    for (let i = 0; i < this.sandstormCount; i++) {
      this.sandstormPositions[i * 3] = (Math.random() - 0.5) * 35;
      this.sandstormPositions[i * 3 + 1] = Math.random() * 10 + 0.2;
      this.sandstormPositions[i * 3 + 2] = Math.random() * 70 - 15;
      // High sideways wind velocity + backward drag
      this.sandstormVelocities[i * 3] = -12 - Math.random() * 16;
      this.sandstormVelocities[i * 3 + 1] = (Math.random() - 0.5) * 2;
      this.sandstormVelocities[i * 3 + 2] = -18 - Math.random() * 25;
    }
    this.sandstormGeo.setAttribute('position', new THREE.BufferAttribute(this.sandstormPositions, 3));

    // Sand grain texture
    const sandCanvas = document.createElement('canvas');
    sandCanvas.width = 32;
    sandCanvas.height = 32;
    const sctx = sandCanvas.getContext('2d')!;
    const sgrad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    sgrad.addColorStop(0, 'rgba(235, 165, 95, 1)');
    sgrad.addColorStop(0.5, 'rgba(210, 130, 60, 0.7)');
    sgrad.addColorStop(1, 'rgba(160, 80, 25, 0)');
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 32, 32);
    const sandTex = new THREE.CanvasTexture(sandCanvas);

    this.sandstormMat = new THREE.PointsMaterial({
      size: 0.38,
      map: sandTex,
      color: 0xdeb887,
      transparent: true,
      opacity: 0,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    this.sandstormPoints = new THREE.Points(this.sandstormGeo, this.sandstormMat);
    this.group.add(this.sandstormPoints);

    // 4. Golden Hour Shimmering Haze Motes
    this.goldenHazeGeo = new THREE.BufferGeometry();
    this.goldenHazePositions = new Float32Array(this.goldenHazeCount * 3);
    for (let i = 0; i < this.goldenHazeCount; i++) {
      this.goldenHazePositions[i * 3] = (Math.random() - 0.5) * 32;
      this.goldenHazePositions[i * 3 + 1] = Math.random() * 14 + 0.5;
      this.goldenHazePositions[i * 3 + 2] = Math.random() * 60 - 10;
    }
    this.goldenHazeGeo.setAttribute('position', new THREE.BufferAttribute(this.goldenHazePositions, 3));

    this.goldenHazeMat = new THREE.PointsMaterial({
      size: 0.42,
      map: pTex,
      color: 0xffe070,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.goldenHazePoints = new THREE.Points(this.goldenHazeGeo, this.goldenHazeMat);
    this.group.add(this.goldenHazePoints);
  }

  public spawnScarabCollect(pos: THREE.Vector3, turquoise: boolean = false) {
    const count = 16;
    const baseColor = turquoise ? new THREE.Color(0x00ffff) : new THREE.Color(0xffd700);

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const speed = 2.5 + Math.random() * 3.5;
      this.particles.push({
        position: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0)),
        velocity: new THREE.Vector3(
          Math.cos(angle) * speed,
          Math.sin(angle) * speed + 1.5,
          (Math.random() - 0.5) * 2
        ),
        color: baseColor.clone().offsetHSL((Math.random() - 0.5) * 0.1, 0, (Math.random() - 0.5) * 0.2),
        size: 0.4,
        alpha: 1.0,
        life: 0,
        maxLife: 0.4 + Math.random() * 0.3,
      });
    }
  }

  public spawnDustPuff(pos: THREE.Vector3) {
    const count = 6;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      this.particles.push({
        position: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.05, (Math.random() - 0.5) * 0.4)),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 1.5,
          Math.random() * 1.2 + 0.3,
          (Math.random() - 0.5) * 1.5 - 2 // blown backwards
        ),
        color: new THREE.Color(0xd4a373),
        size: 0.3,
        alpha: 0.7,
        life: 0,
        maxLife: 0.3 + Math.random() * 0.2,
      });
    }
  }

  public spawnHitSparks(pos: THREE.Vector3) {
    const count = 20;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      this.particles.push({
        position: pos.clone(),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 6,
          Math.random() * 5 + 2,
          (Math.random() - 0.5) * 6
        ),
        color: new THREE.Color(Math.random() > 0.5 ? 0xff4422 : 0xffaa00),
        size: 0.45,
        alpha: 1.0,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.3,
      });
    }
  }

  public update(
    delta: number,
    playerZ: number,
    sandParticleDensity: number = 0,
    sandParticleSpeed: number = 1,
    hazeGlowIntensity: number = 0,
    windForceX: number = 0
  ) {
    // 1. SFX Particles Update
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += delta;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      // Physics
      p.position.addScaledVector(p.velocity, delta);
      p.velocity.y -= 9.8 * delta * 0.5; // gravity
      p.alpha = 1 - p.life / p.maxLife;
    }

    // Write to buffer
    for (let i = 0; i < this.maxParticles; i++) {
      if (i < this.particles.length) {
        const p = this.particles[i];
        this.positions[i * 3] = p.position.x;
        this.positions[i * 3 + 1] = p.position.y;
        this.positions[i * 3 + 2] = p.position.z;

        const c = p.color;
        this.colors[i * 3] = c.r * p.alpha;
        this.colors[i * 3 + 1] = c.g * p.alpha;
        this.colors[i * 3 + 2] = c.b * p.alpha;
      } else {
        this.positions[i * 3] = 0;
        this.positions[i * 3 + 1] = -999;
        this.positions[i * 3 + 2] = 0;
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;

    // 2. Ambient Dust Motes Loop around player
    const ambPos = this.ambientPositions;
    for (let i = 0; i < ambPos.length / 3; i++) {
      // Float gently
      ambPos[i * 3 + 1] += Math.sin(Date.now() * 0.001 + i) * 0.005;
      // Loop z around player
      if (ambPos[i * 3 + 2] < playerZ - 20) {
        ambPos[i * 3 + 2] = playerZ + 40 + Math.random() * 10;
      } else if (ambPos[i * 3 + 2] > playerZ + 50) {
        ambPos[i * 3 + 2] = playerZ - 10;
      }
    }
    this.ambientGeo.attributes.position.needsUpdate = true;

    // 3. Sandstorm Particles Update
    const targetSandOpacity = Math.min(0.85, sandParticleDensity * 0.8);
    this.sandstormMat.opacity += (targetSandOpacity - this.sandstormMat.opacity) * Math.min(1, delta * 3);
    
    if (this.sandstormMat.opacity > 0.01) {
      const sPos = this.sandstormPositions;
      const sVel = this.sandstormVelocities;
      const speedMult = Math.max(0.5, sandParticleSpeed);

      for (let i = 0; i < this.sandstormCount; i++) {
        // Move with wind
        sPos[i * 3] += (sVel[i * 3] + windForceX) * speedMult * delta;
        sPos[i * 3 + 1] += sVel[i * 3 + 1] * delta;
        sPos[i * 3 + 2] += sVel[i * 3 + 2] * speedMult * delta;

        // Wrap around player view bounds
        if (sPos[i * 3 + 2] < playerZ - 15 || sPos[i * 3] < -25 || sPos[i * 3 + 1] < 0) {
          sPos[i * 3] = (Math.random() - 0.2) * 35; // Spawn upwind
          sPos[i * 3 + 1] = Math.random() * 10 + 0.3;
          sPos[i * 3 + 2] = playerZ + 45 + Math.random() * 25;
        }
      }
      this.sandstormGeo.attributes.position.needsUpdate = true;
    }

    // 4. Golden Hour Haze Motes Update
    const targetHazeOpacity = Math.min(0.75, hazeGlowIntensity * 0.7);
    this.goldenHazeMat.opacity += (targetHazeOpacity - this.goldenHazeMat.opacity) * Math.min(1, delta * 3);

    if (this.goldenHazeMat.opacity > 0.01) {
      const gPos = this.goldenHazePositions;
      const now = Date.now() * 0.0015;
      for (let i = 0; i < this.goldenHazeCount; i++) {
        // Gentle shimmer and upward float
        gPos[i * 3] += Math.sin(now + i) * 0.012;
        gPos[i * 3 + 1] += Math.cos(now * 0.8 + i) * 0.015 + 0.008; // upward drifting motes
        gPos[i * 3 + 2] += Math.sin(now * 0.5 + i) * 0.01;

        if (gPos[i * 3 + 1] > 14) {
          gPos[i * 3 + 1] = 0.5;
        }

        // Keep in vicinity of player
        if (gPos[i * 3 + 2] < playerZ - 12) {
          gPos[i * 3 + 2] = playerZ + 45 + Math.random() * 15;
          gPos[i * 3] = (Math.random() - 0.5) * 32;
        } else if (gPos[i * 3 + 2] > playerZ + 60) {
          gPos[i * 3 + 2] = playerZ - 8;
        }
      }
      this.goldenHazeGeo.attributes.position.needsUpdate = true;
    }
  }
}
