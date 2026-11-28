import * as THREE from 'three';

function buildCeilingCamera(materials) {
  const root = new THREE.Group();

  // Ceiling mounting plate & vertical drop arm
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 16), materials.matteBlack);
  plate.position.y = -0.012;
  root.add(plate);

  const dropArm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 12), materials.darkMetal);
  dropArm.position.y = -0.09;
  root.add(dropArm);

  // Panning swivel head
  const swivel = new THREE.Group();
  swivel.position.y = -0.18;

  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.08), materials.darkMetal);
  swivel.add(bracket);

  // Tilted cylindrical CCTV camera housing pointing along +Z local
  const bodyGroup = new THREE.Group();
  bodyGroup.rotation.x = 0.42;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.065, 0.24, 16), materials.deskTop);
  body.rotation.x = Math.PI / 2;
  body.position.z = 0.08;
  body.castShadow = true;
  bodyGroup.add(body);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.25), materials.matteBlack);
  hood.position.set(0, 0.055, 0.08);
  bodyGroup.add(hood);

  const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 16), materials.matteBlack);
  lensRing.rotation.x = Math.PI / 2;
  lensRing.position.z = 0.205;
  bodyGroup.add(lensRing);

  const lensGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.036, 16),
    new THREE.MeshStandardMaterial({ color: 0x0b1526, roughness: 0.1, metalness: 0.8 })
  );
  lensGlass.position.z = 0.219;
  bodyGroup.add(lensGlass);

  const recMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
  const recLed = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), recMat);
  recLed.position.set(0.042, 0.035, 0.19);
  bodyGroup.add(recLed);

  swivel.add(bodyGroup);
  root.add(swivel);

  return { root, swivel, recMat };
}

function buildFlycamDrone(materials) {
  const drone = new THREE.Group();

  // Aerodynamic central chassis
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.3), materials.deskTop);
  hull.castShadow = true;
  drone.add(hull);

  const topShell = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.24), materials.darkMetal);
  topShell.position.y = 0.048;
  drone.add(topShell);

  // Cyan glowing core stripe
  const coreLightMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const coreStripe = new THREE.Mesh(new THREE.BoxGeometry(0.246, 0.016, 0.22), coreLightMat);
  coreStripe.position.y = 0.01;
  drone.add(coreStripe);

  // 4 Diagonal Arms + Motors + Translucent Spinning Rotor Discs
  const rotors = [];
  const armOffsets = [
    [-0.22, -0.22, Math.PI / 4, 0x22c55e],  // Front-left (green nav)
    [0.22, -0.22, -Math.PI / 4, 0x22c55e],  // Front-right (green nav)
    [-0.22, 0.22, -Math.PI / 4, 0xef4444],  // Rear-left (red nav)
    [0.22, 0.22, Math.PI / 4, 0xef4444],    // Rear-right (red nav)
  ];

  const rotorMat = new THREE.MeshBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  for (const [ax, az, rotY, navHex] of armOffsets) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.02, 0.34), materials.matteBlack);
    arm.position.set(ax * 0.55, 0.01, az * 0.55);
    arm.rotation.y = rotY;
    arm.castShadow = true;
    drone.add(arm);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.042, 12), materials.darkMetal);
    motor.position.set(ax, 0.025, az);
    drone.add(motor);

    const navLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 8, 8),
      new THREE.MeshBasicMaterial({ color: navHex })
    );
    navLed.position.set(ax, 0.004, az);
    drone.add(navLed);

    // Rotor disc + 2 visible blades
    const rotorPivot = new THREE.Group();
    rotorPivot.position.set(ax, 0.052, az);

    const disc = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.145, 20), rotorMat);
    disc.rotation.x = -Math.PI / 2;
    rotorPivot.add(disc);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.004, 0.022), materials.matteBlack);
    rotorPivot.add(blade);

    drone.add(rotorPivot);
    rotors.push(rotorPivot);
  }

  // Underslung 2-axis Gimbal Camera + REC LED
  const gimbal = new THREE.Group();
  gimbal.position.set(0, -0.058, -0.08);

  const camSphere = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), materials.matteBlack);
  gimbal.add(camSphere);

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.03, 12),
    materials.chrome
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.position.z = -0.038;
  gimbal.add(camLens);

  const droneRecMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
  const droneRec = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), droneRecMat);
  droneRec.position.set(0.028, 0.02, -0.036);
  gimbal.add(droneRec);

  drone.add(gimbal);

  // Translucent Cyan Downward Optical Scan Cone
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.07,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const scanCone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 20, 1, true), scanMat);
  scanCone.position.set(0, -1.16, -0.08);
  drone.add(scanCone);

  // Invisible click hitbox so user can click the Flycam in 3D to switch to Flycam POV
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.35, 0.72),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.userData = {
    interactable: true,
    isFlycam: true,
    kind: 'FLYCAM GIÁM SÁT',
    id: 'flycam-01',
    title: 'Flycam Tuần Tra Tự Động (FLYCAM-01)',
    role: 'Giám sát không gian văn phòng & an ninh 3D',
  };
  drone.add(hitMesh);

  return { drone, rotors, gimbal, droneRecMat, scanMat, hitMesh };
}

