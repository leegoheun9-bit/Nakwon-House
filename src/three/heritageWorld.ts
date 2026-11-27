import * as THREE from 'three';
import { HERITAGE_SITES, HeritageId } from '../data/heritageSites';
import { ProceduralTextureSet } from './textures';

export interface ArtifactTarget {
  siteId: HeritageId;
  hitMesh: THREE.Mesh;
  relicGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  worldPos: THREE.Vector3;
}

export interface PortalTarget {
  siteId: HeritageId;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  worldPos: THREE.Vector3;
}

export interface HeritageWorldHandle {
  group: THREE.Group;
  artifactTargets: ArtifactTarget[];
  portalTargets: PortalTarget[];
  groundMesh: THREE.Mesh;
  walkIndicator: THREE.Mesh;
  windSwayObjects: { obj: THREE.Object3D; baseRotZ: number; phase: number; amp: number }[];
  waterMeshes: THREE.Mesh[];
  lanternEmissiveMats: THREE.MeshStandardMaterial[];
  groundHeightAt: (x: number, z: number) => number;
  isStoneSurfaceAt: (x: number, z: number) => boolean;
  dispose: () => void;
}

/** Smooth deterministic terrain heightfield across the heritage parkland */
export function groundHeightAt(x: number, z: number): number {
  const distFromCenter = Math.hypot(x, z);
  // Keep central Deoksugung courtyard and main cross-plaza flat (y = 0)
  if (distFromCenter < 22) return 0;

  // Gentle rolling hill under Gongsanseong (SE: 44, 34)
  const dGong = Math.hypot(x - 44, z - 34);
  const gongHill = Math.max(0, 1 - dGong / 22) * 1.4;

  // Gentle shoreline dip around Seongsan Ilchulbong (NW: -48, -22)
  const dSeong = Math.hypot(x + 48, z + 22);
  const seongSlope = dSeong < 26 ? Math.max(-0.4, (26 - dSeong) * 0.04) : 0;

  // Outer mountain rim beyond radius 68
  let rim = 0;
  if (distFromCenter > 68) {
    const t = (distFromCenter - 68) / 38;
    const ridgeNoise =
      Math.sin(x * 0.08) * Math.cos(z * 0.08) * 3.5 +
      Math.sin((x + z) * 0.045) * 4.5 +
      6.0;
    rim = t * t * Math.max(2, ridgeNoise);
  }

  return gongHill + seongSlope + rim;
}

export function isStoneSurfaceAt(x: number, z: number): boolean {
  if (Math.hypot(x, z) < 20) return true;
  for (const site of HERITAGE_SITES) {
    const dx = x - site.position[0];
    const dz = z - site.position[1];
    if (Math.hypot(dx, dz) < 14) return true;
    const ax = x - site.artifactPos[0];
    const az = z - site.artifactPos[1];
    if (Math.hypot(ax, az) < 4) return true;
  }
  // Stone pathways connecting center to sites
  if (Math.abs(x) < 2.2 && z > -46 && z < 16) return true;
  return false;
}

