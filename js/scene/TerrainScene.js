/**
 * Layered Wireframe Terrain 3D Controller
 * Renders a restrained obsidian topographic ridge landscape with a matte base mesh,
 * elevation-weighted holographic wireframe overlay, and subtle project ridge beacons.
 */

import * as THREE from 'three';
import { fbm2D } from './noise.js';

export class TerrainScene {
  constructor(canvas, projects = [], onCameraUpdate = null) {
    this.canvas = canvas;
    this.projects = projects;
    this.onCameraUpdate = onCameraUpdate;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.motionPaused = this.reducedMotion;
    this.simTime = 0;

    this.activeRoute = 'about';
    this.activeProjectIdx = 0;

    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);

    this.targetCamPos = new THREE.Vector3(-0.8, 3.1, 8.8);
    this.targetLookAt = new THREE.Vector3(0.4, -0.35, -1.6);
    this.currentLookAt = this.targetLookAt.clone();

    this.routeCameras = {
      about: {
        pos: new THREE.Vector3(-0.8, 3.1, 8.8),
        look: new THREE.Vector3(0.4, -0.35, -1.6)
      },
      projects: [
        { pos: new THREE.Vector3(-3.4, 2.85, 7.6), look: new THREE.Vector3(-2.1, -0.4, -1.4) },
        { pos: new THREE.Vector3(-1.0, 3.35, 7.2), look: new THREE.Vector3(-0.3, -0.25, -1.8) },
        { pos: new THREE.Vector3(1.6, 2.75, 7.4), look: new THREE.Vector3(1.0, -0.45, -1.5) },
        { pos: new THREE.Vector3(3.6, 3.15, 7.8), look: new THREE.Vector3(2.2, -0.3, -1.7) }
      ],
      products: {
        pos: new THREE.Vector3(1.2, 4.35, 9.2),
        look: new THREE.Vector3(0.2, -0.6, -1.8)
      },
      collaborate: {
        pos: new THREE.Vector3(0.0, 2.45, 9.8),
        look: new THREE.Vector3(0.0, -0.1, -3.0)
      }
    };

    this.beacons = [];
    this.clock = new THREE.Clock();
    this.rafId = null;
    this.isDisposed = false;

