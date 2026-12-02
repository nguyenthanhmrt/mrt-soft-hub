import * as THREE from 'three';
import { getAgentAssignment } from '../sim/agentModels.js';
import { tr } from '../ui/i18n.js';
import {
  NAV_NODES,
  DEPT_TO_NODE,
  computeLeaderPath,
  getBriefingFacingYaw,
} from '../sim/leaderNav.js';

export const LEADER_STATION_IDX = 18;
export const LEADER_POS = new THREE.Vector3(0, 0, -4.15);

function drawConsoleScreen(ctx, w, h, simState, agentState, alertMode, t, supremeOrder = null) {
  const proj = simState?.project;
  const projName = proj?.name || tr('SmartPOS Bán Hàng', 'SmartPOS Omnichannel Suite');
  const pct = Math.round((simState?.overallProgress ?? 0.1) * 100);
  const deptName = simState?.currentDept?.name || tr('1. Yêu cầu & BA', '1. Intake & BA');
  const latest = agentState?.latestMessage;

  ctx.fillStyle = '#050c1a';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = alertMode ? '#fb7185' : '#f59e0b';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(10, 10, w - 20, 42);
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 16px Segoe UI, sans-serif';
  ctx.fillText(
    tr('★ LEADER MRT // BẢNG ĐIỀU HÀNH TRUNG TÂM', '★ LEADER MRT // CENTRAL COMMAND'),
    22,
    37
  );

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px Segoe UI, sans-serif';
  ctx.fillText(projName.slice(0, 34), 22, 82);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.fillText(
    tr(
      `TIẾN ĐỘ TỔNG: ${pct}%  |  PHIÊN BẢN: ${simState?.version || 'v1.0.0'}`,
      `OVERALL PROGRESS: ${pct}%  |  VERSION: ${simState?.version || 'v1.0.0'}`
    ),
    22,
    110
  );

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(22, 124, w - 44, 14);
  ctx.fillStyle = pct >= 99 ? '#10b981' : '#f59e0b';
  ctx.fillRect(22, 124, ((w - 44) * pct) / 100, 14);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 14px Segoe UI, sans-serif';
  ctx.fillText(`${tr('Bộ phận đang xử lý:', 'Active Department:')} ${deptName}`, 22, 168);

  if (supremeOrder?.prompt) {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
    ctx.fillRect(22, 186, w - 44, 72);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 186, w - 44, 72);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 12.5px Segoe UI, sans-serif';
    ctx.fillText(tr('★ LỆNH TỐI CAO ĐANG THỰC THI:', '★ EXECUTING EXECUTIVE DIRECTIVE:'), 32, 208);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12.5px Segoe UI, sans-serif';
    ctx.fillText(supremeOrder.prompt.slice(0, 52), 32, 232);
  } else if (latest) {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
    ctx.fillRect(22, 186, w - 44, 72);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(22, 186, w - 44, 72);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12.5px Segoe UI, sans-serif';
    ctx.fillText(`${latest.fromName} → ${latest.toName}:`, 32, 208);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '12.5px Segoe UI, sans-serif';
    ctx.fillText((latest.text || '').slice(0, 54), 32, 232);
  }

  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.fillStyle = `rgba(245, 158, 11, ${0.4 + pulse * 0.6})`;
  ctx.beginPath();
  ctx.arc(w - 30, 31, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeaderNameplate(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(11, 17, 29, 0.92)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 448, 84, 16);
  ctx.fill();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 24px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(tr('★ LEADER MRT — ĐIỀU HÀNH', '★ LEADER MRT — EXECUTIVE'), 230, 44);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 16px Consolas, monospace';
  ctx.fillText(tr('EXECUTIVE AI COMMANDER • 6 PHÒNG BAN', 'EXECUTIVE AI COMMANDER • 6 DEPTS'), 230, 72);
}

function makeLeaderNameplateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 460;
  canvas.height = 96;
  drawLeaderNameplate(canvas);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { canvas };
  return tex;
}

