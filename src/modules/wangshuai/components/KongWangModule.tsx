import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  DEFAULT_DAY_NAME,
  DEFAULT_XUN_INDEX,
  DI_ZHI,
  KONG_DEMO_MAP,
  XUN_LIST,
  ZHI_META,
  type DiZhi,
  type KongDemoMode,
} from '../data/liuyao';
import {
  createBronzeTextures,
  createPlaqueTexture,
  createSoftParticleTexture,
  createStoneTextures,
  createTableTopTexture,
  createVelvetTexture,
} from '../three/proceduralTextures';
import { ThreeStage, type StageContext } from '../three/ThreeStage';
import { SealStamp } from './SealStamp';

interface KongWangModuleProps {
  motionEnabled: boolean;
}

interface SeatRig {
  zhi: DiZhi;
  group: THREE.Group;
  stoneMat: THREE.MeshStandardMaterial;
  lampMat: THREE.MeshStandardMaterial;
  ghostEdges: THREE.LineSegments;
  ghostMat: THREE.LineDashedMaterial;
  coreGroup: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
  ringMesh: THREE.Mesh;
  todayRing: THREE.Mesh;
  smokePoints: THREE.Points;
  smokeMat: THREE.PointsMaterial;
  smokeSeeds: Float32Array;
  baseX: number;
  baseZ: number;
  labelWorld: THREE.Vector3;
}

const SEAT_RADIUS = 3.95;
const SMOKE_COUNT = 28; // 每座克制粒子数，总计 <= 56 活跃

