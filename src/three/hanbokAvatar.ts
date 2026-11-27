import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface HanbokAvatarController {
  group: THREE.Group;
  update: (delta: number, elapsed: number, speedRatio: number, isInspecting: boolean) => void;
  setFootstepCallback: (cb: () => void) => void;
  dispose: () => void;
}

export function createHanbokAvatar(textures: ProceduralTextureSet): HanbokAvatarController {
  const root = new THREE.Group();
  root.name = 'HanbokAvatar';

  const disposables: { dispose: () => void }[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Materials with calibrated PBR contrast
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffdfc4,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );
  const blushMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4989c,
      roughness: 0.85,
      metalness: 0.0,
    }),
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e1a1c,
      roughness: 0.48,
      metalness: 0.05,
    }),
  );
  const eyeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181517,
      roughness: 0.18,
      metalness: 0.1,
    }),
  );
  const jeogoriMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf6efe4,
      roughness: 0.58,
      metalness: 0.0,
      sheen: 0.75,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(0xfff8f0),
    }),
  );
  const dongjeongMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.65,
      metalness: 0.0,
    }),
  );
  const chimaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.hanbokSkirt,
      roughness: 0.52,
      metalness: 0.02,
      sheen: 0.85,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color(0xffb5b5),
      side: THREE.DoubleSide,
    }),
  );
  const saekdongMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.saekdong,
      roughness: 0.55,
      metalness: 0.0,
    }),
  );
  const ribbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc83e3b,
      roughness: 0.42,
      metalness: 0.05,
      sheen: 0.9,
    }),
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6b85c,
      roughness: 0.22,
      metalness: 0.88,
    }),
  );
  const jadeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x5ab89a,
      roughness: 0.18,
      metalness: 0.05,
      clearcoat: 0.9,
    }),
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2e6f68,
      roughness: 0.45,
      metalness: 0.05,
    }),
  );

  // Soft Ground Contact Shadow (grounded at y = 0.015)
  const contactShadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.35, 1.35)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
      }),
    ),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  // Body Root for step bounce and gentle lean
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  // --- LEGS & TRADITIONAL KKOTSHIN SHOES ---
  const createLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.14, 0.56, 0);

    const legCyl = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.075, 0.068, 0.46, 14)),
      dongjeongMat, // white Beoseon socks
    );
    legCyl.position.y = -0.23;
    legCyl.castShadow = true;
    legPivot.add(legCyl);

    // Kkotshin shoe (curved boat silhouette)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.49, 0.04);

    const sole = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.068, 0.12, 6, 12)),
      shoeMat,
    );
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1, 1, 0.72);
    sole.castShadow = true;
    shoeGroup.add(sole);

    const toeTip = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.048, 0.09, 10)),
      goldMat,
    );
    toeTip.rotation.x = Math.PI * 0.34;
    toeTip.position.set(0, 0.032, 0.11);
    shoeGroup.add(toeTip);

    legPivot.add(shoeGroup);
    return legPivot;
  };

  const leftLegPivot = createLeg(-1);
  const rightLegPivot = createLeg(1);
  bodyRoot.add(leftLegPivot, rightLegPivot);

  // --- CHIMA (BELL SKIRT) ---
  const skirtPoints = [
    new THREE.Vector2(0.18, 0.88),
    new THREE.Vector2(0.24, 0.78),
    new THREE.Vector2(0.36, 0.52),
    new THREE.Vector2(0.47, 0.24),
    new THREE.Vector2(0.51, 0.14),
    new THREE.Vector2(0.49, 0.12),
  ];
  const skirtGeo = trackGeo(new THREE.LatheGeometry(skirtPoints, 28));
  const skirtMesh = new THREE.Mesh(skirtGeo, chimaMat);
  skirtMesh.castShadow = true;
  skirtMesh.receiveShadow = true;
  bodyRoot.add(skirtMesh);

  // Chest Band (Chima malgi)
  const chestBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.195, 0.205, 0.12, 24)),
    ribbonMat,
  );
  chestBand.position.y = 0.92;
  chestBand.castShadow = true;
  bodyRoot.add(chestBand);

  // --- TORSO & JEOGORI ---
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.92;
  bodyRoot.add(torsoPivot);

  const jeogoriBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.175, 0.21, 0.34, 24)),
    jeogoriMat,
  );
  jeogoriBody.position.y = 0.15;
  jeogoriBody.castShadow = true;
  jeogoriBody.receiveShadow = true;
  torsoPivot.add(jeogoriBody);

  // Crisp White Dongjeong Collar (V-neck wrap)
  const collarLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.055, 0.21, 0.04)),
    dongjeongMat,
  );
  collarLeft.position.set(-0.045, 0.23, 0.165);
  collarLeft.rotation.z = -0.34;
  collarLeft.rotation.x = -0.14;
  torsoPivot.add(collarLeft);

  const collarRight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.055, 0.21, 0.04)),
    dongjeongMat,
  );
  collarRight.position.set(0.045, 0.23, 0.165);
  collarRight.rotation.z = 0.34;
  collarRight.rotation.x = -0.14;
  torsoPivot.add(collarRight);

  // Otgoreum (Flowing silk breast ribbon)
  const ribbonKnot = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.045, 12, 12)),
    ribbonMat,
  );
  ribbonKnot.position.set(0.06, 0.14, 0.195);
  ribbonKnot.scale.set(1.2, 0.85, 0.7);
  torsoPivot.add(ribbonKnot);

  const ribbonTailPivot = new THREE.Group();
  ribbonTailPivot.position.set(0.07, 0.13, 0.205);
  const ribbonTailLong = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.055, 0.34, 0.015)),
    ribbonMat,
  );
  ribbonTailLong.position.set(0.02, -0.17, 0);
  ribbonTailLong.rotation.z = 0.08;
  ribbonTailLong.castShadow = true;
  ribbonTailPivot.add(ribbonTailLong);

  const ribbonTailShort = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.045, 0.22, 0.015)),
    ribbonMat,
  );
  ribbonTailShort.position.set(-0.025, -0.11, 0.01);
  ribbonTailShort.rotation.z = -0.12;
  ribbonTailPivot.add(ribbonTailShort);
  torsoPivot.add(ribbonTailPivot);

  // --- ARTICULATED ARMS WITH BAEKRAESAEKDONG SLEEVES ---
  const createArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.22, 0.28, 0);

    // Upper sleeve (Jeogori pastel)
    const upperSleeve = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.072, 0.095, 0.21, 16)),
      jeogoriMat,
    );
    upperSleeve.position.y = -0.09;
    upperSleeve.castShadow = true;
    armPivot.add(upperSleeve);

    // Colorful Saekdong lower sleeve
    const lowerSleeve = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.095, 0.105, 0.16, 16)),
      saekdongMat,
    );
    lowerSleeve.position.y = -0.25;
    lowerSleeve.castShadow = true;
    armPivot.add(lowerSleeve);

    // Crisp white cuff
    const cuff = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.106, 0.106, 0.03, 16)),
      dongjeongMat,
    );
    cuff.position.y = -0.33;
    armPivot.add(cuff);

    // Cute round hand
    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.055, 14, 14)),
      skinMat,
    );
    hand.position.y = -0.37;
    hand.castShadow = true;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArmPivot = createArm(-1);
  const rightArmPivot = createArm(1);
  leftArmPivot.rotation.z = 0.16;
  rightArmPivot.rotation.z = -0.16;
  torsoPivot.add(leftArmPivot, rightArmPivot);

  // --- CUTE HEAD, HAIR & FLORAL JOKDURI / DAENGGI ---
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.35;
  torsoPivot.add(headPivot);

  // Neck
  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 14)),
    skinMat,
  );
  neck.position.y = 0.03;
  headPivot.add(neck);

  // Chubby cute head
  const headMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, 28, 24)),
    skinMat,
  );
  headMesh.position.y = 0.26;
  headMesh.scale.set(1.04, 0.96, 0.98);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Hair cap
  const hairCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.25, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hairMat,
  );
  hairCap.position.y = 0.275;
  hairCap.rotation.x = -0.22;
  hairCap.castShadow = true;
  headPivot.add(hairCap);

  // Front hair bangs (two curved side-parted sweeps)
  [-1, 1].forEach((side) => {
    const bang = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 16, 14)),
      hairMat,
    );
    bang.position.set(side * 0.115, 0.35, 0.145);
    bang.scale.set(0.9, 0.72, 0.62);
    bang.rotation.z = side * -0.45;
    headPivot.add(bang);
  });

  // Low braided chignon bun at back + dangling Daenggi ribbon
  const bun = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.11, 16, 16)),
    hairMat,
  );
  bun.position.set(0, 0.22, -0.23);
  bun.castShadow = true;
  headPivot.add(bun);

  const daenggiPivot = new THREE.Group();
  daenggiPivot.position.set(0, 0.2, -0.26);
  const daenggiRibbon = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.055, 0.28, 0.018)),
    ribbonMat,
  );
  daenggiRibbon.position.y = -0.14;
  daenggiPivot.add(daenggiRibbon);
  const daenggiTip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.058, 0.03, 0.02)),
    goldMat,
  );
  daenggiTip.position.y = -0.27;
  daenggiPivot.add(daenggiTip);
  headPivot.add(daenggiPivot);

  // Jokduri Royal Crown Ornament on top
  const jokduriBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.072, 0.058, 0.085, 12)),
    hairMat,
  );
  jokduriBase.position.set(0, 0.51, 0.02);
  jokduriBase.castShadow = true;
  headPivot.add(jokduriBase);

  const jokduriJade = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.036, 0)),
    jadeMat,
  );
  jokduriJade.position.set(0, 0.525, 0.085);
  headPivot.add(jokduriJade);

  const jokduriGoldRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.068, 0.012, 8, 20)),
    goldMat,
  );
  jokduriGoldRing.rotation.x = Math.PI / 2;
  jokduriGoldRing.position.set(0, 0.49, 0.02);
  headPivot.add(jokduriGoldRing);

  // Expressive Eyes & Rosy Cheeks
  const eyes: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.028, 12, 12)),
      eyeMat,
    );
    eye.position.set(side * 0.088, 0.26, 0.218);
    eye.scale.set(0.95, 1.18, 0.6);
    headPivot.add(eye);
    eyes.push(eye);

    // Eye catchlight sparkle
    const highlight = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.009, 8, 8)),
      dongjeongMat,
    );
    highlight.position.set(side * 0.088 + 0.008, 0.272, 0.233);
    headPivot.add(highlight);

    // Rosy cheek
    const cheek = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.036, 12, 12)),
      blushMat,
    );
    cheek.position.set(side * 0.135, 0.215, 0.195);
    cheek.scale.set(1.1, 0.65, 0.45);
    headPivot.add(cheek);
  });

  // Gentle smile arc
  const smile = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.032, 0.007, 8, 16, Math.PI * 0.75)),
    ribbonMat,
  );
  smile.position.set(0, 0.205, 0.228);
  smile.rotation.z = Math.PI * 1.125;
  headPivot.add(smile);

  // Animation state
  let walkCycle = 0;
  let walkBlend = 0;
  let inspectBlend = 0;
  let lastSinSign = 1;
  let blinkTimer = 2.6;
  let onFootstep: (() => void) | null = null;

  return {
    group: root,
    setFootstepCallback: (cb: () => void) => {
      onFootstep = cb;
    },
    update: (delta: number, elapsed: number, speedRatio: number, isInspecting: boolean) => {
      const clampedSpeed = THREE.MathUtils.clamp(speedRatio, 0, 1.4);
      const targetWalk = clampedSpeed > 0.05 ? 1 : 0;

      walkBlend = THREE.MathUtils.damp(walkBlend, targetWalk, 10, delta);
      inspectBlend = THREE.MathUtils.damp(inspectBlend, isInspecting ? 1 : 0, 7, delta);

      if (walkBlend > 0.02) {
        walkCycle += delta * (6.8 + clampedSpeed * 2.4);
        const s = Math.sin(walkCycle);
        const sign = s >= 0 ? 1 : -1;
        if (sign !== lastSinSign && clampedSpeed > 0.15) {
          lastSinSign = sign;
          onFootstep?.();
        }
      }

      const swing = Math.sin(walkCycle) * walkBlend;
      const bounce = Math.abs(Math.sin(walkCycle)) * 0.065 * walkBlend;
      const breath = Math.sin(elapsed * 2.2) * 0.012;

      // Vertical step bounce & subtle forward lean while walking
      bodyRoot.position.y = bounce + breath;
      bodyRoot.rotation.x = 0.06 * walkBlend + 0.14 * inspectBlend;

      // Natural leg stride
      leftLegPivot.rotation.x = swing * 0.56;
      rightLegPivot.rotation.x = -swing * 0.56;

      // Natural opposite arm swing + inspection gesture
      const inspectArmRaise = -0.58 * inspectBlend;
      leftArmPivot.rotation.x = -swing * 0.65 * (1 - inspectBlend * 0.5);
      rightArmPivot.rotation.x =
        swing * 0.65 * (1 - inspectBlend) + inspectArmRaise;
      leftArmPivot.rotation.z = 0.16 + Math.sin(elapsed * 1.8) * 0.025;
      rightArmPivot.rotation.z = -0.16 - Math.sin(elapsed * 1.8) * 0.025;

      // Subtle torso twist & Chima skirt sway
      torsoPivot.rotation.y = swing * 0.11;
      skirtMesh.rotation.z = Math.cos(walkCycle) * 0.045 * walkBlend;
      skirtMesh.rotation.x = -0.03 * walkBlend;

      // Flowing ribbons in gentle wind + stride
      const windFlutter = Math.sin(elapsed * 3.4) * 0.06 + Math.sin(elapsed * 5.7) * 0.03;
      ribbonTailPivot.rotation.x = -0.12 - 0.18 * walkBlend + windFlutter;
      ribbonTailPivot.rotation.z = Math.sin(elapsed * 2.9) * 0.08;
      daenggiPivot.rotation.x = 0.1 + 0.25 * walkBlend + windFlutter * 1.3;
      daenggiPivot.rotation.z = -swing * 0.08 + Math.cos(elapsed * 2.4) * 0.05;

      // Head curiosity nod/tilt when inspecting artifact
      headPivot.rotation.x = 0.12 * inspectBlend + Math.sin(elapsed * 1.5) * 0.025;
      headPivot.rotation.z = Math.sin(elapsed * 1.1) * 0.04 * inspectBlend;
      headPivot.rotation.y = Math.sin(elapsed * 0.9) * 0.08 * (1 - walkBlend);

      // Periodic cute blink
      blinkTimer -= delta;
      if (blinkTimer <= 0) {
        blinkTimer = 2.8 + Math.random() * 2.5;
      }
      const isBlinking = blinkTimer < 0.12;
      const eyeScaleY = isBlinking ? 0.12 : 1.18;
      eyes.forEach((e) => {
        e.scale.y = eyeScaleY;
      });
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
