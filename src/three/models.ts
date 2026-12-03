import * as THREE from 'three';
import { createContactShadowTexture, createLabelSprite } from './textures';

export interface ExplorerAvatarRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  packCore: THREE.Mesh;
  shadowPlane: THREE.Mesh;
}

/**
 * Composite 10-part procedural Bio-Explorer avatar with bottom-center pivot (y=0 at boot soles).
 */
export function createExplorerAvatar(): ExplorerAvatarRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.45,
    metalness: 0.1,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.3,
    metalness: 0.35,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.65,
    metalness: 0.15,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.12,
    metalness: 0.85,
    clearcoat: 1.0,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  // 1. Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.36, 8, 16), suitMat);
  torso.position.y = 0.92;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // 2. Chest Plate Accent
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.12), trimMat);
  chestPlate.position.set(0, 0.98, 0.19);
  chestPlate.castShadow = true;
  bodyPivot.add(chestPlate);

  // 3. Bio-Scanner Backpack
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.2), darkMat);
  backpack.position.set(0, 0.95, -0.24);
  backpack.castShadow = true;
  bodyPivot.add(backpack);

  // 4. Backpack Glowing Core
  const packCore = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 16), coreMat);
  packCore.position.set(0, 0.96, -0.34);
  bodyPivot.add(packCore);

  // 5. Head Helmet
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), suitMat);
  helmet.position.set(0, 1.44, 0);
  helmet.castShadow = true;
  bodyPivot.add(helmet);

  // 6. Visor
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.205, 24, 16, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.22, Math.PI * 0.44),
    visorMat
  );
  visor.position.set(0, 1.44, 0.06);
  visor.rotation.y = Math.PI / 2;
  bodyPivot.add(visor);

  // 7 & 8. Arms (pivoted at shoulder)
  const makeArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.32, 1.12, 0);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 6, 12), suitMat);
    upper.position.y = -0.18;
    upper.castShadow = true;
    pivot.add(upper);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), trimMat);
    glove.position.y = -0.37;
    pivot.add(glove);

    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyPivot.add(leftArm, rightArm);

  // 9 & 10. Legs (pivoted at hip)
  const makeLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, 0.56, 0);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 6, 12), darkMat);
    leg.position.y = -0.22;
    leg.castShadow = true;
    pivot.add(leg);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.25), trimMat);
    boot.position.set(0, -0.49, 0.04);
    boot.castShadow = true;
    pivot.add(boot);

    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // Contact shadow disc grounded just above floor
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  group.add(shadowPlane);

  return {
    group,
    bodyPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    packCore,
    shadowPlane,
  };
}

function tagOrganClickable(mesh: THREE.Object3D, organId: string, list: THREE.Object3D[]) {
  mesh.traverse((child) => {
    child.userData.organId = organId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
      list.push(child);
    }
  });
}

/**
 * Clean, textbook-grade 3D Sagittal Schematic Model of the Male Reproductive System (9+ procedural parts).
 */