export function createSurveillanceSystem(materials) {
  const group = new THREE.Group();
  const interactables = [];

  // 1. 4 Corner Ceiling CCTV Surveillance Cameras
  const cctvSpecs = [
    { pos: [-8.35, 5.08, 5.8], baseYaw: Math.PI * 0.78 },
    { pos: [8.35, 5.08, 5.8], baseYaw: -Math.PI * 0.78 },
    { pos: [-8.35, 5.08, -5.8], baseYaw: Math.PI * 0.24 },
    { pos: [8.35, 5.08, -5.8], baseYaw: -Math.PI * 0.24 },
  ];

  const cctvGroup = new THREE.Group();
  const cctvs = cctvSpecs.map((spec, idx) => {
    const cam = buildCeilingCamera(materials);
    cam.root.position.set(...spec.pos);
    cam.swivel.rotation.y = spec.baseYaw;
    cctvGroup.add(cam.root);
    return { ...cam, baseYaw: spec.baseYaw, phase: idx * 1.4 };
  });
  group.add(cctvGroup);

  // 2. Indoor Patrol Flycam Drone
  const flycam = buildFlycamDrone(materials);
  group.add(flycam.drone);
  interactables.push(flycam.hitMesh);

  const curPos = new THREE.Vector3(0, 3.7, 1.5);
  const nextPos = new THREE.Vector3();
  const flyTarget = new THREE.Vector3(0, 1.4, -2.5);
  const viewOffset = new THREE.Vector3();

  function sampleFlightPath(t, out) {
    // Smooth wide indoor figure-8 patrol well below ceiling coves (5.12m) & above partitions (1.75m)
    const x = Math.sin(t * 0.28) * 5.6;
    const z = 0.55 + Math.sin(t * 0.56) * 3.1;
    const y = 3.65 + Math.cos(t * 0.45) * 0.26;
    out.set(x, y, z);
  }

  function update(elapsed, delta, simState, nightFactor = 0) {
    // Pan ceiling CCTV cameras + blink REC LEDs
    const recBlink = Math.floor(elapsed * 2) % 2 === 0;
    for (const c of cctvs) {
      c.swivel.rotation.y = c.baseYaw + Math.sin(elapsed * 0.42 + c.phase) * 0.42;
      c.recMat.color.setHex(recBlink ? 0xff2244 : 0x550814);
    }

    // Spin 4 Flycam rotors rapidly
    for (let i = 0; i < flycam.rotors.length; i++) {
      flycam.rotors[i].rotation.y += delta * (i % 2 === 0 ? 38 : -38);
    }

    // Update Flycam flight position & banking
    sampleFlightPath(elapsed, curPos);
    sampleFlightPath(elapsed + 0.08, nextPos);
    flycam.drone.position.copy(curPos);

    const dx = nextPos.x - curPos.x;
    const dz = nextPos.z - curPos.z;
    const yaw = Math.atan2(-dx, -dz);
    flycam.drone.rotation.y = yaw;
    flycam.drone.rotation.x = -0.06;
    flycam.drone.rotation.z = THREE.MathUtils.clamp(-dx * 0.4, -0.14, 0.14);

    flycam.droneRecMat.color.setHex(recBlink ? 0xff2244 : 0x550814);
    flycam.scanMat.opacity = THREE.MathUtils.lerp(0.055, 0.13, nightFactor);

    // Smooth look target sweeping between active department & giant MRT SOFT HUB LED wall
    const stageIdx = simState?.stageIndex ?? 0;
    const deptX = (stageIdx % 3 - 1) * 3.6;
    flyTarget.set(
      THREE.MathUtils.lerp(deptX, 0, 0.45) + Math.sin(elapsed * 0.35) * 1.4,
      1.35,
      -2.2 + Math.cos(elapsed * 0.25) * 1.1
    );
  }

  function getFlycamView(outPos, outTarget) {
    viewOffset.set(0, -0.14, -0.18).applyEuler(flycam.drone.rotation);
    outPos.copy(flycam.drone.position).add(viewOffset);
    outTarget.copy(flyTarget);
  }

  function getTelemetry() {
    return {
      x: curPos.x.toFixed(1),
      y: curPos.y.toFixed(2),
      z: curPos.z.toFixed(1),
    };
  }

  function setEquipmentVisible(cfg = {}) {
    if (typeof cfg.showCctv === 'boolean') cctvGroup.visible = cfg.showCctv;
    if (typeof cfg.showFlycam === 'boolean') flycam.drone.visible = cfg.showFlycam;
  }

  return { group, interactables, update, getFlycamView, getTelemetry, setEquipmentVisible };
}
