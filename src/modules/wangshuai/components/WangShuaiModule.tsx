import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  DEFAULT_MONTH_ZHI,
  DI_ZHI,
  WU_XING,
  ZHI_META,
  ZHI_TO_WUXING,
  calcWangShuai,
  type DiZhi,
  type WangShuaiState,
  type WuXing,
} from '../data/liuyao';
import {
  createBronzeTextures,
  createCrackTexture,
  createPillarTexture,
  createSoftParticleTexture,
  createVelvetTexture,
} from '../three/proceduralTextures';
import { ThreeStage, type StageContext } from '../three/ThreeStage';
import { SealStamp } from './SealStamp';

interface WangShuaiModuleProps {
  motionEnabled: boolean;
}

const ELEMENT_COLORS: Record<WuXing, { body: string; line: string; glow: string }> = {
  木: { body: '#376b59', line: '#98d6c0', glow: '#4f8c78' },
  火: { body: '#a63829', line: '#f5a595', glow: '#d94e38' },
  土: { body: '#8f6b3a', line: '#e3c083', glow: '#c59a5b' },
  金: { body: '#757d80', line: '#dfe6e8', glow: '#b8c4c9' },
  水: { body: '#2e5166', line: '#96c2de', glow: '#4b82a3' },
};

const STATE_HEIGHT: Record<WangShuaiState, number> = {
  旺: 4.15,
  相: 3.1,
  休: 2.05,
  囚: 1.18,
  死: 0.56,
};

interface PillarRig {
  element: WuXing;
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  capMesh: THREE.Mesh;
  capMat: THREE.MeshStandardMaterial;
  goldRing: THREE.Mesh;
  crackWrap: THREE.Mesh;
  labelWorld: THREE.Vector3;
}

