import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { MU_JUE_LIST, type WuXing } from '../data/liuyao';
import {
  createCrackTexture,
  createGateDoorTexture,
  createPlaqueTexture,
  createSoftParticleTexture,
  createStoneTextures,
  createVelvetTexture,
} from '../three/proceduralTextures';
import { ThreeStage, type StageContext } from '../three/ThreeStage';
import { SealStamp } from './SealStamp';

interface MuJueModuleProps {
  motionEnabled: boolean;
}

interface GateRig {
  element: WuXing;
  group: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  chainGroup: THREE.Group;
  innerLight: THREE.PointLight;
  lightBeam: THREE.Mesh;
  worldX: number;
  worldZ: number;
  labelWorld: THREE.Vector3;
  jueLabelWorld: THREE.Vector3;
  camFocusPos: [number, number, number];
  camFocusTarget: [number, number, number];
}

const ELEMENT_PALETTE: Record<WuXing, { wall: string; roof: string; door: string; rim: string }> = {
  木: { wall: '#283d35', roof: '#1d2d27', door: '#365e50', rim: '#7ab8a3' },
  火: { wall: '#45241f', roof: '#301613', door: '#7c2e24', rim: '#e07b6b' },
  土: { wall: '#453523', roof: '#2d2216', door: '#6e5231', rim: '#d1a86d' },
  金: { wall: '#363b3d', roof: '#232729', door: '#535b5e', rim: '#b8c3c7' },
  水: { wall: '#20303b', roof: '#152028', door: '#2c485b', rim: '#7ba7c2' },
};

