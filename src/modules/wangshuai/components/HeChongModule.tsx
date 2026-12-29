import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import {
  HE_CHONG_OUTCOMES,
  LIU_CHONG_PAIRS,
  LIU_HE_PAIRS,
  YAO_CONDITIONS,
  type HeChongAction,
  type YaoCondition,
} from '../data/liuyao';
import {
  createBronzeTextures,
  createSoftParticleTexture,
  createVelvetTexture,
  createYaoTabletTexture,
} from '../three/proceduralTextures';
import { ThreeStage, type StageContext } from '../three/ThreeStage';
import { SealStamp } from './SealStamp';

interface HeChongModuleProps {
  motionEnabled: boolean;
}

export const HeChongModule: React.FC<HeChongModuleProps> = ({ motionEnabled }) => {
  const [condition, setCondition] = useState<YaoCondition>('wangxiang-jing');
  const [action, setAction] = useState<HeChongAction>('chong');

  const outcome = action === 'idle' ? null : HE_CHONG_OUTCOMES[condition][action];
  const currentCondMeta = YAO_CONDITIONS.find((c) => c.id === condition) ?? YAO_CONDITIONS[0];

  const stateRef = useRef({
    condition,
    action,
    animTime: 0.9,
  });

  const handleSelectCondition = (next: YaoCondition) => {
    setCondition(next);
    stateRef.current = { condition: next, action, animTime: 0 };
  };

  const handleAction = (next: HeChongAction) => {
    setAction(next);
    stateRef.current = { condition, action: next, animTime: 0 };
  };

  const tabletLabelRef = useRef<HTMLDivElement | null>(null);

  const handleSetup = (ctx: StageContext) => {
    const { scene, setFrameHandler, projectToOverlay } = ctx;

    scene.add(new THREE.HemisphereLight('#f5dfc0', '#241b13', 0.85));
    const key = new THREE.SpotLight('#ffd89a', 54, 28, Math.PI * 0.36, 0.55, 1.25);
    key.position.set(2.4, 9.2, 6.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const sideGreen = new THREE.PointLight('#6fb29c', 2.6, 12, 1.6);
    sideGreen.position.set(3.8, 2.2, 1.5);
    scene.add(sideGreen);

    // 乌木方台底座
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.6, 0.36, 56),
      new THREE.MeshStandardMaterial({
        map: createVelvetTexture('#241c15', '#100c09'),
        roughness: 0.92,
      }),
    );
    floor.position.y = -0.22;
    floor.receiveShadow = true;
    scene.add(floor);

    const bronzeTex = createBronzeTextures('#b2894f', 812);
    const bronzeMat = new THREE.MeshStandardMaterial({
      map: bronzeTex.map,
      bumpMap: bronzeTex.bumpMap,
      bumpScale: 0.03,
      metalness: 0.76,
      roughness: 0.3,
    });

    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 2.2), new THREE.MeshStandardMaterial({ color: '#2b2219', roughness: 0.76 }));
    pedestal.position.y = 0.04;
    pedestal.receiveShadow = true;
    pedestal.castShadow = true;
    scene.add(pedestal);

    // 爻牌角色（木牌/石碑质感）
    const tabletPivot = new THREE.Group();
    tabletPivot.position.set(0, 0.16, 0);
    scene.add(tabletPivot);

    const makeFaceTex = (cond: YaoCondition, act: HeChongAction) => {
      const m = YAO_CONDITIONS.find((c) => c.id === cond)!;
      const healed = cond === 'kongpo' && act === 'he';
      return createYaoTabletTexture(m.label, {
        yin: cond === 'xiuqiu-jing',
        moving: cond === 'dong',
        broken: cond === 'kongpo' && !healed,
        healed,
        accent: healed ? '#e2c278' : cond === 'wangxiang-jing' ? '#6fb29c' : cond === 'kongpo' ? '#e05d49' : '#c59a5b',
        bg: healed ? '#22362f' : '#2a221b',
      });
    };

    const frontMat = new THREE.MeshStandardMaterial({
      map: makeFaceTex(stateRef.current.condition, stateRef.current.action),
      roughness: 0.48,
      metalness: 0.18,
      emissive: '#000000',
      emissiveIntensity: 0,
      transparent: true,
      opacity: 1,
    });
    const sideMat = new THREE.MeshStandardMaterial({ color: '#3b2e22', roughness: 0.72, metalness: 0.2, transparent: true, opacity: 1 });

    const tabletMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 2.38, 0.26),
      [sideMat, sideMat, sideMat, sideMat, frontMat, frontMat],
    );
    tabletMesh.position.y = 1.24;
    tabletMesh.castShadow = true;
    tabletMesh.receiveShadow = true;
    tabletPivot.add(tabletMesh);

    // 冲撞光锤（左侧推一把）
    const hammerGroup = new THREE.Group();
    const hammerHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.38, 0.9, 16),
      new THREE.MeshStandardMaterial({
        color: '#c24333',
        emissive: '#a82c1d',
        emissiveIntensity: 0.85,
        metalness: 0.55,
        roughness: 0.32,
      }),
    );
    hammerHead.rotation.z = Math.PI / 2;
    hammerGroup.add(hammerHead);
    const hammerRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 10, 28), bronzeMat);
    hammerRing.rotation.y = Math.PI / 2;
    hammerRing.position.x = 0.4;
    hammerGroup.add(hammerRing);
    hammerGroup.position.set(-4.2, 1.38, 0);
    scene.add(hammerGroup);

    // 光链/绳索（两侧拉住手，绕行牌腰下方避免遮挡字迹）
    const curveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 0.96, 0.2),
      new THREE.Vector3(-2.35, 1.32, 0.68),
      new THREE.Vector3(-0.92, 0.84, 0.34),
      new THREE.Vector3(0, 0.72, 0.38),
    ]);
    const curveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.2, 0.96, 0.2),
      new THREE.Vector3(2.35, 1.32, 0.68),
      new THREE.Vector3(0.92, 0.84, 0.34),
      new THREE.Vector3(0, 0.72, 0.38),
    ]);
    const ropeMat = new THREE.MeshStandardMaterial({
      color: '#8ad4bc',
      emissive: '#4f8c78',
      emissiveIntensity: 1.5,
      roughness: 0.28,
      metalness: 0.35,
      transparent: true,
      opacity: 0,
    });
    const ropeL = new THREE.Mesh(new THREE.TubeGeometry(curveL, 32, 0.048, 10, false), ropeMat);
    const ropeR = new THREE.Mesh(new THREE.TubeGeometry(curveR, 32, 0.048, 10, false), ropeMat);
    const bindRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.036, 10, 36), ropeMat);
    bindRing.rotation.x = Math.PI / 2;
    bindRing.position.y = 0.78;
    scene.add(ropeL, ropeR, bindRing);

    // 觉醒金环 & 碎屑粒子
    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.045, 10, 48),
      new THREE.MeshBasicMaterial({
        color: '#88e0c2',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      }),
    );
    auraRing.position.y = 1.38;
    scene.add(auraRing);

    const sparkTex = createSoftParticleTexture('rgba(255, 188, 128, 1)', 'rgba(200, 60, 40, 0)');
    const pCount = 30;
    const pPos = new Float32Array(pCount * 3);
    const pVel = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = (i * 2.3999) % (Math.PI * 2);
      pVel[i * 3] = Math.cos(a) * (0.9 + (i % 4) * 0.35);
      pVel[i * 3 + 1] = 0.8 + (i % 5) * 0.35;
      pVel[i * 3 + 2] = Math.sin(a) * (0.9 + (i % 4) * 0.35);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.34,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparks = new THREE.Points(pGeo, pMat);
    scene.add(sparks);

    let lastTexKey = `${stateRef.current.condition}|${stateRef.current.action}`;
    const labelWorld = new THREE.Vector3();

    setFrameHandler((dt, elapsed) => {
      const st = stateRef.current;
      st.animTime = Math.min(st.animTime + dt, 2.5);
      const t = st.animTime;

      // 动态更新牌面高清纹理
      const texKey = `${st.condition}|${st.action}`;
      if (texKey !== lastTexKey) {
        const old = frontMat.map;
        frontMat.map = makeFaceTex(st.condition, st.action);
        frontMat.needsUpdate = true;
        if (old) old.dispose();
        lastTexKey = texKey;
      }

      const lerpK = Math.min(dt * 6, 1);

      // 目标姿态默认值
      let targetY = 0.16;
      let targetX = 0;
      let targetRotZ = 0;
      let targetRotX = 0;
      let targetOp = st.condition === 'kongpo' && st.action !== 'he' ? 0.62 : 1;
      let targetEmissive = '#000000';
      let targetEmInt = 0;
      let hammerTargetX = -5.4;
      let ropeTargetOp = 0;
      let auraTargetOp = 0;
      let sparkShow = false;

      if (st.action === 'idle') {
        if (st.condition === 'dong') {
          targetY = 0.16 + Math.sin(elapsed * 4.2) * 0.08;
          targetRotZ = Math.sin(elapsed * 5.2) * 0.05;
        } else if (st.condition === 'wangxiang-jing') {
          targetEmissive = '#4f8c78';
          targetEmInt = 0.25;
        }
      } else if (st.action === 'chong') {
        // 冲撞锤迅速推至 -1.4 再微收
        hammerTargetX = t < 0.26 ? -4.2 + (t / 0.26) * 2.9 : -1.95;
        if (st.condition === 'wangxiang-jing') {
          // 暗动：被撞醒跃起发光
          const jump = t > 0.2 && t < 0.9 ? Math.sin(((t - 0.2) / 0.7) * Math.PI) * 0.85 : 0.22;
          targetY = 0.16 + jump;
          targetX = 0.35;
          targetEmissive = '#4f8c78';
          targetEmInt = 0.95 + Math.sin(elapsed * 4) * 0.2;
          auraTargetOp = t > 0.18 ? 0.8 : 0;
        } else if (st.condition === 'xiuqiu-jing') {
          // 冲散：被推倒稳稳平躺于台面之上（避免穿模）
          const fall = Math.min(Math.max((t - 0.2) / 0.35, 0), 1);
          targetRotZ = -fall * (Math.PI / 2 - 0.04);
          targetX = -0.35 * fall;
          targetY = 0.16 + fall * 0.84;
          targetEmissive = '#c24333';
          targetEmInt = 0.48 * fall;
          sparkShow = t > 0.2;
        } else if (st.condition === 'dong') {
          targetX = 0.42;
          targetRotZ = -0.18 + Math.sin(elapsed * 12) * 0.06;
          targetEmissive = '#c59a5b';
          targetEmInt = 0.65;
          sparkShow = t > 0.2;
        } else {
          // 空破逢冲：倾斜倒下
          const fall = Math.min(Math.max((t - 0.2) / 0.35, 0), 1);
          targetRotZ = -fall * 1.28;
          targetRotX = fall * 0.18;
          targetX = -0.25 * fall;
          targetY = 0.16 + fall * 0.82;
          targetOp = 0.5;
          sparkShow = t > 0.2;
        }
      } else if (st.action === 'he') {
        ropeTargetOp = Math.min(t / 0.35, 1) * 0.92;
        if (st.condition === 'dong') {
          // 合绊：被锁停在中央
          targetEmissive = '#c59a5b';
          targetEmInt = 0.2;
        } else if (st.condition === 'kongpo') {
          // 填补解救：浮起金光弥合
          targetY = 0.42;
          targetOp = 1;
          targetEmissive = '#4f8c78';
          targetEmInt = 0.85;
          auraTargetOp = 0.78;
        } else {
          targetY = 0.28;
          targetEmissive = '#4f8c78';
          targetEmInt = 0.38;
        }
      }

      tabletPivot.position.x += (targetX - tabletPivot.position.x) * lerpK;
      tabletPivot.position.y += (targetY - tabletPivot.position.y) * lerpK;
      tabletPivot.rotation.z += (targetRotZ - tabletPivot.rotation.z) * lerpK;
      tabletPivot.rotation.x += (targetRotX - tabletPivot.rotation.x) * lerpK;

      frontMat.opacity += (targetOp - frontMat.opacity) * lerpK;
      sideMat.opacity = frontMat.opacity;
      frontMat.emissive.set(targetEmissive);
      frontMat.emissiveIntensity += (targetEmInt - frontMat.emissiveIntensity) * lerpK;

      hammerGroup.position.x += (hammerTargetX - hammerGroup.position.x) * Math.min(dt * 12, 1);
      hammerGroup.visible = st.action === 'chong';

      ropeMat.opacity += (ropeTargetOp - ropeMat.opacity) * lerpK;
      ropeL.visible = ropeMat.opacity > 0.03;
      ropeR.visible = ropeMat.opacity > 0.03;
      bindRing.visible = ropeMat.opacity > 0.03;
      bindRing.rotation.z = elapsed * 0.8;

      const aMat = auraRing.material as THREE.MeshBasicMaterial;
      aMat.opacity += (auraTargetOp - aMat.opacity) * lerpK;
      auraRing.visible = aMat.opacity > 0.03;
      if (auraRing.visible) {
        const s = 0.94 + Math.sin(elapsed * 3.2) * 0.1;
        auraRing.scale.set(s, s, s);
        auraRing.rotation.z = elapsed * 0.45;
      }

      // 碎屑爆散
      const spT = Math.min(Math.max((t - 0.2) / 0.9, 0), 1);
      if (sparkShow && spT > 0) {
        const attr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < pCount; i++) {
          attr.setXYZ(
            i,
            pVel[i * 3] * spT * 1.4,
            1.15 + pVel[i * 3 + 1] * spT * 1.2 - spT * spT * 1.0,
            pVel[i * 3 + 2] * spT * 1.4,
          );
        }
        attr.needsUpdate = true;
        pMat.opacity = Math.max(0, 1 - spT * 0.82) * 0.85;
      } else {
        pMat.opacity = 0;
      }

      const lEl = tabletLabelRef.current;
      if (lEl) {
        labelWorld.set(tabletPivot.position.x, tabletPivot.position.y + 2.75, tabletPivot.position.z);
        const p = projectToOverlay(labelWorld);
        lEl.style.transform = p.visible
          ? `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`
          : 'translate3d(-9999px, -9999px, 0)';
      }
    });
  };

  return (
    <section className="module-section" aria-labelledby="hechong-title">
      <div className="module-heading">
        <h2 id="hechong-title" className="module-title">
          合冲落在爻上 · 推与拉
        </h2>
        <p className="module-definition">
          选好爻牌底子，点「<strong>推一把（冲）</strong>」看撞击觉醒或推倒，点「<strong>拉住手（合）</strong>」看光链绊停或修复。
        </p>
      </div>

      <div className="hechong-controls" role="group" aria-label="选择爻牌状态">
        {YAO_CONDITIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="cond-btn"
            aria-pressed={condition === item.id}
            onClick={() => handleSelectCondition(item.id)}
          >
            <span className="cond-btn-name">{item.label}</span>
            <span className="cond-btn-desc">{item.shortDesc}</span>
          </button>
        ))}
      </div>

      <ThreeStage
        className="stage-3d-compact"
        cameraPos={[0, 3.0, 6.8]}
        cameraTarget={[0, 1.25, 0]}
        minDistance={4.0}
        maxDistance={13.5}
        motionEnabled={motionEnabled}
        ariaLabel="3D 爻牌合冲演武舞台"
        overlay={
          <>
            <div className="stage-badge-corner">
              <SealStamp
                text={outcome ? outcome.resultTitle : '待命'}
                variant={
                  outcome?.tone === 'positive'
                    ? 'verdigris'
                    : outcome?.tone === 'negative'
                      ? 'cinnabar'
                      : 'bronze'
                }
                size="sm"
              />
              <span>{currentCondMeta.label}</span>
            </div>
            <div
              ref={tabletLabelRef}
              className={`proj-label ${
                outcome?.tone === 'positive' ? 'is-month' : outcome?.tone === 'negative' ? 'is-broken' : ''
              }`}
            >
              {outcome ? outcome.resultTitle : currentCondMeta.label}
            </div>
          </>
        }
        fallbackTitle={outcome ? outcome.verdict : currentCondMeta.label}
        fallbackBody={
          <p style={{ margin: 0 }}>
            {outcome ? outcome.detail : '先看旺衰，再判合冲。旺者暗动，衰者冲散。'}
          </p>
        }
        onSetup={handleSetup}
      />

      <div className="hechong-action-bar">
        <div className="action-btn-group" role="group" aria-label="施加冲合动作">
          <button
            type="button"
            className="action-btn action-btn-push"
            aria-pressed={action === 'chong'}
            onClick={() => handleAction('chong')}
          >
            推一把（冲）
          </button>
          <button
            type="button"
            className="action-btn action-btn-pull"
            aria-pressed={action === 'he'}
            onClick={() => handleAction('he')}
          >
            拉住手（合）
          </button>
          <button
            type="button"
            className="action-btn action-btn-reset"
            onClick={() => handleAction('idle')}
          >
            复位
          </button>
        </div>

        <div className="outcome-inline" aria-live="polite">
          {outcome ? (
            <>
              <h3 className={`outcome-title tone-${outcome.tone}`}>{outcome.verdict}</h3>
              <p className="outcome-detail">{outcome.detail}</p>
            </>
          ) : (
            <p className="outcome-detail">
              当前「{currentCondMeta.label}」待命，请点击「推一把（冲）」或「拉住手（合）」。
            </p>
          )}
        </div>
      </div>

      <div className="sub-divider">
        <span className="sub-divider-label">六合与六冲速查</span>
      </div>

      <div className="ref-pairs-grid">
        <div className="ref-pair-block">
          <div className="ref-pair-head">
            <h3 className="ref-pair-title">六合（拉住手）</h3>
            <SealStamp text="合" variant="verdigris" size="sm" hollow />
          </div>
          <div className="ref-pair-list">
            {LIU_HE_PAIRS.map((pair) => (
              <div key={pair.label} className="ref-pair-item">
                {pair.label}
              </div>
            ))}
          </div>
        </div>
        <div className="ref-pair-block">
          <div className="ref-pair-head">
            <h3 className="ref-pair-title">六冲（推一把）</h3>
            <SealStamp text="冲" variant="cinnabar" size="sm" hollow />
          </div>
          <div className="ref-pair-list">
            {LIU_CHONG_PAIRS.map((pair) => (
              <div key={pair.label} className="ref-pair-item">
                {pair.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="verdict-banner">
        <SealStamp text="判语" variant="cinnabar" size="sm" hollow />
        <p className="verdict-text">先看旺衰，再判合冲。旺者暗动，衰者冲散。</p>
      </div>
    </section>
  );
};