export function createMaleAnatomyModel(clickableMeshes: THREE.Object3D[]): THREE.Group {
  const root = new THREE.Group();

  // 1. Pedestal Base
  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.4,
  });
  const trimRingMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.25,
    metalness: 0.65,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.55, 0.35, 40), pedestalMat);
  base.position.y = 0.175;
  base.receiveShadow = true;
  base.castShadow = true;
  root.add(base);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.05, 12, 48), trimRingMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.35;
  root.add(ring);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 1.0, 24), pedestalMat);
  pillar.position.y = 0.8;
  pillar.castShadow = true;
  root.add(pillar);

  // Back Reference Silhouette (clean anatomical cutaway frame)
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    roughness: 0.55,
    metalness: 0.1,
    transparent: true,
    opacity: 0.25,
  });
  const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.16, 36), frameMat);
  backPlate.rotation.x = Math.PI / 2;
  backPlate.position.set(0, 2.75, -0.45);
  root.add(backPlate);

  // 2. Skrotum (protective outer cup)
  const skrotumMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    roughness: 0.45,
    metalness: 0.05,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const skrotum = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 24, 18, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.72),
    skrotumMat
  );
  skrotum.position.set(-0.25, 1.65, 0.12);
  skrotum.scale.set(1.05, 1.15, 0.95);
  tagOrganClickable(skrotum, 'skrotum', clickableMeshes);
  root.add(skrotum);

  // 3. Testis (pair visible in schematic)
  const testisMat = new THREE.MeshStandardMaterial({
    color: 0xe07a5f,
    roughness: 0.38,
    metalness: 0.05,
  });
  const testisL = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 20), testisMat);
  testisL.position.set(-0.28, 1.56, 0.18);
  testisL.scale.set(0.88, 1.15, 0.85);
  testisL.castShadow = true;
  tagOrganClickable(testisL, 'testis', clickableMeshes);
  root.add(testisL);

  // 4. Epididimis (coiled cap hugging top-back of testis)
  const epiCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 1.25, 0.02),
    new THREE.Vector3(-0.55, 1.56, -0.05),
    new THREE.Vector3(-0.46, 1.94, 0.05),
    new THREE.Vector3(-0.18, 2.02, 0.16),
  ]);
  const epiMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.15,
  });
  const epididimis = new THREE.Mesh(new THREE.TubeGeometry(epiCurve, 32, 0.1, 12, false), epiMat);
  epididimis.castShadow = true;
  tagOrganClickable(epididimis, 'epididimis', clickableMeshes);
  root.add(epididimis);

  // 5. Vas Deferens (long ascending & looping duct)
  const vasCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 2.02, 0.16),
    new THREE.Vector3(-0.08, 2.75, 0.25),
    new THREE.Vector3(-0.35, 3.65, 0.15),
    new THREE.Vector3(-0.95, 3.72, -0.05),
    new THREE.Vector3(-1.05, 2.95, -0.08),
  ]);
  const vasMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.25,
    metalness: 0.25,
  });
  const vasDeferens = new THREE.Mesh(new THREE.TubeGeometry(vasCurve, 48, 0.075, 12, false), vasMat);
  vasDeferens.castShadow = true;
  tagOrganClickable(vasDeferens, 'vas_deferens', clickableMeshes);
  root.add(vasDeferens);

  // 6. Bladder (non-reproductive reference context - subtle neutral translucent amber)
  const bladderMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    roughness: 0.5,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const bladder = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), bladderMat);
  bladder.position.set(-0.28, 3.12, 0.0);
  bladder.scale.set(1.05, 0.9, 0.9);
  root.add(bladder);

  // 7. Kelenjar Aksesori (Vesikula Seminalis & Prostat)
  const glandMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    roughness: 0.35,
    metalness: 0.15,
  });
  const glandGroup = new THREE.Group();

  const vesikula = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.36, 8, 14), glandMat);
  vesikula.position.set(-1.12, 3.18, -0.05);
  vesikula.rotation.z = -0.45;
  vesikula.castShadow = true;
  glandGroup.add(vesikula);

  const prostat = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), glandMat);
  prostat.position.set(-0.52, 2.52, 0.02);
  prostat.scale.set(1.05, 0.85, 0.95);
  prostat.castShadow = true;
  glandGroup.add(prostat);

  tagOrganClickable(glandGroup, 'kelenjar_aksesori', clickableMeshes);
  root.add(glandGroup);

  // 8. Uretra & Saluran Akhir
  const uretraCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, 2.82, 0.02),
    new THREE.Vector3(-0.52, 2.45, 0.05),
    new THREE.Vector3(-0.28, 2.08, 0.22),
    new THREE.Vector3(0.45, 1.98, 0.26),
    new THREE.Vector3(0.95, 1.88, 0.26),
  ]);
  const uretraMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    roughness: 0.28,
    metalness: 0.2,
  });
  const uretraGroup = new THREE.Group();
  const uretraTube = new THREE.Mesh(new THREE.TubeGeometry(uretraCurve, 40, 0.065, 12, false), uretraMat);
  uretraGroup.add(uretraTube);

  const outerCanalMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.45,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const outerCanal = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.05, 8, 16), outerCanalMat);
  outerCanal.position.set(0.38, 1.95, 0.26);
  outerCanal.rotation.z = Math.PI / 2 + 0.12;
  uretraGroup.add(outerCanal);

  tagOrganClickable(uretraGroup, 'uretra', clickableMeshes);
  root.add(uretraGroup);

  // 9. Floating 3D Organ Labels
  const labels: Array<[string, [number, number, number], string]> = [
    ['Testis', [-0.4, 1.08, 0.55], '#E07A5F'],
    ['Epididimis', [-1.2, 2.0, 0.4], '#F59E0B'],
    ['Vas Deferens', [-0.5, 4.18, 0.2], '#38BDF8'],
    ['Vesikula & Prostat', [-1.85, 2.78, 0.1], '#A78BFA'],
    ['Uretra', [1.35, 2.22, 0.35], '#60A5FA'],
  ];
  for (const [title, pos, color] of labels) {
    const sp = createLabelSprite(title, color);
    sp.position.set(pos[0], pos[1], pos[2]);
    root.add(sp);
  }

  return root;
}