export const MuJueModule: React.FC<MuJueModuleProps> = ({ motionEnabled }) => {
  const [selectedEl, setSelectedEl] = useState<WuXing>('木');
  const [opened, setOpened] = useState<boolean>(false);
  const activeItem = MU_JUE_LIST.find((i) => i.element === selectedEl) ?? MU_JUE_LIST[0];

  const stateRef = useRef({ selectedEl, opened });
  stateRef.current = { selectedEl, opened };

  const flyFnRef = useRef<(el: WuXing) => void>(() => {});
  const gateLabelRefs = useRef<Partial<Record<WuXing, HTMLDivElement | null>>>({});
  const jueLabelRefs = useRef<Partial<Record<WuXing, HTMLDivElement | null>>>({});

  const handleSelectEl = (el: WuXing) => {
    setSelectedEl(el);
    setOpened(false);
    flyFnRef.current(el);
  };

  const handleSetup = (ctx: StageContext) => {
    const { scene, setFrameHandler, projectToOverlay, resetView } = ctx;

    scene.add(new THREE.HemisphereLight('#f4dcb8', '#1f1812', 0.88));
    const key = new THREE.SpotLight('#ffd89b', 58, 40, Math.PI * 0.42, 0.55, 1.15);
    key.position.set(0, 12, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(12, 12.6, 0.4, 64),
      new THREE.MeshStandardMaterial({
        map: createVelvetTexture('#201913', '#0e0b08'),
        roughness: 0.94,
      }),
    );
    floor.position.y = -0.22;
    floor.receiveShadow = true;
    scene.add(floor);

    const stoneTex = createStoneTextures('#4a4239', 710);
    const crackTex = createCrackTexture('#9a8f7c', 722, 0.95);
    const glowTex = createSoftParticleTexture('rgba(255, 224, 150, 0.9)', 'rgba(200, 140, 60, 0)');

    const rigs: GateRig[] = MU_JUE_LIST.map((item, idx) => {
      const palette = ELEMENT_PALETTE[item.element];
      const angle = ((idx - 2) * 0.34); // 扇形弧排
      const radius = 5.4;
      const worldX = Math.sin(angle) * radius * 1.45;
      const worldZ = -Math.cos(angle) * radius + 3.2;

      const group = new THREE.Group();
      group.position.set(worldX, 0, worldZ);
      group.rotation.y = -angle * 0.65;
      scene.add(group);

      // 石台基座
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.28, 1.8),
        new THREE.MeshStandardMaterial({
          map: stoneTex.map,
          bumpMap: stoneTex.bumpMap,
          bumpScale: 0.03,
          roughness: 0.85,
        }),
      );
      plinth.position.y = 0.12;
      plinth.receiveShadow = true;
      plinth.castShadow = true;
      group.add(plinth);

      // 左右门柱与后壁（小黑屋）
      const wallMat = new THREE.MeshStandardMaterial({ color: palette.wall, roughness: 0.8, metalness: 0.12 });
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.0, 1.2), wallMat);
      leftWall.position.set(-0.82, 1.24, -0.1);
      leftWall.castShadow = true;
      group.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.0, 1.2), wallMat);
      rightWall.position.set(0.82, 1.24, -0.1);
      rightWall.castShadow = true;
      group.add(rightWall);

      const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(1.96, 2.0, 0.24),
        new THREE.MeshStandardMaterial({ color: '#14110e', roughness: 0.92 }),
      );
      backWall.position.set(0, 1.24, -0.62);
      group.add(backWall);

      // 歇山式飞檐顶
      const roofMat = new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.62, metalness: 0.26 });
      const eave = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.18, 1.72), roofMat);
      eave.position.set(0, 2.3, -0.05);
      eave.castShadow = true;
      group.add(eave);

      const ridge = new THREE.Mesh(new THREE.ConeGeometry(1.58, 0.68, 4), roofMat);
      ridge.rotation.y = Math.PI / 4;
      ridge.scale.set(1.18, 1, 0.82);
      ridge.position.set(0, 2.72, -0.05);
      ridge.castShadow = true;
      group.add(ridge);

      // 门楣石匾
      const lintelTex = createPlaqueTexture(item.mu, {
        bg: palette.roof,
        border: palette.rim,
        textColor: '#f5ebd6',
        subText: `${item.element}墓`,
      });
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.68, 0.08),
        new THREE.MeshStandardMaterial({ map: lintelTex, roughness: 0.4 }),
      );
      lintel.position.set(0, 2.08, 0.88);
      group.add(lintel);

      // 双扇石门（铰链轴）
      const doorTex = createGateDoorTexture(palette.door, palette.rim);
      const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.56, metalness: 0.24 });

      const leftDoorPivot = new THREE.Group();
      leftDoorPivot.position.set(-0.66, 1.18, 0.36);
      const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.84, 0.1), doorMat);
      leftDoor.position.x = 0.33;
      leftDoor.castShadow = true;
      leftDoorPivot.add(leftDoor);
      group.add(leftDoorPivot);

      const rightDoorPivot = new THREE.Group();
      rightDoorPivot.position.set(0.66, 1.18, 0.36);
      const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.84, 0.1), doorMat);
      rightDoor.position.x = -0.33;
      rightDoor.castShadow = true;
      rightDoorPivot.add(rightDoor);
      group.add(rightDoorPivot);

      // 锁链与朱砂封印
      const chainGroup = new THREE.Group();
      const chainMat = new THREE.MeshStandardMaterial({ color: '#9c7844', metalness: 0.78, roughness: 0.32 });
      const chainBar1 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.06), chainMat);
      chainBar1.position.set(0, 1.24, 0.48);
      chainBar1.rotation.z = 0.24;
      chainGroup.add(chainBar1);
      const chainBar2 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.06), chainMat);
      chainBar2.position.set(0, 1.24, 0.48);
      chainBar2.rotation.z = -0.24;
      chainGroup.add(chainBar2);

      const seal = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.48, 0.07),
        new THREE.MeshStandardMaterial({ color: '#c24333', emissive: '#6e1d12', emissiveIntensity: 0.4, roughness: 0.5 }),
      );
      seal.position.set(0, 1.24, 0.53);
      chainGroup.add(seal);
      group.add(chainGroup);

      // 开库暖金内光与光柱
      const innerLight = new THREE.PointLight('#ffcf78', 0, 6.5, 1.6);
      innerLight.position.set(0, 1.15, -0.05);
      group.add(innerLight);

      const lightBeam = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 2.5, 16, 1, true),
        new THREE.MeshBasicMaterial({
          map: glowTex,
          color: '#ffd98c',
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      lightBeam.rotation.x = Math.PI / 2;
      lightBeam.position.set(0, 1.05, 1.2);
      group.add(lightBeam);

      // 右前侧「绝地枯意」小景（干裂地面 + 断桩 + 熄灭灯台）
      const jueGroup = new THREE.Group();
      jueGroup.position.set(0.72, 0.02, 1.38);
      const jueDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.62, 24),
        new THREE.MeshStandardMaterial({ color: '#2b241d', roughness: 0.96 }),
      );
      jueDisc.rotation.x = -Math.PI / 2;
      jueGroup.add(jueDisc);

      const jueCrack = new THREE.Mesh(
        new THREE.PlaneGeometry(1.22, 1.22),
        new THREE.MeshBasicMaterial({
          map: crackTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        }),
      );
      jueCrack.rotation.x = -Math.PI / 2;
      jueCrack.position.y = 0.01;
      jueGroup.add(jueCrack);

      // 熄灭铜灯台
      const lampBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.16, 0.36, 8),
        new THREE.MeshStandardMaterial({ color: '#5c5247', metalness: 0.4, roughness: 0.7 }),
      );
      lampBase.position.set(0, 0.18, 0);
      jueGroup.add(lampBase);
      const lampDish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.1, 0.08, 12),
        new THREE.MeshStandardMaterial({ color: '#453e37', roughness: 0.85 }),
      );
      lampDish.position.set(0, 0.38, 0);
      jueGroup.add(lampDish);
      group.add(jueGroup);

      // 计算镜头飞临坐标（留足上下空间完整展示门楣与绝地枯灯）
      const camDirX = Math.sin(angle);
      const camDirZ = Math.cos(angle);
      const camFocusPos: [number, number, number] = [
        worldX + camDirX * 2.5,
        3.55,
        worldZ + 6.9 * camDirZ,
      ];
      const camFocusTarget: [number, number, number] = [worldX, 1.38, worldZ];

      return {
        element: item.element,
        group,
        leftDoorPivot,
        rightDoorPivot,
        chainGroup,
        innerLight,
        lightBeam,
        worldX,
        worldZ,
        labelWorld: new THREE.Vector3(worldX, 3.28, worldZ),
        jueLabelWorld: new THREE.Vector3(worldX + 0.72, 0.9, worldZ + 1.38),
        camFocusPos,
        camFocusTarget,
      };
    });

    flyFnRef.current = (el: WuXing) => {
      const target = rigs.find((r) => r.element === el);
      if (target) {
        resetView(target.camFocusPos, target.camFocusTarget);
      }
    };

    setFrameHandler((dt, elapsed) => {
      const st = stateRef.current;
      const lerpK = Math.min(dt * 4.5, 1);

      for (const rig of rigs) {
        const isTarget = rig.element === st.selectedEl;
        const isOpen = isTarget && st.opened;

        // 门扇开合
        const targetOpen = isOpen ? 1.32 : 0;
        rig.leftDoorPivot.rotation.y += (-targetOpen - rig.leftDoorPivot.rotation.y) * lerpK;
        rig.rightDoorPivot.rotation.y += (targetOpen - rig.rightDoorPivot.rotation.y) * lerpK;

        // 锁链封印隐去
        const targetChainScale = isOpen ? 0.001 : 1;
        rig.chainGroup.scale.lerp(new THREE.Vector3(targetChainScale, targetChainScale, targetChainScale), lerpK);
        rig.chainGroup.visible = rig.chainGroup.scale.x > 0.04;

        // 库内开库金光
        rig.innerLight.intensity += ((isOpen ? 9.5 + Math.sin(elapsed * 3) * 1.4 : 0) - rig.innerLight.intensity) * lerpK;
        const bm = rig.lightBeam.material as THREE.MeshBasicMaterial;
        bm.opacity += ((isOpen ? 0.36 : 0) - bm.opacity) * lerpK;
        rig.lightBeam.visible = bm.opacity > 0.02;

        // 选中高亮微浮
        rig.group.position.y += ((isTarget ? 0.14 : 0) - rig.group.position.y) * lerpK;

        const gEl = gateLabelRefs.current[rig.element];
        if (gEl) {
          rig.labelWorld.set(rig.worldX, rig.group.position.y + 3.25, rig.worldZ);
          const p = projectToOverlay(rig.labelWorld);
          gEl.style.transform = p.visible
            ? `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`
            : 'translate3d(-9999px, -9999px, 0)';
        }

        const jEl = jueLabelRefs.current[rig.element];
        if (jEl) {
          const item = MU_JUE_LIST.find((m) => m.element === rig.element)!;
          void item;
          const p2 = projectToOverlay(rig.jueLabelWorld);
          jEl.style.transform = p2.visible
            ? `translate3d(${p2.x}px, ${p2.y}px, 0) translate(-50%, -50%)`
            : 'translate3d(-9999px, -9999px, 0)';
        }
      }
    });
  };

  return (
    <section className="module-section" aria-labelledby="mujue-title">
      <div className="module-heading">
        <h2 id="mujue-title" className="module-title">
          墓 / 绝 · 五座石门与枯灯
        </h2>
        <p className="module-definition">
          点选五行镜头飞临对应墓库石门。<strong>墓</strong>如锁门关库，可演示「冲墓开库」；旁侧<strong>绝</strong>地干裂熄灯，需靠日月生扶。
        </p>
      </div>

      <div className="mujue-controls-bar" role="group" aria-label="选择五行墓库镜头">
        {MU_JUE_LIST.map((item) => (
          <button
            key={item.element}
            type="button"
            className="el-tab-btn"
            aria-pressed={item.element === selectedEl}
            onClick={() => handleSelectEl(item.element)}
            style={{ '--el-color': item.themeColor } as React.CSSProperties}
          >
            <span className="el-tab-main">{item.element}</span>
            <span className="el-tab-sub">
              墓{item.mu} · 绝{item.jue}
            </span>
          </button>
        ))}
      </div>

      <ThreeStage
        cameraPos={[0, 4.8, 10.8]}
        cameraTarget={[0, 1.0, -1.0]}
        minDistance={3.8}
        maxDistance={18.5}
        motionEnabled={motionEnabled}
        ariaLabel="3D 五行墓库石门与绝地场景"
        overlay={
          <>
            <div className="stage-badge-corner">
              <SealStamp text={`${activeItem.element}行`} variant="bronze" size="sm" />
              <span>{opened ? `冲${activeItem.muOpenBy}开库` : `墓${activeItem.mu}闭锁`}</span>
            </div>
            {MU_JUE_LIST.map((item) => (
              <React.Fragment key={item.element}>
                <div
                  ref={(el) => {
                    gateLabelRefs.current[item.element] = el;
                  }}
                  className={`proj-label is-gate ${item.element === selectedEl ? 'is-active' : ''}`}
                >
                  <span>{item.element} · 墓{item.mu}</span>
                  <span className="proj-sub">绝{item.jue}</span>
                </div>
                <div
                  ref={(el) => {
                    jueLabelRefs.current[item.element] = el;
                  }}
                  className="proj-label"
                  style={{ opacity: item.element === selectedEl ? 0.96 : 0.45, fontSize: '0.64rem' }}
                >
                  绝地 · {item.jue}
                </div>
              </React.Fragment>
            ))}
          </>
        }
        fallbackTitle={`${activeItem.element}墓${activeItem.mu} · 绝${activeItem.jue}`}
        fallbackBody={
          <p style={{ margin: 0 }}>
            木墓未绝申；火墓戌绝亥；土墓辰绝巳；金墓丑绝寅；水墓辰绝巳。
            墓是被关，冲墓开库常是应期；绝是没气，靠日月生扶绝处逢生。
          </p>
        }
        onSetup={handleSetup}
      />

      <div className="mujue-detail-strip" style={{ borderLeftColor: activeItem.themeColor }}>
        <p className="mujue-detail-text">
          <strong>{activeItem.element}行</strong>：{activeItem.metaphorMu}（遇 <strong>{activeItem.muOpenBy}</strong> 冲开墓库）；
          绝在 <strong>{activeItem.jue}</strong>（{activeItem.metaphorJue}，靠 {activeItem.jueHelpedBy} 生扶）。
        </p>
        <div className="action-btn-group">
          <button
            type="button"
            className="action-btn action-btn-open"
            aria-pressed={opened}
            onClick={() => setOpened((v) => !v)}
          >
            {opened ? '闭门落锁' : `冲${activeItem.muOpenBy}开库`}
          </button>
        </div>
      </div>

      <div className="verdict-banner">
        <SealStamp text="判语" variant="bronze" size="sm" hollow />
        <p className="verdict-text">墓是被关，冲墓开库常是应期；绝是没气，靠日月生扶绝处逢生。</p>
      </div>
    </section>
  );
};
