import * as THREE from 'three';
import { TimeOfDay } from '../data/heritageSites';
import { ProceduralTextureSet } from './textures';

export interface EnvironmentEffectsHandle {
  setTimeOfDay: (mode: TimeOfDay) => void;
  update: (
    delta: number,
    elapsed: number,
    avatarPos: THREE.Vector3,
    lanternMats: THREE.MeshStandardMaterial[],
  ) => void;
  dispose: () => void;
}

interface PetalState {
  x: number;
  y: number;
  z: number;
  speedY: number;
  swayPhase: number;
  swayAmp: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spinX: number;
  spinY: number;
  scale: number;
}

// Reusable module-scope math helpers (Zero GC in render loop)
const _dummy = new THREE.Object3D();
const _targetSky = new THREE.Color();
const _targetSunColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();

export function createEnvironmentEffects(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): EnvironmentEffectsHandle {
  const disposables: { dispose: () => void }[] = [];

  // --- LIGHTING RIG ---
  const hemiLight = new THREE.HemisphereLight(0xaad8ff, 0x4b5c43, 0.85);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
  keyLight.position.set(36, 48, 28);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    const d = 42;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 140;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);
  scene.add(keyLight.target);

  const rimLight = new THREE.DirectionalLight(0x88b4e6, 0.55);
  rimLight.position.set(-40, 24, -36);
  scene.add(rimLight);

  // Horizon-matched Sky & Exponential Fog
  const skyColor = new THREE.Color(0xcde4f5);
  scene.background = skyColor;
  const fog = new THREE.FogExp2(0xcde4f5, 0.0068);
  scene.fog = fog;

  // --- VOLUMETRIC SUNLIGHT RAYS ---
  const sunbeamGroup = new THREE.Group();
  const rayGeo = new THREE.ConeGeometry(5.5, 36, 16, 1, true);
  disposables.push(rayGeo);
  const rayMat = new THREE.MeshBasicMaterial({
    map: textures.sunbeam,
    color: 0xffe4a8,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  disposables.push(rayMat);

  const rayPositions: [number, number, number][] = [
    [-8, 16, -4],
    [8, 16, 4],
    [0, 16, -34],
    [38, 16, -12],
    [-38, 16, 26],
  ];
  const rayMeshes: THREE.Mesh[] = [];
  rayPositions.forEach(([rx, ry, rz], i) => {
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(rx, ry, rz);
    ray.rotation.z = -0.34;
    ray.rotation.x = 0.18;
    ray.scale.setScalar(0.9 + (i % 2) * 0.25);
    sunbeamGroup.add(ray);
    rayMeshes.push(ray);
  });
  scene.add(sunbeamGroup);

  // --- DRIFTING CHERRY BLOSSOM PETALS (INSTANCED MESH) ---
  const petalCount = 420;
  const petalGeo = new THREE.PlaneGeometry(0.24, 0.24);
  disposables.push(petalGeo);

  const petalMat = new THREE.MeshBasicMaterial({
    map: textures.cherryPetal,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.push(petalMat);

  const petalInstanced = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  petalInstanced.frustumCulled = false;

  const petals: PetalState[] = [];
  for (let i = 0; i < petalCount; i++) {
    petals.push({
      x: (Math.random() - 0.5) * 120,
      y: 1 + Math.random() * 18,
      z: (Math.random() - 0.5) * 120,
      speedY: 0.65 + Math.random() * 0.75,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.5 + Math.random() * 0.9,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
      spinX: (Math.random() - 0.5) * 2.2,
      spinY: (Math.random() - 0.5) * 2.4,
      scale: 0.75 + Math.random() * 0.75,
    });
  }
  scene.add(petalInstanced);

  // --- TIME OF DAY STATE ---
  let currentMode: TimeOfDay = 'morning';
  let targetKeyIntensity = 1.85;
  let targetHemiIntensity = 0.85;
  let targetRayOpacity = 0.22;
  let targetLanternGlow = 0.45;
  let targetSunPos = new THREE.Vector3(36, 48, 28);

  const applyModeTargets = (mode: TimeOfDay) => {
    currentMode = mode;
    if (mode === 'morning') {
      _targetSky.setHex(0xcde4f5);
      _targetSunColor.setHex(0xfff1d6);
      _targetHemiSky.setHex(0xaad8ff);
      _targetHemiGround.setHex(0x4b5c43);
      targetKeyIntensity = 1.85;
      targetHemiIntensity = 0.88;
      targetRayOpacity = 0.22;
      targetLanternGlow = 0.35;
      targetSunPos.set(36, 48, 28);
    } else if (mode === 'sunset') {
      _targetSky.setHex(0xde8e74);
      _targetSunColor.setHex(0xff9e54);
      _targetHemiSky.setHex(0x8e729e);
      _targetHemiGround.setHex(0x47332a);
      targetKeyIntensity = 1.65;
      targetHemiIntensity = 0.75;
      targetRayOpacity = 0.28;
      targetLanternGlow = 1.25;
      targetSunPos.set(-48, 22, 34);
    } else {
      _targetSky.setHex(0x131b2e);
      _targetSunColor.setHex(0x9ab8ff);
      _targetHemiSky.setHex(0x324670);
      _targetHemiGround.setHex(0x181c24);
      targetKeyIntensity = 0.72;
      targetHemiIntensity = 0.52;
      targetRayOpacity = 0.04;
      targetLanternGlow = 2.4;
      targetSunPos.set(24, 42, -32);
    }
  };

  applyModeTargets('morning');

  return {
    setTimeOfDay: (mode: TimeOfDay) => {
      if (mode !== currentMode) {
        applyModeTargets(mode);
      }
    },
    update: (delta, elapsed, avatarPos, lanternMats) => {
      const lerpAlpha = 1 - Math.exp(-3.2 * delta);

      // Smoothly transition sky, fog, and sun lighting
      skyColor.lerp(_targetSky, lerpAlpha);
      fog.color.copy(skyColor);
      keyLight.color.lerp(_targetSunColor, lerpAlpha);
      hemiLight.color.lerp(_targetHemiSky, lerpAlpha);
      hemiLight.groundColor.lerp(_targetHemiGround, lerpAlpha);

      keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, targetKeyIntensity, lerpAlpha);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, targetHemiIntensity, lerpAlpha);
      rayMat.opacity = THREE.MathUtils.lerp(rayMat.opacity, targetRayOpacity, lerpAlpha);

      lanternMats.forEach((m) => {
        m.emissiveIntensity = THREE.MathUtils.lerp(m.emissiveIntensity, targetLanternGlow, lerpAlpha);
      });

      // Keep directional shadow frustum centered near the walking avatar
      keyLight.position.set(
        avatarPos.x + targetSunPos.x,
        targetSunPos.y,
        avatarPos.z + targetSunPos.z,
      );
      keyLight.target.position.set(avatarPos.x, 0, avatarPos.z);

      // Gentle sunbeam shimmer
      rayMeshes.forEach((r, idx) => {
        r.rotation.z = -0.34 + Math.sin(elapsed * 0.4 + idx) * 0.03;
      });

      // Update drifting cherry blossom petals in gentle breeze
      const windX = 1.45 + Math.sin(elapsed * 0.35) * 0.65;
      const windZ = 0.65 + Math.cos(elapsed * 0.28) * 0.45;

      for (let i = 0; i < petalCount; i++) {
        const p = petals[i];
        p.y -= p.speedY * delta;
        p.x += (windX + Math.sin(elapsed * 1.4 + p.swayPhase) * p.swayAmp) * delta;
        p.z += (windZ + Math.cos(elapsed * 1.1 + p.swayPhase) * p.swayAmp * 0.7) * delta;
        p.rotX += p.spinX * delta;
        p.rotY += p.spinY * delta;

        if (p.y < 0.15) {
          p.y = 16 + Math.random() * 5;
          p.x = avatarPos.x + (Math.random() - 0.5) * 95;
          p.z = avatarPos.z + (Math.random() - 0.5) * 95;
        }
        // Keep petals wrapped around active explorer region
        if (p.x - avatarPos.x > 60) p.x -= 120;
        if (p.x - avatarPos.x < -60) p.x += 120;
        if (p.z - avatarPos.z > 60) p.z -= 120;
        if (p.z - avatarPos.z < -60) p.z += 120;

        _dummy.position.set(p.x, p.y, p.z);
        _dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
        _dummy.scale.setScalar(p.scale);
        _dummy.updateMatrix();
        petalInstanced.setMatrixAt(i, _dummy.matrix);
      }
      petalInstanced.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