function lerpAngle(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export function createLeaderMrt(materials) {
  const group = new THREE.Group();

  // 1. Static Executive Command Podium at (0, 0, -4.15)
  const podiumGroup = new THREE.Group();
  podiumGroup.position.copy(LEADER_POS);

  const dais = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.2, 0.08, 36),
    materials.coveSlate
  );
  dais.position.y = 0.04;
  dais.receiveShadow = true;
  dais.castShadow = true;
  podiumGroup.add(dais);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const daisRing = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.015, 8, 48), ringMat);
  daisRing.rotation.x = Math.PI / 2;
  daisRing.position.y = 0.075;
  podiumGroup.add(daisRing);

  const lectern = new THREE.Group();
  lectern.position.set(0, 0.08, 0.56);

  const oakPillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.98, 0.18), materials.oakWood);
  oakPillar.position.y = 0.49;
  oakPillar.castShadow = true;
  oakPillar.receiveShadow = true;
  lectern.add(oakPillar);

  const glassFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.94, 0.022),
    materials.luxuryGlass
  );
  glassFront.position.set(0, 0.49, 0.12);
  glassFront.renderOrder = 2;
  lectern.add(glassFront);

  const lecternGoldTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.022, 0.032),
    materials.champagneGold
  );
  lecternGoldTop.position.set(0, 0.96, 0.12);
  const lecternGoldBot = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.026, 0.034),
    materials.champagneGold
  );
  lecternGoldBot.position.set(0, 0.02, 0.12);
  lectern.add(lecternGoldTop, lecternGoldBot);

  const consoleDeck = new THREE.Group();
  consoleDeck.position.set(0, 1.0, 0.03);
  consoleDeck.rotation.x = -0.38;

  const deckFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.032, 0.52), materials.matteBlack);
  deckFrame.castShadow = true;
  consoleDeck.add(deckFrame);

  const consoleCanvas = document.createElement('canvas');
  consoleCanvas.width = 512;
  consoleCanvas.height = 296;
  const consoleCtx = consoleCanvas.getContext('2d');
  drawConsoleScreen(consoleCtx, 512, 296, null, null, false, 0);

  const consoleTex = new THREE.CanvasTexture(consoleCanvas);
  consoleTex.colorSpace = THREE.SRGBColorSpace;
  const consoleMat = new THREE.MeshStandardMaterial({
    map: consoleTex,
    emissiveMap: consoleTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.0,
    roughness: 0.22,
  });
  const consolePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.46), consoleMat);
  consolePlane.rotation.x = -Math.PI / 2;
  consolePlane.position.y = 0.018;
  consoleDeck.add(consolePlane);

  lectern.add(consoleDeck);
  podiumGroup.add(lectern);
  group.add(podiumGroup);

  // 2. Moving & Walking Stylized 3D Leader MRT Character
  const characterGroup = new THREE.Group();
  characterGroup.position.set(NAV_NODES.home.x, NAV_NODES.home.y, NAV_NODES.home.z);

  const suitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.08 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const tieMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b48c, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x16181f, roughness: 0.78 });
  const badgeMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });

  // Chibi Hip-pivoted Legs for cute bouncy walking stride
  const buildLeg = (sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx, 0.52, 0);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.38, 6, 12), suitMat);
    leg.position.y = -0.24;
    leg.castShadow = true;
    hip.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.18), materials.matteBlack);
    shoe.position.set(0, -0.48, 0.04);
    shoe.castShadow = true;
    hip.add(shoe);

    characterGroup.add(hip);
    return hip;
  };
  const leftLegPivot = buildLeg(-0.095);
  const rightLegPivot = buildLeg(0.095);

  // Chibi Upper Body
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.52, 0);

  const blazer = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.175, 0.35, 14), suitMat);
  blazer.position.y = 0.175;
  blazer.scale.set(1.14, 1, 0.78);
  blazer.castShadow = true;
  torsoGroup.add(blazer);

  const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.025), shirtMat);
  shirtV.position.set(0, 0.23, 0.115);
  torsoGroup.add(shirtV);

  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.2, 0.018), tieMat);
  tie.position.set(0, 0.2, 0.128);
  torsoGroup.add(tie);

  const lapelPin = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.06, 0.014), badgeMat);
  lapelPin.position.set(0.088, 0.26, 0.124);
  torsoGroup.add(lapelPin);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.36, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.054, 0.04, 10), skinMat);
  neck.position.y = 0.015;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 22, 18), skinMat);
  head.position.y = 0.235;
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Chibi Eyes + Catchlights + Blush Cheeks (facing +Z forward)
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.2 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.52 });
  for (const ex of [-0.078, 0.078]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), eyeMat);
    eye.scale.set(0.85, 1.18, 0.55);
    eye.position.set(ex, 0.23, 0.212);
    headGroup.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), glintMat);
    glint.position.set(ex + 0.008, 0.244, 0.226);
    headGroup.add(glint);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), blushMat);
    cheek.scale.set(1.2, 0.7, 0.35);
    cheek.position.set(ex * 1.48, 0.188, 0.198);
    headGroup.add(cheek);
  }

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.242, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.position.set(0, 0.252, -0.012);
  hair.scale.set(1.06, 0.98, 1.02);
  hair.rotation.x = -0.22;
  headGroup.add(hair);

  const glasses = new THREE.Mesh(
    new THREE.BoxGeometry(0.265, 0.046, 0.018),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.7 })
  );
  glasses.position.set(0, 0.235, 0.225);
  headGroup.add(glasses);

  torsoGroup.add(headGroup);

  // Left arm holds a glowing executive tablet when briefing
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.19, 0.31, 0);
  const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 8), suitMat);
  lUpper.position.set(0, -0.12, 0.04);
  lUpper.rotation.x = -0.35;
  lUpper.castShadow = true;
  const lFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.22, 6, 8), suitMat);
  lFore.position.set(0.02, -0.24, 0.18);
  lFore.rotation.x = -1.08;

  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.22), materials.matteBlack);
  tablet.position.set(0.04, -0.25, 0.3);
  tablet.rotation.x = 0.42;
  const tabletScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.135, 0.19),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  tabletScreen.rotation.x = -Math.PI / 2;
  tabletScreen.position.y = 0.009;
  tablet.add(tabletScreen);

  leftArm.add(lUpper, lFore, tablet);
  torsoGroup.add(leftArm);

  // Right arm gestures when briefing or swings when walking
  const rightArm = new THREE.Group();
  rightArm.position.set(0.205, 0.46, 0);
  const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 8), suitMat);
  rUpper.position.set(0, -0.12, 0.02);
  rUpper.rotation.x = -0.18;
  rUpper.castShadow = true;
  const rFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.22, 6, 8), suitMat);
  rFore.position.set(-0.02, -0.27, 0.08);
  rFore.rotation.x = -0.55;
  rightArm.add(rUpper, rFore);
  torsoGroup.add(rightArm);

  characterGroup.add(torsoGroup);

  // Floating Golden Nameplate Sprite
  const nameTex = makeLeaderNameplateTexture();
  const nameSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthWrite: false })
  );
  nameSprite.position.set(0, 2.1, 0);
  nameSprite.scale.set(1.85, 0.39, 1);
  characterGroup.add(nameSprite);

  // Dynamic Hitbox on Leader MRT
  const liveFocusPos = new THREE.Vector3(0.65, 1.88, -1.75);
  const liveFocusTarget = new THREE.Vector3(0, 1.38, -4.11);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 2.0, 0.95),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 1.0, 0);
  hitMesh.userData = {
    interactable: true,
    isAgent: true,
    isLeader: true,
    stationIndex: LEADER_STATION_IDX,
    kind: 'EXECUTIVE LEADER • AI',
    id: 'leader-mrt',
    title: tr('MRT — Leader Điều Hành', 'MRT — Executive Leader'),
    role: tr('CEO AI & Điều phối 6 phòng ban (18 AI Agents)', 'Executive AI Coordinator • 6 Depts (18 AI Agents)'),
    desc: tr(
      'Leader MRT trực tiếp đi tới từng phòng ban để giao việc, kiểm tra tiến độ, duyệt chuyển giai đoạn và đảm bảo chất lượng bàn giao.',
      'Leader MRT walks directly across all 6 glass departments to assign tasks, audit milestones, approve handoffs, and guarantee release SLA.'
    ),
    canvas: consoleCanvas,
    focusPos: liveFocusPos,
    focusTarget: liveFocusTarget,
    getMetrics: (alertMode, simState) => {
      const assign = getAgentAssignment(LEADER_STATION_IDX);
      return [
        { label: tr('Model AI', 'AI Model'), value: assign.model.name, tone: 'good' },
        { label: tr('Giọng AI', 'Voice'), value: `${assign.voiceId} (${assign.genderLabel})`, tone: 'good' },
        {
          label: tr('Di chuyển', 'Location'),
          value: isWalking
            ? tr('Đang đi tới phòng ban', 'Walking to department')
            : currentDeptIdx === null
              ? tr('Tại bục chỉ huy', 'At Command Podium')
              : tr(`Giao việc B${currentDeptIdx + 1}`, `Briefing Dept #${currentDeptIdx + 1}`),
          tone: 'warn',
        },
        {
          label: tr('Bộ phận phụ trách', 'Active Dept'),
          value: simState?.currentDept?.shortName || tr('1. Yêu cầu', '1. Intake'),
          tone: alertMode ? 'crit' : 'good',
        },
      ];
    },
  };
  characterGroup.add(hitMesh);

  group.add(characterGroup);

  // 3. Corridor Path-Following & Briefing State
  const worldPos = characterGroup.position; // Shared live Vector3 reference
  let currentNodeId = 'home';
  let currentDeptIdx = null;
  let pathQueue = [];
  let isWalking = false;
  let desiredYaw = 0;
  let stridePhase = 0;
  let autoWalk = true;
  let walkSpeedMult = 1;

  function walkToNode(targetNodeId, deptIdxOrNull) {
    if (currentNodeId === targetNodeId && pathQueue.length === 0) {
      currentDeptIdx = deptIdxOrNull;
      desiredYaw = deptIdxOrNull !== null ? getBriefingFacingYaw(deptIdxOrNull) : 0;
      return;
    }
    const route = computeLeaderPath(currentNodeId, targetNodeId);
    pathQueue = route;
    currentDeptIdx = deptIdxOrNull;
    isWalking = pathQueue.length > 0;
  }

  function walkToDepartment(deptIndex) {
    const nodeId = DEPT_TO_NODE[deptIndex];
    if (nodeId) {
      walkToNode(nodeId, deptIndex);
    }
  }

  function returnToPodium() {
    walkToNode('home', null);
  }

  function setAutoWalk(enabled) {
    autoWalk = Boolean(enabled);
  }

  function isAutoWalkEnabled() {
    return autoWalk;
  }

  function setWalkSpeed(mult) {
    walkSpeedMult = mult;
  }

  function getLiveCameraView(outPos, outTarget) {
    const yaw = characterGroup.rotation.y;
    const forwardX = Math.sin(yaw);
    const forwardZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    outPos.set(
      THREE.MathUtils.clamp(characterGroup.position.x + forwardX * 2.15 + rightX * 0.75, -8.1, 8.1),
      1.92,
      THREE.MathUtils.clamp(characterGroup.position.z + forwardZ * 2.15 + rightZ * 0.75, -6.1, 7.4)
    );
    outTarget.set(
      characterGroup.position.x,
      characterGroup.position.y + 1.32,
      characterGroup.position.z
    );
  }

  let consoleAccum = 0;
  function update(elapsed, delta, alertMode, simState, agentState, deptAnchors, supremeOrder = null) {
    const speaking = (agentState?.activeBubbles || []).some(
      (b) => b.stationIndex === LEADER_STATION_IDX
    );

    if (isWalking && pathQueue.length > 0) {
      const targetNode = pathQueue[0];
      const dx = targetNode.x - characterGroup.position.x;
      const dz = targetNode.z - characterGroup.position.z;
      const dist = Math.hypot(dx, dz);
      const moveSpeed = 2.35 * walkSpeedMult * (1 + ((simState?.speed || 1) - 1) * 0.35);
      const step = moveSpeed * delta;

      if (dist <= step + 0.03) {
        characterGroup.position.x = targetNode.x;
        characterGroup.position.z = targetNode.z;
        characterGroup.position.y = targetNode.y;
        currentNodeId = targetNode.id;
        pathQueue.shift();

        if (pathQueue.length === 0) {
          isWalking = false;
          desiredYaw = currentDeptIdx !== null ? getBriefingFacingYaw(currentDeptIdx) : 0;
        }
      } else {
        const vx = dx / dist;
        const vz = dz / dist;
        characterGroup.position.x += vx * step;
        characterGroup.position.z += vz * step;
        characterGroup.position.y = THREE.MathUtils.lerp(
          characterGroup.position.y,
          targetNode.y,
          Math.min(1, delta * 8)
        );
        desiredYaw = Math.atan2(dx, dz);
      }

      // Natural stride animation
      stridePhase += delta * 8.5 * walkSpeedMult;
      const swing = Math.sin(stridePhase) * 0.48;
      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.55;
      rightArm.rotation.x = swing * 0.72;
      torsoGroup.position.y = 0.82 + Math.abs(Math.sin(stridePhase)) * 0.032;
      characterGroup.rotation.y = lerpAngle(characterGroup.rotation.y, desiredYaw, Math.min(1, delta * 9));
    } else {
      // Arrived at department or podium: settle stride & perform briefing gestures
      leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, 0, Math.min(1, delta * 10));
      rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, 0, Math.min(1, delta * 10));

      if (currentDeptIdx === null && deptAnchors?.[simState?.stageIndex ?? 0]) {
        const activeAnchor = deptAnchors[simState.stageIndex];
        desiredYaw = THREE.MathUtils.clamp(
          Math.atan2(activeAnchor.center.x - characterGroup.position.x, activeAnchor.center.z - characterGroup.position.z),
          -0.95,
          0.95
        );
      }
      characterGroup.rotation.y = lerpAngle(characterGroup.rotation.y, desiredYaw, Math.min(1, delta * 5));

      torsoGroup.position.y = 0.82 + Math.sin(elapsed * 2.1) * 0.008;
      const briefing = speaking || currentDeptIdx !== null;
      leftArm.rotation.x = briefing ? -0.22 + Math.cos(elapsed * 3.2) * 0.06 : 0;
      rightArm.rotation.x = speaking
        ? -0.45 + Math.sin(elapsed * 5.2) * 0.22
        : currentDeptIdx !== null
          ? -0.28 + Math.sin(elapsed * 2.6) * 0.12
          : 0;
    }

    headGroup.rotation.y = speaking
      ? Math.sin(elapsed * 4.2) * 0.16
      : Math.sin(elapsed * 0.7) * 0.07;

    badgeMat.emissiveIntensity = speaking ? 2.4 : 1.1;
    nameSprite.position.y = 2.1 + Math.sin(elapsed * 2.0) * 0.02;

    // Keep clickable focus coordinates synced with live MRT position
    getLiveCameraView(liveFocusPos, liveFocusTarget);

    consoleAccum += delta;
    if (consoleAccum >= 0.35) {
      consoleAccum = 0;
      drawConsoleScreen(consoleCtx, 512, 296, simState, agentState, alertMode, elapsed, supremeOrder);
      consoleTex.needsUpdate = true;
    }
  }

  function setOutfitStyle(styleId = 'classic', customCfg = {}) {
    if (styleId === 'light') {
      suitMat.color.setHex(0xe2e8f0);
      shirtMat.color.setHex(0xffffff);
      tieMat.color.setHex(0x0284c7);
      tieMat.emissive.setHex(0x0369a1);
    } else if (styleId === 'white-uniform') {
      suitMat.color.setHex(0xf1f5f9);
      shirtMat.color.setHex(0xffffff);
      tieMat.color.setHex(0xdc2626);
      tieMat.emissive.setHex(0xb91c1c);
    } else if (styleId === 'pastel-dept') {
      suitMat.color.setHex(0xf5f5f4);
      shirtMat.color.setHex(0xffffff);
      tieMat.color.setHex(0xf59e0b);
      tieMat.emissive.setHex(0xd97706);
    } else if (styleId === 'custom') {
      suitMat.color.set(customCfg.outfitShirtColor || '#f1f5f9');
      shirtMat.color.setHex(0xffffff);
      const tieCol = customCfg.accent || '#0284c7';
      tieMat.color.set(tieCol);
      tieMat.emissive.set(tieCol);
    } else {
      suitMat.color.setHex(0x0f172a);
      shirtMat.color.setHex(0xf8fafc);
      tieMat.color.setHex(0xf59e0b);
      tieMat.emissive.setHex(0xd97706);
    }
  }

  function refreshLanguage() {
    if (nameTex?.userData?.canvas) {
      drawLeaderNameplate(nameTex.userData.canvas);
      nameTex.needsUpdate = true;
    }
    hitMesh.userData.title = tr('MRT — Leader Điều Hành', 'MRT — Executive Leader');
    hitMesh.userData.role = tr(
      'CEO AI & Điều phối 6 phòng ban (18 AI Agents)',
      'Executive AI Coordinator • 6 Depts (18 AI Agents)'
    );
    hitMesh.userData.desc = tr(
      'Leader MRT trực tiếp đi tới từng phòng ban để giao việc, kiểm tra tiến độ, duyệt chuyển giai đoạn và đảm bảo chất lượng bàn giao.',
      'Leader MRT walks directly across all 6 glass departments to assign tasks, audit milestones, approve handoffs, and guarantee release SLA.'
    );
  }

  return {
    group,
    interactables: [hitMesh],
    worldPos,
    walkToDepartment,
    returnToPodium,
    setAutoWalk,
    isAutoWalkEnabled,
    setWalkSpeed,
    getLiveCameraView,
    setOutfitStyle,
    refreshLanguage,
    update,
  };
}
