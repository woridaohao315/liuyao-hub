import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import {
  DEFAULT_MONTH_ZHI,
  DI_ZHI,
  LIU_CHONG_PAIRS,
  ZHI_META,
  getChongZhi,
  type DiZhi,
} from '../data/liuyao';
import {
  createBronzeTextures,
  createCrackTexture,
  createPlaqueTexture,
  createSoftParticleTexture,
  createStoneTextures,
  createVelvetTexture,
} from '../three/proceduralTextures';
import { ThreeStage, type StageContext } from '../three/ThreeStage';
import { SealStamp } from './SealStamp';

interface YuePoModuleProps {
  motionEnabled: boolean;
}

interface PillarRig {
  zhi: DiZhi;
  group: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  capMat: THREE.MeshStandardMaterial;
  crackPlane: THREE.Mesh;
  shards: THREE.Group;
  x: number;
  z: number;
  labelWorld: THREE.Vector3;
}

const RING_R = 3.85;

export const YuePoModule: React.FC<YuePoModuleProps> = ({ motionEnabled }) => {
  const [monthZhi, setMonthZhi] = useState<DiZhi>(DEFAULT_MONTH_ZHI);
  const brokenZhi = getChongZhi(monthZhi);
  const activeMeta = ZHI_META[monthZhi];
  const brokenMeta = ZHI_META[brokenZhi];

  const stateRef = useRef({
    monthZhi,
    brokenZhi,
    blastTime: 0.72, // 初始停在接近击中完状态便于首眼看清裂纹与光束
    triggerKey: 0,
  });

  const handleSelectMonth = (zhi: DiZhi) => {
    setMonthZhi(zhi);
    stateRef.current = {
      monthZhi: zhi,
      brokenZhi: getChongZhi(zhi),
      blastTime: 0,
      triggerKey: stateRef.current.triggerKey + 1,
    };
  };

  const labelRefs = useRef<Partial<Record<DiZhi, HTMLDivElement | null>>>({});

  const handleSetup = (ctx: StageContext) => {
    const { scene, setFrameHandler, projectToOverlay } = ctx;

    scene.add(new THREE.HemisphereLight('#f5dfc0', '#241b13', 0.8));
    const keyLight = new THREE.SpotLight('#ffd89a', 52, 34, Math.PI * 0.36, 0.52, 1.25);
    keyLight.position.set(1.5, 11, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const redBack = new THREE.PointLight('#d94a36', 4.5, 14, 1.6);
    redBack.position.set(0, 2.2, -3.6);
    scene.add(redBack);

    const velvetTex = createVelvetTexture('#221a14', '#0f0c09');
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 9, 0.4, 64),
      new THREE.MeshStandardMaterial({ map: velvetTex, roughness: 0.94, metalness: 0.04 }),
    );
    floor.position.y = -0.35;
    floor.receiveShadow = true;
    scene.add(floor);

    const bronzeTex = createBronzeTextures('#9c7844', 320);
    const bronzeMat = new THREE.MeshStandardMaterial({
      map: bronzeTex.map,
      bumpMap: bronzeTex.bumpMap,
      bumpScale: 0.03,
      metalness: 0.72,
      roughness: 0.32,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.055, 10, 72), bronzeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.13;
    scene.add(ring);

    const stoneTex = createStoneTextures('#3c352d', 520);
    const crackTex = createCrackTexture('#ff6247', 610, 1.15);
    const floorCrackTex = createCrackTexture('#e84d35', 625, 1.0);
    const sparkTex = createSoftParticleTexture('rgba(255, 180, 120, 1)', 'rgba(220, 70, 50, 0)');

    // 地面蔓延裂纹圆盘（贴合月破座下方）
    const floorCrack = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: floorCrackTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    floorCrack.rotation.x = -Math.PI / 2;
    floorCrack.position.y = -0.12;
    scene.add(floorCrack);

    // 十二地支石台
    const rigs: PillarRig[] = DI_ZHI.map((zhi) => {
      const meta = ZHI_META[zhi];
      const rad = (meta.angleDeg * Math.PI) / 180;
      const x = Math.cos(rad) * RING_R;
      const z = Math.sin(rad) * RING_R;

      const group = new THREE.Group();
      group.position.set(x, 0, z);
      group.lookAt(0, 0, 0);
      scene.add(group);

      const bodyMat = new THREE.MeshStandardMaterial({
        map: stoneTex.map,
        bumpMap: stoneTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.78,
        metalness: 0.14,
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.66, 0.82, 8), bodyMat);
      body.position.y = 0.25;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const capMat = new THREE.MeshStandardMaterial({
        color: '#b88f54',
        emissive: '#000000',
        emissiveIntensity: 0,
        metalness: 0.62,
        roughness: 0.34,
      });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 8), capMat);
      cap.position.y = 0.69;
      group.add(cap);

      const pTex = createPlaqueTexture(zhi, {
        bg: '#2b2219',
        border: '#c59a5b',
        textColor: '#f5ebd6',
      });
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.62, 0.08),
        new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.45, metalness: 0.3 }),
      );
      plaque.position.set(0, 1.02, -0.15);
      plaque.rotation.y = Math.PI;
      plaque.rotation.x = 0.22;
      group.add(plaque);

      // 发光裂纹覆盖面
      const crackPlane = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.69, 0.86, 8, 1, true),
        new THREE.MeshBasicMaterial({
          map: crackTex,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      crackPlane.position.y = 0.25;
      group.add(crackPlane);

      // 崩落碎石
      const shards = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const sMesh = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.11 + (i % 3) * 0.04, 0),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? '#5c342b' : '#b84232',
            emissive: '#8f2518',
            emissiveIntensity: 0.55,
            roughness: 0.72,
          }),
        );
        const a = (i / 6) * Math.PI * 2;
        sMesh.position.set(Math.cos(a) * 0.76, 0.1 + (i % 3) * 0.22, Math.sin(a) * 0.76);
        shards.add(sMesh);
      }
      shards.visible = false;
      group.add(shards);

      return {
        zhi,
        group,
        bodyMat,
        capMat,
        crackPlane,
        shards,
        x,
        z,
        labelWorld: new THREE.Vector3(x, 1.72, z),
      };
    });

    // 对冲光束与光箭
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#ff6a4f',
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
    });
    const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 1, 12), beamMat);
    scene.add(beamMesh);

    const arrowHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.62, 8),
      new THREE.MeshBasicMaterial({
        color: '#ffd28a',
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
      }),
    );
    scene.add(arrowHead);

    // 击中爆闪粒子
    const burstCount = 34;
    const burstPos = new Float32Array(burstCount * 3);
    const burstVel = new Float32Array(burstCount * 3);
    for (let i = 0; i < burstCount; i++) {
      const a = (i * 2.3999) % (Math.PI * 2);
      const speed = 0.8 + (i % 5) * 0.42;
      burstVel[i * 3] = Math.cos(a) * speed;
      burstVel[i * 3 + 1] = 0.6 + (i % 4) * 0.45;
      burstVel[i * 3 + 2] = Math.sin(a) * speed;
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.36,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    scene.add(burstPoints);

    const startVec = new THREE.Vector3();
    const endVec = new THREE.Vector3();
    const dirVec = new THREE.Vector3();
    const midVec = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 1, 0);

    setFrameHandler((dt, elapsed) => {
      const st = stateRef.current;
      st.blastTime = Math.min(st.blastTime + dt, 2.0);
      const flyT = Math.min(st.blastTime / 0.38, 1); // 0..1 光箭飞行进度
      const hitT = Math.max(0, Math.min((st.blastTime - 0.34) / 0.6, 1)); // 击中后扩散

      const monthRig = rigs.find((r) => r.zhi === st.monthZhi)!;
      const brokenRig = rigs.find((r) => r.zhi === st.brokenZhi)!;

      // 光束从月建飞射至月破
      startVec.set(monthRig.x, 1.05, monthRig.z);
      endVec.set(brokenRig.x, 0.72, brokenRig.z);
      dirVec.subVectors(endVec, startVec);
      const fullLen = dirVec.length();
      const currentEnd = startVec.clone().addScaledVector(dirVec, flyT);
      const currentLen = Math.max(startVec.distanceTo(currentEnd), 0.1);

      midVec.addVectors(startVec, currentEnd).multiplyScalar(0.5);
      beamMesh.position.copy(midVec);
      beamMesh.scale.set(1, currentLen, 1);
      beamMesh.quaternion.setFromUnitVectors(upVec, dirVec.clone().normalize());
      beamMat.opacity = 0.62 + Math.sin(elapsed * 8) * 0.22;

      arrowHead.position.copy(currentEnd);
      arrowHead.quaternion.setFromUnitVectors(upVec, dirVec.clone().normalize());

      // 地面裂纹跟随被冲座
      floorCrack.position.set(brokenRig.x, -0.11, brokenRig.z);
      floorCrack.rotation.z = elapsed * 0.02;
      (floorCrack.material as THREE.MeshBasicMaterial).opacity = hitT * (0.72 + Math.sin(elapsed * 3.5) * 0.18);

      // 爆闪粒子
      const bPos = burstGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < burstCount; i++) {
        bPos.setXYZ(
          i,
          brokenRig.x + burstVel[i * 3] * hitT * 1.1,
          0.45 + burstVel[i * 3 + 1] * hitT * 1.2 - hitT * hitT * 0.85,
          brokenRig.z + burstVel[i * 3 + 2] * hitT * 1.1,
        );
      }
      bPos.needsUpdate = true;
      burstMat.opacity = hitT > 0 ? Math.max(0, 1 - hitT * 0.75) * 0.85 : 0;
      if (fullLen < 0.1) burstMat.opacity = 0;

      const lerpK = Math.min(dt * 5.2, 1);
      for (const rig of rigs) {
        const isMonth = rig.zhi === st.monthZhi;
        const isBroken = rig.zhi === st.brokenZhi;

        const targetY = isMonth ? 0.56 : isBroken ? -0.16 * hitT : 0;
        rig.group.position.y += (targetY - rig.group.position.y) * lerpK;

        const targetRotZ = isBroken ? 0.2 * hitT : 0;
        const targetRotX = isBroken ? -0.12 * hitT : 0;
        rig.group.rotation.z += (targetRotZ - rig.group.rotation.z) * lerpK;
        rig.group.rotation.x += (targetRotX - rig.group.rotation.x) * lerpK;

        if (isMonth) {
          rig.capMat.emissive.set('#4f8c78');
          rig.capMat.emissiveIntensity += (1.7 - rig.capMat.emissiveIntensity) * lerpK;
          rig.bodyMat.emissive.set('#22473b');
          rig.bodyMat.emissiveIntensity += (0.45 - rig.bodyMat.emissiveIntensity) * lerpK;
        } else if (isBroken) {
          rig.capMat.emissive.set('#c24333');
          rig.capMat.emissiveIntensity += (1.35 * hitT - rig.capMat.emissiveIntensity) * lerpK;
          rig.bodyMat.emissive.set('#962618');
          rig.bodyMat.emissiveIntensity += (0.62 * hitT - rig.bodyMat.emissiveIntensity) * lerpK;
        } else {
          rig.capMat.emissiveIntensity += (0 - rig.capMat.emissiveIntensity) * lerpK;
          rig.bodyMat.emissiveIntensity += (0 - rig.bodyMat.emissiveIntensity) * lerpK;
        }

        const cMat = rig.crackPlane.material as THREE.MeshBasicMaterial;
        cMat.opacity = isBroken ? hitT * (0.78 + Math.sin(elapsed * 4.5) * 0.16) : 0;
        rig.crackPlane.visible = isBroken && hitT > 0.05;

        rig.shards.visible = isBroken && hitT > 0.1;
        if (rig.shards.visible) {
          rig.shards.rotation.y = elapsed * 0.5;
        }

        const el = labelRefs.current[rig.zhi];
        if (el) {
          rig.labelWorld.set(rig.x, rig.group.position.y + (isMonth ? 1.85 : 1.66), rig.z);
          const p = projectToOverlay(rig.labelWorld);
          el.style.transform = p.visible
            ? `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`
            : 'translate3d(-9999px, -9999px, 0)';
        }
      }
    });
  };

  return (
    <section className="module-section" aria-labelledby="yuepo-title">
      <div className="module-heading">
        <h2 id="yuepo-title" className="module-title">
          月破 · 对冲光束裂石台
        </h2>
        <p className="module-definition">
          选择月建地支，高台升起发射对冲光箭，正对面席位瞬间裂纹倾斜。默认<strong>子月</strong>，正对<strong>午</strong>破。
        </p>
      </div>

      <div className="zhi-selector-strip" role="group" aria-label="选择月建地支">
        {DI_ZHI.map((zhi) => (
          <button
            key={zhi}
            type="button"
            className="zhi-pill"
            aria-pressed={monthZhi === zhi}
            onClick={() => handleSelectMonth(zhi)}
          >
            <span className="zhi-pill-char">{zhi}</span>
            <span className="zhi-pill-sub">{ZHI_META[zhi].element}</span>
          </button>
        ))}
      </div>

      <ThreeStage
        cameraPos={[0, 7.6, 10.6]}
        cameraTarget={[0, 0.2, 0]}
        minDistance={5.2}
        maxDistance={18}
        motionEnabled={motionEnabled}
        ariaLabel={`3D 月破对冲舞台：${monthZhi}月建直冲${brokenZhi}，${brokenZhi}为月破。`}
        overlay={
          <>
            <div className="stage-badge-corner">
              <SealStamp text={`${monthZhi}月 → ${brokenZhi}破`} variant="cinnabar" size="sm" />
              <span>{activeMeta.season} · {activeMeta.monthLabel}</span>
            </div>
            {DI_ZHI.map((zhi) => {
              const isMonth = zhi === monthZhi;
              const isBroken = zhi === brokenZhi;
              return (
                <div
                  key={zhi}
                  ref={(el) => {
                    labelRefs.current[zhi] = el;
                  }}
                  className={`proj-label ${isMonth ? 'is-month' : isBroken ? 'is-broken' : ''}`}
                >
                  <span>{zhi}</span>
                  {isMonth && <span>月建</span>}
                  {isBroken && <span>月破</span>}
                </div>
              );
            })}
          </>
        }
        fallbackTitle={`${monthZhi}月 → ${brokenZhi}破`}
        fallbackBody={
          <p style={{ margin: 0 }}>
            {monthZhi}（{activeMeta.element}）当令直冲 {brokenZhi}（{brokenMeta.element}）。
            空亡是人掉线，月破是地基碎——当月使不上劲，出月或逢合才解。静+休囚+月破=真破。
          </p>
        }
        onSetup={handleSetup}
      />

      <div className="pair-matrix" role="group" aria-label="六组对冲快速切换">
        {LIU_CHONG_PAIRS.map((pair) => (
          <button
            key={pair.label}
            type="button"
            className="pair-chip"
            aria-pressed={pair.a === monthZhi || pair.b === monthZhi}
            onClick={() => handleSelectMonth(pair.a === monthZhi ? pair.b : pair.a)}
          >
            {pair.label}
          </button>
        ))}
      </div>

      <div className="verdict-banner">
        <SealStamp text="判语" variant="cinnabar" size="sm" hollow />
        <p className="verdict-text">
          空亡是人掉线，月破是地基碎——当月使不上劲，出月或逢合才解。静+休囚+月破=真破。
        </p>
      </div>
    </section>
  );
};
