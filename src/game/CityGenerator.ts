import * as THREE from 'three';
import { CollectibleType, DistrictInfo, ObstacleType, WeatherType } from '../types';
import { TextureGenerator } from './textures';

export interface RooftopChunk {
  group: THREE.Group;
  startZ: number;
  endZ: number;
  hasGap: boolean;
  gapStart: number;
  gapEnd: number;
  obstacles: ObstacleEntity[];
  collectibles: CollectibleEntity[];
  birds: BirdEntity[];
}

export interface ObstacleEntity {
  mesh: THREE.Object3D;
  type: ObstacleType;
  lane: number;
  box: THREE.Box3;
  passed: boolean;
  hit: boolean;
}

export interface CollectibleEntity {
  mesh: THREE.Object3D;
  type: CollectibleType;
  lane: number;
  position: THREE.Vector3;
  collected: boolean;
  light?: THREE.PointLight;
}

export interface BirdEntity {
  mesh: THREE.Group;
  initialPos: THREE.Vector3;
  isFlying: boolean;
  flightVelocity: THREE.Vector3;
}

export const DISTRICTS: DistrictInfo[] = [
  {
    id: 1,
    name: 'Khan el-Khalili Bazaar',
    subTitle: 'The Ancient Spice Rooftops',
    distanceThreshold: 0,
    baseSpeed: 18,
    skyColors: {
      top: '#2b1035',
      bottom: '#df622c',
      sun: '#ffea75',
      fog: '#a84c24',
      ambient: '#ffcaa0',
    },
    obstacleDensity: 0.35,
    description: 'Jump across terra-cotta terraces, clotheslines, and pottery stacks in the historic market district.',
  },
  {
    id: 2,
    name: 'Al-Mu’izz Historic Lane',
    subTitle: 'The Minaret Overlook',
    distanceThreshold: 500,
    baseSpeed: 23,
    skyColors: {
      top: '#1a0d2e',
      bottom: '#e84f28',
      sun: '#ffd043',
      fog: '#913b28',
      ambient: '#fdb580',
    },
    obstacleDensity: 0.48,
    description: 'High-speed rooftop sprint near soaring medieval minarets with wider gap leaps.',
  },
  {
    id: 3,
    name: 'Citadel of Saladin',
    subTitle: 'The Fortress Heights',
    distanceThreshold: 1200,
    baseSpeed: 28,
    skyColors: {
      top: '#100824',
      bottom: '#cf3824',
      sun: '#ffaa33',
      fog: '#752824',
      ambient: '#e69060',
    },
    obstacleDensity: 0.62,
    description: 'Challenging fortress rooftops with scaffolding and tight obstacle gauntlets.',
  },
  {
    id: 4,
    name: 'Giza Sunset Horizon',
    subTitle: 'Shadow of the Great Pyramids',
    distanceThreshold: 2200,
    baseSpeed: 33,
    skyColors: {
      top: '#0a0418',
      bottom: '#ff5e1a',
      sun: '#fff099',
      fog: '#641b20',
      ambient: '#ff884d',
    },
    obstacleDensity: 0.75,
    description: 'Maximum velocity run directly facing the golden sunset silhouetted Great Pyramids.',
  },
];

export class CityGenerator {
  public scene: THREE.Scene;
  public chunks: RooftopChunk[] = [];
  public currentChunkZ: number = 0;
  public readonly laneWidth: number = 2.6; // 3 lanes
  public readonly chunkLength: number = 60; // meters per chunk
  public readonly maxVisibleChunks: number = 6;

  // Converts logical lane (-1 = Left, 0 = Center, 1 = Right) to 3D X coordinate
  // When looking forward down +Z, +X is visual Left and -X is visual Right
  public getLaneX(lane: number): number {
    return -lane * this.laneWidth;
  }

  // Materials & Geometries
  private sandstoneMat: THREE.MeshStandardMaterial;
  private terraceMat: THREE.MeshStandardMaterial;
  private carpetMat: THREE.MeshStandardMaterial;
  private woodMat: THREE.MeshStandardMaterial;
  private metalMat: THREE.MeshStandardMaterial;
  private goldMat: THREE.MeshStandardMaterial;
  private turquoiseMat: THREE.MeshStandardMaterial;
  private clothMat: THREE.MeshStandardMaterial;
  private clayPotMat: THREE.MeshStandardMaterial;

