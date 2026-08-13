import * as THREE from 'three';

/**
 * Procedural Texture Generator for Cairo Rooftop Runner
 * Creates crisp, authentic textures directly in memory with 0 external network requests
 */

export class TextureGenerator {
  private static cache: Map<string, THREE.Texture> = new Map();

  /**
   * Generates a sunbaked Egyptian sandstone brick texture
   */
  public static getSandstoneTexture(): THREE.Texture {
    const key = 'sandstone';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base warm ochre / terracotta sand tone
    ctx.fillStyle = '#dfab68';
    ctx.fillRect(0, 0, 512, 512);

    // Brick pattern
    const rows = 16;
    const cols = 8;
    const rowH = 512 / rows;
    const colW = 512 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW / 2);
      for (let c = -1; c < cols + 1; c++) {
        const x = c * colW + offset;
        const y = r * rowH;

        // Brick base variation
        const shade = Math.floor(Math.random() * 25 - 12);
        const rColor = 220 + shade;
        const gColor = 170 + shade;
        const bColor = 105 + shade;
        ctx.fillStyle = `rgb(${rColor}, ${gColor}, ${bColor})`;
        ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

        // Brick surface noise
        for (let i = 0; i < 40; i++) {
          const nx = x + 2 + Math.random() * (colW - 4);
          const ny = y + 2 + Math.random() * (rowH - 4);
          const nAlpha = Math.random() * 0.15;
          ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${nAlpha})` : `rgba(80,40,10,${nAlpha})`;
          ctx.fillRect(nx, ny, 2 + Math.random() * 3, 2 + Math.random() * 2);
        }
      }
    }

    // Mortar lines
    ctx.strokeStyle = '#a6723e';
    ctx.lineWidth = 3;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * rowH);
      ctx.lineTo(512, r * rowH);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    this.cache.set(key, texture);
    return texture;
  }

  /**
   * Generates a rooftop terrace tiled plaster texture
   */
  public static getRooftopTerraceTexture(): THREE.Texture {
    const key = 'terrace';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Warm sandstone plaster
    ctx.fillStyle = '#e8ba84';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle square tiles
    const tileSize = 64;
    for (let x = 0; x < 512; x += tileSize) {
      for (let y = 0; y < 512; y += tileSize) {
        const v = (Math.random() - 0.5) * 15;
        ctx.fillStyle = `rgb(${232 + v}, ${186 + v}, ${132 + v})`;
        ctx.fillRect(x + 1, y + 1, tileSize - 2, tileSize - 2);

        // Edge highlights
        ctx.strokeStyle = 'rgba(120, 70, 30, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, tileSize, tileSize);
      }
    }

    // Sand speckles
    for (let i = 0; i < 300; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,200,0.25)' : 'rgba(100,60,20,0.15)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    this.cache.set(key, texture);
    return texture;
  }

  /**
   * Generates an Egyptian Kilim / woven carpet runner texture
   */
  public static getCarpetTexture(): THREE.Texture {
    const key = 'carpet';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Rich Egyptian Red / Terracotta base
    ctx.fillStyle = '#a92a2a';
    ctx.fillRect(0, 0, 512, 512);

    // Geometric border
    ctx.fillStyle = '#dfa13d';
    ctx.fillRect(20, 20, 472, 472);
    ctx.fillStyle = '#1c3d5a'; // Deep Cairo Indigo
    ctx.fillRect(35, 35, 442, 442);
    ctx.fillStyle = '#a92a2a';
    ctx.fillRect(50, 50, 412, 412);

    // Central diamond motifs
    const centerX = 256;
    const centerY = 256;
    const diamondSizes = [160, 110, 60, 25];
    const colors = ['#dfa13d', '#1c3d5a', '#f5e4ba', '#a92a2a'];

    diamondSizes.forEach((size, i) => {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - size);
      ctx.lineTo(centerX + size, centerY);
      ctx.lineTo(centerX, centerY + size);
      ctx.lineTo(centerX - size, centerY);
      ctx.closePath();
      ctx.fill();
    });

    // Fringe threads on top and bottom
    ctx.fillStyle = '#f5e4ba';
    for (let x = 10; x < 500; x += 8) {
      ctx.fillRect(x, 0, 4, 15);
      ctx.fillRect(x, 497, 4, 15);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    this.cache.set(key, texture);
    return texture;
  }

  /**
   * Generates aged Egyptian rooftop wood grain (pergolas, planks, water tank)
   */
  public static getWoodTexture(): THREE.Texture {
    const key = 'wood';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Weathered cedar / acacia wood
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#5a3614';
    for (let y = 0; y < 256; y += 4) {
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      ctx.moveTo(0, y + (Math.random() - 0.5) * 3);
      ctx.bezierCurveTo(80, y + (Math.random() - 0.5) * 6, 180, y + (Math.random() - 0.5) * 6, 256, y + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    this.cache.set(key, texture);
    return texture;
  }

  /**
   * Creates a panoramic skyline backdrop canvas tailored for specific weather states
   */
  public static getCairoSkylineTexture(weather: 'clear_sunset' | 'light_sandstorm' | 'golden_hour_haze' = 'clear_sunset'): THREE.Texture {
    const key = `skyline_${weather}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Weather-dependent sky gradients and palettes
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);