/**
 * Clean, textbook-grade 3D Coronal Schematic Model of the Female Reproductive System (9+ procedural parts).
 */
export function createFemaleAnatomyModel(clickableMeshes: THREE.Object3D[]): THREE.Group {
  const root = new THREE.Group();

  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.4,
  });
  const trimRingMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    roughness: 0.25,
    metalness: 0.65,
  });

  // 1. Pedestal
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.55, 0.35, 40), pedestalMat);
  base.position.y = 0.175;
  base.receiveShadow = true;
  base.castShadow = true;
  root.add(base);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.05, 12, 48), trimRingMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.35;
  root.add(ring);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 0.9, 24), pedestalMat);
  pillar.position.y = 0.78;
  pillar.castShadow = true;
  root.add(pillar);

  // 2. Uterus (LatheGeometry inverted pear + visible Endometrium cutaway cavity)
  const uterusPoints = [
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.32, 0.35),
    new THREE.Vector2(0.58, 0.75),
    new THREE.Vector2(0.84, 1.25),
    new THREE.Vector2(0.88, 1.65),
    new THREE.Vector2(0.62, 1.92),
    new THREE.Vector2(0.0, 1.98),
  ];
  const uterusOuterMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.42,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  // Cutaway front (phiLength = 1.45 * PI) so students see inner endometrium lining!
  const uterusOuter = new THREE.Mesh(
    new THREE.LatheGeometry(uterusPoints, 32, Math.PI * 0.75, Math.PI * 1.5),
    uterusOuterMat
  );
  uterusOuter.position.set(0, 2.1, 0);
  uterusOuter.castShadow = true;
  tagOrganClickable(uterusOuter, 'uterus', clickableMeshes);
  root.add(uterusOuter);

  // Endometrium inner lining
  const endoPoints = [
    new THREE.Vector2(0.14, 0.1),
    new THREE.Vector2(0.18, 0.45),
    new THREE.Vector2(0.45, 1.15),
    new THREE.Vector2(0.52, 1.52),
    new THREE.Vector2(0.0, 1.62),
  ];
  const endoMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const endometrium = new THREE.Mesh(
    new THREE.LatheGeometry(endoPoints, 28, Math.PI * 0.75, Math.PI * 1.5),
    endoMat
  );
  endometrium.position.set(0, 2.18, 0);
  tagOrganClickable(endometrium, 'uterus', clickableMeshes);
  root.add(endometrium);

  // 3. Serviks & Vagina (lower canal cutaway)
  const canalMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    roughness: 0.38,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const serviksGroup = new THREE.Group();
  const cervixRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 14, 28), canalMat);
  cervixRing.rotation.x = Math.PI / 2;
  cervixRing.position.set(0, 2.1, 0);
  serviksGroup.add(cervixRing);

  const vaginaWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.3, 0.95, 24, 1, true, Math.PI * 0.75, Math.PI * 1.5),
    canalMat
  );
  vaginaWall.position.set(0, 1.62, 0);
  serviksGroup.add(vaginaWall);
  tagOrganClickable(serviksGroup, 'serviks_vagina', clickableMeshes);
  root.add(serviksGroup);

  // 4 & 5. Tuba Fallopi (Oviduk) Left & Right + Fimbriae
  const tubaMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.28,
    metalness: 0.2,
  });
  const tubaGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.72, 3.55, 0),
      new THREE.Vector3(side * 1.35, 3.82, 0.08),
      new THREE.Vector3(side * 2.05, 3.68, 0.05),
      new THREE.Vector3(side * 2.28, 3.22, 0),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.11, 14, false), tubaMat);
    tube.castShadow = true;
    tubaGroup.add(tube);

    // Fimbriae funnel
    const fimbriae = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.36, 12, 1, true), tubaMat);
    fimbriae.position.set(side * 2.25, 3.12, 0);
    fimbriae.rotation.z = side * (Math.PI * 0.85);
    tubaGroup.add(fimbriae);
  }
  tagOrganClickable(tubaGroup, 'tuba_fallopi', clickableMeshes);
  root.add(tubaGroup);

  // 6 & 7. Ovarium Left & Right + Folikel Pearls
  const ovaryMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.15,
  });
  const follicleMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const ovaryGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const ovary = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), ovaryMat);
    ovary.position.set(side * 1.82, 2.95, 0.08);
    ovary.scale.set(1.25, 0.85, 0.8);
    ovary.castShadow = true;
    ovaryGroup.add(ovary);

    for (let f = 0; f < 3; f++) {
      const fol = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), follicleMat);
      fol.position.set(side * (1.68 + f * 0.16), 2.95 + (f % 2 === 0 ? 0.12 : -0.1), 0.32);
      ovaryGroup.add(fol);
    }
  }
  tagOrganClickable(ovaryGroup, 'ovarium', clickableMeshes);
  root.add(ovaryGroup);

  // 8. Floating Labels
  const labels: Array<[string, [number, number, number], string]> = [
    ['Ovarium', [-2.25, 2.45, 0.35], '#F59E0B'],
    ['Tuba Fallopi', [2.15, 4.18, 0.2], '#38BDF8'],
    ['Uterus & Endometrium', [0, 4.45, 0.2], '#FB7185'],
    ['Serviks & Vagina', [0.85, 1.48, 0.35], '#C084FC'],
  ];
  for (const [title, pos, color] of labels) {
    const sp = createLabelSprite(title, color);
    sp.position.set(pos[0], pos[1], pos[2]);
    root.add(sp);
  }

  return root;
}