  // Shared Geometries for Performance
  private potGeo: THREE.CylinderGeometry;
  private scarabGeo: THREE.BufferGeometry;
  private ankhGeo: THREE.Group;
  private waterTowerGeo: THREE.Group;
  private clotheslineGeo: THREE.Group;
  private acGeo: THREE.BoxGeometry;
  private scaffoldingGeo: THREE.Group;

  // Backdrop Sky & Distant Cairo Horizon
  private skylineMesh: THREE.Mesh;
  private sunMesh: THREE.Mesh;
  private backgroundCityGroup: THREE.Group;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // Load textures
    const sandstoneTex = TextureGenerator.getSandstoneTexture();
    sandstoneTex.repeat.set(4, 20);
    const terraceTex = TextureGenerator.getRooftopTerraceTexture();
    terraceTex.repeat.set(6, 30);
    const carpetTex = TextureGenerator.getCarpetTexture();
    carpetTex.repeat.set(1, 4);
    const woodTex = TextureGenerator.getWoodTexture();
    woodTex.repeat.set(2, 4);

    this.sandstoneMat = new THREE.MeshStandardMaterial({
      map: sandstoneTex,
      roughness: 0.85,
    });
    this.terraceMat = new THREE.MeshStandardMaterial({
      map: terraceTex,
      roughness: 0.8,
    });
    this.carpetMat = new THREE.MeshStandardMaterial({
      map: carpetTex,
      roughness: 0.7,
    });
    this.woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.75,
    });
    this.metalMat = new THREE.MeshStandardMaterial({
      color: 0x5a636a,
      metalness: 0.7,
      roughness: 0.35,
    });
    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.9,
      roughness: 0.15,
      emissive: 0x996600,
      emissiveIntensity: 0.5,
    });
    this.turquoiseMat = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      metalness: 0.6,
      roughness: 0.2,
      emissive: 0x008888,
      emissiveIntensity: 0.7,
    });
    this.clothMat = new THREE.MeshStandardMaterial({
      color: 0xe63946,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    this.clayPotMat = new THREE.MeshStandardMaterial({
      color: 0xba5a31,
      roughness: 0.9,
    });

    // Geometries
    this.potGeo = new THREE.CylinderGeometry(0.35, 0.25, 0.9, 12);
    this.acGeo = new THREE.BoxGeometry(1.6, 1.2, 1.2);

    // Build reusable model templates
    this.scarabGeo = this.createScarabGeometry();
    this.ankhGeo = this.createAnkhModel();
    this.waterTowerGeo = this.createWaterTowerModel();
    this.clotheslineGeo = this.createClotheslineModel();
    this.scaffoldingGeo = this.createScaffoldingModel();

    // Background Sky & Parallax Cairo City
    this.skylineMesh = this.createSkylineBackdrop();
    this.sunMesh = this.createSunDisc();
    this.backgroundCityGroup = new THREE.Group();
    this.scene.add(this.backgroundCityGroup);
    this.populateDistantBuildings();

    // Initial Chunks
    this.initWorld();
  }

  private createScarabGeometry(): THREE.BufferGeometry {
    // Elegant winged scarab shape
    const group = new THREE.Group();
    const bodyGeo = new THREE.SphereGeometry(0.32, 12, 12);
    bodyGeo.scale(1, 0.6, 1.4);
    return bodyGeo;
  }

  private createAnkhModel(): THREE.Group {
    const group = new THREE.Group();
    // Ankh loop
    const loopGeo = new THREE.TorusGeometry(0.28, 0.08, 8, 16);
    const loop = new THREE.Mesh(loopGeo, this.goldMat);
    loop.position.y = 0.45;
    group.add(loop);

    // Cross bar
    const barGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.7, 8);
    const bar = new THREE.Mesh(barGeo, this.goldMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 0.2;
    group.add(bar);

    // Vertical shaft
    const shaftGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 8);
    const shaft = new THREE.Mesh(shaftGeo, this.goldMat);
    shaft.position.y = -0.15;
    group.add(shaft);

    return group;
  }

  private createWaterTowerModel(): THREE.Group {
    const group = new THREE.Group();
    // Wooden tank
    const tankGeo = new THREE.CylinderGeometry(1.0, 1.0, 2.2, 12);
    const tank = new THREE.Mesh(tankGeo, this.woodMat);
    tank.position.y = 2.4;
    tank.castShadow = true;
    group.add(tank);

    // Metal support legs
    for (let i = 0; i < 4; i++) {
      const legGeo = new THREE.CylinderGeometry(0.07, 0.07, 2.4, 6);
      const leg = new THREE.Mesh(legGeo, this.metalMat);
      const angle = (Math.PI / 2) * i + Math.PI / 4;
      leg.position.set(Math.cos(angle) * 0.8, 1.2, Math.sin(angle) * 0.8);
      leg.castShadow = true;
      group.add(leg);
    }
    return group;
  }

  private createClotheslineModel(): THREE.Group {
    const group = new THREE.Group();
    // Two wooden poles
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6);
    const pole1 = new THREE.Mesh(poleGeo, this.woodMat);
    pole1.position.set(-3.8, 1.6, 0);
    pole1.castShadow = true;
    group.add(pole1);

    const pole2 = new THREE.Mesh(poleGeo, this.woodMat);
    pole2.position.set(3.8, 1.6, 0);
    pole2.castShadow = true;
    group.add(pole2);

    // Hanging rope
    const ropeGeo = new THREE.CylinderGeometry(0.03, 0.03, 7.6, 6);
    const rope = new THREE.Mesh(ropeGeo, this.woodMat);
    rope.rotation.z = Math.PI / 2;
    rope.position.set(0, 2.4, 0);
    group.add(rope);

    // Colorful hanging laundry items (towels / shirts)
    const colors = [0xe63946, 0x457b9d, 0xf4a261, 0x2a9d8f, 0xe9c46a];
    for (let i = -2; i <= 2; i++) {
      const clothMat = new THREE.MeshStandardMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        side: THREE.DoubleSide,
      });
      const clothGeo = new THREE.PlaneGeometry(0.8, 1.1);
      const cloth = new THREE.Mesh(clothGeo, clothMat);
      cloth.position.set(i * 1.3, 1.8, 0);
      cloth.rotation.x = 0.15;
      cloth.castShadow = true;
      group.add(cloth);
    }

    return group;
  }

  private createScaffoldingModel(): THREE.Group {
    const group = new THREE.Group();
    // High wooden arch over the lane that requires sliding under or dodging
    const beamGeo = new THREE.BoxGeometry(8.0, 0.35, 0.4);
    const beam = new THREE.Mesh(beamGeo, this.woodMat);
    beam.position.set(0, 1.8, 0); // Slide height!
    beam.castShadow = true;
    group.add(beam);

    const legGeo = new THREE.BoxGeometry(0.3, 2.4, 0.3);
    const leg1 = new THREE.Mesh(legGeo, this.woodMat);
    leg1.position.set(-3.8, 1.2, 0);
    leg1.castShadow = true;
    group.add(leg1);

    const leg2 = new THREE.Mesh(legGeo, this.woodMat);
    leg2.position.set(3.8, 1.2, 0);
    leg2.castShadow = true;
    group.add(leg2);

    return group;
  }

  private createSkylineBackdrop(): THREE.Mesh {
    const tex = TextureGenerator.getCairoSkylineTexture();
    const geo = new THREE.CylinderGeometry(180, 180, 90, 32, 1, true, 0, Math.PI);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.BackSide,
      fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.y = Math.PI;
    mesh.position.set(0, 30, 120);
    this.scene.add(mesh);
    return mesh;
  }

  private createSunDisc(): THREE.Mesh {
    const geo = new THREE.CircleGeometry(16, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffea75,
      fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, 25, 175);
    this.scene.add(mesh);
    return mesh;
  }

  private currentSkylineWeather: WeatherType = 'clear_sunset';

  public updateSkylineWeather(weather: WeatherType, sunColor: THREE.Color, sunScale: number = 1.0) {
    if (this.currentSkylineWeather !== weather) {
      this.currentSkylineWeather = weather;
      const newTex = TextureGenerator.getCairoSkylineTexture(weather);
      (this.skylineMesh.material as THREE.MeshBasicMaterial).map = newTex;
      (this.skylineMesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    }

    // Update Sun Color and Scale
    const sunMat = this.sunMesh.material as THREE.MeshBasicMaterial;
    sunMat.color.copy(sunColor);
    this.sunMesh.scale.set(sunScale, sunScale, 1.0);
  }

  private populateDistantBuildings() {
    // Parallax buildings flanking the rooftop runner
    const count = 40;
    const buildingMat = new THREE.MeshStandardMaterial({
      color: 0x8a5338,
      roughness: 0.9,
    });

    for (let i = 0; i < count; i++) {
      const isLeft = i % 2 === 0;
      const x = isLeft ? -15 - Math.random() * 25 : 15 + Math.random() * 25;
      const z = (i * 25) - 30;
      const w = 10 + Math.random() * 14;
      const h = 12 + Math.random() * 22;
      const d = 15 + Math.random() * 15;

      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, buildingMat);
      mesh.position.set(x, h / 2 - 12, z);
      this.backgroundCityGroup.add(mesh);

      // Add a decorative dome or minaret occasionally
      if (Math.random() > 0.6) {
        const domeGeo = new THREE.SphereGeometry(w * 0.25, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2);
        const dome = new THREE.Mesh(domeGeo, buildingMat);
        dome.position.set(x, h - 12, z);
        this.backgroundCityGroup.add(dome);
      }
    }
  }

  public initWorld() {
    // Clear old chunks
    this.chunks.forEach((c) => this.scene.remove(c.group));
    this.chunks = [];
    this.currentChunkZ = 0;

    // Spawn initial safe starting platform
    for (let i = 0; i < this.maxVisibleChunks; i++) {
      this.spawnChunk(i === 0); // First chunk has 0 obstacles
    }
  }

  public update(playerZ: number, district: DistrictInfo, delta: number) {
    // Update skyline position to follow player forward (parallax)
    this.skylineMesh.position.z = playerZ + 140;
    this.sunMesh.position.z = playerZ + 175;

    // Shift background city forward
    this.backgroundCityGroup.children.forEach((b) => {
      if (b.position.z < playerZ - 60) {
        b.position.z += 900;
      }
    });

    // Check if new chunk needs to be spawned ahead
    const furthestChunk = this.chunks[this.chunks.length - 1];
    if (furthestChunk && furthestChunk.endZ - playerZ < this.maxVisibleChunks * this.chunkLength) {
      this.spawnChunk(false, district);
    }

    // Recycle old chunks behind player
    while (this.chunks.length > 0 && this.chunks[0].endZ < playerZ - 30) {
      const oldChunk = this.chunks.shift()!;
      this.scene.remove(oldChunk.group);
      // Clean up meshes
      oldChunk.obstacles = [];
      oldChunk.collectibles = [];
      oldChunk.birds = [];
    }

    // Animate collectibles (spinning & bobbing)
    const time = Date.now() * 0.003;
    for (const chunk of this.chunks) {
      for (const col of chunk.collectibles) {
        if (!col.collected) {
          col.mesh.rotation.y += delta * 3.5;
          col.mesh.position.y = col.position.y + Math.sin(time + col.position.z) * 0.15;
        }
      }

      // Animate birds
      for (const bird of chunk.birds) {
        if (!bird.isFlying && Math.abs(bird.initialPos.z - playerZ) < 18) {
          bird.isFlying = true;
          bird.flightVelocity = new THREE.Vector3(
            (Math.random() - 0.5) * 8,
            8 + Math.random() * 4,
            8 + Math.random() * 6
          );
        }

        if (bird.isFlying) {
          bird.mesh.position.addScaledVector(bird.flightVelocity, delta);
          // Flap wings
          bird.mesh.rotation.z = Math.sin(Date.now() * 0.03) * 0.4;
        }
      }
    }
  }

  private spawnChunk(isSafeStart: boolean = false, district?: DistrictInfo) {
    const startZ = this.currentChunkZ;
    const endZ = startZ + this.chunkLength;
    this.currentChunkZ = endZ;

    const group = new THREE.Group();
    const obstacles: ObstacleEntity[] = [];
    const collectibles: CollectibleEntity[] = [];
    const birds: BirdEntity[] = [];

    const density = isSafeStart ? 0 : (district ? district.obstacleDensity : 0.35);

    // Decide if this chunk has a rooftop gap
    const hasGap = !isSafeStart && Math.random() < (density > 0.5 ? 0.4 : 0.25);
    const gapStart = startZ + 25;
    const gapLength = 6 + (district ? Math.min(6, district.id * 1.2) : 0);
    const gapEnd = gapStart + gapLength;

    if (hasGap) {
      // Rooftop Part 1
      const len1 = gapStart - startZ;
      const roof1Geo = new THREE.BoxGeometry(8.8, 14, len1);
      const roof1 = new THREE.Mesh(roof1Geo, this.terraceMat);
      roof1.position.set(0, -7, startZ + len1 / 2);
      roof1.receiveShadow = true;
      group.add(roof1);

      // Sandstone facade walls
      const wall1Geo = new THREE.BoxGeometry(9.0, 14, len1);
      const wall1 = new THREE.Mesh(wall1Geo, this.sandstoneMat);
      wall1.position.set(0, -7.2, startZ + len1 / 2);
      group.add(wall1);

      // Wooden Plank Bridge on one lane sometimes
      const hasPlank = Math.random() > 0.4;
      if (hasPlank) {
        const plankLane = [-1, 0, 1][Math.floor(Math.random() * 3)];
        const plankGeo = new THREE.BoxGeometry(1.4, 0.15, gapLength + 2);
        const plank = new THREE.Mesh(plankGeo, this.woodMat);
        plank.position.set(this.getLaneX(plankLane), 0.05, gapStart + gapLength / 2);
        plank.receiveShadow = true;
        group.add(plank);

        // Put scarabs on the wooden plank
        for (let sz = gapStart + 1; sz < gapEnd - 1; sz += 2) {
          this.addCollectible(group, collectibles, 'scarab_gold', plankLane, sz, 0.6);
        }
      }

      // Rooftop Part 2
      const len2 = endZ - gapEnd;
      const roof2Geo = new THREE.BoxGeometry(8.8, 14, len2);
      const roof2 = new THREE.Mesh(roof2Geo, this.terraceMat);
      roof2.position.set(0, -7, gapEnd + len2 / 2);
      roof2.receiveShadow = true;
      group.add(roof2);

      // Parapets/ornaments along roof edges
      this.addParapets(group, startZ, gapStart);
      this.addParapets(group, gapEnd, endZ);
    } else {
      // Solid continuous rooftop
      const roofGeo = new THREE.BoxGeometry(8.8, 14, this.chunkLength);
      const roof = new THREE.Mesh(roofGeo, this.terraceMat);
      roof.position.set(0, -7, startZ + this.chunkLength / 2);
      roof.receiveShadow = true;
      group.add(roof);

      // Parapets along left and right edge
      this.addParapets(group, startZ, endZ);

      // Add decorative rooftop Kilim rugs
      if (Math.random() > 0.3) {
        const carpetLane = [-1, 0, 1][Math.floor(Math.random() * 3)];
        const carpetGeo = new THREE.PlaneGeometry(2.0, 8.0);
        const carpet = new THREE.Mesh(carpetGeo, this.carpetMat);
        carpet.rotation.x = -Math.PI / 2;
        carpet.position.set(this.getLaneX(carpetLane), 0.02, startZ + 15 + Math.random() * 20);
        carpet.receiveShadow = true;
        group.add(carpet);
      }
    }

    // Spawn Obstacles & Collectibles along chunk
    if (!isSafeStart) {
      const stepZ = 14 - Math.min(5, density * 8);
      for (let z = startZ + 8; z < endZ - 8; z += stepZ) {
        // Skip if inside gap
        if (hasGap && z >= gapStart - 2 && z <= gapEnd + 2) continue;

        const roll = Math.random();
        const availableLanes = [-1, 0, 1];
        const primaryLane = availableLanes[Math.floor(Math.random() * availableLanes.length)];

        if (roll < density) {
          // Obstacle type selection
          const obsRoll = Math.random();
          if (obsRoll < 0.28) {
            // Low clay pottery stack (Jump over)
            this.addPotsObstacle(group, obstacles, primaryLane, z);
          } else if (obsRoll < 0.52) {
            // High clothesline (Slide under)
            this.addClotheslineObstacle(group, obstacles, z);
          } else if (obsRoll < 0.74) {
            // AC Compressor unit / Water tank (Dodge)
            this.addACObstacle(group, obstacles, primaryLane, z);
          } else {
            // Scaffolding Arch (Slide or Dodge)
            this.addScaffoldingObstacle(group, obstacles, z);
          }
        } else {
          // Collectibles Line or Power-up
          const powerUpRoll = Math.random();
          if (powerUpRoll < 0.09) {
            // Spawn Power-up (Ankh, Magnet, Feather, Health)
            const pTypes: CollectibleType[] = ['ankh_invincible', 'eye_magnet', 'bastet_feather', 'health_lotus'];
            const chosen = pTypes[Math.floor(Math.random() * pTypes.length)];
            this.addCollectible(group, collectibles, chosen, primaryLane, z, 1.2);
          } else {
            // Arc or Line of golden scarabs
            const isTurquoise = Math.random() < 0.18;
            const type: CollectibleType = isTurquoise ? 'scarab_turquoise' : 'scarab_gold';
            for (let k = 0; k < 3; k++) {
              this.addCollectible(group, collectibles, type, primaryLane, z + k * 1.8, 0.8);
            }
          }
        }

        // Rooftop pigeons flock
        if (Math.random() < 0.2) {
          this.addBirdFlock(group, birds, (Math.random() - 0.5) * 5, z + 5);
        }
      }
    }

    this.scene.add(group);
    this.chunks.push({
      group,
      startZ,
      endZ,
      hasGap,
      gapStart,
      gapEnd,
      obstacles,
      collectibles,
      birds,
    });
  }

  private addParapets(group: THREE.Group, z1: number, z2: number) {
    const len = z2 - z1;
    const parapetMat = this.sandstoneMat;
    const pGeo = new THREE.BoxGeometry(0.3, 0.7, len);

    // Left wall
    const pLeft = new THREE.Mesh(pGeo, parapetMat);
    pLeft.position.set(-4.3, 0.35, z1 + len / 2);
    pLeft.castShadow = true;
    group.add(pLeft);

    // Right wall
    const pRight = new THREE.Mesh(pGeo, parapetMat);
    pRight.position.set(4.3, 0.35, z1 + len / 2);
    pRight.castShadow = true;
    group.add(pRight);
  }

  private addPotsObstacle(group: THREE.Group, obstacles: ObstacleEntity[], lane: number, z: number) {
    const potStack = new THREE.Group();
    const x = this.getLaneX(lane);

    // 3 clay pots stacked
    const pot1 = new THREE.Mesh(this.potGeo, this.clayPotMat);
    pot1.position.set(x - 0.35, 0.45, z);
    pot1.castShadow = true;
    potStack.add(pot1);

    const pot2 = new THREE.Mesh(this.potGeo, this.clayPotMat);
    pot2.position.set(x + 0.35, 0.45, z);
    pot2.castShadow = true;
    potStack.add(pot2);

    const pot3 = new THREE.Mesh(this.potGeo, this.clayPotMat);
    pot3.position.set(x, 0.9, z);
    pot3.castShadow = true;
    potStack.add(pot3);

    group.add(potStack);

    // Bounding box for low jump obstacle (height ~1.35)
    const box = new THREE.Box3(
      new THREE.Vector3(x - 0.8, 0, z - 0.5),
      new THREE.Vector3(x + 0.8, 1.25, z + 0.5)
    );

    obstacles.push({
      mesh: potStack,
      type: 'low_pots',
      lane,
      box,
      passed: false,
      hit: false,
    });
  }

  private addClotheslineObstacle(group: THREE.Group, obstacles: ObstacleEntity[], z: number) {
    const clothesline = this.clotheslineGeo.clone();
    clothesline.position.set(0, 0, z);
    group.add(clothesline);

    // High hurdle across all 3 lanes (requires slide under!)
    // If player stands (height > 1.0), collision hits!
    const box = new THREE.Box3(
      new THREE.Vector3(-4.0, 1.1, z - 0.3),
      new THREE.Vector3(4.0, 2.5, z + 0.3)
    );

    obstacles.push({
      mesh: clothesline,
      type: 'high_clothesline',
      lane: 0,
      box,
      passed: false,
      hit: false,
    });
  }

  private addACObstacle(group: THREE.Group, obstacles: ObstacleEntity[], lane: number, z: number) {
    const x = this.getLaneX(lane);
    const ac = new THREE.Mesh(this.acGeo, this.metalMat);
    ac.position.set(x, 0.6, z);
    ac.castShadow = true;
    group.add(ac);

    // Tall solid obstacle (must dodge left/right)
    const box = new THREE.Box3(
      new THREE.Vector3(x - 0.85, 0, z - 0.65),
      new THREE.Vector3(x + 0.85, 2.2, z + 0.65)
    );

    obstacles.push({
      mesh: ac,
      type: 'ac_unit',
      lane,
      box,
      passed: false,
      hit: false,
    });
  }

  private addScaffoldingObstacle(group: THREE.Group, obstacles: ObstacleEntity[], z: number) {
    const scaff = this.scaffoldingGeo.clone();
    scaff.position.set(0, 0, z);
    group.add(scaff);

    // Slide hurdle
    const box = new THREE.Box3(
      new THREE.Vector3(-4.0, 1.2, z - 0.3),
      new THREE.Vector3(4.0, 2.6, z + 0.3)
    );

    obstacles.push({
      mesh: scaff,
      type: 'scaffolding',
      lane: 0,
      box,
      passed: false,
      hit: false,
    });
  }

  private addCollectible(
    group: THREE.Group,
    collectibles: CollectibleEntity[],
    type: CollectibleType,
    lane: number,
    z: number,
    y: number
  ) {
    const x = this.getLaneX(lane);
    let colMesh: THREE.Object3D;

    if (type === 'scarab_gold' || type === 'scarab_turquoise') {
      const isTurq = type === 'scarab_turquoise';
      const scarabMesh = new THREE.Mesh(this.scarabGeo, isTurq ? this.turquoiseMat : this.goldMat);
      scarabMesh.scale.set(1.2, 1.2, 1.2);
      colMesh = scarabMesh;
    } else if (type === 'ankh_invincible') {
      colMesh = this.ankhGeo.clone();
      colMesh.scale.set(1.3, 1.3, 1.3);
    } else if (type === 'eye_magnet') {
      // Eye of Horus blue gem
      const eyeGeo = new THREE.OctahedronGeometry(0.45);
      colMesh = new THREE.Mesh(eyeGeo, this.turquoiseMat);
    } else if (type === 'bastet_feather') {
      // Bastet's golden feather
      const fGeo = new THREE.ConeGeometry(0.3, 1.0, 6);
      const fMat = new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0xff6600, emissiveIntensity: 0.6 });
      colMesh = new THREE.Mesh(fGeo, fMat);
    } else {
      // Lotus potion
      const lGeo = new THREE.DodecahedronGeometry(0.4);
      const lMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00aa44, emissiveIntensity: 0.6 });
      colMesh = new THREE.Mesh(lGeo, lMat);
    }

    colMesh.position.set(x, y, z);
    group.add(colMesh);

    collectibles.push({
      mesh: colMesh,
      type,
      lane,
      position: new THREE.Vector3(x, y, z),
      collected: false,
    });
  }

  private addBirdFlock(group: THREE.Group, birds: BirdEntity[], x: number, z: number) {
    const flockCount = 3;
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x4a4a4a });

    for (let i = 0; i < flockCount; i++) {
      const birdGroup = new THREE.Group();
      const bGeo = new THREE.ConeGeometry(0.12, 0.4, 4);
      bGeo.rotateX(Math.PI / 2);
      const bMesh = new THREE.Mesh(bGeo, birdMat);
      birdGroup.add(bMesh);

      // Wings
      const wingGeo = new THREE.PlaneGeometry(0.4, 0.15);
      const wing1 = new THREE.Mesh(wingGeo, birdMat);
      wing1.position.set(-0.2, 0.05, 0);
      birdGroup.add(wing1);
      const wing2 = new THREE.Mesh(wingGeo, birdMat);
      wing2.position.set(0.2, 0.05, 0);
      birdGroup.add(wing2);

      const bx = x + (Math.random() - 0.5) * 1.5;
      const bz = z + (Math.random() - 0.5) * 1.5;
      birdGroup.position.set(bx, 0.15, bz);
      group.add(birdGroup);

      birds.push({
        mesh: birdGroup,
        initialPos: new THREE.Vector3(bx, 0.15, bz),
        isFlying: false,
        flightVelocity: new THREE.Vector3(0, 0, 0),
      });
    }
  }

  public collectAt(item: CollectibleEntity) {
    item.collected = true;
    item.mesh.visible = false;
  }
}
