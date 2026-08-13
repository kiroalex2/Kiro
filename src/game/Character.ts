import * as THREE from 'three';

/**
 * 3D Stylized Egyptian Rooftop Runner Character
 * Built with hierarchical meshes, articulated limbs, dynamic scarf physics, and power-up visual rings.
 */
export class Character {
  public mesh: THREE.Group;
  
  // Limbs and joints for animation
  private leftLeg: THREE.Group;
  private rightLeg: THREE.Group;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
  private torso: THREE.Mesh;
  private head: THREE.Group;
  private scarfSegments: THREE.Mesh[] = [];
  
  // Power-up visual rings
  private shieldBubble: THREE.Mesh;
  private magnetRing: THREE.Mesh;
  private doubleJumpAura: THREE.Mesh;

  // Materials
  private skinMat: THREE.MeshStandardMaterial;
  private tunicMat: THREE.MeshStandardMaterial;
  private vestMat: THREE.MeshStandardMaterial;
  private pantsMat: THREE.MeshStandardMaterial;
  private goldMat: THREE.MeshStandardMaterial;
  private scarfMat: THREE.MeshStandardMaterial;

  // Animation cycle clock
  private runCycle: number = 0;
  private flashTimer: number = 0;

  constructor() {
    this.mesh = new THREE.Group();

    // Palette: Desert Sands & Egyptian Gold / Teal
    this.skinMat = new THREE.MeshStandardMaterial({ color: 0xd29a68, roughness: 0.8 });
    this.tunicMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.7 });
    this.vestMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.6 }); // Leather vest
    this.pantsMat = new THREE.MeshStandardMaterial({ color: 0x2b3e50, roughness: 0.7 }); // Deep indigo
    this.goldMat = new THREE.MeshStandardMaterial({ 
      color: 0xffd700, 
      metalness: 0.85, 
      roughness: 0.2,
      emissive: 0x664400,
      emissiveIntensity: 0.3
    });
    this.scarfMat = new THREE.MeshStandardMaterial({ 
      color: 0xd93829, // Crimson / terracotta scarf
      roughness: 0.6,
      side: THREE.DoubleSide 
    });

    // 1. Torso & Vest
    const torsoGeo = new THREE.BoxGeometry(0.55, 0.7, 0.35);
    this.torso = new THREE.Mesh(torsoGeo, this.tunicMat);
    this.torso.position.y = 1.15;
    this.torso.castShadow = true;
    this.mesh.add(this.torso);

    // Leather Vest overlay
    const vestGeo = new THREE.BoxGeometry(0.58, 0.55, 0.38);
    const vest = new THREE.Mesh(vestGeo, this.vestMat);
    vest.position.y = 0.05;
    vest.castShadow = true;
    this.torso.add(vest);

    // Gold belt & buckle
    const beltGeo = new THREE.BoxGeometry(0.59, 0.12, 0.39);
    const belt = new THREE.Mesh(beltGeo, this.goldMat);
    belt.position.y = -0.3;
    this.torso.add(belt);

    // 2. Head & Shemagh / Scarf Wrap
    this.head = new THREE.Group();
    this.head.position.set(0, 0.58, 0);
    this.torso.add(this.head);

    const headGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const headMesh = new THREE.Mesh(headGeo, this.skinMat);
    headMesh.castShadow = true;
    this.head.add(headMesh);

    // Headband / Crown wrap
    const wrapGeo = new THREE.CylinderGeometry(0.22, 0.21, 0.16, 16);
    const wrap = new THREE.Mesh(wrapGeo, this.scarfMat);
    wrap.position.y = 0.08;
    this.head.add(wrap);

    // Golden scarab forehead badge
    const badgeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.04);
    const badge = new THREE.Mesh(badgeGeo, this.goldMat);
    badge.position.set(0, 0.1, 0.2);
    this.head.add(badge);

    // Flowing Scarf segments trailing behind
    for (let i = 0; i < 4; i++) {
      const segGeo = new THREE.BoxGeometry(0.2 - i * 0.03, 0.06, 0.18);
      const seg = new THREE.Mesh(segGeo, this.scarfMat);
      seg.position.set(0, 0.42 - i * 0.03, -0.2 - i * 0.15);
      seg.castShadow = true;
      this.mesh.add(seg);
      this.scarfSegments.push(seg);
    }

    // 3. Legs
    const legGeo = new THREE.BoxGeometry(0.18, 0.65, 0.2);
    const bootGeo = new THREE.BoxGeometry(0.2, 0.2, 0.28);
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x4a2e16, roughness: 0.6 });

    // Left Leg
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.18, 0.8, 0);
    const leftThigh = new THREE.Mesh(legGeo, this.pantsMat);
    leftThigh.position.y = -0.3;
    leftThigh.castShadow = true;
    this.leftLeg.add(leftThigh);
    const leftBoot = new THREE.Mesh(bootGeo, bootMat);
    leftBoot.position.set(0, -0.55, 0.04);
    leftBoot.castShadow = true;
    this.leftLeg.add(leftBoot);
    this.mesh.add(this.leftLeg);

    // Right Leg
    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.18, 0.8, 0);
    const rightThigh = new THREE.Mesh(legGeo, this.pantsMat);
    rightThigh.position.y = -0.3;
    rightThigh.castShadow = true;
    this.rightLeg.add(rightThigh);
    const rightBoot = new THREE.Mesh(bootGeo, bootMat);
    rightBoot.position.set(0, -0.55, 0.04);
    rightBoot.castShadow = true;
    this.rightLeg.add(rightBoot);
    this.mesh.add(this.rightLeg);

    // 4. Arms & Gold Bracers
    const armGeo = new THREE.BoxGeometry(0.15, 0.6, 0.16);
    const bracerGeo = new THREE.BoxGeometry(0.17, 0.18, 0.18);

    // Left Arm
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.38, 1.45, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, this.skinMat);
    leftArmMesh.position.y = -0.28;
    leftArmMesh.castShadow = true;
    this.leftArm.add(leftArmMesh);
    const leftBracer = new THREE.Mesh(bracerGeo, this.goldMat);
    leftBracer.position.y = -0.38;
    this.leftArm.add(leftBracer);
    this.mesh.add(this.leftArm);

    // Right Arm
    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.38, 1.45, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, this.skinMat);
    rightArmMesh.position.y = -0.28;
    rightArmMesh.castShadow = true;
    this.rightArm.add(rightArmMesh);
    const rightBracer = new THREE.Mesh(bracerGeo, this.goldMat);
    rightBracer.position.y = -0.38;
    this.rightArm.add(rightBracer);
    this.mesh.add(this.rightArm);

    // 5. Power-up Shield Aura
    const shieldGeo = new THREE.IcosahedronGeometry(1.2, 2);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffa500,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.35,
      wireframe: true,
    });
    this.shieldBubble = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldBubble.position.y = 1.0;
    this.shieldBubble.visible = false;
    this.mesh.add(this.shieldBubble);

    // 6. Magnet Ring
    const magnetGeo = new THREE.TorusGeometry(0.9, 0.06, 8, 24);
    const magnetMat = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x00e5d4,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.7,
    });
    this.magnetRing = new THREE.Mesh(magnetGeo, magnetMat);
    this.magnetRing.rotation.x = Math.PI / 2;
    this.magnetRing.position.y = 0.9;
    this.magnetRing.visible = false;
    this.mesh.add(this.magnetRing);

    // 7. Double Jump Feather Aura
    const auraGeo = new THREE.RingGeometry(0.4, 0.8, 16);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xff99bb,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });
    this.doubleJumpAura = new THREE.Mesh(auraGeo, auraMat);
    this.doubleJumpAura.rotation.x = Math.PI / 2;
    this.doubleJumpAura.position.y = 0.2;
    this.doubleJumpAura.visible = false;
    this.mesh.add(this.doubleJumpAura);

    this.mesh.scale.set(1, 1, 1);
  }

  /**
   * Update character pose and animations based on physics state
   */
  public update(
    delta: number,
    speed: number,
    isGrounded: boolean,
    isJumping: boolean,
    isSliding: boolean,
    invincibleTimer: number,
    magnetTimer: number,
    doubleJumpTimer: number,
    invulnerableFrames: number
  ) {
    // 1. Power-up Visuals
    this.shieldBubble.visible = invincibleTimer > 0;
    if (this.shieldBubble.visible) {
      this.shieldBubble.rotation.y += delta * 4;
      this.shieldBubble.rotation.x += delta * 2;
    }

    this.magnetRing.visible = magnetTimer > 0;
    if (this.magnetRing.visible) {
      this.magnetRing.rotation.z += delta * 5;
      this.magnetRing.position.y = 0.9 + Math.sin(Date.now() * 0.008) * 0.15;
    }

    this.doubleJumpAura.visible = doubleJumpTimer > 0;
    if (this.doubleJumpAura.visible) {
      this.doubleJumpAura.rotation.z -= delta * 3;
    }

    // 2. Invulnerability Flash on damage
    if (invulnerableFrames > 0) {
      this.flashTimer += delta * 25;
      const isFlash = Math.floor(this.flashTimer) % 2 === 0;
      this.mesh.visible = isFlash;
    } else {
      this.mesh.visible = true;
      this.flashTimer = 0;
    }

    // 3. Pose States
    if (isSliding) {
      // Duck / slide pose: lean back, legs flat forward, arms stabilizing
      this.torso.position.y = 0.5;
      this.torso.rotation.x = -0.9;
      this.torso.rotation.z = 0;
      this.head.rotation.x = 0.5;

      this.leftLeg.position.set(-0.18, 0.35, 0.2);
      this.leftLeg.rotation.x = -1.2;
      this.rightLeg.position.set(0.18, 0.35, 0.2);
      this.rightLeg.rotation.x = -1.2;

      this.leftArm.position.set(-0.35, 0.7, -0.2);
      this.leftArm.rotation.x = 0.8;
      this.rightArm.position.set(0.35, 0.7, -0.2);
      this.rightArm.rotation.x = 0.8;

      // Scarf trails back
      this.animateScarf(delta, speed, true);
      return;
    }

    if (!isGrounded || isJumping) {
      // Leap / Airborne pose: heroic jump arc
      this.torso.position.y = 1.15;
      this.torso.rotation.x = -0.2;
      this.torso.rotation.z = 0;
      this.head.rotation.x = -0.2;

      this.leftLeg.position.set(-0.18, 0.8, 0);
      this.leftLeg.rotation.x = 0.7;
      this.rightLeg.position.set(0.18, 0.8, 0);
      this.rightLeg.rotation.x = -0.5;

      this.leftArm.position.set(-0.38, 1.45, 0);
      this.leftArm.rotation.x = -1.5;
      this.rightArm.position.set(0.38, 1.45, 0);
      this.rightArm.rotation.x = -0.8;

      this.animateScarf(delta, speed * 1.5, false);
      return;
    }

    // Standard Running Animation Cycle
    const runFreq = speed * 0.9;
    this.runCycle += delta * runFreq;

    const sinL = Math.sin(this.runCycle);
    const cosL = Math.cos(this.runCycle);

    // Natural running bounce and torso tilt
    this.torso.position.y = 1.15 + Math.abs(sinL) * 0.08;
    this.torso.rotation.x = 0.15; // Lean forward
    this.torso.rotation.y = sinL * 0.12; // Torso twist
    this.torso.rotation.z = 0;

    this.head.rotation.x = -0.1;
    this.head.rotation.y = -sinL * 0.1;

    // Legs swing
    this.leftLeg.position.set(-0.18, 0.8 + Math.max(0, -sinL) * 0.08, 0);
    this.leftLeg.rotation.x = sinL * 0.85;
    this.rightLeg.position.set(0.18, 0.8 + Math.max(0, sinL) * 0.08, 0);
    this.rightLeg.rotation.x = -sinL * 0.85;

    // Arms swing in counter-motion to legs
    this.leftArm.position.set(-0.38, 1.45, 0);
    this.leftArm.rotation.x = -sinL * 0.9;
    this.rightArm.position.set(0.38, 1.45, 0);
    this.rightArm.rotation.x = sinL * 0.9;

    this.animateScarf(delta, speed, false);
  }

  private animateScarf(delta: number, speed: number, isSliding: boolean) {
    const time = Date.now() * 0.008;
    const baseOffsetY = isSliding ? 0.6 : 1.35;

    this.scarfSegments.forEach((seg, i) => {
      const lag = (i + 1) * 0.16;
      const wave = Math.sin(time * 2 - lag * 4) * 0.08;
      const waveX = Math.cos(time * 1.5 - lag * 3) * 0.05;

      seg.position.x = this.mesh.position.x + waveX;
      seg.position.y = this.mesh.position.y + baseOffsetY - i * 0.08 + wave;
      seg.position.z = this.mesh.position.z - 0.2 - lag * (0.8 + Math.min(speed * 0.03, 0.8));

      seg.rotation.x = 0.2 + (i * 0.15) + (speed * 0.02);
      seg.rotation.y = waveX * 2;
      seg.rotation.z = wave * 1.5;
    });
  }

  public dispose() {
    this.skinMat.dispose();
    this.tunicMat.dispose();
    this.vestMat.dispose();
    this.pantsMat.dispose();
    this.goldMat.dispose();
    this.scarfMat.dispose();
  }
}
