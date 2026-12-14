'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { fbm2D } from '@/lib/noise';
import { PROJECTS_DATA } from '@/data/projects';
import { useSpatial, SpatialRoute } from '@/context/SpatialContext';

const ROUTE_CAMERAS = {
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
  },
  vault: {
    pos: new THREE.Vector3(-2.1, 2.55, 8.1),
    look: new THREE.Vector3(0.2, -0.3, -2.4)
  }
};

function sampleTerrainHeight(x: number, z: number): number {
  const n = fbm2D(x * 0.13 + 3.1, z * 0.14 - 1.7, 3);
  const ridgeLift = Math.max(0, -z * 0.065);
  return n * 2.15 + ridgeLift - 1.05;
}

export function TerrainCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { activeRoute, activeProjectIdx, motionPaused, setCoordsText } = useSpatial();

  const stateRef = useRef<{
    route: SpatialRoute;
    projectIdx: number;
    paused: boolean;
    targetCamPos: THREE.Vector3;
    targetLookAt: THREE.Vector3;
  }>({
    route: activeRoute,
    projectIdx: activeProjectIdx,
    paused: motionPaused,
    targetCamPos: ROUTE_CAMERAS.about.pos.clone(),
    targetLookAt: ROUTE_CAMERAS.about.look.clone()
  });

  // Update camera target smoothly when route or project changes without recreating WebGL
  useEffect(() => {
    stateRef.current.route = activeRoute;
    stateRef.current.projectIdx = activeProjectIdx;
    stateRef.current.paused = motionPaused;

    if (activeRoute === 'projects') {
      const list = ROUTE_CAMERAS.projects;
      const preset = list[activeProjectIdx % list.length];
      stateRef.current.targetCamPos.copy(preset.pos);
      stateRef.current.targetLookAt.copy(preset.look);
    } else {
      const preset = ROUTE_CAMERAS[activeRoute];
      stateRef.current.targetCamPos.copy(preset.pos);
      stateRef.current.targetLookAt.copy(preset.look);
    }
  }, [activeRoute, activeProjectIdx, motionPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let terrainGeo: THREE.PlaneGeometry | null = null;
    let baseMat: THREE.MeshStandardMaterial | null = null;
    let wireMat: THREE.MeshBasicMaterial | null = null;
    let rafId = 0;
    let isDisposed = false;

    const beacons: Array<{
      stem: THREE.Line;
      stemMat: THREE.LineBasicMaterial;
      node: THREE.Mesh;
      nodeMat: THREE.MeshBasicMaterial;
    }> = [];

    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const currentLookAt = stateRef.current.targetLookAt.clone();
    const clock = new THREE.Clock();
    let simTime = 0;
    let lastCoordTick = 0;

    try {
      const w = window.innerWidth;
      const h = window.innerHeight;

      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#0b0c0e');
      scene.fog = new THREE.FogExp2('#0b0c0e', 0.056);

      const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 70);
      camera.position.copy(stateRef.current.targetCamPos);

      const ambient = new THREE.AmbientLight(0x24272c, 1.35);
      scene.add(ambient);

      const rimLight = new THREE.DirectionalLight(0xffffff, 1.9);
      rimLight.position.set(-4, 5.5, -10);
      scene.add(rimLight);

      const grazingLight = new THREE.DirectionalLight(0x9ca3af, 0.9);
      grazingLight.position.set(7, 3.2, 2);
      scene.add(grazingLight);

      // Build sculpted terrain
      terrainGeo = new THREE.PlaneGeometry(34, 26, 84, 68);
      terrainGeo.rotateX(-Math.PI / 2);

      const pos = terrainGeo.attributes.position;
      const count = pos.count;
      const baseHeights = new Float32Array(count);
      const vertexCoords = new Float32Array(count * 2);
      const colors = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        vertexCoords[i * 2] = x;
        vertexCoords[i * 2 + 1] = z;

        const y = sampleTerrainHeight(x, z);
        baseHeights[i] = y;
        pos.setY(i, y);

        const t = THREE.MathUtils.clamp((y + 1.8) / 3.4, 0.15, 1.0);
        colors[i * 3] = t;
        colors[i * 3 + 1] = t;
        colors[i * 3 + 2] = t;
      }

      terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      terrainGeo.computeVertexNormals();

      baseMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#0d0e11'),
        roughness: 0.9,
        metalness: 0.14
      });
      const baseMesh = new THREE.Mesh(terrainGeo, baseMat);
      baseMesh.rotation.x = 0.06;
      scene.add(baseMesh);

      wireMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ffffff'),
        vertexColors: true,
        wireframe: true,
        transparent: true,
        opacity: 0.12
      });
      const wireMesh = new THREE.Mesh(terrainGeo, wireMat);
      wireMesh.rotation.x = 0.06;
      wireMesh.position.y = 0.02;
      scene.add(wireMesh);

      // Build project ridge beacons
      const beaconGroup = new THREE.Group();
      beaconGroup.rotation.x = 0.06;
      PROJECTS_DATA.forEach((proj, idx) => {
        const coord = proj.terrainCoord || { x: (idx - 1.5) * 2.1, z: -1.5 };
        const baseY = sampleTerrainHeight(coord.x, coord.z);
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

        beaconGroup.add(stem, node);
        beacons.push({ stem, stemMat, node, nodeMat });
      });
      scene.add(beaconGroup);

      const onResize = () => {
        if (!renderer) return;
        const nw = window.innerWidth;
        const nh = window.innerHeight;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      };

      const onPointerMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(rafId);
      };

      window.addEventListener('resize', onResize);
      window.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('webglcontextlost', onContextLost);

      const animate = () => {
        if (isDisposed || !renderer || !terrainGeo) return;
        rafId = requestAnimationFrame(animate);

        const delta = Math.min(clock.getDelta(), 0.05);
        const { paused, route, projectIdx, targetCamPos, targetLookAt } = stateRef.current;

        if (!paused) {
          simTime += delta;
          const posAttr = terrainGeo.attributes.position;
          for (let i = 0; i < posAttr.count; i++) {
            const x = vertexCoords[i * 2];
            const z = vertexCoords[i * 2 + 1];
            const wave =
              Math.sin(x * 0.28 + simTime * 0.42) *
              Math.cos(z * 0.26 + simTime * 0.34) *
              0.11;
            posAttr.setY(i, baseHeights[i] + wave);
          }
          posAttr.needsUpdate = true;
          terrainGeo.computeVertexNormals();
        }

        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.05;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.05;

        const showBeacons = route === 'projects';
        beacons.forEach((b, idx) => {
          const isSelected = showBeacons && idx === projectIdx;
          const targetStemOp = showBeacons ? (isSelected ? 0.55 : 0.12) : 0.0;
          const targetNodeOp = showBeacons ? (isSelected ? 0.95 : 0.22) : 0.0;

          b.stemMat.opacity += (targetStemOp - b.stemMat.opacity) * 0.08;
          b.nodeMat.opacity += (targetNodeOp - b.nodeMat.opacity) * 0.08;
          b.node.scale.setScalar(isSelected ? 1.35 : 0.9);
          b.stem.visible = b.stemMat.opacity > 0.01;
          b.node.visible = b.nodeMat.opacity > 0.01;
        });

        const camGoal = targetCamPos.clone();
        if (!paused) {
          camGoal.x += smoothPointer.x * 0.45;
          camGoal.y += smoothPointer.y * 0.22;
        }

        const lerpAmt = 1 - Math.exp(-3.6 * delta);
        camera.position.lerp(camGoal, lerpAmt);
        currentLookAt.lerp(targetLookAt, lerpAmt);
        camera.lookAt(currentLookAt);

        const nowMs = performance.now();
        if (nowMs - lastCoordTick > 100) {
          lastCoordTick = nowMs;
          const f = (n: number) => (n >= 0 ? `+${n.toFixed(1)}` : n.toFixed(1));
          setCoordsText(`X${f(camera.position.x)} Z${f(camera.position.z)}`);
        }

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        isDisposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        terrainGeo?.dispose();
        baseMat?.dispose();
        wireMat?.dispose();
        beacons.forEach((b) => {
          b.stem.geometry.dispose();
          b.stemMat.dispose();
          b.node.geometry.dispose();
          b.nodeMat.dispose();
        });
        renderer?.dispose();
      };
    } catch {
      canvas.style.display = 'none';
      return undefined;
    }
  }, [setCoordsText]);

  return (
    <>
      <canvas ref={canvasRef} id="terrain-canvas" aria-hidden="true" />
      <div className="terrain-vignette" aria-hidden="true" />
    </>
  );
}
