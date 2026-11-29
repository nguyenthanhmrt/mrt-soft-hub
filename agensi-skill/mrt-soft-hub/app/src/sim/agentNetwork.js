import { DEPARTMENTS, EMPLOYEES_18 } from './softwareCompany.js';
import { getAgentAssignment } from './agentModels.js';

const DEPT_BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));

const CODE_PREFIXES = [
  'AGENT-PO-01',
  'AGENT-BA-02',
  'AGENT-UX-03',
  'AGENT-ARC-04',
  'AGENT-TL-05',
  'AGENT-SM-06',
  'AGENT-REL-07',
  'AGENT-OPS-08',
  'AGENT-SIG-09',
  'AGENT-AND-10',
  'AGENT-WIN-11',
  'AGENT-BE-12',
  'AGENT-QA-13',
  'AGENT-SEC-14',
  'AGENT-PRF-15',
  'AGENT-SRE-16',
  'AGENT-WAR-17',
  'AGENT-FIX-18',
];

const PEER_MAP = [
  [1, 2, 3],       // 0 Trang Bùi (PO) -> BA, UX, Architect
  [0, 2, 4],       // 1 Minh Thư (BA) -> PO, UX, Tech Lead
  [0, 1, 9],       // 2 Quốc Anh (UX) -> PO, BA, Android
  [4, 5, 9, 10],   // 3 Huy Hoàng (Architect) -> Tech Lead, Scrum, Android, Windows
  [3, 5, 11],      // 4 Tuấn Kiệt (Tech Lead) -> Architect, Scrum, Backend
  [3, 4, 12],      // 5 Hà My (Scrum) -> Architect, Tech Lead, QA
  [7, 8, 12, 15],  // 6 Hải Yến (Release) -> DevOps, Sign, QA, SRE
  [6, 8, 11],      // 7 Minh Nguyễn (DevOps) -> Release, Sign, Backend
  [6, 7, 9, 10],   // 8 Đức Võ (Code Sign) -> Release, DevOps, Android, Windows
  [10, 11, 12, 2], // 9 Phúc Thịnh (Android) -> Windows, Backend, QA, UX
  [9, 11, 12, 3],  // 10 Bảo Long (Windows) -> Android, Backend, QA, Architect
  [9, 10, 4, 14],  // 11 Linh Trần (Backend) -> Android, Windows, Tech Lead, Perf QA
  [13, 14, 9, 10], // 12 Khang Đỗ (QA Auto) -> Sec, Perf, Android, Windows
  [12, 14, 11, 6], // 13 Quỳnh Anh (Sec) -> QA, Perf, Backend, Release
  [12, 13, 11],    // 14 Tài Ngô (Perf) -> QA, Sec, Backend
  [16, 17, 6, 7],  // 15 Nam Phan (SRE) -> Warranty, Hotfix, Release, DevOps
  [15, 17, 12],    // 16 Vy Trương (Warranty) -> SRE, Hotfix, QA
  [15, 16, 9, 10], // 17 An Phạm (Hotfix) -> SRE, Warranty, Android, Windows
];

export const LEADER_STATION_IDX = 18;

export const AGENT_PROFILES_18 = EMPLOYEES_18.map((emp, idx) => ({
  ...emp,
  code: CODE_PREFIXES[idx],
  dept: DEPT_BY_ID[emp.deptId],
  peers: PEER_MAP[idx],
}));

export const LEADER_PROFILE = {
  stationIndex: LEADER_STATION_IDX,
  code: 'AGENT-CEO-MRT',
  name: 'MRT',
  role: 'Leader Điều Hành',
  deptId: 'executive',
  dept: {
    id: 'executive',
    index: -1,
    shortName: 'Leader MRT',
    name: 'Ban Điều Hành MRT',
    color: '#f59e0b',
    colorHex: 0xf59e0b,
  },
  peers: [0, 3, 9, 12, 6, 15],
};

function getProfile(stationIdx) {
  return stationIdx === LEADER_STATION_IDX ? LEADER_PROFILE : AGENT_PROFILES_18[stationIdx];
}