export interface GameteDioramaHandle {
  group: THREE.Group;
  sperms: Array<{ pivot: THREE.Group; baseAngle: number; radius: number; speed: number }>;
  ovum: THREE.Group;
}

/**
 * Animated 3D Fertilization Diorama (Ovum + approaching Sperm cells) inside Zone 3 fluid tunnel.
 */
export function createGameteDiorama(): GameteDioramaHandle {
  const group = new THREE.Group();
  const ovum = new THREE.Group();

  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 24, 20),
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.4,
      roughness: 0.3,
    })
  );
  ovum.add(nucleus);

  const cytoplasm = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 28, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xfda4af,
      roughness: 0.25,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  ovum.add(cytoplasm);

  const zona = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 28, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      roughness: 0.15,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    })
  );
  ovum.add(zona);

  const ovumLabel = createLabelSprite('Sel Ovum (n = 23)', '#FB7185');
  ovumLabel.position.set(0, 1.95, 0);
  ovum.add(ovumLabel);
  group.add(ovum);

  // Sperm cells
  const sperms: GameteDioramaHandle['sperms'] = [];
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.3,
  });

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.28, 0.08, 0),
    new THREE.Vector3(-0.56, -0.09, 0),
    new THREE.Vector3(-0.88, 0.06, 0),
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 20, 0.028, 8, false);

  for (let i = 0; i < 6; i++) {
    const spPivot = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), headMat);
    head.scale.set(1.4, 0.85, 0.85);
    spPivot.add(head);

    const tail = new THREE.Mesh(tailGeo, tailMat);
    tail.position.x = -0.14;
    spPivot.add(tail);

    const angle = (i / 6) * Math.PI * 2;
    const radius = 2.1 + (i % 2) * 0.55;
    spPivot.position.set(Math.cos(angle) * radius, ((i % 3) - 1) * 0.45, Math.sin(angle) * radius);
    group.add(spPivot);

    sperms.push({
      pivot: spPivot,
      baseAngle: angle,
      radius,
      speed: 0.75 + i * 0.12,
    });
  }

  return { group, sperms, ovum };
}

