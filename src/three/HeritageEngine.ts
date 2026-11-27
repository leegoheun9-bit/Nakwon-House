import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HERITAGE_SITES, HeritageId, SITE_BY_ID, TimeOfDay } from '../data/heritageSites';
import { heritageAudio } from './audio';
import { createEnvironmentEffects, EnvironmentEffectsHandle } from './environmentEffects';
import { createHanbokAvatar, HanbokAvatarController } from './hanbokAvatar';
import { createHeritageWorld, HeritageWorldHandle } from './heritageWorld';
import { createProceduralTextures, ProceduralTextureSet } from './textures';

export type CameraMode = 'follow' | 'overview';

export interface EngineCallbacks {
  onNearbySiteChange: (siteId: HeritageId | null) => void;
  onActiveZoneChange: (siteId: HeritageId) => void;
  onArtifactSelect: (siteId: HeritageId) => void;
  onPortalUse: (siteId: HeritageId) => void;
  onAvatarMove?: (x: number, z: number, heading: number) => void;
  onContextLostChange?: (lost: boolean) => void;
}

// Reusable math helpers (Zero GC inside animation loop)
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _pointer = new THREE.Vector2();
const _up = new THREE.Vector3(0, 1, 0);

export class HeritageEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private clock = new THREE.Clock();

  private textures: ProceduralTextureSet;
  private world: HeritageWorldHandle;
  private avatar: HanbokAvatarController;
  private env: EnvironmentEffectsHandle;
  private envMapTexture: THREE.Texture;

  private raycaster = new THREE.Raycaster();
  private keys: Record<string, boolean> = {};
  private pointerDownPos = { x: 0, y: 0 };

  // Avatar locomotion state
  private avatarPos = new THREE.Vector3(0, 0, 13.5);
  private avatarHeading = Math.PI; // Facing North toward Deoksugung
  private currentSpeed = 0;
  private walkTarget: THREE.Vector3 | null = null;
  private pendingArtifactAfterWalk: HeritageId | null = null;
  private inspectTimer = 0;
  private isInspecting = false;

  // Tour & Camera modes
  private autoTour = false;
  private tourIndex = 0;
  private tourPausedByModal = false;
  private cameraMode: CameraMode = 'follow';
  private userDraggingOrbit = false;
  private lastNearbyId: HeritageId | null = null;
  private lastActiveZoneId: HeritageId = 'deoksugung';
  private lastMinimapEmit = 0;

  private frameId = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // Studio/outdoor environment reflection via RoomEnvironment on all devices
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envMapTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMapTexture;
    pmremGenerator.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.3, 240);
    this.camera.position.set(0, 5.2, 22.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 48;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.minPolarAngle = 0.2;
    this.controls.target.set(0, 1.4, 9);

    this.controls.addEventListener('start', () => {
      this.userDraggingOrbit = true;
    });
    this.controls.addEventListener('end', () => {
      this.userDraggingOrbit = false;
    });

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.world = createHeritageWorld(this.textures);
    this.scene.add(this.world.group);

    this.avatar = createHanbokAvatar(this.textures);
    this.avatarPos.y = this.world.groundHeightAt(this.avatarPos.x, this.avatarPos.z);
    this.avatar.group.position.copy(this.avatarPos);
    this.avatar.group.rotation.y = this.avatarHeading;
    this.avatar.setFootstepCallback(() => {
      const onStone = this.world.isStoneSurfaceAt(this.avatarPos.x, this.avatarPos.z);
      heritageAudio.playFootstep(onStone);
    });
    this.scene.add(this.avatar.group);

    this.env = createEnvironmentEffects(this.scene, this.textures, this.isSoftwareGl);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLostChange?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLostChange?.(false);
  };

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (
      e.code === 'KeyW' ||
      e.code === 'KeyA' ||
      e.code === 'KeyS' ||
      e.code === 'KeyD' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      this.walkTarget = null;
      this.pendingArtifactAfterWalk = null;
      this.world.walkIndicator.visible = false;
    }
    if (e.code === 'KeyE' && this.lastNearbyId) {
      this.triggerArtifactInspection(this.lastNearbyId);
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerMove = (e: PointerEvent) => {
    // Lightweight throttled cursor cue for interactive artifacts & portals
    if (e.buttons !== 0) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.layers.set(1);
    this.raycaster.setFromCamera(_pointer, this.camera);
    const interactiveMeshes = [
      ...this.world.artifactTargets.map((a) => a.hitMesh),
      ...this.world.portalTargets.map((p) => p.hitMesh),
    ];
    const hits = this.raycaster.intersectObjects(interactiveMeshes, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 6) return; // Was an orbit drag, not a click

    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    // 1. Check interactive artifacts & portals first (layer 1)
    this.raycaster.layers.set(1);
    this.raycaster.setFromCamera(_pointer, this.camera);
    const interactiveMeshes = [
      ...this.world.artifactTargets.map((a) => a.hitMesh),
      ...this.world.portalTargets.map((p) => p.hitMesh),
    ];
    const interactHits = this.raycaster.intersectObjects(interactiveMeshes, false);

    if (interactHits.length > 0) {
      const data = interactHits[0].object.userData as {
        type: 'artifact' | 'portal';
        siteId: HeritageId;
      };
      if (data.type === 'portal') {
        this.teleportToSite(data.siteId);
        return;
      }
      if (data.type === 'artifact') {
        const site = SITE_BY_ID[data.siteId];
        const distToRelic = Math.hypot(
          this.avatarPos.x - site.artifactPos[0],
          this.avatarPos.z - site.artifactPos[1],
        );
        if (distToRelic < 4.5) {
          this.triggerArtifactInspection(data.siteId);
        } else {
          // Walk smoothly up to the artifact, then open inspection
          this.setWalkDestination(site.artifactPos[0], site.artifactPos[1] + 1.6, data.siteId);
        }
        return;
      }
    }

    // 2. Otherwise raycast walkable ground (layer 0) for Click-to-Walk
    this.raycaster.layers.set(0);
    this.raycaster.setFromCamera(_pointer, this.camera);
    const groundHits = this.raycaster.intersectObject(this.world.groundMesh, false);
    if (groundHits.length > 0) {
      const pt = groundHits[0].point;
      // Keep inside playable perimeter radius 62
      const r = Math.hypot(pt.x, pt.z);
      const clampedX = r > 62 ? (pt.x / r) * 62 : pt.x;
      const clampedZ = r > 62 ? (pt.z / r) * 62 : pt.z;
      this.setWalkDestination(clampedX, clampedZ, null);
    }
  };

  private setWalkDestination(x: number, z: number, artifactId: HeritageId | null): void {
    const y = this.world.groundHeightAt(x, z);
    this.walkTarget = new THREE.Vector3(x, y, z);
    this.pendingArtifactAfterWalk = artifactId;
    this.world.walkIndicator.position.set(x, y + 0.06, z);
    this.world.walkIndicator.visible = true;
  }

  public triggerArtifactInspection(siteId: HeritageId): void {
    this.isInspecting = true;
    this.inspectTimer = 2.6;
    this.walkTarget = null;
    this.world.walkIndicator.visible = false;
    heritageAudio.playDiscoveryChime();
    this.callbacks.onArtifactSelect(siteId);
  }

  public teleportToSite(siteId: HeritageId, walkToArtifact = true): void {
    const site = SITE_BY_ID[siteId];
    const [sx, sz] = site.spawnPos;
    const sy = this.world.groundHeightAt(sx, sz);

    this.avatarPos.set(sx, sy, sz);
    this.avatar.group.position.copy(this.avatarPos);

    // Orient toward the landmark & artifact
    const dx = site.position[0] - sx;
    const dz = site.position[1] - sz;
    this.avatarHeading = Math.atan2(dx, dz);
    this.avatar.group.rotation.y = this.avatarHeading;

    // Glide camera smoothly to frame the site & avatar
    const backX = -Math.sin(this.avatarHeading) * 9.5;
    const backZ = -Math.cos(this.avatarHeading) * 9.5;
    this.camera.position.set(sx + backX, sy + 5.0, sz + backZ);
    this.controls.target.set(sx, sy + 1.35, sz);
    this.controls.update();

    heritageAudio.playPortalWarp();
    this.callbacks.onPortalUse(siteId);

    if (walkToArtifact) {
      // Slightly offset in front of pedestal so avatar walks nicely up to it
      const toCenterX = sx - site.artifactPos[0];
      const toCenterZ = sz - site.artifactPos[1];
      const len = Math.hypot(toCenterX, toCenterZ) || 1;
      this.setWalkDestination(
        site.artifactPos[0] + (toCenterX / len) * 1.9,
        site.artifactPos[1] + (toCenterZ / len) * 1.9,
        null,
      );
    }
  }

  public walkToSite(siteId: HeritageId): void {
    const site = SITE_BY_ID[siteId];
    const dist = Math.hypot(
      this.avatarPos.x - site.spawnPos[0],
      this.avatarPos.z - site.spawnPos[1],
    );
    if (dist > 38) {
      // Far away site: use luminous portal arrival + short walk to relic
      this.teleportToSite(siteId, true);
    } else {
      this.setWalkDestination(site.artifactPos[0], site.artifactPos[1] + 2.0, null);
    }
  }

  public setTimeOfDay(mode: TimeOfDay): void {
    this.env.setTimeOfDay(mode);
  }

  public setAutoTour(enabled: boolean): void {
    this.autoTour = enabled;
    if (enabled && !this.tourPausedByModal) {
      const site = HERITAGE_SITES[this.tourIndex % HERITAGE_SITES.length];
      this.setWalkDestination(site.artifactPos[0], site.artifactPos[1] + 2.0, site.id);
    }
  }

  public setModalOpen(open: boolean): void {
    this.tourPausedByModal = open;
    if (!open && this.autoTour) {
      this.tourIndex = (this.tourIndex + 1) % HERITAGE_SITES.length;
      const nextSite = HERITAGE_SITES[this.tourIndex];
      this.setWalkDestination(nextSite.artifactPos[0], nextSite.artifactPos[1] + 2.0, nextSite.id);
    }
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    if (mode === 'overview') {
      this.controls.maxDistance = 98;
    } else {
      this.controls.maxDistance = 42;
    }
  }

  private startLoop(): void {
    const afterDraw = (cb: () => void) => {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (this.disposed) return;
      const delta = Math.min(this.clock.getDelta(), 0.08);
      const elapsed = this.clock.getElapsedTime();

      this.updateSimulation(delta, elapsed);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private updateSimulation(delta: number, elapsed: number): void {
    // 1. Gather keyboard input vector relative to camera
    const forwardInput =
      (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const strafeInput =
      (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);

    _moveDir.set(0, 0, 0);
    const maxSpeed = 5.4;

    if (forwardInput !== 0 || strafeInput !== 0) {
      this.camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      _camForward.normalize();
      _camRight.crossVectors(_camForward, _up).normalize();

      _moveDir
        .addScaledVector(_camForward, forwardInput)
        .addScaledVector(_camRight, strafeInput)
        .normalize();
      this.isInspecting = false;
    } else if (this.walkTarget && !this.tourPausedByModal) {
      const dx = this.walkTarget.x - this.avatarPos.x;
      const dz = this.walkTarget.z - this.avatarPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.35) {
        _moveDir.set(dx / dist, 0, dz / dist);
        this.isInspecting = false;
      } else {
        // Arrived at waypoint
        this.walkTarget = null;
        this.world.walkIndicator.visible = false;
        if (this.pendingArtifactAfterWalk) {
          const targetId = this.pendingArtifactAfterWalk;
          this.pendingArtifactAfterWalk = null;
          this.triggerArtifactInspection(targetId);
        }
      }
    }

    // Smooth acceleration & exponential damping
    const targetSpeed = _moveDir.lengthSq() > 0.01 ? maxSpeed : 0;
    this.currentSpeed = THREE.MathUtils.damp(this.currentSpeed, targetSpeed, 9, delta);

    if (this.currentSpeed > 0.05 && _moveDir.lengthSq() > 0.01) {
      this.avatarPos.x += _moveDir.x * this.currentSpeed * delta;
      this.avatarPos.z += _moveDir.z * this.currentSpeed * delta;

      // Clamp within playable parkland boundary
      const r = Math.hypot(this.avatarPos.x, this.avatarPos.z);
      if (r > 63) {
        this.avatarPos.x = (this.avatarPos.x / r) * 63;
        this.avatarPos.z = (this.avatarPos.z / r) * 63;
      }

      // Smoothly rotate Hanbok avatar toward travel direction
      const targetHeading = Math.atan2(_moveDir.x, _moveDir.z);
      let angleDiff = targetHeading - this.avatarHeading;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      this.avatarHeading += angleDiff * (1 - Math.exp(-10 * delta));
    }

    // Ground the avatar flush to the terrain
    this.avatarPos.y = this.world.groundHeightAt(this.avatarPos.x, this.avatarPos.z);
    this.avatar.group.position.copy(this.avatarPos);
    this.avatar.group.rotation.y = this.avatarHeading;

    if (this.inspectTimer > 0) {
      this.inspectTimer -= delta;
      if (this.inspectTimer <= 0) {
        this.isInspecting = false;
      }
    }

    this.avatar.update(delta, elapsed, this.currentSpeed / maxSpeed, this.isInspecting);

    // 2. Animate artifacts, portals, wind banners, and water shimmer
    this.world.artifactTargets.forEach((a, idx) => {
      a.relicGroup.rotation.y = elapsed * 0.7 + idx;
      a.relicGroup.position.y = 1.72 + Math.sin(elapsed * 2.1 + idx) * 0.08;
      const pulseScale = 1 + Math.sin(elapsed * 2.4 + idx) * 0.06;
      a.ringMesh.scale.setScalar(pulseScale);
    });

    this.world.portalTargets.forEach((p, idx) => {
      p.ringMesh.rotation.z = elapsed * 0.9 + idx;
    });

    if (this.world.walkIndicator.visible) {
      const s = 1 + Math.sin(elapsed * 5) * 0.14;
      this.world.walkIndicator.scale.setScalar(s);
    }

    this.world.windSwayObjects.forEach((w) => {
      w.obj.rotation.z = w.baseRotZ + Math.sin(elapsed * 2.2 + w.phase) * w.amp;
      w.obj.rotation.y = Math.cos(elapsed * 1.7 + w.phase) * (w.amp * 0.8);
    });

    this.world.waterMeshes.forEach((wm, idx) => {
      wm.position.y += Math.sin(elapsed * 1.5 + idx) * 0.00025;
    });

    // 3. Proximity Detection for Nearby Artifact & Active Heritage Zone
    let nearestArtifact: HeritageId | null = null;
    let nearestZone: HeritageId = 'deoksugung';
    let bestZoneDist = Infinity;

    for (const site of HERITAGE_SITES) {
      const dArt = Math.hypot(
        this.avatarPos.x - site.artifactPos[0],
        this.avatarPos.z - site.artifactPos[1],
      );
      if (dArt < 3.6) {
        nearestArtifact = site.id;
      }
      const dSite = Math.hypot(
        this.avatarPos.x - site.position[0],
        this.avatarPos.z - site.position[1],
      );
      if (dSite < bestZoneDist) {
        bestZoneDist = dSite;
        nearestZone = site.id;
      }
    }

    if (nearestArtifact !== this.lastNearbyId) {
      this.lastNearbyId = nearestArtifact;
      this.callbacks.onNearbySiteChange(nearestArtifact);
    }

    if (nearestZone !== this.lastActiveZoneId) {
      this.lastActiveZoneId = nearestZone;
      this.callbacks.onActiveZoneChange(nearestZone);
    }

    // Throttled minimap position sync (~12Hz)
    if (elapsed - this.lastMinimapEmit > 0.08) {
      this.lastMinimapEmit = elapsed;
      this.callbacks.onAvatarMove?.(this.avatarPos.x, this.avatarPos.z, this.avatarHeading);
    }

    // 4. Smooth Camera Tracking
    if (this.cameraMode === 'follow') {
      _desiredTarget.set(this.avatarPos.x, this.avatarPos.y + 1.35, this.avatarPos.z);
      const camAlpha = 1 - Math.exp(-5.5 * delta);
      const prevTargetX = this.controls.target.x;
      const prevTargetZ = this.controls.target.z;

      this.controls.target.lerp(_desiredTarget, camAlpha);

      // Carry camera along by the target's delta so user orbit angle is preserved seamlessly
      if (!this.userDraggingOrbit) {
        this.camera.position.x += this.controls.target.x - prevTargetX;
        this.camera.position.z += this.controls.target.z - prevTargetZ;
      }
    } else if (this.cameraMode === 'overview') {
      _desiredTarget.set(0, 1.5, -4);
      _desiredCamPos.set(0, 50, 74);
      const ovAlpha = 1 - Math.exp(-3.0 * delta);
      if (!this.userDraggingOrbit) {
        this.controls.target.lerp(_desiredTarget, ovAlpha);
        this.camera.position.lerp(_desiredCamPos, ovAlpha);
      }
    }

    this.controls.update();

    // 5. Update cherry blossoms, sunlight shafts, and sky mood
    this.env.update(delta, elapsed, this.avatarPos, this.world.lanternEmissiveMats);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.avatar.dispose();
    this.world.dispose();
    this.env.dispose();
    this.textures.dispose();
    this.envMapTexture.dispose();
    this.renderer.dispose();

    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