    if (weather === 'light_sandstorm') {
      // Khamaseen sandstorm: Dusty amber, desert haze, ochre veil
      skyGrad.addColorStop(0, '#351d14');
      skyGrad.addColorStop(0.3, '#754022');
      skyGrad.addColorStop(0.65, '#b56d35');
      skyGrad.addColorStop(0.85, '#d69755');
      skyGrad.addColorStop(1.0, '#e8b87d');
    } else if (weather === 'golden_hour_haze') {
      // Golden hour haze: Radiant gold, luminous amber, brilliant glowing horizon
      skyGrad.addColorStop(0, '#210e35');
      skyGrad.addColorStop(0.3, '#a83250');
      skyGrad.addColorStop(0.6, '#e67322');
      skyGrad.addColorStop(0.85, '#f5af19');
      skyGrad.addColorStop(1.0, '#fff4cc');
    } else {
      // Clear sunset: Deep twilight indigo, crimson dusk, sunset orange
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.35, '#db2777');
      skyGrad.addColorStop(0.7, '#f97316');
      skyGrad.addColorStop(0.9, '#fbbf24');
      skyGrad.addColorStop(1.0, '#fed7aa');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Glowing sun disc on the horizon with weather variation
    const sunGrad = ctx.createRadialGradient(512, 380, 20, 512, 380, weather === 'golden_hour_haze' ? 220 : 160);
    if (weather === 'light_sandstorm') {
      // Obscured, diffused amber sun
      sunGrad.addColorStop(0, '#ffe8b5');
      sunGrad.addColorStop(0.3, 'rgba(230, 140, 50, 0.7)');
      sunGrad.addColorStop(0.7, 'rgba(180, 90, 30, 0.3)');
      sunGrad.addColorStop(1, 'rgba(140, 60, 20, 0)');
    } else if (weather === 'golden_hour_haze') {
      // Blazing super-radiant sun disc with large aura
      sunGrad.addColorStop(0, '#ffffff');
      sunGrad.addColorStop(0.2, '#fff6b0');
      sunGrad.addColorStop(0.5, 'rgba(255, 195, 60, 0.9)');
      sunGrad.addColorStop(0.8, 'rgba(245, 130, 30, 0.45)');
      sunGrad.addColorStop(1, 'rgba(220, 90, 20, 0)');
    } else {
      // Crisp sunset sun
      sunGrad.addColorStop(0, '#fff4cc');
      sunGrad.addColorStop(0.3, 'rgba(255, 200, 80, 0.85)');
      sunGrad.addColorStop(0.7, 'rgba(240, 110, 40, 0.4)');
      sunGrad.addColorStop(1, 'rgba(220, 80, 30, 0)');
    }
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(512, 380, weather === 'golden_hour_haze' ? 220 : 160, 0, Math.PI * 2);
    ctx.fill();

    // Silhouetted Great Pyramids in the far distance
    ctx.fillStyle = weather === 'light_sandstorm' ? '#6e3c27' : weather === 'golden_hour_haze' ? '#782638' : '#632938';
    // Pyramid 1 (Khufu)
    ctx.beginPath();
    ctx.moveTo(120, 450);
    ctx.lineTo(260, 290);
    ctx.lineTo(400, 450);
    ctx.closePath();
    ctx.fill();

