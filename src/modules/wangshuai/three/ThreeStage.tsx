import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { disposeSceneResources } from './proceduralTextures';

export interface StageContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  renderer: THREE.WebGLRenderer;
  registerCleanup: (fn: () => void) => void;
  setFrameHandler: (fn: ((dt: number, elapsed: number) => void) | null) => void;
  projectToOverlay: (worldPos: THREE.Vector3) => { x: number; y: number; visible: boolean };
  resetView: (pos?: [number, number, number], target?: [number, number, number]) => void;
}

interface ThreeStageProps {
  className?: string;
  cameraPos?: [number, number, number];
  cameraTarget?: [number, number, number];
  minDistance?: number;
  maxDistance?: number;
  maxPolarAngle?: number;
  motionEnabled: boolean;
  ariaLabel: string;
  hintText?: string;
  overlay?: React.ReactNode;
  fallbackTitle: string;
  fallbackBody: React.ReactNode;
  onSetup: (ctx: StageContext) => void;
}

/** 检测当前环境 WebGL 可用性 */
function detectWebGL(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    // 允许通过 URL 查询参数 ?nowebgl=1 模拟降级验收
    if (window.location.search.includes('nowebgl=1')) return false;
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export const ThreeStage: React.FC<ThreeStageProps> = ({
  className = '',
  cameraPos = [0, 7.6, 10.6],
  cameraTarget = [0, 0.2, 0],
  minDistance = 4.2,
  maxDistance = 19,
  maxPolarAngle = Math.PI * 0.46,
  motionEnabled,
  ariaLabel,
  hintText = '拖拽旋转 · 滚轮/双指缩放',
  overlay,
  fallbackTitle,
  fallbackBody,
  onSetup,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef(motionEnabled);
  const onSetupRef = useRef(onSetup);
  const resetFnRef = useRef<() => void>(() => {});
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL());

  motionRef.current = motionEnabled;
  onSetupRef.current = onSetup;

  useEffect(() => {
    if (!webglOk) return;
    const wrap = canvasWrapRef.current;
    if (!wrap) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglOk(false);
      return;
    }

    // 性能硬边界：pixelRatio 上限 2
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    wrap.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#14100d');
    scene.fog = new THREE.FogExp2('#14100d', 0.036);

    const initW = Math.max(wrap.clientWidth, 300);
    const initH = Math.max(wrap.clientHeight, 260);
    renderer.setSize(initW, initH, false);

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 80);
    // 窄屏/竖屏自动拉远取景，确保完整呈现圆桌/石柱/五门
    const computeResponsivePos = (base: [number, number, number], target: [number, number, number], aspect: number) => {
      const baseV = new THREE.Vector3(...base);
      const tgtV = new THREE.Vector3(...target);
      const offset = baseV.clone().sub(tgtV);
      if (aspect < 1.35) {
        const factor = Math.min(1.62, 1.35 / Math.max(aspect, 0.78));
        offset.multiplyScalar(factor);
      }
      return tgtV.clone().add(offset);
    };

    const startCamVec = computeResponsivePos(cameraPos, cameraTarget, initW / initH);
    camera.position.copy(startCamVec);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(cameraTarget[0], cameraTarget[1], cameraTarget[2]);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = minDistance;
    controls.maxDistance = Math.max(maxDistance, startCamVec.length() + 4);
    controls.maxPolarAngle = maxPolarAngle;
    controls.minPolarAngle = 0.2;
    controls.enablePan = false;
    controls.update();

    const defaultTarget = new THREE.Vector3(...cameraTarget);

    let frameHandler: ((dt: number, elapsed: number) => void) | null = null;
    const cleanups: Array<() => void> = [];
    const tmpProj = new THREE.Vector3();

    let camAnim: {
      startPos: THREE.Vector3;
      endPos: THREE.Vector3;
      startTarget: THREE.Vector3;
      endTarget: THREE.Vector3;
      t: number;
    } | null = null;

    const resetView = (pos?: [number, number, number], target?: [number, number, number]) => {
      const w = wrap.clientWidth || initW;
      const h = wrap.clientHeight || initH;
      const aspect = w / h;
      const endTarget = target ? new THREE.Vector3(...target) : defaultTarget.clone();
      const endPos = pos
        ? computeResponsivePos(pos, target ?? cameraTarget, aspect)
        : computeResponsivePos(cameraPos, cameraTarget, aspect);
      camAnim = {
        startPos: camera.position.clone(),
        endPos,
        startTarget: controls.target.clone(),
        endTarget,
        t: 0,
      };
    };

    resetFnRef.current = () => resetView();

    const stageCtx: StageContext = {
      scene,
      camera,
      controls,
      renderer,
      registerCleanup: (fn) => cleanups.push(fn),
      setFrameHandler: (fn) => {
        frameHandler = fn;
      },
      projectToOverlay: (worldPos) => {
        const w = wrap.clientWidth || initW;
        const h = wrap.clientHeight || initH;
        tmpProj.copy(worldPos).project(camera);
        const visible = tmpProj.z >= -1 && tmpProj.z <= 1;
        return {
          x: (tmpProj.x * 0.5 + 0.5) * w,
          y: (-tmpProj.y * 0.5 + 0.5) * h,
          visible,
        };
      },
      resetView,
    };

    // 监听 WebGL context lost 优雅降级
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglOk(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    // 拖拽中断自动镜头过渡
    const handleControlStart = () => {
      camAnim = null;
    };
    controls.addEventListener('start', handleControlStart);

    // 执行业务场景构建
    onSetupRef.current(stageCtx);

    // 容器尺寸自适应
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 100);
        const h = Math.max(Math.floor(entry.contentRect.height), 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    ro.observe(wrap);

    // 页面隐藏时暂停渲染循环
    let rafId = 0;
    let isDisposed = false;
    let isPaused = document.hidden;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      if (isDisposed || isPaused) return;
      rafId = requestAnimationFrame(renderFrame);

      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const dt = motionRef.current ? rawDt : rawDt;
      elapsed += motionRef.current ? rawDt : 0;

      if (camAnim) {
        camAnim.t = Math.min(camAnim.t + rawDt * 2.2, 1);
        const ease = 1 - Math.pow(1 - camAnim.t, 3);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
        if (camAnim.t >= 1) camAnim = null;
      }

      controls.update();
      if (frameHandler) {
        frameHandler(motionRef.current ? dt : 0.25, elapsed);
      }
      renderer.render(scene, camera);
    };

    const handleVisibility = () => {
      isPaused = document.hidden;
      if (!isPaused && !isDisposed) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderFrame);
      } else {
        cancelAnimationFrame(rafId);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (!isPaused) {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      controls.removeEventListener('start', handleControlStart);
      ro.disconnect();
      cleanups.forEach((fn) => {
        try {
          fn();
        } catch {
          // 忽略卸载清理中的轻微异常
        }
      });
      controls.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (canvas.parentNode === wrap) wrap.removeChild(canvas);
    };
  }, [webglOk, cameraPos[0], cameraPos[1], cameraPos[2], cameraTarget[0], cameraTarget[1], cameraTarget[2], minDistance, maxDistance, maxPolarAngle]);

  if (!webglOk) {
    return (
      <div className={`stage-3d stage-fallback ${className}`} role="region" aria-label={ariaLabel}>
        <div className="fallback-inner">
          <span className="seal-stamp seal-cinnabar seal-sm">降级</span>
          <h3 className="fallback-title">{fallbackTitle}</h3>
          <p className="fallback-note">当前设备或浏览器不支持 WebGL 3D 渲染，已自动切换为文字图解模式，全部核心判语完整保留：</p>
          <div className="fallback-body">{fallbackBody}</div>
        </div>
      </div>
    );
  }

  return (
    <div ref={hostRef} className={`stage-3d ${className}`} role="region" aria-label={ariaLabel}>
      <div ref={canvasWrapRef} className="stage-3d-canvas-wrap" />
      <div className="stage-3d-overlay" aria-hidden="false">
        {overlay}
      </div>
      <div className="stage-3d-hud">
        <span className="stage-3d-hint">{hintText}</span>
        <button
          type="button"
          className="stage-reset-btn"
          onClick={() => resetFnRef.current()}
          title="复位 3D 视角"
        >
          复位视角
        </button>
      </div>
    </div>
  );
};
