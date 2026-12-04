import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MISSIONS, ORGANS, ZONES, ZoneId } from '../data/curriculum';
import { audioEngine } from '../three/audio';
import { createExplorerAvatar } from '../three/models';
import { buildAdventureWorld, WorldHandles } from '../three/world';

export interface VirtualInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1 (forward = +1 or -1 depending on stick; we map stickY up = +1 forward)
  jump: boolean;
  dive: boolean;
}

interface SceneViewportProps {
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  completedMissions: string[];
  focusedOrganId: string | null;
  teleportTarget: { zoneId: ZoneId; nonce: number } | null;
  cameraResetNonce: number;
  paused: boolean;
  onSelectOrgan: (organId: string | null) => void;
  onNearMissionChange: (missionId: string | null) => void;
  onZoneChange: (zoneId: ZoneId) => void;
  onSwimmingChange: (swimming: boolean) => void;
  onOpenMission: (missionId: string) => void;
  onPortalReach: () => void;
  onWebglStatus: (hasContext: boolean) => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _moveDir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _desiredCamTarget = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _currentCamTarget = new THREE.Vector3(0, 1.4, 8);
const _dummy = new THREE.Object3D();

export const SceneViewport: React.FC<SceneViewportProps> = ({
  virtualInputRef,
  completedMissions,
  focusedOrganId,
  teleportTarget,
  cameraResetNonce,
  paused,
  onSelectOrgan,
  onNearMissionChange,
  onZoneChange,
  onSwimmingChange,
  onOpenMission,
  onPortalReach,
  onWebglStatus,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<WorldHandles | null>(null);
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 8));
  const playerVelRef = useRef(new THREE.Vector3(0, 0, 0));
  const avatarYawRef = useRef(Math.PI);
  const camYawRef = useRef(0);
  const camPitchRef = useRef(0.38);
  const camDistRef = useRef(8.2);

  // Sync mutable props to refs so WebGL loop never tears down on UI state changes
  const callbacksRef = useRef({
    onSelectOrgan,
    onNearMissionChange,
    onZoneChange,
    onSwimmingChange,
    onOpenMission,
    onPortalReach,
    onWebglStatus,
  });
  callbacksRef.current = {
    onSelectOrgan,
    onNearMissionChange,
    onZoneChange,
    onSwimmingChange,
    onOpenMission,
    onPortalReach,
    onWebglStatus,
  };

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const focusedOrganRef = useRef<string | null>(focusedOrganId);
  focusedOrganRef.current = focusedOrganId;

  const completedSetRef = useRef<Set<string>>(new Set(completedMissions));
  completedSetRef.current = new Set(completedMissions);