export const KongWangModule: React.FC<KongWangModuleProps> = ({ motionEnabled }) => {
  const [xunIndex, setXunIndex] = useState<number>(DEFAULT_XUN_INDEX);
  const [selectedDayName, setSelectedDayName] = useState<string>(DEFAULT_DAY_NAME);
  const [demoMode, setDemoMode] = useState<KongDemoMode>('vacuum');

  const currentXun = XUN_LIST[xunIndex];
  const kongSet = useMemo(() => new Set<DiZhi>(currentXun.kongWang), [currentXun]);
  const activeDay = useMemo(
    () => currentXun.days.find((d) => d.name === selectedDayName) ?? currentXun.days[0],
    [currentXun, selectedDayName],
  );
  const demo = KONG_DEMO_MAP[demoMode];
  const [kongA, kongB] = currentXun.kongWang;

  // Ref 实时同步到 Three.js 渲染循环（不重建场景）
  const stateRef = useRef({
    kongSet,
    todayZhi: activeDay.zhi,
    demoMode,
    xunName: currentXun.name,
    xunSub: `空 · ${kongA} ${kongB}`,
  });
  stateRef.current = {
    kongSet,
    todayZhi: activeDay.zhi,
    demoMode,
    xunName: currentXun.name,
    xunSub: `空 · ${kongA} ${kongB}`,
  };

  const labelRefs = useRef<Partial<Record<DiZhi, HTMLDivElement | null>>>({});
  const tableTitleTexRef = useRef<{ mesh: THREE.Mesh; lastKey: string } | null>(null);

  const handleSelectXun = (idx: number) => {
    setXunIndex(idx);
    const target = XUN_LIST[idx];
    const preferred = target.days.find((d) => d.name === DEFAULT_DAY_NAME) ?? target.days[0];
    setSelectedDayName(preferred.name);
  };

  const handleSetup = (ctx: StageContext) => {
    const { scene, setFrameHandler, projectToOverlay } = ctx;

    // 灯光：暖主聚光 + 柔环境 + 古铜轮廓背光
    const hemi = new THREE.HemisphereLight('#f6dfb8', '#2a2018', 0.85);
    scene.add(hemi);

    const keySpot = new THREE.SpotLight('#ffd89c', 55, 32, Math.PI * 0.34, 0.55, 1.3);
    keySpot.position.set(2.8, 10.5, 5.2);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.set(1024, 1024);
    keySpot.shadow.bias = -0.0005;
    scene.add(keySpot);

    const rimLight = new THREE.DirectionalLight('#6da894', 0.9);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // 乌木绒垫大地面
    const velvetTex = createVelvetTexture('#241c15', '#0f0c09');
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.8, 9.2, 0.4, 64),
      new THREE.MeshStandardMaterial({
        map: velvetTex,
        roughness: 0.94,
        metalness: 0.05,
      }),
    );
    floor.position.y = -0.35;
    floor.receiveShadow = true;
    scene.add(floor);

    // 外圈古铜装饰环
    const bronzeTex = createBronzeTextures('#9c7844', 301);
    const bronzeMat = new THREE.MeshStandardMaterial({
      map: bronzeTex.map,
      bumpMap: bronzeTex.bumpMap,
      bumpScale: 0.03,
      metalness: 0.72,
      roughness: 0.34,
    });

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.06, 12, 72), bronzeMat);
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.y = -0.14;
    scene.add(outerRim);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.055, 12, 64), bronzeMat);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.y = 0.39;
    scene.add(innerRim);

    // 中央圆桌
    const tableBody = new THREE.Mesh(
      new THREE.CylinderGeometry(2.62, 2.86, 0.56, 48),
      new THREE.MeshStandardMaterial({
        color: '#251d16',
        roughness: 0.78,
        metalness: 0.14,
      }),
    );
    tableBody.position.y = 0.12;
    tableBody.receiveShadow = true;
    tableBody.castShadow = true;
    scene.add(tableBody);

    const topTex = createTableTopTexture(stateRef.current.xunName, stateRef.current.xunSub);
    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(2.58, 2.58, 0.04, 48),
      new THREE.MeshStandardMaterial({
        map: topTex,
        roughness: 0.65,
        metalness: 0.18,
      }),
    );
    tableTop.position.y = 0.41;
    tableTop.rotation.y = Math.PI / 2;
    tableTop.receiveShadow = true;
    scene.add(tableTop);
    tableTitleTexRef.current = {
      mesh: tableTop,
      lastKey: `${stateRef.current.xunName}|${stateRef.current.xunSub}`,
    };

    // 桌心暖金微光灯点
    const centerLight = new THREE.PointLight('#f5cb85', 5.2, 10, 1.8);
    centerLight.position.set(0, 1.8, 0);
    scene.add(centerLight);

    // 十二石座
    const stoneBaseTex = createStoneTextures('#4a4136', 501);
    const smokeTex = createSoftParticleTexture('rgba(176, 224, 210, 0.92)', 'rgba(92, 146, 132, 0)');
    const seatGeo = new THREE.CylinderGeometry(0.56, 0.66, 0.68, 8);
    const ghostOutlineGeo = new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.62, 0.72, 0.76, 8));
    const plaqueGeo = new THREE.BoxGeometry(0.68, 0.68, 0.08);
    const lampGeo = new THREE.SphereGeometry(0.11, 16, 12);
    const ringGeo = new THREE.TorusGeometry(0.78, 0.035, 10, 32);

    const rigs: SeatRig[] = DI_ZHI.map((zhi) => {
      const meta = ZHI_META[zhi];
      // 罗盘方位映射：午在 -Z（后/上方），子在 +Z（前/下方）
      const rad = (meta.angleDeg * Math.PI) / 180;
      const baseX = Math.cos(rad) * SEAT_RADIUS;
      const baseZ = Math.sin(rad) * SEAT_RADIUS;

      const group = new THREE.Group();
      group.position.set(baseX, 0, baseZ);
      // 面向圆桌中心
      group.lookAt(0, 0, 0);
      scene.add(group);

      const stoneMat = new THREE.MeshStandardMaterial({
        map: stoneBaseTex.map,
        bumpMap: stoneBaseTex.bumpMap,
        bumpScale: 0.035,
        roughness: 0.76,
        metalness: 0.14,
        transparent: true,
        opacity: 1,
      });

      const stoneMesh = new THREE.Mesh(seatGeo, stoneMat);
      stoneMesh.position.y = 0.22;
      stoneMesh.castShadow = true;
      stoneMesh.receiveShadow = true;
      group.add(stoneMesh);

      // 顶部古铜压边
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.59, 0.06, 8), bronzeMat);
      cap.position.y = 0.58;
      group.add(cap);

      // 倾斜地支铜牌（朝向外侧上方，易于观察）
      const pTex = createPlaqueTexture(zhi, {
        bg: '#2b2219',
        border: '#c59a5b',
        textColor: '#f5ebd6',
      });
      const plaqueMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.42,
        metalness: 0.32,
      });
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(0, 0.96, -0.18);
      plaque.rotation.y = Math.PI;
      plaque.rotation.x = 0.28;
      plaque.castShadow = true;
      group.add(plaque);

      // 暖光灯珠
      const lampMat = new THREE.MeshStandardMaterial({
        color: '#ffdca0',
        emissive: '#e5a44d',
        emissiveIntensity: 1.4,
        roughness: 0.25,
      });
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(0, 0.64, 0.38);
      group.add(lamp);

      // 空亡虚线幽灵轮廓
      const ghostMat = new THREE.LineDashedMaterial({
        color: '#e05d49',
        dashSize: 0.14,
        gapSize: 0.1,
        transparent: true,
        opacity: 0,
      });
      const ghostEdges = new THREE.LineSegments(ghostOutlineGeo, ghostMat);
      ghostEdges.computeLineDistances();
      ghostEdges.position.y = 0.25;
      group.add(ghostEdges);

      // 假空光核（平时隐藏，假空模式在空座内燃起）
      const coreGroup = new THREE.Group();
      coreGroup.position.set(0, 0.92, 0.02);
      const coreMat = new THREE.MeshStandardMaterial({
        color: '#9ee8cf',
        emissive: '#4f8c78',
        emissiveIntensity: 2.2,
        roughness: 0.2,
        transparent: true,
        opacity: 0,
      });
      const coreSphere = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), coreMat);
      coreGroup.add(coreSphere);
      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.024, 8, 32),
        new THREE.MeshBasicMaterial({ color: '#8ad4bc', transparent: true, opacity: 0 }),
      );
      coreGroup.add(ringMesh);
      group.add(coreGroup);

      // 当日值支朱砂玉环
      const todayRing = new THREE.Mesh(
        ringGeo,
        new THREE.MeshStandardMaterial({
          color: '#d95745',
          emissive: '#c24333',
          emissiveIntensity: 0.95,
          roughness: 0.32,
          transparent: true,
          opacity: 0,
        }),
      );
      todayRing.rotation.x = Math.PI / 2;
      todayRing.position.y = 0.06;
      group.add(todayRing);

      // 青烟粒子（空亡座使用）
      const sPos = new Float32Array(SMOKE_COUNT * 3);
      const sSeeds = new Float32Array(SMOKE_COUNT);
      for (let i = 0; i < SMOKE_COUNT; i++) {
        sSeeds[i] = i / SMOKE_COUNT;
        const angle = (i * 2.3999) % (Math.PI * 2);
        const r = 0.14 + (i % 5) * 0.09;
        sPos[i * 3] = Math.cos(angle) * r;
        sPos[i * 3 + 1] = 0.3 + sSeeds[i] * 2.1;
        sPos[i * 3 + 2] = Math.sin(angle) * r;
      }
      const smokeGeo = new THREE.BufferGeometry();
      smokeGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      const smokeMat = new THREE.PointsMaterial({
        map: smokeTex,
        color: '#a3d9c8',
        size: 0.56,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const smokePoints = new THREE.Points(smokeGeo, smokeMat);
      group.add(smokePoints);

      return {
        zhi,
        group,
        stoneMat,
        lampMat,
        ghostEdges,
        ghostMat,
        coreGroup,
        coreMat,
        ringMesh,
        todayRing,
        smokePoints,
        smokeMat,
        smokeSeeds: sSeeds,
        baseX,
        baseZ,
        labelWorld: new THREE.Vector3(baseX, 1.72, baseZ),
      };
    });

    // 环境微弱金尘（极克制 45 颗）
    const dustPos = new Float32Array(45 * 3);
    for (let i = 0; i < 45; i++) {
      const a = (i * 1.618 * Math.PI * 2) % (Math.PI * 2);
      const r = 1.2 + ((i * 7) % 10) * 0.48;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = 0.6 + (i % 9) * 0.42;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        map: smokeTex,
        color: '#f2cc8f',
        size: 0.14,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    scene.add(dustPoints);

    // 每帧动画与 HTML 浮层投影同步
    setFrameHandler((dt, elapsed) => {
      const st = stateRef.current;

      // 切换旬时刷新中央圆桌铭牌贴图
      const key = `${st.xunName}|${st.xunSub}`;
      if (tableTitleTexRef.current && tableTitleTexRef.current.lastKey !== key) {
        const mat = tableTitleTexRef.current.mesh.material as THREE.MeshStandardMaterial;
        const old = mat.map;
        mat.map = createTableTopTexture(st.xunName, st.xunSub);
        mat.needsUpdate = true;
        if (old) old.dispose();
        tableTitleTexRef.current.lastKey = key;
      }

      const lerpK = Math.min(dt * 4.8, 1);
      dustPoints.rotation.y = elapsed * 0.035;

      for (const rig of rigs) {
        const isAbsent = st.kongSet.has(rig.zhi);
        const isToday = rig.zhi === st.todayZhi && !isAbsent;
        const isPseudo = isAbsent && st.demoMode === 'pseudo';

        // 升起归位 / 沉降幽灵仪式感
        const targetY = isAbsent ? -0.34 : isToday ? 0.22 : 0.0;
        const pushOut = isAbsent ? 1.07 : 1.0;
        rig.group.position.y += (targetY - rig.group.position.y) * lerpK;
        rig.group.position.x += (rig.baseX * pushOut - rig.group.position.x) * lerpK;
        rig.group.position.z += (rig.baseZ * pushOut - rig.group.position.z) * lerpK;

        const targetOpacity = isAbsent ? (isPseudo ? 0.44 : 0.2) : 1.0;
        rig.stoneMat.opacity += (targetOpacity - rig.stoneMat.opacity) * lerpK;

        const targetLamp = isAbsent ? (isPseudo ? 0.35 : 0.0) : isToday ? 2.8 : 1.4;
        rig.lampMat.emissiveIntensity += (targetLamp - rig.lampMat.emissiveIntensity) * lerpK;

        // 幽灵虚线轮廓
        const ghostTarget = isAbsent ? (isPseudo ? 0.85 : 0.65) : 0;
        rig.ghostMat.opacity += (ghostTarget - rig.ghostMat.opacity) * lerpK;
        rig.ghostEdges.visible = rig.ghostMat.opacity > 0.02;

        // 当日值支朱砂环
        const todayMat = rig.todayRing.material as THREE.MeshStandardMaterial;
        todayMat.opacity += ((isToday ? 0.92 : 0) - todayMat.opacity) * lerpK;
        rig.todayRing.visible = todayMat.opacity > 0.02;
        if (isToday) {
          const pulse = 1 + Math.sin(elapsed * 3.1) * 0.04;
          rig.todayRing.scale.set(pulse, pulse, 1);
        }

        // 假空光核
        const coreTargetOp = isPseudo ? 0.92 : 0;
        rig.coreMat.opacity += (coreTargetOp - rig.coreMat.opacity) * lerpK;
        (rig.ringMesh.material as THREE.MeshBasicMaterial).opacity = rig.coreMat.opacity * 0.85;
        rig.coreGroup.visible = rig.coreMat.opacity > 0.03;
        if (rig.coreGroup.visible) {
          rig.coreGroup.rotation.y = elapsed * 1.1;
          rig.ringMesh.rotation.x = Math.PI * 0.32 + Math.sin(elapsed * 1.6) * 0.25;
          const s = 0.94 + Math.sin(elapsed * 3.4) * 0.1;
          rig.coreGroup.scale.set(s, s, s);
        }

        // 青烟粒子（真空更冷稀，假空略旺偏暖青）
        const smokeTargetOp = isAbsent ? (isPseudo ? 0.56 : 0.32) : 0;
        rig.smokeMat.opacity += (smokeTargetOp - rig.smokeMat.opacity) * lerpK;
        rig.smokePoints.visible = rig.smokeMat.opacity > 0.02;
        if (rig.smokePoints.visible) {
          const attr = rig.smokePoints.geometry.getAttribute('position') as THREE.BufferAttribute;
          const speed = isPseudo ? 0.48 : 0.22;
          for (let i = 0; i < SMOKE_COUNT; i++) {
            const prog = (rig.smokeSeeds[i] + elapsed * speed * 0.45) % 1;
            const angle = prog * 3.5 + i * 2.1;
            const r = 0.1 + prog * (isPseudo ? 0.42 : 0.26);
            attr.setXYZ(i, Math.cos(angle) * r, 0.35 + prog * 2.15, Math.sin(angle) * r);
          }
          attr.needsUpdate = true;
        }

        // 投影更新 HTML 浮层标签
        const el = labelRefs.current[rig.zhi];
        if (el) {
          rig.labelWorld.set(rig.group.position.x, rig.group.position.y + (isAbsent ? 1.56 : 1.72), rig.group.position.z);
          const p = projectToOverlay(rig.labelWorld);
          if (p.visible) {
            el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
            el.style.opacity = isAbsent && st.demoMode === 'vacuum' ? '0.88' : '1';
          } else {
            el.style.transform = 'translate3d(-9999px, -9999px, 0)';
          }
        }
      }
    });
  };

  const overlayLabels = (
    <>
      <div className="stage-badge-corner">
        <SealStamp text={currentXun.name} variant="bronze" size="sm" />
        <span>空 · {kongA} {kongB}</span>
      </div>
      {DI_ZHI.map((zhi) => {
        const isAbsent = kongSet.has(zhi);
        const isToday = activeDay.zhi === zhi && !isAbsent;
        return (
          <div
            key={zhi}
            ref={(el) => {
              labelRefs.current[zhi] = el;
            }}
            className={`proj-label ${isAbsent ? 'is-absent' : isToday ? 'is-today' : ''}`}
          >
            <span>{zhi}</span>
            {isAbsent && <span>{demoMode === 'pseudo' ? '假空' : '空'}</span>}
            {isToday && <span>值</span>}
          </div>
        );
      })}
    </>
  );

  return (
    <section className="module-section" aria-labelledby="kongwang-title">
      <div className="module-heading">
        <h2 id="kongwang-title" className="module-title">
          空亡 · 十二石座谁缺席
        </h2>
        <p className="module-definition">
          十天一旬，十二地支总有两个没轮上——没轮上的，就是<strong>空亡</strong>。不是死了，是掉线了。
        </p>
      </div>

      {/* 六旬选择器 */}
      <div className="xun-selector-grid" role="group" aria-label="选择六十甲子所属旬">
        {XUN_LIST.map((xun) => (
          <button
            key={xun.name}
            type="button"
            className="xun-btn"
            aria-pressed={xun.index === xunIndex}
            onClick={() => handleSelectXun(xun.index)}
          >
            <span className="xun-btn-name">{xun.name}</span>
            <span className="xun-btn-range">{xun.rangeLabel}</span>
            <span className="xun-btn-kong">
              空 {xun.kongWang[0]}
              {xun.kongWang[1]}
            </span>
          </button>
        ))}
      </div>

      {/* 3D 主舞台 */}
      <ThreeStage
        cameraPos={[0, 7.2, 10.2]}
        cameraTarget={[0, 0.2, 0]}
        minDistance={5.2}
        maxDistance={17.5}
        motionEnabled={motionEnabled}
        ariaLabel={`3D 十二地支圆桌空亡主舞台：当前${currentXun.name}，${kongA}和${kongB}为空亡幽灵座。`}
        overlay={overlayLabels}
        fallbackTitle={`${currentXun.name} · 空 ${kongA}、${kongB}`}
        fallbackBody={
          <p style={{ margin: 0 }}>
            十天一旬，十二地支总有两个没轮上。当前 <strong>{activeDay.name}日</strong>，
            <strong>{kongA}、{kongB}</strong> 空亡。{demo.verdict}。
          </p>
        }
        onSetup={handleSetup}
      />

      {/* 十日干支签 + 真空/假空开关 */}
      <div className="kong-controls-split">
        <div className="kong-panel-box">
          <p className="day-strip-readout" aria-live="polite">
            <span className="highlight-day">{activeDay.name}</span>日 — 这一天，
            <span className="highlight-kong">
              {kongA}、{kongB}
            </span>
            空亡
            {currentXun.note && (
              <span style={{ display: 'block', fontSize: '0.74rem', color: 'var(--bronze)', marginTop: '0.18rem' }}>
                注：{currentXun.note}
              </span>
            )}
          </p>

          <div className="day-slips-row" role="group" aria-label={`${currentXun.name}十日干支选择器`}>
            {currentXun.days.map((day) => {
              const dateTag = day.name === '丙子' ? '12-28' : day.name === '丁丑' ? '12-29' : '';
              return (
                <button
                  key={day.name}
                  type="button"
                  className="day-slip"
                  aria-pressed={day.name === activeDay.name}
                  onClick={() => setSelectedDayName(day.name)}
                >
                  <span className="day-slip-seq">{day.dayInXun + 1}</span>
                  <span className="day-slip-gz">{day.name}</span>
                  <span className="day-slip-tag" aria-hidden={!dateTag}>
                    {dateTag || '\u00a0'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="kong-panel-box">
          <div className="segmented-switch" role="group" aria-label="切换真空与假空状态">
            <button
              type="button"
              className="seg-btn seg-vacuum"
              aria-pressed={demoMode === 'vacuum'}
              onClick={() => setDemoMode('vacuum')}
            >
              休囚静爻
            </button>
            <button
              type="button"
              className="seg-btn seg-pseudo"
              aria-pressed={demoMode === 'pseudo'}
              onClick={() => setDemoMode('pseudo')}
            >
              旺相动爻
            </button>
          </div>
          <div className="kong-verdict-box" aria-live="polite">
            <SealStamp
              text={demo.badge}
              variant={demoMode === 'vacuum' ? 'cinnabar' : 'verdigris'}
              size="sm"
            />
            <h3 className={`kong-verdict-title ${demoMode === 'vacuum' ? 'is-vacuum' : 'is-pseudo'}`}>
              {demo.verdict}
            </h3>
            <p className="kong-verdict-desc">{demo.detail}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
