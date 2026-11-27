import * as THREE from 'three';

export interface ProceduralTextureSet {
  courtyardStone: THREE.CanvasTexture;
  fortressStone: THREE.CanvasTexture;
  giwaRoof: THREE.CanvasTexture;
  dancheong: THREE.CanvasTexture;
  latticeDoor: THREE.CanvasTexture;
  hanbokSkirt: THREE.CanvasTexture;
  saekdong: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  volcanic: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  cherryPetal: THREE.CanvasTexture;
  sunbeam: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const all: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Courtyard Bakseok Stone Pavers
  const [cStone, ctxStone] = makeCanvas(512, 512);
  ctxStone.fillStyle = '#9b968d';
  ctxStone.fillRect(0, 0, 512, 512);
  const rows = 8;
  const cols = 6;
  const cellW = 512 / cols;
  const cellH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 142 + Math.floor(Math.sin(r * 13 + c * 7) * 14 + Math.cos(r * 3 + c * 11) * 10);
      ctxStone.fillStyle = `rgb(${shade + 5}, ${shade + 2}, ${shade - 4})`;
      ctxStone.fillRect(c * cellW + offset + 2, r * cellH + 2, cellW - 4, cellH - 4);
    }
  }
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctxStone.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(30,28,24,0.08)';
    ctxStone.fillRect(x, y, 2, 2);
  }
  const courtyardStone = track(finalizeColorTexture(cStone, maxAnisotropy, 6, 6));

  // 2. Fortress Stone Wall Masonry
  const [cFort, ctxFort] = makeCanvas(512, 512);
  ctxFort.fillStyle = '#5c5952';
  ctxFort.fillRect(0, 0, 512, 512);
  const fRows = 10;
  const fRowH = 512 / fRows;
  for (let r = 0; r < fRows; r++) {
    let x = -(r % 2) * 32;
    while (x < 512) {
      const w = 64 + ((r * 19 + Math.floor(x)) % 42);
      const v = 102 + Math.floor(Math.sin(r * 5 + x * 0.1) * 18);
      ctxFort.fillStyle = `rgb(${v + 4}, ${v}, ${v - 7})`;
      ctxFort.fillRect(x + 2, r * fRowH + 2, w - 4, fRowH - 4);
      x += w;
    }
  }
  const fortressStone = track(finalizeColorTexture(cFort, maxAnisotropy, 3, 1));

  // 3. Traditional Giwa Roof Tiles
  const [cGiwa, ctxGiwa] = makeCanvas(256, 256);
  ctxGiwa.fillStyle = '#252b31';
  ctxGiwa.fillRect(0, 0, 256, 256);
  const ribs = 16;
  const ribW = 256 / ribs;
  for (let i = 0; i < ribs; i++) {
    const grad = ctxGiwa.createLinearGradient(i * ribW, 0, (i + 1) * ribW, 0);
    grad.addColorStop(0, '#181d22');
    grad.addColorStop(0.35, '#3b434c');
    grad.addColorStop(0.6, '#48525c');
    grad.addColorStop(1, '#181d22');
    ctxGiwa.fillStyle = grad;
    ctxGiwa.fillRect(i * ribW, 0, ribW, 256);
  }
  ctxGiwa.strokeStyle = 'rgba(10,12,15,0.45)';
  ctxGiwa.lineWidth = 2;
  for (let y = 16; y < 256; y += 28) {
    ctxGiwa.beginPath();
    ctxGiwa.moveTo(0, y);
    ctxGiwa.lineTo(256, y);
    ctxGiwa.stroke();
  }
  const giwaRoof = track(finalizeColorTexture(cGiwa, maxAnisotropy, 4, 2));

  // 4. Dancheong Painted Wood Beams
  const [cDan, ctxDan] = makeCanvas(512, 128);
  ctxDan.fillStyle = '#2b5e4c';
  ctxDan.fillRect(0, 0, 512, 128);
  // Horizontal bands
  ctxDan.fillStyle = '#a83329';
  ctxDan.fillRect(0, 0, 512, 22);
  ctxDan.fillRect(0, 106, 512, 22);
  ctxDan.fillStyle = '#d4a359';
  ctxDan.fillRect(0, 22, 512, 6);
  ctxDan.fillRect(0, 100, 512, 6);
  // Lotus medallions
  for (let x = 32; x < 512; x += 64) {
    ctxDan.fillStyle = '#1f496e';
    ctxDan.beginPath();
    ctxDan.arc(x, 64, 24, 0, Math.PI * 2);
    ctxDan.fill();

    ctxDan.fillStyle = '#c84b31';
    ctxDan.beginPath();
    ctxDan.arc(x, 64, 15, 0, Math.PI * 2);
    ctxDan.fill();

    ctxDan.fillStyle = '#e8c476';
    ctxDan.beginPath();
    ctxDan.arc(x, 64, 7, 0, Math.PI * 2);
    ctxDan.fill();
  }
  const dancheong = track(finalizeColorTexture(cDan, maxAnisotropy, 2, 1));

  // 5. Changhoji Wooden Lattice Door
  const [cLat, ctxLat] = makeCanvas(256, 256);
  ctxLat.fillStyle = '#f3ebd8';
  ctxLat.fillRect(0, 0, 256, 256);
  ctxLat.fillStyle = '#5c3621';
  ctxLat.fillRect(0, 0, 256, 14);
  ctxLat.fillRect(0, 242, 256, 14);
  ctxLat.fillRect(0, 0, 14, 256);
  ctxLat.fillRect(242, 0, 14, 256);
  for (let i = 36; i < 240; i += 32) {
    ctxLat.fillRect(i, 0, 5, 256);
    ctxLat.fillRect(0, i, 256, 5);
  }
  const latticeDoor = track(finalizeColorTexture(cLat, maxAnisotropy, 1, 1));

  // 6. Hanbok Chima Silk Pleats
  const [cSkirt, ctxSkirt] = makeCanvas(512, 256);
  const gradSkirt = ctxSkirt.createLinearGradient(0, 0, 0, 256);
  gradSkirt.addColorStop(0, '#e3807b');
  gradSkirt.addColorStop(0.55, '#d66563');
  gradSkirt.addColorStop(1, '#ba4c4e');
  ctxSkirt.fillStyle = gradSkirt;
  ctxSkirt.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 16) {
    const pGrad = ctxSkirt.createLinearGradient(x, 0, x + 16, 0);
    pGrad.addColorStop(0, 'rgba(255,235,235,0.16)');
    pGrad.addColorStop(0.5, 'rgba(90,20,25,0.18)');
    pGrad.addColorStop(1, 'rgba(255,235,235,0.14)');
    ctxSkirt.fillStyle = pGrad;
    ctxSkirt.fillRect(x, 0, 16, 256);
  }
  // Subtle gold embroidered hem
  ctxSkirt.fillStyle = 'rgba(235, 200, 120, 0.72)';
  ctxSkirt.fillRect(0, 236, 512, 5);
  const hanbokSkirt = track(finalizeColorTexture(cSkirt, maxAnisotropy, 1, 1));

  // 7. Saekdong Rainbow Sleeve Stripes
  const [cSaek, ctxSaek] = makeCanvas(128, 128);
  const stripeColors = ['#d94f4f', '#eab543', '#4da375', '#4287b5', '#f5f0e6', '#d94f4f'];
  const sw = 128 / stripeColors.length;
  stripeColors.forEach((col, i) => {
    ctxSaek.fillStyle = col;
    ctxSaek.fillRect(0, i * sw, 128, sw + 1);
  });
  const saekdong = track(finalizeColorTexture(cSaek, maxAnisotropy, 1, 1));

  // 8. Grass Parkland Ground
  const [cGrass, ctxGrass] = makeCanvas(512, 512);
  ctxGrass.fillStyle = '#5c7c4e';
  ctxGrass.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const g = 108 + Math.floor(Math.random() * 44);
    ctxGrass.fillStyle = `rgba(${Math.floor(g * 0.72)}, ${g}, ${Math.floor(g * 0.56)}, 0.45)`;
    ctxGrass.fillRect(x, y, 3, 5);
  }
  const grass = track(finalizeColorTexture(cGrass, maxAnisotropy, 18, 18));

  // 9. Jeju Basalt Volcanic Rock
  const [cVol, ctxVol] = makeCanvas(256, 256);
  ctxVol.fillStyle = '#363b40';
  ctxVol.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 2.5;
    ctxVol.fillStyle = Math.random() > 0.45 ? 'rgba(20,22,25,0.5)' : 'rgba(95,102,108,0.28)';
    ctxVol.beginPath();
    ctxVol.arc(x, y, r, 0, Math.PI * 2);
    ctxVol.fill();
  }
  const volcanic = track(finalizeColorTexture(cVol, maxAnisotropy, 4, 4));

  // 10. Soft Radial Contact Shadow
  const [cShad, ctxShad] = makeCanvas(128, 128);
  const sGrad = ctxShad.createRadialGradient(64, 64, 6, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(10, 12, 16, 0.58)');
  sGrad.addColorStop(0.55, 'rgba(10, 12, 16, 0.24)');
  sGrad.addColorStop(1, 'rgba(10, 12, 16, 0.0)');
  ctxShad.fillStyle = sGrad;
  ctxShad.fillRect(0, 0, 128, 128);
  const contactShadow = track(finalizeColorTexture(cShad, 1));

  // 11. Cherry Blossom Petal
  const [cPet, ctxPet] = makeCanvas(64, 64);
  const pGrad = ctxPet.createRadialGradient(32, 34, 4, 32, 32, 26);
  pGrad.addColorStop(0, '#ffd4e0');
  pGrad.addColorStop(0.7, '#ffb7cb');
  pGrad.addColorStop(1, '#fff0f5');
  ctxPet.fillStyle = pGrad;
  ctxPet.beginPath();
  ctxPet.moveTo(32, 54);
  ctxPet.bezierCurveTo(10, 44, 12, 14, 28, 12);
  ctxPet.lineTo(32, 20);
  ctxPet.lineTo(36, 12);
  ctxPet.bezierCurveTo(52, 14, 54, 44, 32, 54);
  ctxPet.closePath();
  ctxPet.fill();
  const cherryPetal = track(finalizeColorTexture(cPet, 1));

  // 12. Volumetric Sunbeam Shaft Gradient
  const [cRay, ctxRay] = makeCanvas(128, 256);
  const rGrad = ctxRay.createLinearGradient(0, 0, 0, 256);
  rGrad.addColorStop(0, 'rgba(255, 232, 175, 0.0)');
  rGrad.addColorStop(0.25, 'rgba(255, 232, 175, 0.22)');
  rGrad.addColorStop(0.75, 'rgba(255, 224, 155, 0.10)');
  rGrad.addColorStop(1, 'rgba(255, 224, 155, 0.0)');
  ctxRay.fillStyle = rGrad;
  ctxRay.fillRect(0, 0, 128, 256);
  const sunbeam = track(finalizeColorTexture(cRay, 1));

  return {
    courtyardStone,
    fortressStone,
    giwaRoof,
    dancheong,
    latticeDoor,
    hanbokSkirt,
    saekdong,
    grass,
    volcanic,
    contactShadow,
    cherryPetal,
    sunbeam,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