export function createHeritageWorld(textures: ProceduralTextureSet): HeritageWorldHandle {
  const world = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // --- SHARED PBR MATERIALS ---
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.courtyardStone,
      roughness: 0.86,
      metalness: 0.04,
    }),
  );
  const graniteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb7b1a6,
      roughness: 0.82,
      metalness: 0.05,
    }),
  );
  const fortressMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.fortressStone,
      roughness: 0.88,
      metalness: 0.04,
    }),
  );
  const woodRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7c2921,
      roughness: 0.62,
      metalness: 0.06,
    }),
  );
  const woodDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b2e1e,
      roughness: 0.7,
      metalness: 0.04,
    }),
  );
  const dancheongMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.dancheong,
      roughness: 0.56,
      metalness: 0.08,
    }),
  );
  const giwaMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.giwaRoof,
      roughness: 0.58,
      metalness: 0.14,
      side: THREE.DoubleSide,
    }),
  );
  const latticeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.latticeDoor,
      roughness: 0.78,
      metalness: 0.0,
    }),
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2b14e,
      roughness: 0.24,
      metalness: 0.88,
    }),
  );
  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8f6b3e,
      roughness: 0.34,
      metalness: 0.78,
    }),
  );
  const volcanicMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.volcanic,
      roughness: 0.92,
      metalness: 0.04,
    }),
  );
  const craterGrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b7444,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const lanternEmissiveMats: THREE.MeshStandardMaterial[] = [];
  const windSwayObjects: { obj: THREE.Object3D; baseRotZ: number; phase: number; amp: number }[] = [];
  const waterMeshes: THREE.Mesh[] = [];
  const artifactTargets: ArtifactTarget[] = [];
  const portalTargets: PortalTarget[] = [];

  // --- 1. CONTINUOUS SCULPTED TERRAIN ---
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(240, 240, 120, 120));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, groundHeightAt(x, z));
  }
  terrainGeo.computeVertexNormals();

  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.grass,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  const groundMesh = new THREE.Mesh(terrainGeo, terrainMat);
  groundMesh.receiveShadow = true;
  groundMesh.name = 'WalkableGround';
  world.add(groundMesh);

  // --- 2. STONE COURTYARDS & CONNECTING WALKWAYS ---
  const createStonePlaza = (x: number, z: number, radius: number) => {
    const y = groundHeightAt(x, z) + 0.03;
    const plaza = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius, radius + 0.3, 0.08, 36)),
      stoneMat,
    );
    plaza.position.set(x, y, z);
    plaza.receiveShadow = true;
    world.add(plaza);
  };

  // Central Deoksugung Courtyard + radiating stone paths
  createStonePlaza(0, 0, 19);
  HERITAGE_SITES.forEach((site) => {
    if (site.id !== 'deoksugung') {
      createStonePlaza(site.position[0], site.position[1], 13);
    }
    // Stone walkway ribbon connecting center to each site
    const start = new THREE.Vector2(0, 0);
    const end = new THREE.Vector2(site.spawnPos[0], site.spawnPos[1]);
    const len = start.distanceTo(end);
    if (len > 4) {
      const steps = Math.floor(len / 2.2);
      for (let i = 2; i <= steps; i++) {
        const t = i / steps;
        const px = THREE.MathUtils.lerp(start.x, end.x, t);
        const pz = THREE.MathUtils.lerp(start.y, end.y, t);
        const py = groundHeightAt(px, pz) + 0.025;
        const slab = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(2.4, 0.06, 1.45)),
          graniteMat,
        );
        slab.position.set(px, py, pz);
        slab.rotation.y = Math.atan2(end.x - start.x, end.y - start.y);
        slab.receiveShadow = true;
        world.add(slab);
      }
    }
  });

  // --- HELPER: TRADITIONAL SWEPT GIWA ROOF ---
  const createGiwaRoof = (width: number, depth: number, height: number): THREE.Group => {
    const roofGroup = new THREE.Group();

    // Main hipped/curved roof silhouette using tapered 4-sided cone + flared eaves
    const mainRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(Math.max(width, depth) * 0.72, height, 4)),
      giwaMat,
    );
    mainRoof.rotation.y = Math.PI / 4;
    mainRoof.scale.set(width / Math.max(width, depth), 1, depth / Math.max(width, depth));
    mainRoof.position.y = height * 0.5;
    mainRoof.castShadow = true;
    mainRoof.receiveShadow = true;
    roofGroup.add(mainRoof);

    // Swept eaves overhang skirt
    const eaveRim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width * 1.05, 0.16, depth * 1.05)),
      dancheongMat,
    );
    eaveRim.position.y = 0.04;
    eaveRim.castShadow = true;
    roofGroup.add(eaveRim);

    // Ridge beam (Yongmaru) with decorative end-caps
    const ridge = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.14, width * 0.52, 8)),
      giwaMat,
    );
    ridge.rotation.z = Math.PI / 2;
    ridge.position.y = height * 0.94;
    roofGroup.add(ridge);

    // 4 Upturned Corner Eaves Finials (Chimae / Japsang)
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].forEach(([sx, sz]) => {
      const tip = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.22, 0.55, 6)),
        giwaMat,
      );
      tip.position.set(sx * width * 0.52, 0.2, sz * depth * 0.52);
      tip.rotation.z = -sx * 0.65;
      tip.rotation.x = sz * 0.65;
      roofGroup.add(tip);
    });

    return roofGroup;
  };

  // --- HELPER: STONE LANTERN / CHEONGSACHORONG ---
  const createPalaceLantern = (x: number, z: number) => {
    const y = groundHeightAt(x, z);
    const lantern = new THREE.Group();
    lantern.position.set(x, y, z);

    const base = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.4, 0.28, 6)),
      graniteMat,
    );
    base.position.y = 0.14;
    base.castShadow = true;
    lantern.add(base);

    const post = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 1.35, 8)),
      graniteMat,
    );
    post.position.y = 0.95;
    post.castShadow = true;
    lantern.add(post);

    const glowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd78a,
        emissive: new THREE.Color(0xff9d3b),
        emissiveIntensity: 0.45,
        roughness: 0.3,
      }),
    );
    lanternEmissiveMats.push(glowMat);

    const chamber = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.26, 0.26, 0.44, 6)),
      glowMat,
    );
    chamber.position.y = 1.82;
    lantern.add(chamber);

    const cap = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.45, 0.36, 6)),
      graniteMat,
    );
    cap.position.y = 2.2;
    cap.castShadow = true;
    lantern.add(cap);

    world.add(lantern);
  };

  // --- SITE 1: 덕수궁 (DEOKSUGUNG - 중화전 & 석조전) ---
  {
    const g = new THREE.Group();
    g.position.set(0, 0, -8);

    // Two-tier Woldae Stone Terrace
    const woldae1 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(18, 0.55, 13)),
      graniteMat,
    );
    woldae1.position.y = 0.275;
    woldae1.castShadow = true;
    woldae1.receiveShadow = true;
    g.add(woldae1);

    const woldae2 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(15.2, 0.55, 10.2)),
      graniteMat,
    );
    woldae2.position.y = 0.825;
    woldae2.castShadow = true;
    woldae2.receiveShadow = true;
    g.add(woldae2);

    // Front Imperial Stairway & Royal Ramp (답도)
    const stairs = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 1.0, 2.2)),
      graniteMat,
    );
    stairs.position.set(0, 0.5, 6.9);
    stairs.castShadow = true;
    g.add(stairs);

    // Palace Hall (중화전) Pillars & Walls
    for (let px = -5.6; px <= 5.6; px += 2.8) {
      [-3.4, 3.4].forEach((pz) => {
        const col = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 3.6, 12)),
          woodRedMat,
        );
        col.position.set(px, 2.9, pz);
        col.castShadow = true;
        g.add(col);
      });
    }

    // Core Hall Chamber with Lattice Doors
    const hallCore = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.0, 3.4, 6.2)),
      latticeMat,
    );
    hallCore.position.y = 2.8;
    hallCore.castShadow = true;
    hallCore.receiveShadow = true;
    g.add(hallCore);

    // Dancheong Eave Frieze
    const frieze = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(12.2, 0.55, 7.2)),
      dancheongMat,
    );
    frieze.position.y = 4.6;
    g.add(frieze);

    // Double-Eave Palace Roof (중층 팔작지붕)
    const lowerRoof = createGiwaRoof(14.5, 9.5, 1.8);
    lowerRoof.position.y = 4.7;
    g.add(lowerRoof);

    const upperBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.8, 1.5, 5.0)),
      dancheongMat,
    );
    upperBody.position.y = 6.3;
    upperBody.castShadow = true;
    g.add(upperBody);

    const upperRoof = createGiwaRoof(11.6, 7.6, 2.3);
    upperRoof.position.y = 6.9;
    g.add(upperRoof);

    // Adjacent Neoclassical Seokjojeon Stone Wing (East flank of Deoksugung)
    const seokjo = new THREE.Group();
    seokjo.position.set(-14.5, 0, -2);
    const sBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.4, 3.4, 5.4)),
      graniteMat,
    );
    sBase.position.y = 1.7;
    sBase.castShadow = true;
    sBase.receiveShadow = true;
    seokjo.add(sBase);

    for (let cx = -3.2; cx <= 3.2; cx += 1.6) {
      const ionicCol = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 3.0, 12)),
        graniteMat,
      );
      ionicCol.position.set(cx, 1.8, 2.95);
      ionicCol.castShadow = true;
      seokjo.add(ionicCol);
    }
    const pediment = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(4.8, 1.4, 3)),
      graniteMat,
    );
    pediment.rotation.y = Math.PI;
    pediment.scale.set(1.1, 1, 0.45);
    pediment.position.set(0, 4.1, 2.2);
    pediment.castShadow = true;
    seokjo.add(pediment);
    g.add(seokjo);

    // Poomgyeseok (Rank Stones) along the front courtyard
    [-3.2, 3.2].forEach((rx) => {
      for (let rz = 9.5; rz <= 13.5; rz += 2.0) {
        const rankStone = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.32, 0.68, 0.22)),
          graniteMat,
        );
        rankStone.position.set(rx, 0.34, rz);
        rankStone.castShadow = true;
        g.add(rankStone);
      }
    });

    world.add(g);
    createPalaceLantern(-5.2, 3.5);
    createPalaceLantern(5.2, 3.5);
  }

  // --- SITE 2: 수원화성 (SUWON HWASEONG - 홍예문 & 성곽 & 방화수류정) ---
  {
    const g = new THREE.Group();
    g.position.set(0, groundHeightAt(0, -48), -48);

    // Sweeping Curved Fortress Walls (Left & Right Wings)
    [-1, 1].forEach((side) => {
      const wall = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(11.5, 4.0, 2.6)),
        fortressMat,
      );
      wall.position.set(side * 9.5, 2.0, 0);
      wall.rotation.y = side * -0.18;
      wall.castShadow = true;
      wall.receiveShadow = true;
      g.add(wall);

      // Crenellations / Battlements (여장)
      for (let bx = -4.8; bx <= 4.8; bx += 1.6) {
        const merlon = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.1, 0.75, 0.45)),
          fortressMat,
        );
        merlon.position.set(side * 9.5 + bx * Math.cos(0.18), 4.35, 1.05 - side * bx * 0.18);
        merlon.rotation.y = side * -0.18;
        merlon.castShadow = true;
        g.add(merlon);
      }
    });

    // Central Stone Gate Base with Hongyemun Archway
    const gateLeft = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 4.2, 3.2)),
      fortressMat,
    );
    gateLeft.position.set(-2.7, 2.1, 0);
    gateLeft.castShadow = true;
    g.add(gateLeft);

    const gateRight = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 4.2, 3.2)),
      fortressMat,
    );
    gateRight.position.set(2.7, 2.1, 0);
    gateRight.castShadow = true;
    g.add(gateRight);

    const gateArchTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.0, 1.5, 3.2)),
      fortressMat,
    );
    gateArchTop.position.set(0, 3.9, 0);
    gateArchTop.castShadow = true;
    g.add(gateArchTop);

    // Wooden Gatehouse (문루) atop the Stone Gate
    const gatePavilion = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 2.6, 3.4)),
      woodRedMat,
    );
    gatePavilion.position.set(0, 5.9, 0);
    gatePavilion.castShadow = true;
    g.add(gatePavilion);

    const gateDancheong = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.4, 0.45, 3.9)),
      dancheongMat,
    );
    gateDancheong.position.set(0, 7.25, 0);
    g.add(gateDancheong);

    const gateRoof = createGiwaRoof(9.6, 5.6, 2.2);
    gateRoof.position.set(0, 7.45, 0);
    g.add(gateRoof);

    // Watchtower (공심돈) on the East end
    const tower = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.0, 2.3, 6.2, 12)),
      fortressMat,
    );
    tower.position.set(14.8, 3.1, 1.6);
    tower.castShadow = true;
    g.add(tower);

    const towerRoof = createGiwaRoof(5.0, 5.0, 1.7);
    towerRoof.position.set(14.8, 6.2, 1.6);
    g.add(towerRoof);

    // Traditional Joseon Banner Flag swaying in wind
    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8)),
      woodDarkMat,
    );
    pole.position.set(-5.2, 6.4, 1.2);
    g.add(pole);

    const bannerPivot = new THREE.Group();
    bannerPivot.position.set(-5.2, 8.2, 1.2);
    const bannerCloth = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.1, 1.7)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc84b31,
          roughness: 0.7,
          side: THREE.DoubleSide,
        }),
      ),
    );
    bannerCloth.position.set(0.55, -0.8, 0);
    bannerPivot.add(bannerCloth);
    g.add(bannerPivot);
    windSwayObjects.push({ obj: bannerPivot, baseRotZ: 0, phase: 0.5, amp: 0.14 });

    world.add(g);
    createPalaceLantern(-4.2, -39);
    createPalaceLantern(4.2, -39);
  }

  // --- SITE 3: 창덕궁 (CHANGDEOKGUNG - 부용지 & 부용정) ---
  {
    const g = new THREE.Group();
    g.position.set(46, groundHeightAt(46, -16), -16);
    g.rotation.y = -0.45;

    // Square Stone Pond Basin (천원지방: Square Earth)
    const pondBorder = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.4, 0.45, 14.4)),
      graniteMat,
    );
    pondBorder.position.y = 0.18;
    pondBorder.receiveShadow = true;
    g.add(pondBorder);

    const waterMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x2c6f78,
        roughness: 0.14,
        metalness: 0.15,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
      }),
    );
    const pondWater = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(13.2, 13.2)),
      waterMat,
    );
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.y = 0.42;
    pondWater.receiveShadow = true;
    g.add(pondWater);
    waterMeshes.push(pondWater);

    // Round Island in the Center (Heaven)
    const island = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.1, 2.4, 0.55, 24)),
      graniteMat,
    );
    island.position.y = 0.35;
    island.receiveShadow = true;
    g.add(island);

    // Pine tree on the island
    const islandTrunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 1.9, 8)),
      woodDarkMat,
    );
    islandTrunk.position.y = 1.45;
    islandTrunk.rotation.z = 0.12;
    islandTrunk.castShadow = true;
    g.add(islandTrunk);

    const foliageMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2f6845, roughness: 0.85 }),
    );
    const islandCanopy = new THREE.Mesh(
      trackGeo(new THREE.DodecahedronGeometry(1.15, 1)),
      foliageMat,
    );
    islandCanopy.position.set(0.15, 2.5, 0);
    islandCanopy.scale.set(1.25, 0.65, 1.25);
    islandCanopy.castShadow = true;
    g.add(islandCanopy);

    // Buyongjeong Pavilion perched on stone stilts over the pond edge
    const pavGroup = new THREE.Group();
    pavGroup.position.set(0, 0.42, -5.6);

    [
      [-2.2, -1.8],
      [2.2, -1.8],
      [-2.2, 1.8],
      [2.2, 1.8],
    ].forEach(([px, pz]) => {
      const stilt = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 1.1, 10)),
        graniteMat,
      );
      stilt.position.set(px, 0.45, pz);
      pavGroup.add(stilt);

      const pillar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.15, 0.16, 2.5, 10)),
        woodRedMat,
      );
      pillar.position.set(px, 2.15, pz);
      pillar.castShadow = true;
      pavGroup.add(pillar);
    });

    const deck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 0.24, 4.8)),
      woodDarkMat,
    );
    deck.position.y = 0.95;
    deck.castShadow = true;
    pavGroup.add(deck);

    const pavRoof = createGiwaRoof(6.8, 5.8, 1.9);
    pavRoof.position.y = 3.4;
    pavGroup.add(pavRoof);

    g.add(pavGroup);
    world.add(g);
    createPalaceLantern(34, -15);
  }

  // --- SITE 4: 공산성 (GONGSANSEONG - 백제 산성 & 공북루) ---
  {
    const g = new THREE.Group();
    g.position.set(44, groundHeightAt(44, 34), 34);
    g.rotation.y = -0.75;

    // Angled Baekje Ridge Fortress Walls
    [-1, 1].forEach((side) => {
      const wall = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(8.5, 3.2, 2.1)),
        fortressMat,
      );
      wall.position.set(side * 6.8, 1.4, -side * 1.4);
      wall.rotation.y = side * 0.34;
      wall.castShadow = true;
      wall.receiveShadow = true;
      g.add(wall);
    });

    // Gongbukru Gatehouse
    const base = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.4, 2.4, 3.6)),
      fortressMat,
    );
    base.position.y = 1.2;
    base.castShadow = true;
    g.add(base);

    for (let px = -2.2; px <= 2.2; px += 2.2) {
      [-1.1, 1.1].forEach((pz) => {
        const p = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 2.4, 10)),
          woodRedMat,
        );
        p.position.set(px, 3.6, pz);
        p.castShadow = true;
        g.add(p);
      });
    }

    const roof = createGiwaRoof(7.8, 4.8, 1.9);
    roof.position.y = 4.8;
    g.add(roof);

    world.add(g);
    createPalaceLantern(32, 24);
  }

  // --- SITE 5: 미륵사지 (MIREUKSAJI - 6층 화강암 석탑 & 석등) ---
  {
    const g = new THREE.Group();
    g.position.set(-44, groundHeightAt(-44, 34), 34);

    // Temple Stone Platform
    const stylobate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.5, 0.85, 10.5)),
      graniteMat,
    );
    stylobate.position.y = 0.425;
    stylobate.castShadow = true;
    stylobate.receiveShadow = true;
    g.add(stylobate);

    // Multi-tiered Granite Pagoda (6 Stepped Stories mimicking Timber Structure)
    let curY = 0.85;
    for (let tier = 0; tier < 6; tier++) {
      const scale = 1 - tier * 0.125;
      const bodyW = 6.2 * scale;
      const bodyH = 1.55 * (1 - tier * 0.08);

      const core = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(bodyW, bodyH, bodyW)),
        graniteMat,
      );
      core.position.y = curY + bodyH * 0.5;
      core.castShadow = true;
      core.receiveShadow = true;
      g.add(core);

      // Dark recessed central sanctuary portal on tier 0
      if (tier === 0) {
        const niche = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.5, 2.0, 6.32)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.9 })),
        );
        niche.position.y = curY + bodyH * 0.45;
        g.add(niche);
      }

      // Stepped stone roof eave (옥개석)
      const eaveW = bodyW * 1.28;
      const eave = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(eaveW, 0.36, eaveW)),
        graniteMat,
      );
      eave.position.y = curY + bodyH + 0.18;
      eave.castShadow = true;
      g.add(eave);

      const eaveStep = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(eaveW * 0.82, 0.22, eaveW * 0.82)),
        graniteMat,
      );
      eaveStep.position.y = curY + bodyH + 0.45;
      g.add(eaveStep);

      curY += bodyH + 0.54;
    }

    // Finial spire (상륜부)
    const finial = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.45, 1.5, 8)),
      graniteMat,
    );
    finial.position.y = curY + 0.75;
    finial.castShadow = true;
    g.add(finial);

    world.add(g);
    createPalaceLantern(-33, 25);
  }

  // --- SITE 6: 성산일출봉 (SEONGSAN ILCHULBONG - 화산 분화구, 제주 바다, 돌하르방) ---
  {
    const g = new THREE.Group();
    g.position.set(-48, groundHeightAt(-48, -22), -22);

    // Sparkling Jeju Coastal Sea Crescent behind the tuff cone
    const seaGeo = trackGeo(new THREE.CircleGeometry(28, 36));
    const seaMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1b6d8c,
        roughness: 0.16,
        metalness: 0.12,
        clearcoat: 0.95,
      }),
    );
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(-10, -0.35, -10);
    g.add(sea);
    waterMeshes.push(sea);

    // Sculpted Volcanic Tuff Cone Crater (Lathe profile with jagged crown ridges)
    const conePts = [
      new THREE.Vector2(14.5, 0),
      new THREE.Vector2(12.2, 3.8),
      new THREE.Vector2(9.8, 7.6),
      new THREE.Vector2(8.8, 8.9),
      new THREE.Vector2(6.5, 6.2),
      new THREE.Vector2(0.0, 5.2),
    ];
    const coneGeo = trackGeo(new THREE.LatheGeometry(conePts, 36));
    const cPos = coneGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const vx = cPos.getX(i);
      const vy = cPos.getY(i);
      const vz = cPos.getZ(i);
      if (vy > 2.5) {
        const angle = Math.atan2(vz, vx);
        const ridge = Math.sin(angle * 11) * 0.65 + Math.cos(angle * 7) * 0.45;
        cPos.setY(i, vy + ridge * (vy / 9.0));
      }
    }
    coneGeo.computeVertexNormals();

    const tuffCone = new THREE.Mesh(coneGeo, volcanicMat);
    tuffCone.castShadow = true;
    tuffCone.receiveShadow = true;
    g.add(tuffCone);

    // Lush emerald green crater bowl inside
    const craterGrass = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(7.2, 24)),
      craterGrassMat,
    );
    craterGrass.rotation.x = -Math.PI / 2;
    craterGrass.position.y = 5.65;
    g.add(craterGrass);

    // Two Cute Dol Hareubang (Jeju Basalt Stone Guardians) flanking the trail
    const createDolHareubang = (dx: number, dz: number, rotY: number) => {
      const haru = new THREE.Group();
      haru.position.set(dx, 0, dz);
      haru.rotation.y = rotY;

      const pedestal = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.1, 0.3, 1.1)),
        graniteMat,
      );
      pedestal.position.y = 0.15;
      haru.add(pedestal);

      const torso = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.42, 0.5, 1.15, 12)),
        volcanicMat,
      );
      torso.position.y = 0.85;
      torso.castShadow = true;
      haru.add(torso);

      const head = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.38, 14, 12)),
        volcanicMat,
      );
      head.position.y = 1.62;
      head.scale.set(1, 1.1, 0.95);
      head.castShadow = true;
      haru.add(head);

      const hatBrim = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.48, 0.46, 0.14, 14)),
        volcanicMat,
      );
      hatBrim.position.y = 1.92;
      haru.add(hatBrim);

      const nose = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.11, 0.22, 0.14)),
        volcanicMat,
      );
      nose.position.set(0, 1.62, 0.36);
      haru.add(nose);

      g.add(haru);
    };

    createDolHareubang(10.5, 6.2, 0.65);
    createDolHareubang(13.2, 2.5, 0.65);

    world.add(g);
    createPalaceLantern(-33, -14);
  }

  // --- SITE 7: 종묘 (JONGMYO SHRINE - 정전 열주 & 월대) ---
  {
    const g = new THREE.Group();
    g.position.set(30, groundHeightAt(30, -44), -44);
    g.rotation.y = -0.58;

    // Expansive Horizontal Woldae Stone Terrace
    const woldae = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(19.5, 0.65, 9.2)),
      graniteMat,
    );
    woldae.position.y = 0.325;
    woldae.castShadow = true;
    woldae.receiveShadow = true;
    g.add(woldae);

    const steps = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.2, 0.55, 1.6)),
      graniteMat,
    );
    steps.position.set(0, 0.275, 5.1);
    steps.castShadow = true;
    g.add(steps);

    // Long Horizontal Main Shrine Body
    const shrineWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(17.2, 2.8, 3.6)),
      woodDarkMat,
    );
    shrineWall.position.set(0, 2.05, -1.2);
    shrineWall.castShadow = true;
    shrineWall.receiveShadow = true;
    g.add(shrineWall);

    // Rhythmic Row of Vermilion Columns (열주)
    for (let cx = -8.0; cx <= 8.0; cx += 2.0) {
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 2.9, 10)),
        woodRedMat,
      );
      col.position.set(cx, 2.1, 0.9);
      col.castShadow = true;
      g.add(col);
    }

    const shrineRoof = createGiwaRoof(19.4, 5.8, 2.0);
    shrineRoof.position.set(0, 3.55, -0.35);
    g.add(shrineRoof);

    world.add(g);
    createPalaceLantern(22, -35.5);
  }

  // --- SITE 8: 경복궁 (GYEONGBOKGUNG - 경회루 & 연못 돌다리) ---
  {
    const g = new THREE.Group();
    g.position.set(-30, groundHeightAt(-30, -44), -44);
    g.rotation.y = 0.58;

    // Rectangular Granite Banquet Pond
    const pondRim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(15.6, 0.45, 12.2)),
      graniteMat,
    );
    pondRim.position.y = 0.18;
    pondRim.receiveShadow = true;
    g.add(pondRim);

    const pondWater = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(14.4, 11.0)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x296a74,
          roughness: 0.14,
          metalness: 0.15,
          clearcoat: 0.9,
        }),
      ),
    );
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.y = 0.42;
    pondWater.receiveShadow = true;
    g.add(pondWater);
    waterMeshes.push(pondWater);

    // Granite Stone Bridge connecting Courtyard to Gyeonghoeru
    const bridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.42, 4.4)),
      graniteMat,
    );
    bridge.position.set(0, 0.52, 4.4);
    bridge.castShadow = true;
    g.add(bridge);

    // Stone Island Plinth & Lower Stone Pillars of Gyeonghoeru
    const island = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.6, 0.6, 7.2)),
      graniteMat,
    );
    island.position.set(0, 0.52, -0.6);
    island.castShadow = true;
    g.add(island);

    for (let px = -3.8; px <= 3.8; px += 1.9) {
      for (let pz = -3.0; pz <= 1.8; pz += 2.4) {
        const stoneCol = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 1.8, 10)),
          graniteMat,
        );
        stoneCol.position.set(px, 1.65, pz);
        stoneCol.castShadow = true;
        g.add(stoneCol);
      }
    }

    // Upper Wooden Balcony & Red Columns
    const upperDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.4, 0.28, 7.0)),
      woodDarkMat,
    );
    upperDeck.position.set(0, 2.65, -0.6);
    upperDeck.castShadow = true;
    g.add(upperDeck);

    for (let px = -3.8; px <= 3.8; px += 1.9) {
      [-2.8, 1.6].forEach((pz) => {
        const redCol = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.15, 0.16, 2.2, 10)),
          woodRedMat,
        );
        redCol.position.set(px, 3.85, pz);
        redCol.castShadow = true;
        g.add(redCol);
      });
    }

    const dancheongBand = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.8, 0.4, 7.4)),
      dancheongMat,
    );
    dancheongBand.position.set(0, 5.05, -0.6);
    g.add(dancheongBand);

    const gyeongRoof = createGiwaRoof(11.6, 8.8, 2.3);
    gyeongRoof.position.set(0, 5.25, -0.6);
    g.add(gyeongRoof);

    world.add(g);
    createPalaceLantern(-22, -35.5);
  }

  // --- SITE 9: 보신각 (BOSINGAK BELL PAVILION - 2층 누각 & 대종) ---
  {
    const g = new THREE.Group();
    g.position.set(0, groundHeightAt(0, 44), 44);
    g.rotation.y = Math.PI;

    // Granite Stone Platform & Steps
    const base = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 0.85, 9.2)),
      graniteMat,
    );
    base.position.y = 0.425;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    // 1st & 2nd Tier Open Timber Pavilion Columns
    [
      [-3.2, -3.2],
      [0, -3.2],
      [3.2, -3.2],
      [-3.2, 0],
      [3.2, 0],
      [-3.2, 3.2],
      [0, 3.2],
      [3.2, 3.2],
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.19, 0.22, 4.4, 12)),
        woodRedMat,
      );
      col.position.set(px, 3.05, pz);
      col.castShadow = true;
      g.add(col);
    });

    // Monumental Bronze Bosingak Bell suspended inside
    const bellPts = [
      new THREE.Vector2(0.0, 1.35),
      new THREE.Vector2(0.65, 1.3),
      new THREE.Vector2(0.88, 0.85),
      new THREE.Vector2(0.95, 0.2),
      new THREE.Vector2(1.06, 0.0),
      new THREE.Vector2(0.9, 0.0),
    ];
    const bigBell = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(bellPts, 24)),
      bronzeMat,
    );
    bigBell.position.y = 2.05;
    bigBell.castShadow = true;
    g.add(bigBell);

    // Lower & Upper Double-Eave Giwa Roofs
    const lowerRoof = createGiwaRoof(10.6, 10.6, 1.5);
    lowerRoof.position.y = 4.6;
    g.add(lowerRoof);

    const upperBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.2, 1.3, 6.2)),
      dancheongMat,
    );
    upperBody.position.y = 5.95;
    g.add(upperBody);

    const upperRoof = createGiwaRoof(8.6, 8.6, 2.0);
    upperRoof.position.y = 6.55;
    g.add(upperRoof);

    world.add(g);
    createPalaceLantern(-3.6, 36.5);
    createPalaceLantern(3.6, 36.5);
  }

  // --- SITE 10: 남한산성 (NAMHANSANSEONG - 수어장대 2층 누각 & 산성 성벽) ---
  {
    const g = new THREE.Group();
    g.position.set(48, groundHeightAt(48, 12), 12);
    g.rotation.y = -1.32;

    // Elevated Mountain Ridge Stone Plinth
    const ridgeBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(13.8, 0.9, 9.6)),
      fortressMat,
    );
    ridgeBase.position.y = 0.45;
    ridgeBase.castShadow = true;
    ridgeBase.receiveShadow = true;
    g.add(ridgeBase);

    // Sweeping Fortress Wall Wings & Crenellations (여장)
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(7.2, 2.4, 1.8)),
        fortressMat,
      );
      wing.position.set(side * 8.6, 1.2, 1.2);
      wing.rotation.y = side * 0.35;
      wing.castShadow = true;
      wing.receiveShadow = true;
      g.add(wing);

      for (let m = -2.4; m <= 2.4; m += 1.6) {
        const merlon = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.0, 0.55, 0.4)),
          fortressMat,
        );
        merlon.position.set(side * 8.6 + m, 2.65, 1.9);
        merlon.rotation.y = side * 0.35;
        g.add(merlon);
      }
    });

    // Two-Tier Sujangdae Command Pavilion (수어장대)
    for (let px = -3.6; px <= 3.6; px += 2.4) {
      [-2.2, 2.2].forEach((pz) => {
        const col = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.17, 0.2, 2.7, 10)),
          woodRedMat,
        );
        col.position.set(px, 2.25, pz);
        col.castShadow = true;
        g.add(col);
      });
    }

    const lowerBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.0, 2.3, 4.0)),
      latticeMat,
    );
    lowerBody.position.y = 2.05;
    lowerBody.castShadow = true;
    g.add(lowerBody);

    const lowerRoof = createGiwaRoof(10.6, 6.8, 1.5);
    lowerRoof.position.y = 3.55;
    g.add(lowerRoof);

    const upperBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 1.5, 3.2)),
      dancheongMat,
    );
    upperBody.position.y = 5.1;
    upperBody.castShadow = true;
    g.add(upperBody);

    const upperRoof = createGiwaRoof(8.4, 5.4, 1.9);
    upperRoof.position.y = 5.75;
    g.add(upperRoof);

    world.add(g);
    createPalaceLantern(35.5, 8.5);
  }

  // --- SITE 11: 북한산성 (BUKHANSANSEONG - 백운대 암봉 & 대서문) ---
  {
    const g = new THREE.Group();
    g.position.set(-48, groundHeightAt(-48, 10), 10);
    g.rotation.y = 1.35;

    // Dramatic Sculpted Bukhansan Granite Mountain Peaks (백운대 · 인수봉 · 만경대)
    const peakMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbab6ae,
        roughness: 0.88,
        metalness: 0.04,
      }),
    );
    const peaks: [number, number, number, number, number][] = [
      [0, -4.8, 5.4, 11.5, 7],
      [-5.2, -4.0, 4.2, 8.4, 6],
      [5.5, -3.6, 4.0, 7.6, 6],
    ];
    peaks.forEach(([px, pz, rad, h, seg]) => {
      const peak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(rad, h, seg)), peakMat);
      peak.position.set(px, h * 0.45, pz);
      peak.castShadow = true;
      peak.receiveShadow = true;
      g.add(peak);
    });

    // Daeseomun Stone Archway Gatehouse in Front of Peaks
    [-2.4, 2.4].forEach((gx) => {
      const pier = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.4, 3.4, 2.8)),
        fortressMat,
      );
      pier.position.set(gx, 1.7, 2.6);
      pier.castShadow = true;
      g.add(pier);
    });

    const lintelWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.4, 1.3, 2.8)),
      fortressMat,
    );
    lintelWall.position.set(0, 3.2, 2.6);
    lintelWall.castShadow = true;
    g.add(lintelWall);

    const gateHouse = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.2, 2.0, 2.8)),
      woodRedMat,
    );
    gateHouse.position.set(0, 4.85, 2.6);
    gateHouse.castShadow = true;
    g.add(gateHouse);

    const gateRoof = createGiwaRoof(8.6, 4.6, 1.9);
    gateRoof.position.set(0, 5.85, 2.6);
    g.add(gateRoof);

    // Side Ridge Walls
    [-1, 1].forEach((side) => {
      const sideWall = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.8, 2.6, 1.8)),
        fortressMat,
      );
      sideWall.position.set(side * 6.2, 1.3, 2.2);
      sideWall.rotation.y = side * -0.28;
      sideWall.castShadow = true;
      g.add(sideWall);
    });

    world.add(g);
    createPalaceLantern(-35.5, 7.2);
  }

  // --- SITE 12: 한국민속촌 (KOREAN FOLK VILLAGE - 초가집, 장독대 & 물레방아) ---
  {
    const g = new THREE.Group();
    g.position.set(-24, groundHeightAt(-24, 46), 46);
    g.rotation.y = 2.68;

    const thatchMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc9a359,
        roughness: 0.92,
        metalness: 0.0,
      }),
    );
    const clayWallMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8cbb2,
        roughness: 0.88,
        metalness: 0.0,
      }),
    );
    const onggiMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x422618,
        roughness: 0.25,
        metalness: 0.14,
      }),
    );

    // Chogajip Traditional Thatched Cottage (초가집)
    const houseBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.2, 0.45, 4.4)),
      graniteMat,
    );
    houseBase.position.set(-1.5, 0.225, -1.2);
    houseBase.receiveShadow = true;
    g.add(houseBase);

    const houseWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.6, 2.2, 3.8)),
      clayWallMat,
    );
    houseWall.position.set(-1.5, 1.55, -1.2);
    houseWall.castShadow = true;
    g.add(houseWall);

    // Timber Porch Columns & Lattice Front
    [-4.4, -2.5, -0.5, 1.4].forEach((cx) => {
      const post = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 2.2, 8)),
        woodDarkMat,
      );
      post.position.set(cx, 1.55, 0.85);
      post.castShadow = true;
      g.add(post);
    });

    // Warm Golden Rounded Straw-Thatched Roof (초가지붕)
    const thatchRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(5.1, 2.4, 16)),
      thatchMat,
    );
    thatchRoof.scale.set(1.12, 1, 0.78);
    thatchRoof.position.set(-1.5, 3.7, -1.2);
    thatchRoof.castShadow = true;
    g.add(thatchRoof);

    // Jangdokdae Stone Terrace with Glazed Clay Onggi Jars (장독대)
    const jarTerrace = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.8, 0.36, 2.4)),
      graniteMat,
    );
    jarTerrace.position.set(4.5, 0.18, -0.6);
    jarTerrace.receiveShadow = true;
    g.add(jarTerrace);

    const jarCoords: [number, number, number][] = [
      [3.5, -1.1, 1.0],
      [4.5, -1.1, 1.15],
      [5.5, -1.0, 0.9],
      [3.9, -0.1, 0.85],
      [5.0, -0.1, 1.05],
    ];
    jarCoords.forEach(([jx, jz, sc]) => {
      const jar = new THREE.Mesh(
        trackGeo(
          new THREE.LatheGeometry(
            [
              new THREE.Vector2(0, 0),
              new THREE.Vector2(0.22 * sc, 0.06 * sc),
              new THREE.Vector2(0.3 * sc, 0.34 * sc),
              new THREE.Vector2(0.22 * sc, 0.62 * sc),
              new THREE.Vector2(0.25 * sc, 0.68 * sc),
            ],
            14,
          ),
        ),
        onggiMat,
      );
      jar.position.set(jx, 0.36, jz);
      jar.castShadow = true;
      g.add(jar);
    });

    // Wooden Watermill & Brook Beside the Cottage (물레방아)
    const stream = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(3.2, 10.5)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x2c6f78,
          roughness: 0.15,
          clearcoat: 0.9,
        }),
      ),
    );
    stream.rotation.x = -Math.PI / 2;
    stream.position.set(7.4, 0.04, 0.5);
    g.add(stream);
    waterMeshes.push(stream);

    const wheel = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.45, 0.14, 8, 20)),
      woodDarkMat,
    );
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(6.5, 1.65, 1.0);
    wheel.castShadow = true;
    g.add(wheel);

    world.add(g);
    createPalaceLantern(-17.2, 37.5);
  }

  // --- 3. INSPECTABLE CULTURAL ARTIFACT PEDESTALS (ONE PER SITE) ---
  HERITAGE_SITES.forEach((site, idx) => {
    const [ax, az] = site.artifactPos;
    const ay = groundHeightAt(ax, az);

    const pedGroup = new THREE.Group();
    pedGroup.position.set(ax, ay, az);

    // Carved Stone Pedestal
    const pedBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.75, 0.9, 0.28, 12)),
      graniteMat,
    );
    pedBase.position.y = 0.14;
    pedBase.castShadow = true;
    pedBase.receiveShadow = true;
    pedGroup.add(pedBase);

    const pedCol = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 0.95, 12)),
      graniteMat,
    );
    pedCol.position.y = 0.75;
    pedCol.castShadow = true;
    pedGroup.add(pedCol);

    const pedTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.15, 0.16, 1.15)),
      graniteMat,
    );
    pedTop.position.y = 1.28;
    pedTop.castShadow = true;
    pedGroup.add(pedTop);

    // Luminous Ground Selection Ring
    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(site.accentColor),
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      }),
    );
    const ringMesh = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(1.1, 1.35, 32)),
      ringMat,
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.05;
    pedGroup.add(ringMesh);

    // Unique 3D Cultural Relic atop each Pedestal
    const relicGroup = new THREE.Group();
    relicGroup.position.y = 1.72;

    if (site.id === 'deoksugung') {
      // Deoksugung: Royal Golden Seal (어보) with Turtle/Dragon Handle
      const sealBase = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.48, 0.18, 0.48)),
        goldMat,
      );
      const sealKnob = new THREE.Mesh(
        trackGeo(new THREE.TorusKnotGeometry(0.14, 0.045, 40, 8)),
        goldMat,
      );
      sealKnob.position.y = 0.22;
      relicGroup.add(sealBase, sealKnob);
    } else if (site.id === 'hwaseong') {
      // Suwon Hwaseong: Geojunggi Pulley Frame & Uigwe Scroll
      const frame = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.38, 0.72, 4)),
        woodRedMat,
      );
      const wheel = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.16, 0.035, 8, 20)),
        goldMat,
      );
      wheel.position.y = 0.12;
      relicGroup.add(frame, wheel);
    } else if (site.id === 'changdeokgung') {
      // Changdeokgung: Angbuilgu Hemispherical Sundial
      const bowl = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.34, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)),
        bronzeMat,
      );
      bowl.position.y = 0.14;
      const gnomon = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.03, 0.34, 8)),
        goldMat,
      );
      gnomon.rotation.x = 0.5;
      gnomon.position.y = 0.08;
      relicGroup.add(bowl, gnomon);
    } else if (site.id === 'jongmyo') {
      // Jongmyo: Pyeongjong Bronze Ritual Bell Rack (종묘제례악 편종)
      const rackBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.76, 0.06, 0.08)),
        woodRedMat,
      );
      rackBar.position.y = 0.34;
      relicGroup.add(rackBar);
      [-0.24, 0, 0.24].forEach((bx) => {
        const bell = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.065, 0.09, 0.26, 12)),
          goldMat,
        );
        bell.position.set(bx, 0.15, 0);
        relicGroup.add(bell);
      });
    } else if (site.id === 'gyeongbokgung') {
      // Gyeongbokgung: Joseon Celestial Star Chart & Armillary Sphere
      const ring1 = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.32, 0.03, 8, 24)),
        goldMat,
      );
      const ring2 = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.24, 0.025, 8, 24)),
        bronzeMat,
      );
      ring2.rotation.y = Math.PI / 2;
      const globe = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.11, 14, 14)),
        goldMat,
      );
      relicGroup.add(ring1, ring2, globe);
    } else if (site.id === 'bosingak') {
      // Bosingak: Miniature Bronze Joseon Bell
      const miniBell = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 0.52, 16)),
        bronzeMat,
      );
      const bellTop = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.08, 0.028, 8, 16)),
        goldMat,
      );
      bellTop.position.y = 0.29;
      relicGroup.add(miniBell, bellTop);
    } else if (site.id === 'namhansanseong') {
      // Namhansanseong: Joseon Bronze Fortress Cannon (천자총통)
      const barrel = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.09, 0.14, 0.78, 12)),
        bronzeMat,
      );
      barrel.rotation.z = Math.PI / 2.6;
      barrel.position.y = 0.12;
      const carriage = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.46, 0.14, 0.28)),
        woodRedMat,
      );
      carriage.position.y = -0.1;
      relicGroup.add(barrel, carriage);
    } else if (site.id === 'bukhansanseong') {
      // Bukhansanseong: King Jinheung Stone Boundary Stele (진흥왕 순수비)
      const steleBase = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.44, 0.14, 0.3)),
        graniteMat,
      );
      steleBase.position.y = -0.18;
      const steleSlab = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.32, 0.64, 0.14)),
        graniteMat,
      );
      steleSlab.position.y = 0.18;
      relicGroup.add(steleBase, steleSlab);
    } else if (site.id === 'folkvillage') {
      // Korean Folk Village: Traditional Glazed Clay Onggi Jar & Lid
      const jar = new THREE.Mesh(
        trackGeo(
          new THREE.LatheGeometry(
            [
              new THREE.Vector2(0, 0),
              new THREE.Vector2(0.18, 0.05),
              new THREE.Vector2(0.28, 0.28),
              new THREE.Vector2(0.2, 0.52),
              new THREE.Vector2(0.23, 0.58),
            ],
            16,
          ),
        ),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x5c3420,
            roughness: 0.24,
            metalness: 0.15,
          }),
        ),
      );
      jar.position.y = -0.22;
      const lid = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 16)),
        bronzeMat,
      );
      lid.position.y = 0.38;
      relicGroup.add(jar, lid);
    } else if (site.id === 'gongsanseong') {
      // Gongsanseong: Baekje Gilt-Bronze Incense Burner (백제금동대향로)
      const bowl = new THREE.Mesh(
        trackGeo(new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.22, 0.05),
            new THREE.Vector2(0.07, 0.22),
            new THREE.Vector2(0.26, 0.42),
            new THREE.Vector2(0.18, 0.65),
            new THREE.Vector2(0.03, 0.85),
          ],
          18,
        )),
        goldMat,
      );
      bowl.position.y = -0.3;
      const phoenix = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.1, 0)),
        goldMat,
      );
      phoenix.position.y = 0.62;
      relicGroup.add(bowl, phoenix);
    } else if (site.id === 'mireuksaji') {
      // Mireuksaji: Golden Sarira Reliquary Bottle
      const vase = new THREE.Mesh(
        trackGeo(
          new THREE.LatheGeometry(
            [
              new THREE.Vector2(0, 0),
              new THREE.Vector2(0.18, 0.06),
              new THREE.Vector2(0.24, 0.3),
              new THREE.Vector2(0.09, 0.55),
              new THREE.Vector2(0.12, 0.68),
              new THREE.Vector2(0, 0.72),
            ],
            20,
          ),
        ),
        goldMat,
      );
      vase.position.y = -0.28;
      relicGroup.add(vase);
    } else {
      // Seongsan: Jeju Basalt Crown & Sun Crystal
      const crystal = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.32, 0)),
        trackMat(
          new THREE.MeshPhysicalMaterial({
            color: 0x5dc4e8,
            roughness: 0.12,
            metalness: 0.1,
            clearcoat: 1.0,
          }),
        ),
      );
      const ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.4, 0.04, 8, 24)),
        goldMat,
      );
      ring.rotation.x = Math.PI / 3;
      relicGroup.add(crystal, ring);
    }

    pedGroup.add(relicGroup);

    // Invisible generous raycast hitbox for effortless clicking
    const hitMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 2.7, 12)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false })),
    );
    hitMesh.position.y = 1.35;
    hitMesh.layers.enable(1);
    hitMesh.userData = { type: 'artifact', siteId: site.id };
    pedGroup.add(hitMesh);

    world.add(pedGroup);
    artifactTargets.push({
      siteId: site.id,
      hitMesh,
      relicGroup,
      ringMesh,
      worldPos: new THREE.Vector3(ax, ay, az),
    });
  });

  // --- 4. CENTRAL HERITAGE PORTAL RING (FAST-TRAVEL GATEWAYS) ---
  // Place 5 luminous Dancheong portal arches around the Deoksugung outer ring pointing toward each site
  HERITAGE_SITES.filter((s) => s.id !== 'deoksugung').forEach((site) => {
    const dir = new THREE.Vector2(site.position[0], site.position[1]).normalize();
    const px = dir.x * 15.5;
    const pz = dir.y * 15.5;
    const py = groundHeightAt(px, pz);

    const pGroup = new THREE.Group();
    pGroup.position.set(px, py, pz);
    pGroup.lookAt(site.position[0], py, site.position[1]);

    const pColor = new THREE.Color(site.accentColor);
    const frameMat = woodRedMat;
    const glowRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: pColor,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      }),
    );

    const leftPost = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 2.5, 10)),
      frameMat,
    );
    leftPost.position.set(-0.95, 1.25, 0);
    leftPost.castShadow = true;
    pGroup.add(leftPost);

    const rightPost = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 2.5, 10)),
      frameMat,
    );
    rightPost.position.set(0.95, 1.25, 0);
    rightPost.castShadow = true;
    pGroup.add(rightPost);

    const lintel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.5, 0.24, 0.26)),
      dancheongMat,
    );
    lintel.position.set(0, 2.55, 0);
    pGroup.add(lintel);

    const ringMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.75, 0.06, 10, 28)),
      glowRingMat,
    );
    ringMesh.position.set(0, 1.35, 0);
    pGroup.add(ringMesh);

    const hitMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.2, 2.7, 1.0)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false })),
    );
    hitMesh.position.set(0, 1.35, 0);
    hitMesh.layers.enable(1);
    hitMesh.userData = { type: 'portal', siteId: site.id };
    pGroup.add(hitMesh);

    world.add(pGroup);
    portalTargets.push({
      siteId: site.id,
      group: pGroup,
      hitMesh,
      ringMesh,
      worldPos: new THREE.Vector3(px, py, pz),
    });
  });

  // --- 5. INSTANCED CHERRY BLOSSOM TREES & KOREAN PINE GROVES ---
  const blossomCoords: [number, number][] = [
    [-14, 10],
    [14, 10],
    [-18, -4],
    [18, -4],
    [-12, -26],
    [12, -26],
    [26, -24],
    [32, -2],
    [28, 16],
    [-26, 18],
    [-34, 8],
    [-24, -18],
    [54, -8],
    [59, 24],
    [-59, 23],
    [18, -42],
    [-18, -42],
    [54, -26],
    [-11, 52],
    [22, 42],
  ];

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.36, 3.0, 9));
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(2.15, 1));
  const sakuraMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffc6d6,
      roughness: 0.78,
      metalness: 0.0,
    }),
  );

  const trunkInst = new THREE.InstancedMesh(trunkGeo, woodDarkMat, blossomCoords.length);
  const crownInst = new THREE.InstancedMesh(crownGeo, sakuraMat, blossomCoords.length);
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const cTint = new THREE.Color();

  blossomCoords.forEach(([tx, tz], i) => {
    const ty = groundHeightAt(tx, tz);
    const s = 0.88 + ((i * 37) % 30) / 100;

    dummy.position.set(tx, ty + 1.4 * s, tz);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 3.4 * s, tz);
    dummy.scale.set(s * 1.22, s * 0.88, s * 1.22);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);

    cTint.setHSL(0.95 + (i % 3) * 0.015, 0.65, 0.84 + (i % 4) * 0.025);
    crownInst.setColorAt(i, cTint);
  });
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  world.add(trunkInst, crownInst);

  // Outer Korean Pine Perimeter Forest (48 trees framing the horizon naturally)
  const pineCount = 48;
  const pineTrunkInst = new THREE.InstancedMesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.42, 4.2, 8)),
    woodDarkMat,
    pineCount,
  );
  const pineLeafInst = new THREE.InstancedMesh(
    trackGeo(new THREE.ConeGeometry(2.3, 5.2, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x2c563a, roughness: 0.88 })),
    pineCount,
  );
  pineTrunkInst.castShadow = true;
  pineLeafInst.castShadow = true;

  for (let i = 0; i < pineCount; i++) {
    const angle = (i / pineCount) * Math.PI * 2 + (i % 2) * 0.08;
    const rad = 69 + (i % 5) * 4.5;
    const px = Math.cos(angle) * rad;
    const pz = Math.sin(angle) * rad;
    const py = groundHeightAt(px, pz);
    const s = 0.9 + (i % 4) * 0.14;

    dummy.position.set(px, py + 2.0 * s, pz);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pineTrunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, py + 4.8 * s, pz);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pineLeafInst.setMatrixAt(i, dummy.matrix);

    cTint.setHSL(0.38, 0.34, 0.24 + (i % 3) * 0.04);
    pineLeafInst.setColorAt(i, cTint);
  }
  pineTrunkInst.computeBoundingSphere();
  pineLeafInst.computeBoundingSphere();
  world.add(pineTrunkInst, pineLeafInst);

  // --- 6. CLICK-TO-WALK DESTINATION INDICATOR ---
  const walkIndicator = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.38, 0.56, 28)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6b85c,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      }),
    ),
  );
  walkIndicator.rotation.x = -Math.PI / 2;
  walkIndicator.visible = false;
  world.add(walkIndicator);

  return {
    group: world,
    artifactTargets,
    portalTargets,
    groundMesh,
    walkIndicator,
    windSwayObjects,
    waterMeshes,
    lanternEmissiveMats,
    groundHeightAt,
    isStoneSurfaceAt,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