/**
 * 3D 28-Day Menstrual Cycle Ring suspended in Zone 3.
 */
export function createMenstrualCycleWheel3D(): THREE.Group {
  const group = new THREE.Group();

  const segments: Array<{ start: number; len: number; color: number; label: string }> = [
    { start: 0, len: (5 / 28) * Math.PI * 2, color: 0xe11d48, label: 'H1-5 Menstruasi' },
    { start: (5 / 28) * Math.PI * 2, len: (8 / 28) * Math.PI * 2, color: 0xf59e0b, label: 'H6-13 Proliferasi' },
    { start: (13 / 28) * Math.PI * 2, len: (2 / 28) * Math.PI * 2, color: 0x10b981, label: 'H14 Ovulasi' },
    { start: (15 / 28) * Math.PI * 2, len: (13 / 28) * Math.PI * 2, color: 0x38bdf8, label: 'H15-28 Luteal' },
  ];

  for (const seg of segments) {
    const arcGeo = new THREE.TorusGeometry(2.1, 0.18, 16, 40, seg.len * 0.94);
    const arcMat = new THREE.MeshStandardMaterial({
      color: seg.color,
      emissive: seg.color,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.25,
    });
    const mesh = new THREE.Mesh(arcGeo, arcMat);
    mesh.rotation.z = seg.start;
    group.add(mesh);

    const midAngle = seg.start + seg.len * 0.5;
    const sp = createLabelSprite(seg.label, `#${seg.color.toString(16).padStart(6, '0')}`);
    sp.position.set(Math.cos(midAngle) * 2.9, Math.sin(midAngle) * 2.9, 0.1);
    sp.scale.multiplyScalar(0.8);
    group.add(sp);
  }

  const centerLabel = createLabelSprite('Siklus Menstruasi', '#F8FAFC', 'Rata-rata 28 Hari');
  centerLabel.position.set(0, 0, 0.15);
  group.add(centerLabel);

  return group;
}

export interface MissionBeaconHandle {
  group: THREE.Group;
  crystal: THREE.Mesh;
  ring: THREE.Mesh;
  setCompleted: (done: boolean) => void;
}

export function createMissionBeacon(title: string, accentHex: string): MissionBeaconHandle {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 12, 36), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.06;
  group.add(ring);

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.45,
    roughness: 0.15,
    metalness: 0.2,
    clearcoat: 1.0,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat);
  crystal.position.y = 1.15;
  crystal.castShadow = true;
  group.add(crystal);

  const label = createLabelSprite(title, accentHex);
  label.position.y = 2.05;
  label.scale.multiplyScalar(0.85);
  group.add(label);

  const setCompleted = (done: boolean) => {
    const col = done ? 0x10b981 : new THREE.Color(accentHex).getHex();
    ringMat.color.setHex(col);
    ringMat.emissive.setHex(col);
    crystalMat.color.setHex(col);
    crystalMat.emissive.setHex(col);
  };

  return { group, crystal, ring, setCompleted };
}