export const WangShuaiModule: React.FC<WangShuaiModuleProps> = ({ motionEnabled }) => {
  const [monthZhi, setMonthZhi] = useState<DiZhi>(DEFAULT_MONTH_ZHI);
  const items = useMemo(() => calcWangShuai(monthZhi), [monthZhi]);
  const monthEl = ZHI_TO_WUXING[monthZhi];
  const monthMeta = ZHI_META[monthZhi];

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const labelRefs = useRef<Partial<Record<WuXing, HTMLDivElement | null>>>({});

  const handleSetup = (ctx: StageContext) => {
    const { scene, setFrameHandler, projectToOverlay } = ctx;

    scene.add(new THREE.HemisphereLight('#f6dfb8', '#221a13', 0.86));
    const key = new THREE.SpotLight('#ffd89a', 58, 34, Math.PI * 0.38, 0.55, 1.2);
    key.position.set(0, 11.5, 7.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.2, 8.6, 0.38, 64),
      new THREE.MeshStandardMaterial({
        map: createVelvetTexture('#241c15', '#100c09'),
        roughness: 0.94,
      }),
    );
    floor.position.y = -0.22;
    floor.receiveShadow = true;
    scene.add(floor);

    // 阶梯石台底座
    const bronzeTex = createBronzeTextures('#a67f48', 901);
    const bronzeMat = new THREE.MeshStandardMaterial({
      map: bronzeTex.map,
      bumpMap: bronzeTex.bumpMap,
      bumpScale: 0.03,
      metalness: 0.74,
      roughness: 0.32,
    });

    const stageBase = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.24, 3.2),
      new THREE.MeshStandardMaterial({ color: '#271f17', roughness: 0.8 }),
    );
    stageBase.position.y = 0.04;
    stageBase.receiveShadow = true;
    scene.add(stageBase);

    const crackTex = createCrackTexture('#b8aca0', 915, 0.95);
    const sparkTex = createSoftParticleTexture('rgba(255, 224, 140, 0.95)', 'rgba(220, 160, 60, 0)');

    const rigs: PillarRig[] = WU_XING.map((el, i) => {
      const col = ELEMENT_COLORS[el];
      const group = new THREE.Group();
      group.position.set((i - 2) * 1.92, 0.16, 0);
      scene.add(group);

      // 铜座圈
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.16, 12), bronzeMat);
      foot.position.y = 0.08;
      foot.castShadow = true;
      foot.receiveShadow = true;
      group.add(foot);

      const pTex = createPillarTexture(col.body, col.line);
      const bodyMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.56,
        metalness: 0.2,
        emissive: col.glow,
        emissiveIntensity: 0.25,
      });
      // 单位高 1，按 scale.y 动态拉伸
      const bodyMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 1, 12), bodyMat);
      bodyMesh.position.y = 0.66;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      group.add(bodyMesh);

      const capMat = new THREE.MeshStandardMaterial({
        color: '#f2d393',
        emissive: col.glow,
        emissiveIntensity: 0.8,
        metalness: 0.65,
        roughness: 0.28,
      });
      const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.54, 0.14, 12), capMat);
      capMesh.position.y = 1.16;
      group.add(capMesh);

      // 「旺」顶金光环
      const goldRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.8, 0.04, 10, 36),
        new THREE.MeshBasicMaterial({
          color: '#ffd97e',
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
        }),
      );
      goldRing.rotation.x = Math.PI / 2;
      group.add(goldRing);

      // 「死」柱裂纹
      const crackWrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.58, 1, 12, 1, true),
        new THREE.MeshBasicMaterial({
          map: crackTex,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      group.add(crackWrap);

      return {
        element: el,
        group,
        bodyMesh,
        bodyMat,
        capMesh,
        capMat,
        goldRing,
        crackWrap,
        labelWorld: new THREE.Vector3(),
      };
    });

    // 旺柱上升金尘
    const dustCount = 26;
    const dPos = new Float32Array(dustCount * 3);
    const dSeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dSeeds[i] = i / dustCount;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        map: sparkTex,
        size: 0.24,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    scene.add(dustPoints);

    setFrameHandler((dt, elapsed) => {
      const currentItems = itemsRef.current;
      const lerpK = Math.min(dt * 4.8, 1);
      let wangX = -3.84;

      currentItems.forEach((info, rankIdx) => {
        const rig = rigs.find((r) => r.element === info.element)!;
        const targetX = (rankIdx - 2) * 1.92;
        const targetH = STATE_HEIGHT[info.state];
        const col = ELEMENT_COLORS[info.element];

        rig.group.position.x += (targetX - rig.group.position.x) * lerpK;

        rig.bodyMesh.scale.y += (targetH - rig.bodyMesh.scale.y) * lerpK;
        const h = rig.bodyMesh.scale.y;
        rig.bodyMesh.position.y = 0.16 + h / 2;
        rig.capMesh.position.y = 0.16 + h + 0.07;

        rig.crackWrap.scale.y = h;
        rig.crackWrap.position.y = 0.16 + h / 2;

        // 亮度与颜色表现：旺耀金、死灰暗带裂纹
        const targetEmInt =
          info.state === '旺' ? 0.92 : info.state === '相' ? 0.42 : info.state === '休' ? 0.18 : info.state === '囚' ? 0.05 : 0.0;
        const targetColor = info.state === '死' ? '#58524b' : info.state === '囚' ? '#6d665d' : '#ffffff';
        rig.bodyMat.color.lerp(new THREE.Color(targetColor), lerpK);
        rig.bodyMat.emissive.set(info.state === '旺' ? '#e6ad4a' : col.glow);
        rig.bodyMat.emissiveIntensity += (targetEmInt - rig.bodyMat.emissiveIntensity) * lerpK;

        rig.capMat.emissiveIntensity += ((info.state === '旺' ? 1.85 : info.state === '相' ? 0.7 : 0.08) - rig.capMat.emissiveIntensity) * lerpK;

        const gMat = rig.goldRing.material as THREE.MeshBasicMaterial;
        gMat.opacity += ((info.state === '旺' ? 0.85 : 0) - gMat.opacity) * lerpK;
        rig.goldRing.visible = gMat.opacity > 0.03;
        rig.goldRing.position.y = 0.16 + h + 0.34;
        if (rig.goldRing.visible) {
          const s = 0.95 + Math.sin(elapsed * 3.0) * 0.09;
          rig.goldRing.scale.set(s, s, 1);
          wangX = rig.group.position.x;
        }

        const cMat = rig.crackWrap.material as THREE.MeshBasicMaterial;
        cMat.opacity += ((info.state === '死' ? 0.88 : 0) - cMat.opacity) * lerpK;
        rig.crackWrap.visible = cMat.opacity > 0.03;

        const el = labelRefs.current[info.element];
        if (el) {
          rig.labelWorld.set(rig.group.position.x, 0.16 + h + 0.95, 0);
          const p = projectToOverlay(rig.labelWorld);
          el.style.transform = p.visible
            ? `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`
            : 'translate3d(-9999px, -9999px, 0)';
        }
      });

      // 金尘环绕旺柱升腾
      const attr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const prog = (dSeeds[i] + elapsed * 0.28) % 1;
        const a = prog * 5 + i * 1.9;
        const r = 0.45 + (i % 4) * 0.16;
        attr.setXYZ(i, wangX + Math.cos(a) * r, 0.4 + prog * 4.5, Math.sin(a) * r);
      }
      attr.needsUpdate = true;
    });
  };

  return (
    <section className="module-section" aria-labelledby="wangshuai-title">
      <div className="module-heading">
        <h2 id="wangshuai-title" className="module-title">
          旺相休囚死 · 五行战力石柱
        </h2>
        <p className="module-definition">
          选择月建地支，五根石柱按当令顺序动画重排。默认<strong>子月</strong>：水旺、木相、金休、土囚、火死。
        </p>
      </div>

      <div className="zhi-selector-strip" role="group" aria-label="选择月建地支">
        {DI_ZHI.map((zhi) => (
          <button
            key={zhi}
            type="button"
            className="zhi-pill"
            aria-pressed={monthZhi === zhi}
            onClick={() => setMonthZhi(zhi)}
          >
            <span className="zhi-pill-char">{zhi}</span>
            <span className="zhi-pill-sub">{ZHI_META[zhi].element}</span>
          </button>
        ))}
      </div>

      <ThreeStage
        className="stage-3d-compact"
        cameraPos={[0, 4.6, 12.2]}
        cameraTarget={[0, 2.05, 0]}
        minDistance={5.2}
        maxDistance={21}
        motionEnabled={motionEnabled}
        ariaLabel={`3D 旺相休囚死五根战力石柱：当前${monthZhi}月`}
        overlay={
          <>
            <div className="stage-badge-corner">
              <SealStamp text={`${monthZhi}月 · ${monthEl}令`} variant="verdigris" size="sm" />
              <span>{monthMeta.season} · {monthMeta.monthLabel}</span>
            </div>
            {items.map((info) => (
              <div
                key={info.element}
                ref={(el) => {
                  labelRefs.current[info.element] = el;
                }}
                className={`proj-label is-pillar ${info.state === '旺' ? 'is-pillar-top' : ''}`}
              >
                <span>
                  {info.state} · {info.element}
                </span>
                <span className="proj-sub">{info.score}</span>
              </div>
            ))}
          </>
        }
        fallbackTitle={`${monthZhi}月（${monthEl}当令）`}
        fallbackBody={
          <p style={{ margin: 0 }}>
            {items.map((i) => `${i.element}${i.state}（${i.relation}）`).join('；')}。
          </p>
        }
        onSetup={handleSetup}
      />

      <div className="wangshuai-strip" role="list" aria-label={`${monthZhi}月五态明细`}>
        {items.map((info) => (
          <div key={info.state} className="ws-chip" role="listitem">
            <div className="ws-chip-top">
              <SealStamp
                text={info.state}
                variant={
                  info.state === '旺'
                    ? 'cinnabar'
                    : info.state === '相'
                      ? 'verdigris'
                      : info.state === '休'
                        ? 'bronze'
                        : 'ink'
                }
                size="sm"
              />
              <span>{info.element}</span>
            </div>
            <span className="ws-chip-rel">{info.relation}</span>
            <span className="ws-chip-desc">{info.description}</span>
          </div>
        ))}
      </div>

      <div className="verdict-banner">
        <SealStamp text="提要" variant="verdigris" size="sm" hollow />
        <p className="verdict-text">
          看旺衰先定月建五行：旺相为有力，休囚死为失势——再回头断空亡真假、月破真假与合冲吉凶。
        </p>
      </div>
    </section>
  );
};