    // Pyramid 2 (Khafre)
    ctx.beginPath();
    ctx.moveTo(340, 450);
    ctx.lineTo(450, 315);
    ctx.lineTo(560, 450);
    ctx.closePath();
    ctx.fill();

    // Pyramid 3 (Menkaure)
    ctx.beginPath();
    ctx.moveTo(540, 450);
    ctx.lineTo(610, 360);
    ctx.lineTo(680, 450);
    ctx.closePath();
    ctx.fill();

    // Weather haze overlay across horizon & pyramids
    if (weather === 'light_sandstorm') {
      ctx.fillStyle = 'rgba(215, 145, 80, 0.35)';
      ctx.fillRect(0, 280, 1024, 180);
    } else if (weather === 'golden_hour_haze') {
      ctx.fillStyle = 'rgba(255, 210, 100, 0.22)';
      ctx.fillRect(0, 260, 1024, 200);
    }

    // Midground Islamic Cairo minarets and domes silhouettes
    ctx.fillStyle = weather === 'light_sandstorm' ? '#4a2518' : weather === 'golden_hour_haze' ? '#461625' : '#3c1825';
    const buildings = [
      { x: 30, w: 70, h: 90, dome: true },
      { x: 110, w: 20, h: 190, minaret: true },
      { x: 210, w: 90, h: 110, dome: true },
      { x: 320, w: 24, h: 210, minaret: true },
      { x: 440, w: 85, h: 100, dome: false },
      { x: 570, w: 100, h: 125, dome: true },
      { x: 700, w: 22, h: 220, minaret: true },
      { x: 750, w: 80, h: 105, dome: true },
      { x: 860, w: 26, h: 200, minaret: true },
      { x: 910, w: 95, h: 110, dome: true },
    ];

    buildings.forEach((b) => {
      const topY = 460 - b.h;
      ctx.fillRect(b.x, topY, b.w, b.h + 60);

      if (b.dome) {
        ctx.beginPath();
        ctx.arc(b.x + b.w / 2, topY, b.w / 2, Math.PI, 0);
        ctx.fill();
        // Finial spike
        ctx.fillRect(b.x + b.w / 2 - 2, topY - b.w / 2 - 15, 4, 15);
      }

      if (b.minaret) {
        // Balcony rings
        ctx.fillRect(b.x - 6, topY + 40, b.w + 12, 6);
        ctx.fillRect(b.x - 4, topY + 90, b.w + 8, 5);
        // Minaret cone top
        ctx.beginPath();
        ctx.moveTo(b.x - 2, topY);
        ctx.lineTo(b.x + b.w / 2, topY - 30);
        ctx.lineTo(b.x + b.w + 2, topY);
        ctx.closePath();
        ctx.fill();
        // Crescent top
        ctx.fillRect(b.x + b.w / 2 - 1.5, topY - 42, 3, 12);
      }
    });

    // Lower horizon fill
    ctx.fillStyle = weather === 'light_sandstorm' ? '#2e140d' : '#220e16';
    ctx.fillRect(0, 460, 1024, 60);

    const texture = new THREE.CanvasTexture(canvas);
    this.cache.set(key, texture);
    return texture;
  }

  /**
   * Generates a glowing scarab beetle badge texture for particles/HUD
   */
  public static getScarabIconTexture(turquoise: boolean = false): THREE.Texture {
    const key = turquoise ? 'scarab_turq' : 'scarab_gold';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    const cx = 64;
    const cy = 64;

    // Glowing aura
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 60);
    glow.addColorStop(0, turquoise ? 'rgba(0, 255, 230, 0.9)' : 'rgba(255, 215, 0, 0.9)');
    glow.addColorStop(0.6, turquoise ? 'rgba(0, 180, 200, 0.4)' : 'rgba(255, 140, 0, 0.4)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);

    // Scarab Oval Shell
    ctx.fillStyle = turquoise ? '#00e5d4' : '#ffd700';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 26, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shell seam & wings
    ctx.strokeStyle = turquoise ? '#007a70' : '#8c6000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx, cy + 34);
    ctx.stroke();

    // Head
    ctx.fillStyle = turquoise ? '#009e91' : '#b8860b';
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 12, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    this.cache.set(key, texture);
    return texture;
  }
}
