import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { ArtworkItem, GALLERY_ARTWORKS } from '../data/artworks';

export interface ProjectedRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Gallery3DHandle {
  step: (dir: 1 | -1) => void;
  stepBack: () => void;
  focusArtworkById: (artworkId: string) => void;
  getFocusedScreenRect: () => ProjectedRect | null;
}

interface Gallery3DProps {
  isOverlayOpen: boolean;
  onFocusChange: (artwork: ArtworkItem | null) => void;
  onOpenPrint: (artwork: ArtworkItem, screenRect: ProjectedRect | null) => void;
  onReady: () => void;
}

interface PrintSlot {
  mesh: THREE.Mesh;
  artwork: ArtworkItem;
  angle: number;
  wall: 'outer' | 'inner';
}

interface CameraPose {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
}

const R_OUTER = 18;
const R_INNER = 12.2;
const WALL_H = 6.2;
const PW = 1.36;
const PH = (1.36 * 4) / 3; // 3:4 portrait aspect ratio
const PY = 1.95;
const OUTER_COUNT = 36;
const INNER_COUNT = 24;
const STEP_ANGLE = (Math.PI * 2) / OUTER_COUNT;

const SMALL_SCREEN_QUERY =
  '(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)';

// Reusable math vectors outside per-frame loop (zero GC)
const _vCorner = new THREE.Vector3();
const _vLook = new THREE.Vector3();
const _mouse = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function makeVerticalGradientTexture(stops: Array<[number, string]>): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const innerR = (half * R_INNER) / R_OUTER;
  const grad = ctx.createRadialGradient(half, half, innerR, half, half, half);
  grad.addColorStop(0, '#CF4630');
  grad.addColorStop(0.55, '#DC5139');
  grad.addColorStop(1, '#D24A33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCanopyTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const wedges = 48;
  const step = (Math.PI * 2) / wedges;
  for (let i = 0; i < wedges; i++) {
    ctx.beginPath();
    ctx.moveTo(half, half);
    ctx.arc(half, half, half * 1.05, i * step, (i + 1) * step + 0.002);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#FCEFE2' : '#F1BBA8';
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRadialSoftTexture(colorInner: string, stopInner: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, colorInner);
  grad.addColorStop(stopInner, colorInner);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeArabicLabelTexture(artwork: ArtworkItem, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 260;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 640, 260);
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';

  // Artist name in professional Ruqaa bold
  ctx.fillStyle = '#2E120D';
  ctx.font = '700 48px "Aref Ruqaa", Georgia, serif';
  ctx.fillText(artwork.artist, 610, 74);

  // Artwork title in Ruqaa regular
  ctx.fillStyle = '#2E120D';
  ctx.font = '400 40px "Aref Ruqaa", Georgia, serif';
  ctx.fillText(artwork.title, 610, 144);

  // Meta line: year · category · price
  ctx.fillStyle = 'rgba(46, 18, 13, 0.72)';
  ctx.font = '500 25px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(`${artwork.year} · ${artwork.categoryLabel} · ${artwork.basePriceEgp} ج.م`, 610, 208);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function nearestAngleCopy(targetAngle: number, referenceAngle: number): number {
  let diff = (targetAngle - referenceAngle) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return referenceAngle + diff;
}

export const Gallery3D = forwardRef<Gallery3DHandle, Gallery3DProps>(
  ({ isOverlayOpen, onFocusChange, onOpenPrint, onReady }, ref) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const pillRef = useRef<HTMLDivElement | null>(null);
    const veilRef = useRef<HTMLDivElement | null>(null);

    // Keep latest callbacks/state in refs so WebGL never remounts
    const overlayOpenRef = useRef(isOverlayOpen);
    overlayOpenRef.current = isOverlayOpen;
    const onFocusChangeRef = useRef(onFocusChange);
    onFocusChangeRef.current = onFocusChange;
    const onOpenPrintRef = useRef(onOpenPrint);
    onOpenPrintRef.current = onOpenPrint;
    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;

    const controllerRef = useRef<{
      step: (dir: 1 | -1) => void;
      stepBack: () => void;
      focusArtworkById: (artworkId: string) => void;
      getFocusedScreenRect: () => ProjectedRect | null;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      step: (dir) => controllerRef.current?.step(dir),
      stepBack: () => controllerRef.current?.stepBack(),
      focusArtworkById: (id) => controllerRef.current?.focusArtworkById(id),
      getFocusedScreenRect: () => controllerRef.current?.getFocusedScreenRect() ?? null,
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareWebGL();
      const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      const smallScreenQuery = window.matchMedia(SMALL_SCREEN_QUERY);

      const isPortraitSmall = () =>
        smallScreenQuery.matches && window.innerHeight > window.innerWidth;

      const getWalkOffsetD = () => (isPortraitSmall() ? 0.14 + 0.9 * STEP_ANGLE : 0.14);

      const getWalkPose = (th: number): CameraPose =>
        isPortraitSmall()
          ? { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 }
          : { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };

      const getFocusPose = (slot: PrintSlot, currentTh: number): CameraPose => {
        const th = nearestAngleCopy(slot.angle, currentTh);
        const portrait = isPortraitSmall();
        if (slot.wall === 'outer') {
          return {
            th,
            r: portrait ? R_OUTER - 5.2 : R_OUTER - 4.26,
            yaw: Math.PI / 2,
            y: portrait ? PY - 1.05 : PY - 0.52,
            pitch: 0,
          };
        }
        return {
          th,
          r: portrait ? R_INNER + 5.2 : R_INNER + 4.26,
          yaw: -Math.PI / 2,
          y: portrait ? PY - 1.05 : PY - 0.52,
          pitch: 0,
        };
      };

      // Renderer setup
      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      // Scene & fog matching Ringside warm show-cream
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#FCEFE2');
      scene.fog = new THREE.Fog('#FCEFE2', 10, 46);

      // Camera
      const getFov = () => (window.innerWidth >= window.innerHeight ? 56 : 70);
      const camera = new THREE.PerspectiveCamera(
        getFov(),
        window.innerWidth / window.innerHeight,
        0.05,
        100
      );

      // Lights (kept per Ringside spec)
      scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55));
      scene.add(new THREE.AmbientLight(0xfff6e6, 0.55));

      // Disposables tracking
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];

      // Room architectural geometry
      const outerWallTex = makeVerticalGradientTexture([
        [0, '#F4E2CF'],
        [0.2, '#FBEEDF'],
        [0.6, '#FBEEDF'],
        [0.86, '#F6E3CF'],
        [1, '#E9C9AE'],
      ]);
      textures.push(outerWallTex);
      const outerWallGeo = new THREE.CylinderGeometry(R_OUTER, R_OUTER, WALL_H, 160, 1, true);
      const outerWallMat = new THREE.MeshBasicMaterial({
        map: outerWallTex,
        side: THREE.BackSide,
      });
      geometries.push(outerWallGeo);
      materials.push(outerWallMat);
      const outerWall = new THREE.Mesh(outerWallGeo, outerWallMat);
      outerWall.position.y = WALL_H / 2;
      scene.add(outerWall);

      const innerPillarTex = makeVerticalGradientTexture([
        [0, '#F6E7D6'],
        [0.3, '#FFF6EC'],
        [0.8, '#FCEFE2'],
        [1, '#EED6BE'],
      ]);
      textures.push(innerPillarTex);
      const innerPillarGeo = new THREE.CylinderGeometry(R_INNER, R_INNER, WALL_H, 120, 1, true);
      const innerPillarMat = new THREE.MeshBasicMaterial({
        map: innerPillarTex,
        side: THREE.FrontSide,
      });
      geometries.push(innerPillarGeo);
      materials.push(innerPillarMat);
      const innerPillar = new THREE.Mesh(innerPillarGeo, innerPillarMat);
      innerPillar.position.y = WALL_H / 2;
      scene.add(innerPillar);

      const floorTex = makeFloorTexture();
      floorTex.anisotropy = maxAniso;
      textures.push(floorTex);
      const floorGeo = new THREE.CircleGeometry(R_OUTER, 160);
      const floorMat = new THREE.MeshBasicMaterial({ map: floorTex });
      geometries.push(floorGeo);
      materials.push(floorMat);
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);

      const canopyTex = makeCanopyTexture();
      canopyTex.anisotropy = maxAniso;
      textures.push(canopyTex);
      const ceilingGeo = new THREE.CircleGeometry(R_OUTER, 160);
      const ceilingMat = new THREE.MeshBasicMaterial({
        map: canopyTex,
        side: THREE.BackSide,
      });
      geometries.push(ceilingGeo);
      materials.push(ceilingMat);
      const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
      ceiling.rotation.x = -Math.PI / 2;
      ceiling.position.y = WALL_H;
      scene.add(ceiling);

      // Shared print frame / halo / shadow geometries & materials
      const haloTex = makeRadialSoftTexture('rgba(255, 232, 180, 0.95)', 0.35);
      const shadowTex = makeRadialSoftTexture('rgba(90, 30, 20, 0.28)', 0.25);
      textures.push(haloTex, shadowTex);

      const haloGeo = new THREE.PlaneGeometry(2.1 * PW, 1.75 * PH);
      const haloMat = new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        depthWrite: false,
        fog: true,
      });

      const shadowGeo = new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        fog: true,
      });

      const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
      const frameMat = new THREE.MeshBasicMaterial({ color: '#C99A3E' });

      const printGeo = new THREE.PlaneGeometry(PW, PH);
      const labelW = 1.04;
      const labelH = (labelW * 260) / 640;
      const labelGeo = new THREE.PlaneGeometry(labelW, labelH);

      geometries.push(haloGeo, shadowGeo, frameGeo, printGeo, labelGeo);
      materials.push(haloMat, shadowMat, frameMat);

      // Load the 6 generated museum artwork textures
      let loadedArtCount = 0;
      let fontsReady = false;
      let introStarted = false;

      const loader = new THREE.TextureLoader();
      const artMaterials: THREE.MeshBasicMaterial[] = [];
      const labelMaterials: THREE.MeshBasicMaterial[] = [];

      const startIntroIfReady = () => {
        if (introStarted) return;
        if (loadedArtCount >= GALLERY_ARTWORKS.length && fontsReady) {
          beginIntro();
        }
      };

      GALLERY_ARTWORKS.forEach((art, idx) => {
        const mat = new THREE.MeshBasicMaterial({ color: '#F3DFC8' });
        artMaterials.push(mat);
        materials.push(mat);

        const labelMat = new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          opacity: 0,
        });
        labelMaterials.push(labelMat);
        materials.push(labelMat);

        loader.load(
          art.image,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            textures.push(tex);
            mat.color.setHex(0xffffff);
            mat.map = tex;
            mat.needsUpdate = true;
            loadedArtCount += 1;
            startIntroIfReady();
          },
          undefined,
          () => {
            loadedArtCount += 1;
            startIntroIfReady();
          }
        );

        // Make sure unused idx warning doesn't happen
        void idx;
      });

      // Render crisp Arabic Ruqaa 3D wall labels once fonts are loaded
      const renderLabels = () => {
        GALLERY_ARTWORKS.forEach((art, i) => {
          const labelTex = makeArabicLabelTexture(art, maxAniso);
          textures.push(labelTex);
          labelMaterials[i].map = labelTex;
          labelMaterials[i].opacity = 1;
          labelMaterials[i].needsUpdate = true;
        });
      };

      document.fonts.ready
        .then(() => {
          renderLabels();
          fontsReady = true;
          startIntroIfReady();
        })
        .catch(() => {
          renderLabels();
          fontsReady = true;
          startIntroIfReady();
        });

      // Assemble 36 outer-wall + 24 inner-wall framed artworks
      const slots: PrintSlot[] = [];
      const raycastMeshes: THREE.Mesh[] = [];

      const mountSlot = (
        angle: number,
        radius: number,
        wall: 'outer' | 'inner',
        artIdx: number
      ) => {
        const group = new THREE.Group();
        const x = radius * Math.cos(angle);
        const z = radius * Math.sin(angle);
        group.position.set(x, 0, z);
        if (wall === 'outer') {
          group.lookAt(0, 0, 0);
        } else {
          group.lookAt(x * 2, 0, z * 2);
        }

        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.set(0, PY + 0.05, 0.005);
        group.add(halo);

        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        shadow.position.set(0.05, PY - 0.06, 0.01);
        group.add(shadow);

        const frame = new THREE.Mesh(frameGeo, frameMat);
        frame.position.set(0, PY, 0.045);
        group.add(frame);

        const printMesh = new THREE.Mesh(printGeo, artMaterials[artIdx]);
        printMesh.position.set(0, PY, 0.077);
        group.add(printMesh);

        const label = new THREE.Mesh(labelGeo, labelMaterials[artIdx]);
        label.position.set(PW / 2 - labelW / 2, PY - PH / 2 - 0.39, 0.02);
        group.add(label);

        scene.add(group);

        const slot: PrintSlot = {
          mesh: printMesh,
          artwork: GALLERY_ARTWORKS[artIdx],
          angle,
          wall,
        };
        printMesh.userData.slot = slot;
        slots.push(slot);
        raycastMeshes.push(printMesh);
      };

      for (let s = 0; s < OUTER_COUNT; s++) {
        const angle = s * STEP_ANGLE;
        mountSlot(angle, 17.98, 'outer', s % GALLERY_ARTWORKS.length);
      }

      for (let k = 0; k < INNER_COUNT; k++) {
        const angle = ((k + 0.5) * Math.PI * 2) / INNER_COUNT;
        mountSlot(angle, 12.22, 'inner', (k + 3) % GALLERY_ARTWORKS.length);
      }

      // Camera & interaction state
      const startD = getWalkOffsetD();
      const initialWalk = getWalkPose(startD);
      let targetTh = startD;
      const pose: CameraPose = {
        ...initialWalk,
        th: initialWalk.th + 0.16,
        r: initialWalk.r - 0.35,
      };

      let focusedSlot: PrintSlot | null = null;
      let hoveredSlot: PrintSlot | null = null;

      // Active glide state (intro or focus/unfocus)
      let glide: {
        kind: 'intro' | 'focus' | 'unfocus';
        from: CameraPose;
        to: CameraPose;
        elapsed: number;
        duration: number;
      } | null = null;

      const applyCameraPose = (p: CameraPose) => {
        const cosT = Math.cos(p.th);
        const sinT = Math.sin(p.th);
        const cx = p.r * cosT;
        const cz = p.r * sinT;
        camera.position.set(cx, p.y, cz);

        const tanX = sinT;
        const tanZ = -cosT;
        const cosY = Math.cos(p.yaw);
        const sinY = Math.sin(p.yaw);

        const dirX = cosY * tanX + sinY * cosT;
        const dirZ = cosY * tanZ + sinY * sinT;
        _vLook.set(cx + dirX, p.y + p.pitch, cz + dirZ);
        camera.lookAt(_vLook);
      };

      const projectSlotRect = (slot: PrintSlot): ProjectedRect => {
        slot.mesh.updateWorldMatrix(true, false);
        const hw = PW / 2;
        const hh = PH / 2;
        const corners = [
          [-hw, -hh, 0],
          [hw, -hh, 0],
          [hw, hh, 0],
          [-hw, hh, 0],
        ];
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        for (const [cx, cy, cz] of corners) {
          _vCorner.set(cx, cy, cz).applyMatrix4(slot.mesh.matrixWorld).project(camera);
          const sx = ((_vCorner.x + 1) / 2) * window.innerWidth;
          const sy = ((-_vCorner.y + 1) / 2) * window.innerHeight;
          if (sx < minX) minX = sx;
          if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy;
          if (sy > maxY) maxY = sy;
        }
        return {
          left: minX,
          top: minY,
          width: Math.max(10, maxX - minX),
          height: Math.max(10, maxY - minY),
        };
      };

      const hidePill = () => {
        if (pillRef.current) {
          pillRef.current.style.opacity = '0';
          pillRef.current.style.pointerEvents = 'none';
        }
      };

      const showPillAt = (x: number, y: number, clickable = false) => {
        if (!pillRef.current) return;
        pillRef.current.style.left = `${x}px`;
        pillRef.current.style.top = `${y}px`;
        pillRef.current.style.opacity = '1';
        pillRef.current.style.pointerEvents = clickable ? 'auto' : 'none';
      };

      const startFocusGlide = (slot: PrintSlot) => {
        focusedSlot = slot;
        onFocusChangeRef.current(slot.artwork);
        const to = getFocusPose(slot, pose.th);
        targetTh = to.th;
        const dur = reducedMotionQuery.matches ? 0 : 0.95;
        if (dur === 0) {
          Object.assign(pose, to);
          glide = null;
        } else {
          glide = {
            kind: 'focus',
            from: { ...pose },
            to,
            elapsed: 0,
            duration: dur,
          };
        }
      };

      const stepBack = () => {
        if (!focusedSlot) return;
        focusedSlot = null;
        hidePill();
        onFocusChangeRef.current(null);
        const d = getWalkOffsetD();
        targetTh = pose.th + d;
        const to = getWalkPose(targetTh);
        const dur = reducedMotionQuery.matches ? 0 : 0.95;
        if (dur === 0) {
          Object.assign(pose, to);
          glide = null;
        } else {
          glide = {
            kind: 'unfocus',
            from: { ...pose },
            to,
            elapsed: 0,
            duration: dur,
          };
        }
      };

      const stepWalk = (dir: 1 | -1) => {
        if (overlayOpenRef.current) return;
        if (focusedSlot) {
          stepBack();
          return;
        }
        if (glide?.kind === 'intro') glide = null;
        const d = getWalkOffsetD();
        targetTh = (Math.round((targetTh - d) / STEP_ANGLE) - dir) * STEP_ANGLE + d;
        if (reducedMotionQuery.matches) {
          pose.th = targetTh;
        }
      };

      const focusArtworkById = (artworkId: string) => {
        const outerMatches = slots.filter(
          (s) => s.wall === 'outer' && s.artwork.id === artworkId
        );
        const pool = outerMatches.length > 0 ? outerMatches : slots.filter((s) => s.wall === 'outer');
        if (pool.length === 0) return;

        let best = pool[0];
        let bestDist = Infinity;
        for (const slot of pool) {
          const copy = nearestAngleCopy(slot.angle, pose.th);
          const dist = Math.abs(copy - pose.th);
          if (dist < bestDist) {
            bestDist = dist;
            best = slot;
          }
        }
        startFocusGlide(best);
      };

      controllerRef.current = {
        step: stepWalk,
        stepBack,
        focusArtworkById,
        getFocusedScreenRect: () => (focusedSlot ? projectSlotRect(focusedSlot) : null),
      };

      const beginIntro = () => {
        if (introStarted) return;
        introStarted = true;
        const d = getWalkOffsetD();
        targetTh = d;
        const walkTarget = getWalkPose(d);
        const dur = reducedMotionQuery.matches ? 0 : 1.4;
        if (dur === 0) {
          Object.assign(pose, walkTarget);
          glide = null;
        } else {
          glide = {
            kind: 'intro',
            from: {
              ...walkTarget,
              th: walkTarget.th + 0.16,
              r: walkTarget.r - 0.35,
            },
            to: walkTarget,
            elapsed: 0,
            duration: dur,
          };
        }
        if (veilRef.current) {
          veilRef.current.style.opacity = '0';
        }
        onReadyRef.current();
      };

      // Failsafe intro timer (4s max)
      const failsafeTimer = window.setTimeout(() => {
        if (!fontsReady) renderLabels();
        beginIntro();
      }, 4000);

      // Raycasting & Pointer Interactions
      const raycaster = new THREE.Raycaster();
      let isPointerDown = false;
      let isDragging = false;
      let downX = 0;
      let downY = 0;
      let downTargetTh = 0;
      let lastHoverRaycast = 0;

      const pickSlotAt = (clientX: number, clientY: number): PrintSlot | null => {
        _mouse.x = (clientX / window.innerWidth) * 2 - 1;
        _mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(_mouse, camera);
        const hits = raycaster.intersectObjects(raycastMeshes, false);
        if (hits.length > 0) {
          return (hits[0].object.userData.slot as PrintSlot) || null;
        }
        return null;
      };

      const canvas = renderer.domElement;

      const onWheel = (e: WheelEvent) => {
        if (overlayOpenRef.current) return;
        e.preventDefault();
        if (focusedSlot) {
          stepBack();
          return;
        }
        if (glide) glide = null;
        const mult = e.deltaMode === 1 ? 33 : 1;
        const dy = e.deltaY * mult;
        targetTh += -dy * 0.0016;
        if (reducedMotionQuery.matches) pose.th = targetTh;
      };

      const onPointerDown = (e: PointerEvent) => {
        if (overlayOpenRef.current) return;
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isPointerDown = true;
        isDragging = false;
        downX = e.clientX;
        downY = e.clientY;
        downTargetTh = targetTh;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (overlayOpenRef.current) {
          hidePill();
          return;
        }
        if (isPointerDown) {
          const dx = e.clientX - downX;
          const dy = e.clientY - downY;
          if (!isDragging && Math.hypot(dx, dy) > 6) {
            isDragging = true;
            if (focusedSlot) {
              stepBack();
              downTargetTh = targetTh;
            }
            if (glide) glide = null;
            canvas.style.cursor = 'grabbing';
            hidePill();
          }
          if (isDragging) {
            const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
            const sens = smallScreenQuery.matches ? 0.0042 : 0.0022;
            targetTh = downTargetTh + delta * sens;
            if (reducedMotionQuery.matches) pose.th = targetTh;
            return;
          }
        }

        // Hover raycast throttled
        const now = performance.now();
        if (now - lastHoverRaycast < 32) {
          if (focusedSlot && hoveredSlot === focusedSlot && !smallScreenQuery.matches) {
            showPillAt(e.clientX, e.clientY, false);
          }
          return;
        }
        lastHoverRaycast = now;

        const hit = pickSlotAt(e.clientX, e.clientY);
        hoveredSlot = hit;
        if (hit) {
          canvas.style.cursor = 'pointer';
          if (focusedSlot && hit === focusedSlot && !smallScreenQuery.matches) {
            showPillAt(e.clientX, e.clientY, false);
          } else if (!smallScreenQuery.matches) {
            hidePill();
          }
        } else {
          canvas.style.cursor = 'grab';
          if (!smallScreenQuery.matches) {
            hidePill();
          }
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!isPointerDown) return;
        isPointerDown = false;
        const wasDragging = isDragging;
        isDragging = false;
        canvas.style.cursor = hoveredSlot ? 'pointer' : 'grab';

        if (wasDragging || overlayOpenRef.current) return;

        const hit = pickSlotAt(e.clientX, e.clientY);
        if (hit) {
          if (focusedSlot && hit === focusedSlot) {
            const rect = projectSlotRect(hit);
            hidePill();
            onOpenPrintRef.current(hit.artwork, rect);
          } else {
            startFocusGlide(hit);
          }
        } else if (focusedSlot) {
          stepBack();
        }
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (overlayOpenRef.current) return;
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        if (e.key === 'Escape' && focusedSlot) {
          e.preventDefault();
          stepBack();
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          stepWalk(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          stepWalk(-1);
        } else if (e.key === 'Enter' && focusedSlot) {
          e.preventDefault();
          const rect = projectSlotRect(focusedSlot);
          hidePill();
          onOpenPrintRef.current(focusedSlot.artwork, rect);
        }
      };

      const onResize = () => {
        camera.fov = getFov();
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        if (!focusedSlot && !glide) {
          const wp = getWalkPose(pose.th);
          pose.r = wp.r;
          pose.yaw = wp.yaw;
          pose.y = wp.y;
          pose.pitch = wp.pitch;
        }
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
      };

      canvas.style.cursor = 'grab';
      canvas.addEventListener('wheel', onWheel, { passive: false });
      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('resize', onResize);
      canvas.addEventListener('webglcontextlost', onContextLost, false);

      // Animation loop with software WebGL afterDraw pacing
      let disposed = false;
      let frameId = 0;
      let lastTime = performance.now();

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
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
        const now = performance.now();
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        if (!overlayOpenRef.current) {
          if (glide) {
            glide.elapsed += dt;
            const rawT = Math.min(1, glide.elapsed / Math.max(0.001, glide.duration));
            if (glide.kind === 'intro') {
              const easeExpo = rawT >= 1 ? 1 : 1 - Math.pow(2, -10 * rawT);
              pose.th = THREE.MathUtils.lerp(glide.from.th, glide.to.th, easeExpo);
              pose.r = THREE.MathUtils.lerp(glide.from.r, glide.to.r, easeExpo);
              pose.yaw = glide.to.yaw;
              pose.y = glide.to.y;
              pose.pitch = glide.to.pitch;
            } else {
              // Staggered easing: th quartic, yaw quadratic, r/y/pitch cubic
              const eQuart = 1 - Math.pow(1 - rawT, 4);
              const eQuad = 1 - Math.pow(1 - rawT, 2);
              const eCubic = 1 - Math.pow(1 - rawT, 3);
              pose.th = THREE.MathUtils.lerp(glide.from.th, glide.to.th, eQuart);
              pose.yaw = THREE.MathUtils.lerp(glide.from.yaw, glide.to.yaw, eQuad);
              pose.r = THREE.MathUtils.lerp(glide.from.r, glide.to.r, eCubic);
              pose.y = THREE.MathUtils.lerp(glide.from.y, glide.to.y, eCubic);
              pose.pitch = THREE.MathUtils.lerp(glide.from.pitch, glide.to.pitch, eCubic);
            }
            if (rawT >= 1) {
              Object.assign(pose, glide.to);
              glide = null;
            }
          } else if (!focusedSlot) {
            // Smooth exponential walking glide (tau = 0.36s)
            const follow = 1 - Math.exp(-dt / 0.36);
            pose.th += (targetTh - pose.th) * follow;
            const wp = getWalkPose(pose.th);
            pose.r += (wp.r - pose.r) * follow;
            pose.yaw += (wp.yaw - pose.yaw) * follow;
            pose.y += (wp.y - pose.y) * follow;
            pose.pitch += (wp.pitch - pose.pitch) * follow;
          }

          applyCameraPose(pose);

          // On small screens, auto-show the OPEN THE PRINT pill centered on the focused print
          if (focusedSlot && smallScreenQuery.matches && !glide) {
            const rect = projectSlotRect(focusedSlot);
            showPillAt(rect.left + rect.width / 2, rect.top + rect.height * 0.55, true);
          }

          renderer.render(scene, camera);
        }

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      applyCameraPose(pose);
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        window.clearTimeout(failsafeTimer);
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', onResize);
        canvas.removeEventListener('webglcontextlost', onContextLost);

        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
        renderer.dispose();
        container.innerHTML = '';
      };
    }, []);

    return (
      <main
        id="gallery"
        className="fixed inset-0 w-full h-full touch-none select-none overflow-hidden"
        aria-label="معرض اللوحات ثلاثي الأبعاد"
      >
        <div ref={mountRef} className="w-full h-full" />

        {/* Opening Veil */}
        <div
          ref={veilRef}
          id="veil"
          className="fixed inset-0 z-10 pointer-events-none transition-opacity duration-[900ms] ease-out"
          style={{ backgroundColor: 'var(--wall)', opacity: 1 }}
        />

        {/* Cursor-following / small-screen "OPEN THE PRINT" pill */}
        <div
          ref={pillRef}
          onClick={() => {
            // Mobile tap on auto-shown pill opens the focused print
            const rect = controllerRef.current?.getFocusedScreenRect() ?? null;
            if (rect) {
              // Triggered via focused artwork in parent if clicked on mobile
              window.dispatchEvent(new CustomEvent('riwaq:open-focused'));
            }
          }}
          className="fixed z-25 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-150 font-ruqaa tracking-wide shadow-lg whitespace-nowrap"
          style={{
            backgroundColor: 'var(--pill)',
            color: 'var(--pill-ink)',
            fontSize: 'max(13px, calc(14 * var(--u)))',
            padding: 'calc(8 * var(--u)) calc(18 * var(--u))',
            opacity: 0,
            pointerEvents: 'none',
          }}
        >
          افتح اللوحة واقرأ الحكاية
        </div>
      </main>
    );
  }
);

Gallery3D.displayName = 'Gallery3D';