function formatTime(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function pickPlatformsText(proj) {
  return proj?.platformLabels?.length ? proj.platformLabels.join(' + ') : 'Android + Windows';
}

function buildRoleTasks(idx, proj) {
  const name = proj?.name || 'SmartPOS Bán Hàng';
  const plats = pickPlatformsText(proj);
  const feats = proj?.features || ['Nghiệp vụ lõi', 'Đồng bộ dữ liệu', 'Bảo mật'];
  const f0 = feats[0] || 'Nghiệp vụ cốt lõi';
  const f1 = feats[1] || 'Đồng bộ thời gian thực';
  const months = proj?.warrantyMonths || 24;

  switch (idx) {
    case 0:
      return {
        assignedTask: `Chốt phạm vi sản phẩm "${name}" cho ${plats}`,
        activeAction: `Đang phân rã User Story cho "${f0}"`,
        standbyAction: `Đang rà soát tiêu chí nghiệm thu của "${name}"`,
      };
    case 1:
      return {
        assignedTask: `Viết tài liệu đặc tả SRS & luồng nghiệp vụ "${name}"`,
        activeAction: `Đang chuẩn hóa đặc tả API & luồng "${f1}"`,
        standbyAction: `Đang cập nhật ma trận yêu cầu cho đội Dev & QA`,
      };
    case 2:
      return {
        assignedTask: `Thiết kế Wireframe & UI/UX đa màn hình (${plats})`,
        activeAction: `Đang vẽ prototype giao diện cảm ứng & desktop`,
        standbyAction: `Đang bàn giao Design Tokens cho Android & Windows`,
      };
    case 3:
      return {
        assignedTask: `Thiết kế kiến trúc hệ thống & đồng bộ dữ liệu "${name}"`,
        activeAction: `Đang dựng sơ đồ Event-Driven & Offline Sync DB`,
        standbyAction: `Đang review chuẩn kết nối giữa client và server`,
      };
    case 4:
      return {
        assignedTask: `Phân chia module code & chuẩn kỹ thuật cho ${plats}`,
        activeAction: `Đang chia backlog Sprint và giao task cho đội Xây dựng`,
        standbyAction: `Đang hỗ trợ gỡ vướng kỹ thuật cho các AI Dev`,
      };
    case 5:
      return {
        assignedTask: `Điều phối tiến độ 4 Sprint & loại bỏ điểm nghẽn`,
        activeAction: `Đang cân bằng tải công việc giữa 6 bộ phận AI`,
        standbyAction: `Đang theo dõi tốc độ hoàn thành Sprint trên Kanban`,
      };
    case 6:
      return {
        assignedTask: `Quản lý phát hành & phê duyệt bản dựng "${name}"`,
        activeAction: `Đang kiểm tra checklist phát hành lên Store/CDN`,
        standbyAction: `Đang chuẩn bị ghi chú phát hành Release Notes`,
      };
    case 7:
      return {
        assignedTask: `Vận hành pipeline CI/CD đóng gói tự động (${plats})`,
        activeAction: `Đang chạy build & xuất bản gói cài đặt tự động`,
        standbyAction: `Đang tối ưu cache Docker & thời gian build CI`,
      };
    case 8:
      return {
        assignedTask: `Ký số chứng chỉ doanh nghiệp (.AAB, .MSIX, .EXE)`,
        activeAction: `Đang ký số EV Code Signing & kiểm tra SHA-256`,
        standbyAction: `Đang quản lý kho chứng chỉ Google Play & Windows`,
      };
    case 9:
      return {
        assignedTask: `Lập trình ứng dụng Android (Kotlin + Jetpack Compose)`,
        activeAction: `Đang code màn hình Android & tích hợp "${f0}"`,
        standbyAction: `Đang tối ưu Room DB và xử lý build .APK/.AAB`,
      };
    case 10:
      return {
        assignedTask: `Lập trình phần mềm Windows Desktop (.NET 8 WinUI 3)`,
        activeAction: `Đang code giao diện Windows x64 & module "${f1}"`,
        standbyAction: `Đang tối ưu bộ cài .MSIX/.EXE và in ấn ngoại vi`,
      };
    case 11:
      return {
        assignedTask: `Phát triển Backend API & đồng bộ dữ liệu thời gian thực`,
        activeAction: `Đang viết endpoint đồng bộ & xác thực bảo mật JWT`,
        standbyAction: `Đang tinh chỉnh kết nối PostgreSQL & Redis Cache`,
      };
    case 12:
      return {
        assignedTask: `Chạy kiểm thử tự động E2E cho ${plats}`,
        activeAction: `Đang chạy bộ test giả lập Android 14 & Windows 11`,
        standbyAction: `Đang kiểm tra hồi quy các ca kiểm thử chức năng`,
      };
    case 13:
      return {
        assignedTask: `Kiểm định bảo mật OWASP & phân quyền dữ liệu`,
        activeAction: `Đang quét lỗ hổng API, mã hóa token & quyền truy cập`,
        standbyAction: `Đang rà soát chứng chỉ bảo mật trước khi phát hành`,
      };
    case 14:
      return {
        assignedTask: `Đo kiểm hiệu năng chịu tải & độ trễ p95 hệ thống`,
        activeAction: `Đang bắn tải 10.000 request/s kiểm tra độ ổn định`,
        standbyAction: `Đang phân tích mức tiêu thụ RAM/CPU trên thiết bị`,
      };
    case 15:
      return {
        assignedTask: `Giám sát vận hành production SLA 99.98% 24/7`,
        activeAction: `Đang theo dõi telemetry & log lỗi thời gian thực`,
        standbyAction: `Đang giám sát độ sẵn sàng máy chủ & cảnh báo sớm`,
      };
    case 16:
      return {
        assignedTask: `Tiếp nhận phản hồi & hỗ trợ bảo hành ${months} tháng`,
        activeAction: `Đang xử lý yêu cầu khách hàng & phân loại ticket`,
        standbyAction: `Đang trực tổng đài chăm sóc khách hàng sau bàn giao`,
      };
    case 17:
    default:
      return {
        assignedTask: `Phát triển bản vá Hotfix & cập nhật OTA / Auto-Updater`,
        activeAction: `Đang đóng gói bản vá nóng & kiểm tra tương thích ngược`,
        standbyAction: `Đang sẵn sàng vá lỗi khẩn cấp dưới 2 giờ theo SLA`,
      };
  }
}

export function createAgentNetwork(initialSimState) {
  let messages = [];
  let activeBubbles = [];
  let activeLink = null;
  let msgCounter = 0;
  let dialogAccum = 0;
  let scriptIdx = 0;

  function pushExchange(fromIdx, toIdx, text, kind = 'peer', ttl = 4.6) {
    const from = getProfile(fromIdx);
    const to = getProfile(toIdx);
    if (!from || !to) return null;
    const fromAssign = getAgentAssignment(fromIdx);

    const entry = {
      id: `msg-${++msgCounter}`,
      timeStr: formatTime(),
      fromStation: fromIdx,
      fromCode: from.code,
      fromName: from.name,
      fromRole: from.role,
      fromModelName: fromAssign.model.name,
      fromGender: fromAssign.gender,
      fromVoiceId: fromAssign.voiceId,
      fromColor: from.dept.color,
      toStation: toIdx,
      toCode: to.code,
      toName: to.name,
      toRole: to.role,
      toColor: to.dept.color,
      text,
      kind,
    };

    messages = [...messages, entry].slice(-40);
    activeBubbles = [
      {
        stationIndex: fromIdx,
        name: from.name,
        role: from.role,
        modelName: fromAssign.model.name,
        color: from.dept.color,
        text,
        ttl,
      },
    ];
    activeLink = {
      fromStation: fromIdx,
      toStation: toIdx,
      colorHex: from.dept.colorHex,
      ttl: Math.min(3.6, ttl),
      maxTtl: Math.min(3.6, ttl),
    };
    return entry;
  }

  function addReplyBubble(stationIdx, text, ttl = 4.2) {
    const agent = getProfile(stationIdx);
    if (!agent) return;
    const assign = getAgentAssignment(stationIdx);
    const existing = activeBubbles.filter((b) => b.stationIndex !== stationIdx).slice(0, 1);
    activeBubbles = [
      ...existing,
      {
        stationIndex: stationIdx,
        name: agent.name,
        role: agent.role,
        modelName: assign.model.name,
        color: agent.dept.color,
        text,
        ttl,
      },
    ];
  }

  function getAgentStatus(stationIndex, simState) {
    const assign = getAgentAssignment(stationIndex);
    if (stationIndex === LEADER_STATION_IDX) {
      const proj = simState?.project;
      const projName = proj?.name || 'SmartPOS Bán Hàng';
      const plats = pickPlatformsText(proj);
      const overallPct = Math.round((simState?.overallProgress ?? 0.1) * 100);
      const activeDept = simState?.currentDept || DEPARTMENTS[0];
      const leadNames = LEADER_PROFILE.peers.map((pIdx) => {
        const p = AGENT_PROFILES_18[pIdx];
        return `${p.name} (${p.dept.shortName})`;
      });
      return {
        stationIndex: LEADER_STATION_IDX,
        code: LEADER_PROFILE.code,
        name: LEADER_PROFILE.name,
        role: LEADER_PROFILE.role,
        gender: assign.gender,
        genderLabel: assign.genderLabel,
        modelId: assign.modelId,
        modelName: assign.model.name,
        modelProvider: assign.model.provider,
        modelColor: assign.model.color,
        voiceId: assign.voiceId,
        concreteMission: assign.mission,
        deptId: LEADER_PROFILE.deptId,
        deptName: LEADER_PROFILE.dept.name,
        deptColor: LEADER_PROFILE.dept.color,
        deptColorHex: LEADER_PROFILE.dept.colorHex,
        stageIndex: simState?.stageIndex ?? 0,
        deptStatus: 'active',
        progressPct: overallPct,
        stateLabel: `Đang điều hành tổng thể (${overallPct}%)`,
        assignedTask: `Điều phối 6 phòng ban (18 AI Agent) hoàn thiện "${projName}" (${plats})`,
        currentAction: `Đang chỉ đạo ${activeDept.name} triển khai "${projName}" (${overallPct}%)`,
        workingWith: leadNames.join(', '),
        peers: LEADER_PROFILE.peers,
      };
    }

    const profile = AGENT_PROFILES_18[stationIndex] || AGENT_PROFILES_18[0];
    const proj = simState?.project;
    const stageIdx = simState?.stageIndex ?? 0;
    const st = simState ? simState.stageStatus[profile.dept.index] : 'active';
    const pct =
      st === 'done'
        ? 100
        : st === 'active'
          ? Math.round((simState?.stageProgress ?? 0.1) * 100)
          : 0;

    const tasks = buildRoleTasks(stationIndex, proj);
    const stateLabel =
      st === 'active'
        ? `Đang thực thi (${pct}%)`
        : st === 'done'
          ? 'Đã hoàn tất bàn giao (100%)'
          : 'Đang chuẩn bị tiếp nhận';

    const currentAction =
      st === 'active'
        ? tasks.activeAction
        : st === 'done'
          ? `Đã xong phần việc giai đoạn ${profile.dept.shortName}, sẵn sàng hỗ trợ chéo`
          : tasks.standbyAction;

    const peerNames = profile.peers.map((pIdx) => {
      const p = AGENT_PROFILES_18[pIdx];
      return `${p.name} (${p.role})`;
    });

    return {
      stationIndex,
      code: profile.code,
      name: profile.name,
      role: profile.role,
      gender: assign.gender,
      genderLabel: assign.genderLabel,
      modelId: assign.modelId,
      modelName: assign.model.name,
      modelProvider: assign.model.provider,
      modelColor: assign.model.color,
      voiceId: assign.voiceId,
      concreteMission: assign.mission,
      deptId: profile.deptId,
      deptName: profile.dept.name,
      deptColor: profile.dept.color,
      deptColorHex: profile.dept.colorHex,
      stageIndex: stageIdx,
      deptStatus: st,
      progressPct: pct,
      stateLabel,
      assignedTask: tasks.assignedTask,
      currentAction,
      workingWith: peerNames.join(', '),
      peers: profile.peers,
    };
  }

  function buildStageDialoguePool(simState) {
    const proj = simState?.project;
    const projName = proj?.name || 'SmartPOS';
    const plats = pickPlatformsText(proj);
    const hasAndroid = proj?.platforms?.includes('android');
    const hasWin = proj?.platforms?.includes('windows');
    const stageIdx = simState?.stageIndex ?? 0;

    if (stageIdx === 0) {
      return [
        [0, 1, `Minh Thư ơi, chốt giúp mình danh sách tính năng cốt lõi cho "${projName}" (${plats}) nhé.`],
        [1, 2, `Quốc Anh kiểm tra luồng màn hình chính, mình đã tách xong 3 module nghiệp vụ trong SRS.`],
        [2, 3, `Anh Huy Hoàng xem trước wireframe nhé, em thiết kế tương thích cả cảm ứng lẫn desktop.`],
      ];
    }
    if (stageIdx === 1) {
      return [
        [3, 4, `Tuấn Kiệt, mình chốt kiến trúc Offline-First Sync cho "${projName}", cậu chia task Sprint nhé.`],
        [4, 9, `Phúc Thịnh chuẩn bị base Kotlin Compose cho bản Android, nhớ đồng bộ API với Linh Trần.`],
        [4, 10, `Bảo Long chuẩn bị cấu trúc .NET 8 WinUI 3 cho bản Windows x64 nhé.`],
        [5, 12, `Khang Đỗ xem trước kế hoạch 4 Sprint để chuẩn bị bộ test case sớm.`],
      ];
    }
    if (stageIdx === 2) {
      const list = [
        [11, 9, `Phúc Thịnh ơi, API đồng bộ đơn hàng xong rồi, cậu ghép vào app Android nhé.`],
        [11, 10, `Bảo Long kéo endpoint mới về tích hợp cho client Windows desktop luôn nha.`],
        [9, 10, `Mình xong luồng quét QR trên Android rồi, đang đối chiếu payload JSON với bản Windows.`],
      ];
      if (!hasAndroid) list[0] = [4, 11, `Linh Trần kiểm tra lại tối ưu truy vấn DB cho "${projName}" giúp team nhé.`];
      if (!hasWin) list[1] = [9, 11, `Bản Android gọi API ổn định ở 18ms rồi, mình đẩy commit lên nhánh chính đây.`];
      return list;
    }
    if (stageIdx === 3) {
      return [
        [12, 9, `Phúc Thịnh ơi, bộ test E2E Android 14 pass 100%, không còn lỗi crash giao diện.`],
        [12, 10, `Bảo Long kiểm tra giúp case DPI 150% trên Windows 11, QA vừa xác nhận đạt chuẩn.`],
        [13, 11, `Linh Trần yên tâm nhé, mình quét bảo mật OWASP và JWT token đều an toàn.`],
        [14, 6, `Chị Hải Yến ơi, hiệu năng p95 đạt 18ms ở mức 10k RPS — sẵn sàng đóng gói phát hành!`],
      ];
    }
    if (stageIdx === 4) {
      const pkgText = hasAndroid && hasWin ? '.AAB và .MSIX/.EXE' : hasAndroid ? '.AAB/.APK' : '.MSIX/.EXE';
      return [
        [6, 7, `Minh Nguyễn kích hoạt pipeline đóng gói ${pkgText} cho "${projName}" ${simState.version} nhé.`],
        [7, 8, `Build xanh 100% rồi Đức Võ ơi, sang bước ký số chứng chỉ phát hành ngay.`],
        [8, 6, `Đã ký số EV Code Signing & kiểm tra SHA-256 xong, sẵn sàng đẩy lên Store/CDN.`],
        [6, 15, `Nam Phan chuẩn bị tiếp nhận bàn giao bản phát hành để giám sát Production 24/7 nhé.`],
      ];
    }
    return [
      [15, 16, `Hệ thống "${projName}" ${simState.version} đang chạy ổn định SLA 99.98%, chưa ghi nhận lỗi P1.`],
      [16, 17, `An Phạm giữ sẵn nhánh Hotfix nhé, mình đang trực kênh bảo hành ${proj?.warrantyMonths || 24} tháng.`],
      [17, 12, `Khang Đỗ hỗ trợ chạy regression nhanh mỗi khi có bản vá bảo hành OTA nha.`],
    ];
  }

  function buildHandoffDialogue(prevIdx, nextIdx, simState) {
    const projName = simState?.project?.name || 'SmartPOS';
    const handoffs = {
      1: [LEADER_STATION_IDX, 3, `Tốt lắm đội BA! Leader MRT duyệt SRS "${projName}" — Huy Hoàng bắt đầu Kiến trúc & Sprint nhé.`],
      2: [LEADER_STATION_IDX, 9, `Kiến trúc xong! Leader MRT lệnh đội Xây dựng (Android, Windows, Backend) tăng tốc code ngay.`],
      3: [LEADER_STATION_IDX, 12, `Hoàn tất build! Leader MRT chuyển giao sang Khang Đỗ & đội QA kiểm thử tự động & bảo mật.`],
      4: [LEADER_STATION_IDX, 6, `QA đạt 100%! Leader MRT phê duyệt Hải Yến đóng gói & ký số phân phối "${projName}".`],
      5: [LEADER_STATION_IDX, 15, `Chính thức phát hành "${projName}" ${simState.version}! Nam Phan & đội Bảo hành trực SLA 24/7.`],
    };
    return handoffs[nextIdx] || [LEADER_STATION_IDX, nextIdx * 3, `Leader MRT chuyển giai đoạn "${projName}".`];
  }

  function resetForProject(simState) {
    messages = [];
    activeBubbles = [];
    activeLink = null;
    dialogAccum = 0;
    scriptIdx = 0;

    const projName = simState?.project?.name || 'SmartPOS';
    const plats = pickPlatformsText(simState?.project);
    pushExchange(
      LEADER_STATION_IDX,
      0,
      `Leader MRT phát lệnh khởi động "${projName}" (${plats})! Trang Bùi và đội BA bắt đầu phân tích yêu cầu ngay.`,
      'handoff',
      5.2
    );
  }

  function update(delta, simState, stageChanged) {
    // Tick bubble & beam lifetimes
    activeBubbles = activeBubbles
      .map((b) => ({ ...b, ttl: b.ttl - delta }))
      .filter((b) => b.ttl > 0);

    if (activeLink) {
      activeLink.ttl -= delta;
      if (activeLink.ttl <= 0) {
        activeLink = null;
      }
    }

    if (simState?.paused) return;

    if (stageChanged) {
      const nextIdx = simState.stageIndex;
      const prevIdx = Math.max(0, nextIdx - 1);
      const [fromIdx, toIdx, txt] = buildHandoffDialogue(prevIdx, nextIdx, simState);
      pushExchange(fromIdx, toIdx, txt, 'handoff', 4.8);
      dialogAccum = 0;
      return;
    }

    dialogAccum += delta * (simState?.speed || 1);
    if (dialogAccum >= 3.2) {
      dialogAccum = 0;
      const pool = buildStageDialoguePool(simState);
      const [fromIdx, toIdx, txt] = pool[scriptIdx % pool.length];
      scriptIdx += 1;
      pushExchange(fromIdx, toIdx, txt, 'peer', 4.2);
    }
  }

  function askAgent(stationIndex, rawQuestion, simState) {
    const status = getAgentStatus(stationIndex, simState);
    const agent = getProfile(stationIndex);
    const q = (rawQuestion || '').trim().toLowerCase();
    const projName = simState?.project?.name || 'SmartPOS';
    const plats = pickPlatformsText(simState?.project);
    const activeDept = simState?.currentDept || DEPARTMENTS[0];

    let reply = '';
    let pingPeerIdx = stationIndex === LEADER_STATION_IDX ? activeDept.stations[0] : agent.peers[0];

    if (stationIndex === LEADER_STATION_IDX) {
      const overallPct = Math.round((simState?.overallProgress ?? 0) * 100);
      if (q.includes('nhiệm vụ') || q.includes('vai trò') || q.includes('phụ trách')) {
        reply = `Mình là Leader MRT (${agent.code}) — người điều hành chung toàn công ty MRT SOFT HUB: điều phối 6 phòng ban, duyệt từng giai đoạn từ Yêu cầu đến Bảo hành.`;
      } else if (q.includes('trao đổi') || q.includes('phối hợp') || q.includes('ai')) {
        const lead = AGENT_PROFILES_18[activeDept.stations[0]];
        reply = `Leader MRT đang trao đổi trực tiếp với ${lead.name} (${activeDept.name}) và giám sát đồng bộ cả 6 bộ phận cho "${projName}".`;
      } else if (q.includes('qa') || q.includes('kiểm thử') || q.includes('lỗi')) {
        pingPeerIdx = 12;
        reply = `Leader MRT đã yêu cầu Khang Đỗ (QA Lead) siết chặt test tự động & bảo mật OWASP cho "${projName}" trước khi phát hành.`;
      } else if (q.includes('android')) {
        pingPeerIdx = 9;
        reply = `Leader MRT báo cáo mảng Android của "${projName}" do Phúc Thịnh dẫn dắt, build .AAB/.APK theo đúng chuẩn Google Play.`;
      } else if (q.includes('windows')) {
        pingPeerIdx = 10;
        reply = `Leader MRT báo cáo mảng Windows Desktop (.MSIX/.EXE) của "${projName}" do Bảo Long phụ trách, tiến độ đang đồng bộ.`;
      } else if (q.includes('bảo hành') || q.includes('sla')) {
        pingPeerIdx = 16;
        reply = `Leader MRT cam kết gói bảo hành ${simState?.project?.warrantyMonths || 24} tháng (SLA 99.98%) do Nam Phan & Vy Trương trực 24/7.`;
      } else {
        reply = `Leader MRT báo cáo tổng thể: Dự án "${projName}" (${plats}) đã đạt ${overallPct}%, đang ở bước ${activeDept.name} (${simState?.version || 'v1.0.0'}).`;
      }
    } else if (!q || q.includes('làm gì') || q.includes('đang làm') || q.includes('việc')) {
      reply = `Mình là ${agent.name} (${agent.role} • ${agent.code}). Hiện tại mình ${status.currentAction.toLowerCase()} cho dự án "${projName}" (${status.stateLabel}).`;
    } else if (q.includes('nhiệm vụ') || q.includes('vai trò') || q.includes('phụ trách')) {
      reply = `Nhiệm vụ chính của mình tại bộ phận ${status.deptName} là: ${status.assignedTask}. Đầu ra phối hợp với ${getProfile(pingPeerIdx).name}.`;
    } else if (q.includes('qa') || q.includes('kiểm thử') || q.includes('lỗi') || q.includes('bug')) {
      pingPeerIdx = 12;
      reply = `Mình vừa nhắn kiểm tra nhanh với Khang Đỗ (QA Automation Lead) về chất lượng "${projName}" — các ca test chính đều đang được theo dõi chặt chẽ.`;
    } else if (q.includes('android')) {
      pingPeerIdx = 9;
      reply = `Phần Android của "${projName}" do Phúc Thịnh phụ trách bằng Kotlin + Jetpack Compose, đang đồng bộ luồng dữ liệu với đội mình.`;
    } else if (q.includes('windows') || q.includes('desktop')) {
      pingPeerIdx = 10;
      reply = `Phần Windows Desktop (.NET 8 WinUI 3 / .MSIX/.EXE) do Bảo Long phụ trách, mình đang phối hợp đồng bộ API & định dạng dữ liệu.`;
    } else if (q.includes('bảo hành') || q.includes('sla') || q.includes('hotfix')) {
      pingPeerIdx = 16;
      reply = `Sau khi phát hành, Vy Trương và An Phạm ở bộ phận Bảo hành (${simState?.project?.warrantyMonths || 24} tháng) sẽ trực 24/7 và vá lỗi Hotfix dưới 2 giờ.`;
    } else if (q.includes('trao đổi') || q.includes('phối hợp') || q.includes('ai') || q.includes('team')) {
      const p1 = getProfile(agent.peers[0]);
      const p2 = getProfile(agent.peers[1] ?? agent.peers[0]);
      reply = `Mình đang trao đổi trực tiếp với ${p1.name} (${p1.role}) và ${p2.name} (${p2.role}) để đồng bộ tiến độ "${projName}" trên ${plats}.`;
    } else {
      reply = `Đã rõ yêu cầu "${rawQuestion.trim()}"! Mình (${agent.name} — ${agent.role}) đang ${status.currentAction.toLowerCase()} và sẽ báo lại cho ${getProfile(pingPeerIdx).name}.`;
    }

    const userMsg = {
      id: `msg-${++msgCounter}`,
      timeStr: formatTime(),
      fromStation: -1,
      fromCode: 'USER',
      fromName: 'Bạn (Quản lý)',
      fromRole: 'Chỉ đạo trực tiếp',
      fromColor: '#f8fafc',
      toStation: stationIndex,
      toCode: agent.code,
      toName: agent.name,
      toRole: agent.role,
      toColor: agent.dept.color,
      text: rawQuestion?.trim() || 'Hỏi trạng thái công việc',
      kind: 'user',
    };

    const replyMsg = {
      id: `msg-${++msgCounter}`,
      timeStr: formatTime(),
      fromStation: stationIndex,
      fromCode: agent.code,
      fromName: agent.name,
      fromRole: agent.role,
      fromColor: agent.dept.color,
      toStation: -1,
      toCode: 'USER',
      toName: 'Bạn',
      toRole: 'Phản hồi tiếng Việt',
      toColor: '#f8fafc',
      text: reply,
      kind: 'reply',
    };

    messages = [...messages, userMsg, replyMsg].slice(-40);

    let peerMessage = null;
    if (pingPeerIdx !== stationIndex) {
      const peer = getProfile(pingPeerIdx);
      peerMessage = pushExchange(
        stationIndex,
        pingPeerIdx,
        stationIndex === LEADER_STATION_IDX
          ? `Leader MRT chỉ đạo @${peer.name}: kiểm tra & cập nhật tiến độ "${projName}" ngay nhé!`
          : `@${peer.name}, vừa nhận câu hỏi từ quản lý về "${projName}" — xác nhận tiến độ giúp mình nhé!`,
        'peer',
        4.5
      );
    }
    addReplyBubble(stationIndex, reply, 5.0);

    return { reply, userMsg, replyMsg, peerMessage, status };
  }

  function broadcastDirective(rawText, simState) {
    const text = (rawText || '').trim();
    if (!text) return null;
    const dept = simState?.currentDept || DEPARTMENTS[0];
    const leadIdx = dept.stations[0];
    const lead = getProfile(leadIdx);

    const userMsg = {
      id: `msg-${++msgCounter}`,
      timeStr: formatTime(),
      fromStation: -1,
      fromCode: 'USER',
      fromName: 'Bạn (Giám đốc)',
      fromRole: 'Chỉ đạo qua Leader MRT',
      fromColor: '#f8fafc',
      toStation: LEADER_STATION_IDX,
      toCode: LEADER_PROFILE.code,
      toName: 'Leader MRT',
      toRole: LEADER_PROFILE.role,
      toColor: LEADER_PROFILE.dept.color,
      text,
      kind: 'user',
    };
    messages = [...messages, userMsg].slice(-40);

    const followUp = pushExchange(
      LEADER_STATION_IDX,
      leadIdx,
      `Leader MRT tiếp nhận chỉ đạo "${text}"! ${lead.name} (${dept.shortName}) triển khai ngay cho "${simState?.project?.name || 'dự án'}" nhé.`,
      'directive',
      5.0
    );
    return { userMsg, followUp };
  }

  function onWarrantyTicket(ticket, simState) {
    const first = pushExchange(
      LEADER_STATION_IDX,
      16,
      `Leader MRT kích hoạt ưu tiên SLA cho ${ticket.id} (${ticket.platform}): Vy Trương điều phối vá lỗi gấp!`,
      'warranty',
      5.0
    );
    const second = pushExchange(
      17,
      12,
      `An Phạm đã build xong Hotfix ${ticket.version} cho ${ticket.id}, Khang Đỗ verify trước khi đẩy OTA!`,
      'warranty',
      5.2
    );
    addReplyBubble(LEADER_STATION_IDX, `Đang chỉ đạo xử lý khẩn ${ticket.id} (${ticket.version})`, 4.8);
    return { first, second };
  }

  function runAgentTask(stationIndex, simState) {
    const status = getAgentStatus(stationIndex, simState);
    const agent = getProfile(stationIndex);
    const proj = simState?.project;
    const projName = proj?.name || 'SmartPOS Bán Hàng';
    const plats = pickPlatformsText(proj);
    const deliverable =
      proj?.stageDetails?.[status.dept?.index ?? simState?.stageIndex ?? 0]?.deliverables?.[0] ||
      status.assignedTask;

    const report =
      `[${status.modelName}] ${status.name} (${status.role}) đang thực thi nhiệm vụ "${status.concreteMission}" cho dự án ${projName} (${plats}). Đầu ra trọng tâm: ${deliverable}.`;
    const speechText =
      `Xin báo cáo, tôi là ${status.name}, dùng mô hình ${status.modelName}. Hiện tôi đang thực hiện nhiệm vụ ${status.concreteMission} cho dự án ${projName}.`;

    const peerIdx =
      stationIndex === LEADER_STATION_IDX
        ? (simState?.currentDept?.stations?.[0] ?? 0)
        : (agent.peers?.[0] ?? 0);
    pushExchange(stationIndex, peerIdx, report, 'task', 5.2);
    addReplyBubble(stationIndex, report, 5.2);

    return {
      stationIndex,
      agentName: status.name,
      role: status.role,
      gender: status.gender,
      modelName: status.modelName,
      voiceId: status.voiceId,
      report,
      speechText,
    };
  }

  function postExternalAgentUpdate(stationIndex, statusText, peerIdx = null) {
    const idx =
      stationIndex === LEADER_STATION_IDX
        ? LEADER_STATION_IDX
        : Math.max(0, Math.min(17, Number(stationIndex) || 0));
    const agent = getProfile(idx);
    const targetPeer =
      peerIdx !== null && peerIdx !== undefined
        ? Number(peerIdx)
        : idx === LEADER_STATION_IDX
          ? 0
          : (agent?.peers?.[0] ?? LEADER_STATION_IDX);
    const msg = String(statusText || 'Active task synchronized').trim().slice(0, 240);
    pushExchange(idx, targetPeer, msg, 'task', 6.0);
    addReplyBubble(idx, msg, 6.0);
    return {
      stationIndex: idx,
      agentName: agent?.name || 'Agent',
      code: agent?.code || 'AGENT',
      message: msg,
    };
  }

  // Seed initial conversation on startup
  resetForProject(initialSimState);

  function getState() {
    return {
      messages: [...messages],
      activeBubbles: [...activeBubbles],
      activeLink: activeLink ? { ...activeLink } : null,
      latestMessage: messages[messages.length - 1] || null,
    };
  }

  return {
    getAgentStatus,
    update,
    askAgent,
    runAgentTask,
    postExternalAgentUpdate,
    broadcastDirective,
    onWarrantyTicket,
    resetForProject,
    getState,
  };
}