    try {
      this.initRenderer();
      this.buildTerrain();
      this.buildProjectBeacons();
      this.bindEvents();
      this.animate();
    } catch {
      // Graceful fallback if WebGL is unavailable; CSS dark obsidian gradient remains
      this.canvas.style.display = 'none';
    }
  }

  initRenderer() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0b0c0e');
    this.scene.fog = new THREE.FogExp2('#0b0c0e', 0.056);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 70);
    this.camera.position.copy(this.targetCamPos);

    const ambient = new THREE.AmbientLight(0x24272c, 1.35);
    this.scene.add(ambient);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.9);
    rimLight.position.set(-4, 5.5, -10);
    this.scene.add(rimLight);

    const grazingLight = new THREE.DirectionalLight(0x9ca3af, 0.9);
    grazingLight.position.set(7, 3.2, 2);
    this.scene.add(grazingLight);
  }

  sampleTerrainHeight(x, z) {
    const n = fbm2D(x * 0.13 + 3.1, z * 0.14 - 1.7, 3);
    const ridgeLift = Math.max(0, -z * 0.065);
    return n * 2.15 + ridgeLift - 1.05;
  }

  buildTerrain() {
    const width = 34;
    const depth = 26;
    const segW = 84;
    const segD = 68;

    this.terrainGeo = new THREE.PlaneGeometry(width, depth, segW, segD);
    this.terrainGeo.rotateX(-Math.PI / 2);

    const pos = this.terrainGeo.attributes.position;
    const count = pos.count;
    this.baseHeights = new Float32Array(count);
    this.vertexCoords = new Float32Array(count * 2);

    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      this.vertexCoords[i * 2] = x;
      this.vertexCoords[i * 2 + 1] = z;

      const y = this.sampleTerrainHeight(x, z);
      this.baseHeights[i] = y;
      pos.setY(i, y);

      // Subtle elevation-weighted vertex luminance for wireframe contour depth
      const t = THREE.MathUtils.clamp((y + 1.8) / 3.4, 0.15, 1.0);
      colors[i * 3] = t;
      colors[i * 3 + 1] = t;
      colors[i * 3 + 2] = t;
    }

    this.terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.terrainGeo.computeVertexNormals();

    // 1. Dark matte obsidian base mesh
    this.baseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0d0e11'),
      roughness: 0.90,
      metalness: 0.14
    });
    this.baseMesh = new THREE.Mesh(this.terrainGeo, this.baseMat);
    this.baseMesh.rotation.x = 0.06;
    this.scene.add(this.baseMesh);

    // 2. Delicate elevation-shaded wireframe overlay (+0.02 Y offset)
    this.wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: 0.12
    });
    this.wireMesh = new THREE.Mesh(this.terrainGeo, this.wireMat);
    this.wireMesh.rotation.x = 0.06;
    this.wireMesh.position.y = 0.02;
    this.scene.add(this.wireMesh);
  }

  buildProjectBeacons() {
    this.beaconGroup = new THREE.Group();
    this.beaconGroup.rotation.x = 0.06;

    this.projects.forEach((proj, idx) => {
      const coord = proj.terrainCoord || { x: (idx - 1.5) * 2.1, z: -1.5 };
      const baseY = this.sampleTerrainHeight(coord.x, coord.z);
      const stemHeight = 0.85;

      const stemGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(coord.x, baseY + 0.03, coord.z),
        new THREE.Vector3(coord.x, baseY + stemHeight, coord.z)
      ]);
      const stemMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.15
      });
      const stem = new THREE.Line(stemGeo, stemMat);

      const nodeGeo = new THREE.SphereGeometry(0.055, 16, 16);
      const nodeMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(coord.x, baseY + stemHeight, coord.z);

      this.beaconGroup.add(stem, node);
      this.beacons.push({
        coord,
        baseY,
        stemHeight,
        stem,
        stemMat,
        node,
        nodeMat
      });
    });

    this.scene.add(this.beaconGroup);
  }

  setCameraForRoute(route, projectIdx = 0) {
    this.activeRoute = route;
    this.activeProjectIdx = projectIdx;

    if (route === 'projects') {
      const list = this.routeCameras.projects;
      const preset = list[projectIdx % list.length];
      this.targetCamPos.copy(preset.pos);
      this.targetLookAt.copy(preset.look);
    } else if (this.routeCameras[route]) {
      this.targetCamPos.copy(this.routeCameras[route].pos);
      this.targetLookAt.copy(this.routeCameras[route].look);
    }
  }

  setMotionPaused(paused) {
    this.motionPaused = Boolean(paused);
    return this.motionPaused;
  }

  bindEvents() {
    this._onResize = () => {
      if (!this.renderer || !this.camera) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    this._onPointerMove = (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    this._onContextLost = (e) => {
      e.preventDefault();
      if (this.rafId) cancelAnimationFrame(this.rafId);
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('webglcontextlost', this._onContextLost);
  }

  animate() {
    if (this.isDisposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);
    if (!this.motionPaused) {
      this.simTime += delta;
    }

    this.smoothPointer.x += (this.pointer.x - this.smoothPointer.x) * 0.05;
    this.smoothPointer.y += (this.pointer.y - this.smoothPointer.y) * 0.05;

    // Gentle terrain undulation
    if (!this.motionPaused) {
      const pos = this.terrainGeo.attributes.position;
      const count = pos.count;
      for (let i = 0; i < count; i++) {
        const x = this.vertexCoords[i * 2];
        const z = this.vertexCoords[i * 2 + 1];
        const wave = Math.sin(x * 0.28 + this.simTime * 0.42) * Math.cos(z * 0.26 + this.simTime * 0.34) * 0.11;
        pos.setY(i, this.baseHeights[i] + wave);
      }
      pos.needsUpdate = true;
      this.terrainGeo.computeVertexNormals();
    }

    // Subtle project landmark beacons visibility & active highlight
    const showBeacons = this.activeRoute === 'projects';
    this.beacons.forEach((b, idx) => {
      const isSelected = showBeacons && idx === this.activeProjectIdx;
      const targetStemOp = showBeacons ? (isSelected ? 0.55 : 0.12) : 0.0;
      const targetNodeOp = showBeacons ? (isSelected ? 0.95 : 0.22) : 0.0;

      b.stemMat.opacity += (targetStemOp - b.stemMat.opacity) * 0.08;
      b.nodeMat.opacity += (targetNodeOp - b.nodeMat.opacity) * 0.08;
      b.node.scale.setScalar(isSelected ? 1.35 : 0.9);
      b.stem.visible = b.stemMat.opacity > 0.01;
      b.node.visible = b.nodeMat.opacity > 0.01;
    });

    // Damped camera pan & cursor parallax
    const camGoal = this.targetCamPos.clone();
    if (!this.motionPaused) {
      camGoal.x += this.smoothPointer.x * 0.45;
      camGoal.y += this.smoothPointer.y * 0.22;
    }

    const lerpAmt = 1 - Math.exp(-3.6 * delta);
    this.camera.position.lerp(camGoal, lerpAmt);
    this.currentLookAt.lerp(this.targetLookAt, lerpAmt);
    this.camera.lookAt(this.currentLookAt);

    if (this.onCameraUpdate) {
      this.onCameraUpdate(this.camera.position);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('webglcontextlost', this._onContextLost);

    this.terrainGeo?.dispose();
    this.baseMat?.dispose();
    this.wireMat?.dispose();
    this.beacons.forEach((b) => {
      b.stem.geometry.dispose();
      b.stemMat.dispose();
      b.node.geometry.dispose();
      b.nodeMat.dispose();
    });
    this.renderer?.dispose();
  }
}
