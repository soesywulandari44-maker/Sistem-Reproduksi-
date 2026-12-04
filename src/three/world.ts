import * as THREE from 'three';
import { MISSIONS, ZoneId } from '../data/curriculum';
import {
  createFemaleAnatomyModel,
  createGameteDiorama,
  createMaleAnatomyModel,
  createMenstrualCycleWheel3D,
  createMissionBeacon,
  GameteDioramaHandle,
  MissionBeaconHandle,
} from './models';
import { createBioGridTexture, createLabelSprite } from './textures';

export interface PlatformBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
  slopeStartZ?: number;
  slopeEndZ?: number;
  slopeStartY?: number;
  slopeEndY?: number;
}

export interface PedestalCollider {
  x: number;
  z: number;
  radius: number;
}

export interface WorldHandles {
  clickableMeshes: THREE.Object3D[];
  missionBeacons: Map<string, MissionBeaconHandle>;
  gameteDiorama: GameteDioramaHandle;
  menstrualWheel: THREE.Group;
  bubbles: THREE.InstancedMesh;
  bubbleData: Array<{ x: number; y: number; z: number; speed: number; scale: number }>;
  portalRing: THREE.Mesh;
  organFocusTargets: Record<string, THREE.Vector3>;
  groundHeightAt: (x: number, z: number, currentY: number) => number | null;
  isInWater: (x: number, y: number, z: number) => boolean;
  getZoneAtZ: (z: number) => ZoneId;
  colliders: PedestalCollider[];
  clampToPlayableBounds: (pos: THREE.Vector3) => void;
}