  // Update mission beacon colors when completedMissions changes
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    world.missionBeacons.forEach((beacon, id) => {
      beacon.setCompleted(completedMissions.includes(id));
    });
  }, [completedMissions]);

  // Teleport player to zone spawn when requested
  useEffect(() => {
    if (!teleportTarget) return;
    const zone = ZONES.find((z) => z.id === teleportTarget.zoneId);
    if (!zone) return;
    playerPosRef.current.set(zone.spawnPoint[0], zone.spawnPoint[1], zone.spawnPoint[2]);
    playerVelRef.current.set(0, 0, 0);
    avatarYawRef.current = Math.PI;
    camYawRef.current = 0;
    camPitchRef.current = 0.36;
    _currentCamTarget.set(zone.spawnPoint[0], zone.spawnPoint[1] + 1.45, zone.spawnPoint[2]);
  }, [teleportTarget]);

  // Reset camera framing
  useEffect(() => {
    if (cameraResetNonce === 0) return;
    camYawRef.current = 0;
    camPitchRef.current = 0.38;
    camDistRef.current = 8.2;
  }, [cameraResetNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL detection
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      callbacksRef.current.onWebglStatus(false);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      callbacksRef.current.onWebglStatus(false);
    };
    const onContextRestored = () => {
      callbacksRef.current.onWebglStatus(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x091322);
    scene.fog = new THREE.FogExp2(0x091322, 0.0115);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 240);
    camera.position.set(0, 4.5, 16);

    // Mandatory studio environment map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-Point Studio Lighting (Warm key, Cool hemisphere fill, Rim backlight)
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.45);
    keyLight.position.set(16, 28, 18);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 90;
      keyLight.shadow.camera.left = -28;
      keyLight.shadow.camera.right = 28;
      keyLight.shadow.camera.top = 28;
      keyLight.shadow.camera.bottom = -28;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-14, 14, -22);
    scene.add(rimLight);

    // Build World & Explorer Avatar
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const world = buildAdventureWorld(scene, maxAniso);
    worldRef.current = world;
    world.missionBeacons.forEach((beacon, id) => {
      beacon.setCompleted(completedSetRef.current.has(id));
    });

    const avatar = createExplorerAvatar();
    avatar.group.position.copy(playerPosRef.current);
    scene.add(avatar.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Input Tracking
    const keys: Record<string, boolean> = {};
    let jumpQueued = false;
    let lastNearMission: string | null = null;
    let lastZone: ZoneId = 'zona1';
    let wasSwimming = false;
    let grounded = true;
    let coyoteTimer = 0;
    let walkPhase = 0;
    let inPortalZone = false;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !keys[e.code]) {
        jumpQueued = true;
      }
      if ((e.code === 'KeyE' || e.code === 'Enter') && lastNearMission && !pausedRef.current) {
        callbacksRef.current.onOpenMission(lastNearMission);
      }
      keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Orbit Drag + Organ Click Raycaster
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let totalDragDist = 0;

    const canvasEl = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      totalDragDist = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointerX;
      const dy = e.clientY - prevPointerY;
      totalDragDist += Math.hypot(dx, dy);
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;

      if (totalDragDist > 5) {
        if (focusedOrganRef.current) {
          callbacksRef.current.onSelectOrgan(null);
        }
        camYawRef.current -= dx * 0.0055;
        camPitchRef.current = THREE.MathUtils.clamp(camPitchRef.current + dy * 0.0045, 0.08, 1.15);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      // Tap / Click detection (dist < 8px)
      if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) < 8 && !pausedRef.current) {
        const rect = canvasEl.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(world.clickableMeshes, false);
        if (hits.length > 0) {
          const organId = hits[0].object.userData.organId as string | undefined;
          if (organId) {
            audioEngine.playSelectOrgan();
            callbacksRef.current.onSelectOrgan(organId);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      camDistRef.current = THREE.MathUtils.clamp(camDistRef.current + e.deltaY * 0.004, 4.2, 14.0);
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', onResize);

    // Loop & Software-WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let prevVirtJump = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = clock.elapsedTime;

      const pos = playerPosRef.current;
      const vel = playerVelRef.current;
      const virt = virtualInputRef.current;

      // Edge-trigger virtual jump button
      if (virt.jump && !prevVirtJump) {
        jumpQueued = true;
      }
      prevVirtJump = virt.jump;

      const inWater = world.isInWater(pos.x, pos.y, pos.z);
      if (inWater !== wasSwimming) {
        wasSwimming = inWater;
        audioEngine.playSplash();
        callbacksRef.current.onSwimmingChange(inWater);
      }

      if (!pausedRef.current) {
        // Combine keyboard + virtual joystick
        let inputX = virt.moveX;
        let inputForward = virt.moveY;
        if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;
        if (keys['KeyW'] || keys['ArrowUp']) inputForward += 1;
        if (keys['KeyS'] || keys['ArrowDown']) inputForward -= 1;

        const mag = Math.hypot(inputX, inputForward);
        if (mag > 1) {
          inputX /= mag;
          inputForward /= mag;
        }

        // Camera-relative planar movement
        _camForward.set(-Math.sin(camYawRef.current), 0, -Math.cos(camYawRef.current)).normalize();
        _camRight.set(Math.cos(camYawRef.current), 0, -Math.sin(camYawRef.current)).normalize();

        _moveDir.set(0, 0, 0)
          .addScaledVector(_camForward, inputForward)
          .addScaledVector(_camRight, inputX);

        const isMoving = _moveDir.lengthSq() > 0.01;
        if (isMoving && focusedOrganRef.current) {
          callbacksRef.current.onSelectOrgan(null);
        }

        const targetSpeed = inWater ? 5.6 : 7.8;
        if (isMoving) {
          _moveDir.normalize();
          vel.x = THREE.MathUtils.damp(vel.x, _moveDir.x * targetSpeed, 11, dt);
          vel.z = THREE.MathUtils.damp(vel.z, _moveDir.z * targetSpeed, 11, dt);

          const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = targetYaw - avatarYawRef.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          avatarYawRef.current += diff * Math.min(1, dt * 12);

          audioEngine.playFootstep(inWater);
        } else {
          vel.x = THREE.MathUtils.damp(vel.x, 0, 10, dt);
          vel.z = THREE.MathUtils.damp(vel.z, 0, 10, dt);
        }

        // Vertical Physics: Swim vs Land/Jump
        if (inWater) {
          const swimUp = keys['Space'] || virt.jump;
          const swimDown = keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyC'] || virt.dive;
          let targetVy = -0.15; // gentle neutral-negative buoyancy
          if (swimUp) targetVy = 4.5;
          if (swimDown) targetVy = -4.2;
          vel.y = THREE.MathUtils.damp(vel.y, targetVy, 6.5, dt);
          if (jumpQueued) {
            audioEngine.playJump(true);
          }
        } else {
          // Gravity
          vel.y -= 22.0 * dt;
          if (grounded) coyoteTimer = 0.12;
          else coyoteTimer = Math.max(0, coyoteTimer - dt);

          if (jumpQueued && coyoteTimer > 0) {
            vel.y = 9.2;
            grounded = false;
            coyoteTimer = 0;
            audioEngine.playJump(false);
          }
        }
        jumpQueued = false;

        // Integrate Position
        pos.x += vel.x * dt;
        pos.z += vel.z * dt;
        pos.y += vel.y * dt;

        // Pedestal Colliders
        for (const col of world.colliders) {
          const dx = pos.x - col.x;
          const dz = pos.z - col.z;
          const dist = Math.hypot(dx, dz);
          if (dist < col.radius && dist > 0.001) {
            pos.x = col.x + (dx / dist) * col.radius;
            pos.z = col.z + (dz / dist) * col.radius;
          }
        }

        world.clampToPlayableBounds(pos);

        // Ground Snap / Platform Landing
        const groundY = world.groundHeightAt(pos.x, pos.z, pos.y);
        if (groundY !== null && pos.y <= groundY && vel.y <= 0) {
          pos.y = groundY;
          vel.y = 0;
          grounded = true;
        } else {
          grounded = false;
        }

        // Clamp top/bottom in water
        if (inWater) {
          if (pos.y < -1.58) {
            pos.y = -1.58;
            vel.y = Math.max(0, vel.y);
          }
          // Allow jumping out at water edge or ramp
          if (pos.y > 3.55 && vel.y > 0) {
            pos.y = 3.55;
          }
        }

        // Fall respawn safety (e.g., if missing jump platform in Zona 2)
        if (pos.y < -3.2) {
          pos.set(0, 0.3, -16.2);
          vel.set(0, 0, 0);
          grounded = true;
        }

        // Avatar Visual Kinematics (Run / Jump / Swim)
        const horizSpeed = Math.hypot(vel.x, vel.z);
        avatar.group.position.copy(pos);
        avatar.group.rotation.y = avatarYawRef.current;

        if (inWater) {
          // Horizontal swim posture
          avatar.bodyPivot.rotation.x = THREE.MathUtils.damp(avatar.bodyPivot.rotation.x, 1.15, 7, dt);
          avatar.bodyPivot.position.y = 0.72 + Math.sin(elapsed * 3.5) * 0.06;
          walkPhase += dt * (4.5 + horizSpeed * 1.1);
          avatar.leftLeg.rotation.x = Math.sin(walkPhase) * 0.65;
          avatar.rightLeg.rotation.x = -Math.sin(walkPhase) * 0.65;
          avatar.leftArm.rotation.x = -1.8 + Math.cos(walkPhase) * 0.55;
          avatar.rightArm.rotation.x = -1.8 - Math.cos(walkPhase) * 0.55;
          avatar.shadowPlane.visible = false;
        } else {
          avatar.bodyPivot.rotation.x = THREE.MathUtils.damp(avatar.bodyPivot.rotation.x, 0, 10, dt);
          avatar.bodyPivot.position.y = 0;
          if (!grounded) {
            avatar.leftLeg.rotation.x = THREE.MathUtils.damp(avatar.leftLeg.rotation.x, 0.45, 10, dt);
            avatar.rightLeg.rotation.x = THREE.MathUtils.damp(avatar.rightLeg.rotation.x, -0.35, 10, dt);
            avatar.leftArm.rotation.x = THREE.MathUtils.damp(avatar.leftArm.rotation.x, -0.7, 10, dt);
            avatar.rightArm.rotation.x = THREE.MathUtils.damp(avatar.rightArm.rotation.x, -0.7, 10, dt);
            avatar.shadowPlane.visible = false;
          } else if (horizSpeed > 0.35) {
            walkPhase += dt * horizSpeed * 2.1;
            const swing = Math.sin(walkPhase) * 0.75;
            avatar.leftLeg.rotation.x = swing;
            avatar.rightLeg.rotation.x = -swing;
            avatar.leftArm.rotation.x = -swing * 0.8;
            avatar.rightArm.rotation.x = swing * 0.8;
            avatar.shadowPlane.visible = true;
          } else {
            avatar.leftLeg.rotation.x = THREE.MathUtils.damp(avatar.leftLeg.rotation.x, 0, 12, dt);
            avatar.rightLeg.rotation.x = THREE.MathUtils.damp(avatar.rightLeg.rotation.x, 0, 12, dt);
            avatar.leftArm.rotation.x = THREE.MathUtils.damp(avatar.leftArm.rotation.x, 0, 12, dt);
            avatar.rightArm.rotation.x = THREE.MathUtils.damp(avatar.rightArm.rotation.x, 0, 12, dt);
            avatar.shadowPlane.visible = true;
          }
        }

        // Zone & Nearest Mission Check
        const currentZone = world.getZoneAtZ(pos.z);
        if (currentZone !== lastZone) {
          lastZone = currentZone;
          callbacksRef.current.onZoneChange(currentZone);
        }

        let nearId: string | null = null;
        let bestDist = 2.6;
        for (const m of MISSIONS) {
          const d = Math.hypot(
            pos.x - m.position[0],
            pos.y + 0.8 - m.position[1],
            pos.z - m.position[2]
          );
          if (d < bestDist) {
            bestDist = d;
            nearId = m.id;
          }
        }
        if (nearId !== lastNearMission) {
          lastNearMission = nearId;
          callbacksRef.current.onNearMissionChange(nearId);
        }

        // Check Zona 4 Completion Portal at (0, 1.0, -99.5)
        const distToPortal = Math.hypot(pos.x, pos.z + 99.5);
        if (distToPortal < 2.2) {
          if (!inPortalZone) {
            inPortalZone = true;
            callbacksRef.current.onPortalReach();
          }
        } else if (distToPortal > 3.2) {
          inPortalZone = false;
        }
      }

      // Move keyLight shadow frustum along with player so shadows stay sharp in all 4 zones
      keyLight.position.set(pos.x + 16, pos.y + 28, pos.z + 18);
      keyLight.target.position.set(pos.x, pos.y, pos.z);

      // Animate World Props (Mission crystals, Gamete diorama, Menstrual wheel, Bubbles, Portal)
      world.missionBeacons.forEach((beacon, idx) => {
        beacon.crystal.rotation.y = elapsed * 1.4 + idx.length;
        beacon.crystal.position.y = 1.15 + Math.sin(elapsed * 2.2 + idx.length) * 0.14;
      });

      world.gameteDiorama.ovum.rotation.y = elapsed * 0.35;
      for (const sp of world.gameteDiorama.sperms) {
        const a = sp.baseAngle + elapsed * sp.speed;
        const r = sp.radius + Math.sin(elapsed * 2 + sp.baseAngle) * 0.2;
        sp.pivot.position.x = Math.cos(a) * r;
        sp.pivot.position.z = Math.sin(a) * r;
        sp.pivot.rotation.y = -a + Math.PI / 2;
      }

      world.menstrualWheel.rotation.z = Math.sin(elapsed * 0.4) * 0.08;
      world.portalRing.rotation.z = elapsed * 0.6;

      // Update rising bio-bubbles
      for (let i = 0; i < world.bubbleData.length; i++) {
        const bd = world.bubbleData[i];
        bd.y += bd.speed * dt;
        if (bd.y > 3.5) bd.y = -1.4;
        _dummy.position.set(bd.x + Math.sin(elapsed + i) * 0.12, bd.y, bd.z);
        _dummy.scale.setScalar(bd.scale);
        _dummy.updateMatrix();
        world.bubbles.setMatrixAt(i, _dummy.matrix);
      }
      world.bubbles.instanceMatrix.needsUpdate = true;

      // Camera Choreography (Organ Focus vs 3rd-Person Orbit Follow)
      const focusedId = focusedOrganRef.current;
      const organMeta = focusedId ? ORGANS.find((o) => o.id === focusedId) : undefined;
      const organTarget = focusedId ? world.organFocusTargets[focusedId] : undefined;

      if (organMeta && organTarget) {
        _desiredCamTarget.copy(organTarget);
        _desiredCamPos.set(
          organTarget.x + organMeta.cameraOffset[0],
          organTarget.y + organMeta.cameraOffset[1] - 1.2,
          organTarget.z + organMeta.cameraOffset[2]
        );
      } else {
        _desiredCamTarget.set(pos.x, pos.y + 1.45, pos.z);
        const horizDist = Math.cos(camPitchRef.current) * camDistRef.current;
        const vertDist = Math.sin(camPitchRef.current) * camDistRef.current;
        _desiredCamPos.set(
          pos.x + Math.sin(camYawRef.current) * horizDist,
          pos.y + 1.55 + vertDist,
          pos.z + Math.cos(camYawRef.current) * horizDist
        );
      }

      _currentCamTarget.x = THREE.MathUtils.damp(_currentCamTarget.x, _desiredCamTarget.x, 8, dt);
      _currentCamTarget.y = THREE.MathUtils.damp(_currentCamTarget.y, _desiredCamTarget.y, 8, dt);
      _currentCamTarget.z = THREE.MathUtils.damp(_currentCamTarget.z, _desiredCamTarget.z, 8, dt);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 7, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 7, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 7, dt);
      camera.lookAt(_currentCamTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('wheel', onWheel);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      envTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      renderer.dispose();
      if (canvasEl.parentElement === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [virtualInputRef]);

  return <div ref={mountRef} className="w-full h-full touch-none-control cursor-grab active:cursor-grabbing" />;
};