export function buildAdventureWorld(
  scene: THREE.Scene,
  maxAnisotropy: number
): WorldHandles {
  const clickableMeshes: THREE.Object3D[] = [];
  const platforms: PlatformBox[] = [];
  const colliders: PedestalCollider[] = [];
  const missionBeacons = new Map<string, MissionBeaconHandle>();

  // Ambient Bio-Terrain Floor below the islands (prevents floating void)
  const outerTex = createBioGridTexture('#0a1526', '#162844', maxAnisotropy, 40);
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    new THREE.MeshStandardMaterial({
      map: outerTex,
      roughness: 0.9,
      metalness: 0.05,
    })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.set(0, -4.5, -45);
  outerGround.receiveShadow = true;
  scene.add(outerGround);

  // Outer perimeter decorative bio-rock crystals (InstancedMesh)
  const rockGeo = new THREE.DodecahedronGeometry(1.4, 0);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.72,
    metalness: 0.15,
  });
  const rockCount = 48;
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  const dummy = new THREE.Object3D();
  const rockColor = new THREE.Color();
  for (let i = 0; i < rockCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 20 - (i / rockCount) * 140;
    const x = side * (22 + ((i * 17) % 18));
    dummy.position.set(x, -4.2 + (i % 3) * 0.4, z);
    dummy.rotation.set((i * 0.7) % Math.PI, (i * 1.1) % Math.PI, 0);
    const s = 1.1 + ((i * 23) % 10) * 0.16;
    dummy.scale.set(s, s * 1.35, s);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
    rockColor.setHSL(0.56 + (i % 5) * 0.02, 0.45, 0.22 + (i % 4) * 0.04);
    rockInst.setColorAt(i, rockColor);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
  rockInst.computeBoundingSphere();
  scene.add(rockInst);

  // Helper to create flat walkable deck
  const addDeck = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    topY: number,
    thickness: number,
    baseHex: string,
    lineHex: string,
    trimColor: number
  ) => {
    const tex = createBioGridTexture(baseHex, lineHex, maxAnisotropy, Math.max(2, Math.round(w / 2.5)));
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, thickness, d),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.65,
        metalness: 0.12,
      })
    );
    mesh.position.set(cx, topY - thickness / 2, cz);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    scene.add(mesh);

    // Trim border rail along top edge
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.16, 0.12, d + 0.16),
      new THREE.MeshStandardMaterial({
        color: trimColor,
        roughness: 0.35,
        metalness: 0.45,
      })
    );
    trim.position.set(cx, topY - 0.08, cz);
    scene.add(trim);

    platforms.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      topY,
    });
  };

  // =========================================================
  // ZONA 1: PLAZA ANATOMI PRIA (Z: +13 to -14)
  // =========================================================
  addDeck(0, -0.5, 24, 27, 0, 1.2, '#17253b', '#2b4770', 0x0284c7);

  const zona1Sign = createLabelSprite('Zona 1: Plaza Anatomi Pria', '#38BDF8', 'Berlari & Klik Organ 3D');
  zona1Sign.position.set(0, 3.6, 10.5);
  zona1Sign.scale.multiplyScalar(1.3);
  scene.add(zona1Sign);

  const maleModel = createMaleAnatomyModel(clickableMeshes);
  maleModel.position.set(0, 0, -2.5);
  scene.add(maleModel);
  colliders.push({ x: 0, z: -2.5, radius: 2.65 });

  // =========================================================
  // ZONA 2: JEMBATAN LONCAT GAMETOGENESIS & PULAU WANITA
  // =========================================================
  // Entry platform Z: -14 to -18.5
  addDeck(0, -16.25, 12, 4.5, 0, 1.2, '#1d273c', '#3b4f78', 0xd97706);

  const zona2Sign = createLabelSprite('Zona 2: Jembatan Gametogenesis', '#F59E0B', 'Loncat Lintas Platform');
  zona2Sign.position.set(0, 3.2, -16.2);
  zona2Sign.scale.multiplyScalar(1.25);
  scene.add(zona2Sign);

  // Stepping-stone jump platforms (Meloncat!)
  addDeck(0, -20.0, 4.6, 2.8, 0.65, 0.6, '#262f47', '#536895', 0xf59e0b);
  addDeck(0, -23.3, 5.4, 3.4, 1.25, 0.6, '#2a334d', '#5c72a3', 0xf59e0b);
  addDeck(-2.7, -26.6, 3.8, 2.8, 1.1, 0.6, '#262f47', '#536895', 0xf59e0b);
  addDeck(2.7, -26.6, 3.8, 2.8, 1.1, 0.6, '#262f47', '#536895', 0xf59e0b);
  addDeck(0, -29.6, 4.8, 2.8, 0.65, 0.6, '#262f47', '#536895', 0xf59e0b);

  // Pulau Anatomi Wanita (Z: -31 to -44)
  addDeck(0, -37.5, 22, 13, 0, 1.2, '#241b35', '#4c386e', 0xf472b6);

  const femaleSign = createLabelSprite('Pulau Anatomi Wanita', '#F472B6', 'Klik Ovarium, Tuba, Uterus');
  femaleSign.position.set(-5.8, 3.4, -33.5);
  femaleSign.scale.multiplyScalar(1.2);
  scene.add(femaleSign);

  const femaleModel = createFemaleAnatomyModel(clickableMeshes);
  femaleModel.position.set(0, 0, -37.2);
  scene.add(femaleModel);
  colliders.push({ x: 0, z: -37.2, radius: 2.65 });

  // =========================================================
  // ZONA 3: TEROWONGAN CAIRAN BIOLOGIS (BERENANG!) Z: -44 to -80
  // =========================================================
  // Pool entry lip (Z: -44 to -45.5)
  addDeck(0, -44.75, 16, 1.5, 0, 1.2, '#132d38', '#225266', 0x0d9488);

  // Pool Floor (Z: -45.5 to -79.5, y = -0.8)
  addDeck(0, -62.5, 18, 34, -0.8, 0.8, '#0b2530', '#164b60', 0x14b8a6);

  // Side transparent containment walls for fluid channel
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.15,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.8, 34), glassWallMat);
    wall.position.set(side * 9.0, 1.1, -62.5);
    scene.add(wall);
  }

  // Water Surface Plane (y = 2.6)
  const waterSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 34),
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.set(0, 2.6, -62.5);
  scene.add(waterSurface);

  // Arched bio-tunnel ribs along the swim zone
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    roughness: 0.35,
    metalness: 0.45,
  });
  for (let rz = -48; rz >= -76; rz -= 7) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(8.9, 0.16, 10, 40, Math.PI), ribMat);
    arch.position.set(0, -0.8, rz);
    scene.add(arch);
  }

  const zona3Sign = createLabelSprite('Zona 3: Terowongan Cairan', '#2DD4BF', 'Berenang · Spasi Naik / Shift Turun');
  zona3Sign.position.set(0, 3.6, -46);
  zona3Sign.scale.multiplyScalar(1.3);
  scene.add(zona3Sign);

  // Fertilization Diorama inside Zone 3 (aligned at swimmer eye-level)
  const gameteDiorama = createGameteDiorama();
  gameteDiorama.group.position.set(-4.5, 0.85, -57);
  scene.add(gameteDiorama.group);

  // Menstrual Cycle 3D Wheel inside Zone 3 (aligned at swimmer eye-level)
  const menstrualWheel = createMenstrualCycleWheel3D();
  menstrualWheel.position.set(4.5, 1.35, -68);
  menstrualWheel.rotation.y = -0.35;
  scene.add(menstrualWheel);

  // Rising Bio-Bubbles (InstancedMesh)
  const bubbleCount = 65;
  const bubbleGeo = new THREE.SphereGeometry(0.14, 10, 8);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xa5f3fc,
    roughness: 0.1,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
  const bubbleData: WorldHandles['bubbleData'] = [];
  for (let i = 0; i < bubbleCount; i++) {
    const bd = {
      x: ((i * 37) % 16) - 8,
      y: -0.6 + ((i * 19) % 30) * 0.1,
      z: -46 - ((i * 29) % 32),
      speed: 0.45 + (i % 5) * 0.18,
      scale: 0.5 + (i % 4) * 0.35,
    };
    bubbleData.push(bd);
    dummy.position.set(bd.x, bd.y, bd.z);
    dummy.scale.setScalar(bd.scale);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bubbles.setMatrixAt(i, dummy.matrix);
  }
  bubbles.instanceMatrix.needsUpdate = true;
  bubbles.frustumCulled = false;
  scene.add(bubbles);

  // Exit Ramp from pool (-77.0 to -81.4) rising from y = -0.8 to y = 1.0
  const rampLen = 4.8;
  const rampMesh = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.5, rampLen),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 })
  );
  rampMesh.position.set(0, -0.05, -79.2);
  rampMesh.rotation.x = 0.39;
  rampMesh.receiveShadow = true;
  scene.add(rampMesh);
  platforms.push({
    minX: -5,
    maxX: 5,
    minZ: -81.4,
    maxZ: -77.0,
    topY: 1.0,
    slopeStartZ: -77.0,
    slopeEndZ: -81.4,
    slopeStartY: -0.8,
    slopeEndY: 1.0,
  });

  // =========================================================
  // ZONA 4: TAMAN HIDUP SEHAT (Z: -81 to -103, y = 1.0)
  // =========================================================
  addDeck(0, -92, 22, 22, 1.0, 1.5, '#0f2b24', '#1d5446', 0x10b981);

  const zona4Sign = createLabelSprite('Zona 4: Taman Hidup Sehat', '#34D399', 'Kebersihan & Kesehatan Reproduksi');
  zona4Sign.position.set(0, 4.4, -84);
  zona4Sign.scale.multiplyScalar(1.3);
  scene.add(zona4Sign);

  // 3 Hygiene Education Pods
  const hygienePods: Array<{ pos: [number, number]; title: string; sub: string; color: string }> = [
    { pos: [-6.5, -88.5], title: 'Ganti Pakaian Dalam', sub: 'Minimal 2x/hari · Bahan Katun', color: '#34D399' },
    { pos: [6.5, -88.5], title: 'Bilas Depan ke Belakang', sub: 'Cegah Bakteri Saluran Kemih', color: '#38BDF8' },
    { pos: [-6.5, -95.5], title: 'Jaga Tetap Kering', sub: 'Cegah Jamur & Keputihan', color: '#FBBF24' },
  ];
  for (const pod of hygienePods) {
    const podGroup = new THREE.Group();
    podGroup.position.set(pod.pos[0], 1.0, pod.pos[1]);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.25, 0.35, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 })
    );
    base.position.y = 0.175;
    podGroup.add(base);

    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 1),
      new THREE.MeshStandardMaterial({
        color: pod.color,
        emissive: pod.color,
        emissiveIntensity: 0.35,
        roughness: 0.25,
      })
    );
    orb.position.y = 1.15;
    podGroup.add(orb);

    const sp = createLabelSprite(pod.title, pod.color, pod.sub);
    sp.position.y = 2.15;
    podGroup.add(sp);

    scene.add(podGroup);
    colliders.push({ x: pod.pos[0], z: pod.pos[1], radius: 1.3 });
  }

  // Completion Portal Arch at Z = -99.5
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 1.0, -99.5);
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.3, 0.18, 16, 48),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.5,
    })
  );
  portalRing.position.y = 2.45;
  portalGroup.add(portalRing);

  const portalSign = createLabelSprite('Gerbang Pencapaian', '#10B981', 'Selesaikan 8 Misi!');
  portalSign.position.set(0, 5.1, 0);
  portalGroup.add(portalSign);
  scene.add(portalGroup);

  // =========================================================
  // MISSION BEACONS (8 Interactive Beacons across 4 Zones)
  // =========================================================
  const zoneColorMap: Record<ZoneId, string> = {
    zona1: '#38BDF8',
    zona2: '#F59E0B',
    zona3: '#2DD4BF',
    zona4: '#34D399',
  };

  for (const m of MISSIONS) {
    const beacon = createMissionBeacon(`Misi ${m.order}`, zoneColorMap[m.zoneId]);
    beacon.group.position.set(m.position[0], m.position[1], m.position[2]);
    scene.add(beacon.group);
    missionBeacons.set(m.id, beacon);
  }

  // Organ camera focus world targets
  const organFocusTargets: Record<string, THREE.Vector3> = {
    testis: new THREE.Vector3(-0.3, 1.6, -2.3),
    skrotum: new THREE.Vector3(-0.25, 1.65, -2.3),
    epididimis: new THREE.Vector3(-0.4, 1.8, -2.4),
    vas_deferens: new THREE.Vector3(-0.4, 3.2, -2.4),
    kelenjar_aksesori: new THREE.Vector3(-0.8, 2.8, -2.5),
    uretra: new THREE.Vector3(0.4, 2.0, -2.3),
    ovarium: new THREE.Vector3(1.8, 2.9, -37.2),
    tuba_fallopi: new THREE.Vector3(1.5, 3.6, -37.2),
    uterus: new THREE.Vector3(0, 3.0, -37.2),
    serviks_vagina: new THREE.Vector3(0, 1.8, -37.2),
  };

  // Ground Height Resolver
  const groundHeightAt = (x: number, z: number, currentY: number): number | null => {
    let bestY: number | null = null;
    for (const p of platforms) {
      if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) {
        let surfaceY = p.topY;
        if (
          p.slopeStartZ !== undefined &&
          p.slopeEndZ !== undefined &&
          p.slopeStartY !== undefined &&
          p.slopeEndY !== undefined
        ) {
          const t = THREE.MathUtils.clamp(
            (z - p.slopeStartZ) / (p.slopeEndZ - p.slopeStartZ),
            0,
            1
          );
          surfaceY = THREE.MathUtils.lerp(p.slopeStartY, p.slopeEndY, t);
        }
        if (surfaceY <= currentY + 1.15) {
          if (bestY === null || surfaceY > bestY) {
            bestY = surfaceY;
          }
        }
      }
    }
    return bestY;
  };

  const isInWater = (x: number, y: number, z: number): boolean => {
    return x >= -8.9 && x <= 8.9 && z <= -45.4 && z >= -79.4 && y < 2.55;
  };

  const getZoneAtZ = (z: number): ZoneId => {
    if (z > -14) return 'zona1';
    if (z > -44) return 'zona2';
    if (z > -80) return 'zona3';
    return 'zona4';
  };

  const clampToPlayableBounds = (pos: THREE.Vector3) => {
    pos.z = THREE.MathUtils.clamp(pos.z, -102, 12.2);
    if (pos.z <= -45 && pos.z >= -80) {
      pos.x = THREE.MathUtils.clamp(pos.x, -8.3, 8.3);
    } else {
      pos.x = THREE.MathUtils.clamp(pos.x, -11.4, 11.4);
    }
  };

  return {
    clickableMeshes,
    missionBeacons,
    gameteDiorama,
    menstrualWheel,
    bubbles,
    bubbleData,
    portalRing,
    organFocusTargets,
    groundHeightAt,
    isInWater,
    getZoneAtZ,
    colliders,
    clampToPlayableBounds,
  };
}
