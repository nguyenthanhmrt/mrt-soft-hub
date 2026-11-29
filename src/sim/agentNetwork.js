import { DEPARTMENTS, EMPLOYEES_18 } from './softwareCompany.js';
import { getAgentAssignment } from './agentModels.js';
import { tr, isEnglish } from '../ui/i18n.js';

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
  [1, 2, 3],       // 0 Trang Bui (PO) -> BA, UX, Architect
  [0, 2, 4],       // 1 Minh Thu (BA) -> PO, UX, Tech Lead
  [0, 1, 9],       // 2 Quoc Anh (UX) -> PO, BA, Android
  [4, 5, 9, 10],   // 3 Huy Hoang (Architect) -> Tech Lead, Scrum, Android, Windows
  [3, 5, 11],      // 4 Tuan Kiet (Tech Lead) -> Architect, Scrum, Backend
  [3, 4, 12],      // 5 Ha My (Scrum) -> Architect, Tech Lead, QA
  [7, 8, 12, 15],  // 6 Hai Yen (Release) -> DevOps, Sign, QA, SRE
  [6, 8, 11],      // 7 Minh Nguyen (DevOps) -> Release, Sign, Backend
  [6, 7, 9, 10],   // 8 Duc Vo (Code Sign) -> Release, DevOps, Android, Windows
  [10, 11, 12, 2], // 9 Phuc Thinh (Android) -> Windows, Backend, QA, UX
  [9, 11, 12, 3],  // 10 Bao Long (Windows) -> Android, Backend, QA, Architect
  [9, 10, 4, 14],  // 11 Linh Tran (Backend) -> Android, Windows, Tech Lead, Perf QA
  [13, 14, 9, 10], // 12 Khang Do (QA Auto) -> Sec, Perf, Android, Windows
  [12, 14, 11, 6], // 13 Quynh Anh (Sec) -> QA, Perf, Backend, Release
  [12, 13, 11],    // 14 Tai Ngo (Perf) -> QA, Sec, Backend
  [16, 17, 6, 7],  // 15 Nam Phan (SRE) -> Warranty, Hotfix, Release, DevOps
  [15, 17, 12],    // 16 Vy Truong (Warranty) -> SRE, Hotfix, QA
  [15, 16, 9, 10], // 17 An Pham (Hotfix) -> SRE, Warranty, Android, Windows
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
  get role() {
    return tr('Leader Điều Hành', 'Executive AI Leader');
  },
  deptId: 'executive',
  dept: {
    id: 'executive',
    index: -1,
    get shortName() {
      return tr('Leader MRT', 'Leader MRT');
    },
    get name() {
      return tr('Ban Điều Hành MRT', 'MRT Executive Board');
    },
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
  const name = proj?.name || tr('SmartPOS Bán Hàng', 'SmartPOS Omnichannel Suite');
  const plats = pickPlatformsText(proj);
  const feats = proj?.features || [
    tr('Nghiệp vụ lõi', 'Core workflows'),
    tr('Đồng bộ dữ liệu', 'Data sync'),
    tr('Bảo mật', 'Security'),
  ];
  const f0 = feats[0] || tr('Nghiệp vụ cốt lõi', 'Core workflows');
  const f1 = feats[1] || tr('Đồng bộ thời gian thực', 'Real-time sync');
  const months = proj?.warrantyMonths || 24;

  const viTasks = [
    {
      assignedTask: `Chốt phạm vi sản phẩm "${name}" cho ${plats}`,
      activeAction: `Đang phân rã User Story cho "${f0}"`,
      standbyAction: `Đang rà soát tiêu chí nghiệm thu của "${name}"`,
    },
    {
      assignedTask: `Viết tài liệu đặc tả SRS & luồng nghiệp vụ "${name}"`,
      activeAction: `Đang chuẩn hóa đặc tả API & luồng "${f1}"`,
      standbyAction: `Đang cập nhật ma trận yêu cầu cho đội Dev & QA`,
    },
    {
      assignedTask: `Thiết kế Wireframe & UI/UX đa màn hình (${plats})`,
      activeAction: `Đang vẽ prototype giao diện cảm ứng & desktop`,
      standbyAction: `Đang bàn giao Design Tokens cho Android & Windows`,
    },
    {
      assignedTask: `Thiết kế kiến trúc hệ thống & đồng bộ dữ liệu "${name}"`,
      activeAction: `Đang dựng sơ đồ Event-Driven & Offline Sync DB`,
      standbyAction: `Đang review chuẩn kết nối giữa client và server`,
    },
    {
      assignedTask: `Phân chia module code & chuẩn kỹ thuật cho ${plats}`,
      activeAction: `Đang chia backlog Sprint và giao task cho đội Xây dựng`,
      standbyAction: `Đang hỗ trợ gỡ vướng kỹ thuật cho các AI Dev`,
    },
    {
      assignedTask: `Điều phối tiến độ 4 Sprint & loại bỏ điểm nghẽn`,
      activeAction: `Đang cân bằng tải công việc giữa 6 bộ phận AI`,
      standbyAction: `Đang theo dõi tốc độ hoàn thành Sprint trên Kanban`,
    },
    {
      assignedTask: `Quản lý phát hành & phê duyệt bản dựng "${name}"`,
      activeAction: `Đang kiểm tra checklist phát hành lên Store/CDN`,
      standbyAction: `Đang chuẩn bị ghi chú phát hành Release Notes`,
    },
    {
      assignedTask: `Vận hành pipeline CI/CD đóng gói tự động (${plats})`,
      activeAction: `Đang chạy build & xuất bản gói cài đặt tự động`,
      standbyAction: `Đang tối ưu cache Docker & thời gian build CI`,
    },
    {
      assignedTask: `Ký số chứng chỉ doanh nghiệp (.AAB, .MSIX, .EXE)`,
      activeAction: `Đang ký số EV Code Signing & kiểm tra SHA-256`,
      standbyAction: `Đang quản lý kho chứng chỉ Google Play & Windows`,
    },
    {
      assignedTask: `Lập trình ứng dụng Android (Kotlin + Jetpack Compose)`,
      activeAction: `Đang code màn hình Android & tích hợp "${f0}"`,
      standbyAction: `Đang tối ưu Room DB và xử lý build .APK/.AAB`,
    },
    {
      assignedTask: `Lập trình phần mềm Windows Desktop (.NET 8 WinUI 3)`,
      activeAction: `Đang code giao diện Windows x64 & module "${f1}"`,
      standbyAction: `Đang tối ưu bộ cài .MSIX/.EXE và in ấn ngoại vi`,
    },
    {
      assignedTask: `Phát triển Backend API & đồng bộ dữ liệu thời gian thực`,
      activeAction: `Đang viết endpoint đồng bộ & xác thực bảo mật JWT`,
      standbyAction: `Đang tinh chỉnh kết nối PostgreSQL & Redis Cache`,
    },
    {
      assignedTask: `Chạy kiểm thử tự động E2E cho ${plats}`,
      activeAction: `Đang chạy bộ test giả lập Android 14 & Windows 11`,
      standbyAction: `Đang kiểm tra hồi quy các ca kiểm thử chức năng`,
    },
    {
      assignedTask: `Kiểm định bảo mật OWASP & phân quyền dữ liệu`,
      activeAction: `Đang quét lỗ hổng API, mã hóa token & quyền truy cập`,
      standbyAction: `Đang rà soát chứng chỉ bảo mật trước khi phát hành`,
    },
    {
      assignedTask: `Đo kiểm hiệu năng chịu tải & độ trễ p95 hệ thống`,
      activeAction: `Đang bắn tải 10.000 request/s kiểm tra độ ổn định`,
      standbyAction: `Đang phân tích mức tiêu thụ RAM/CPU trên thiết bị`,
    },
    {
      assignedTask: `Giám sát vận hành production SLA 99.98% 24/7`,
      activeAction: `Đang theo dõi telemetry & log lỗi thời gian thực`,
      standbyAction: `Đang giám sát độ sẵn sàng máy chủ & cảnh báo sớm`,
    },
    {
      assignedTask: `Tiếp nhận phản hồi & hỗ trợ bảo hành ${months} tháng`,
      activeAction: `Đang xử lý yêu cầu khách hàng & phân loại ticket`,
      standbyAction: `Đang trực tổng đài chăm sóc khách hàng sau bàn giao`,
    },
    {
      assignedTask: `Phát triển bản vá Hotfix & cập nhật OTA / Auto-Updater`,
      activeAction: `Đang đóng gói bản vá nóng & kiểm tra tương thích ngược`,
      standbyAction: `Đang sẵn sàng vá lỗi khẩn cấp dưới 2 giờ theo SLA`,
    },
  ];

  const enTasks = [
    {
      assignedTask: `Lock product scope of "${name}" for ${plats}`,
      activeAction: `Breaking down user stories for "${f0}"`,
      standbyAction: `Reviewing acceptance criteria for "${name}"`,
    },
    {
      assignedTask: `Author SRS specification & workflows for "${name}"`,
      activeAction: `Standardizing API contracts & "${f1}" flows`,
      standbyAction: `Syncing requirement matrix with Build & QA teams`,
    },
    {
      assignedTask: `Design multi-screen UI/UX wireframes (${plats})`,
      activeAction: `Prototyping responsive touch & desktop layouts`,
      standbyAction: `Handing off Design Tokens to Android & Windows leads`,
    },
    {
      assignedTask: `Architect distributed system & sync for "${name}"`,
      activeAction: `Designing Event-Driven & Offline-First DB topology`,
      standbyAction: `Reviewing client-to-backend synchronization contracts`,
    },
    {
      assignedTask: `Assign code modules & standards for ${plats}`,
      activeAction: `Splitting Sprint backlog and dispatching engineering tasks`,
      standbyAction: `Unblocking technical dependencies for AI Engineers`,
    },
    {
      assignedTask: `Coordinate 4-Sprint velocity & clear bottlenecks`,
      activeAction: `Balancing workload across all 6 AI departments`,
      standbyAction: `Monitoring Sprint burndown on executive Kanban`,
    },
    {
      assignedTask: `Approve release readiness & Store/CDN rollout of "${name}"`,
      activeAction: `Validating pre-launch checklist for Store/CDN`,
      standbyAction: `Drafting versioned Release Notes & changelogs`,
    },
    {
      assignedTask: `Operate automated CI/CD packaging pipelines (${plats})`,
      activeAction: `Running parallel builds & publishing installers`,
      standbyAction: `Tuning Docker build cache & CI throughput`,
    },
    {
      assignedTask: `Manage EV Code Signing (.AAB, .MSIX, .EXE)`,
      activeAction: `Signing artifacts & verifying SHA-256 checksums`,
      standbyAction: `Securing Google Play & Windows signing keystores`,
    },
    {
      assignedTask: `Build Android app (Kotlin + Jetpack Compose)`,
      activeAction: `Coding Compose screens & integrating "${f0}"`,
      standbyAction: `Optimizing Room DB & preparing signed .APK/.AAB`,
    },
    {
      assignedTask: `Build Windows Desktop app (.NET 8 WinUI 3)`,
      activeAction: `Coding WinUI x64 views & "${f1}" module`,
      standbyAction: `Tuning .MSIX/.EXE installer & peripheral printing`,
    },
    {
      assignedTask: `Develop Backend API & real-time sync engine`,
      activeAction: `Writing sync endpoints & JWT auth middleware`,
      standbyAction: `Profiling PostgreSQL queries & Redis caching`,
    },
    {
      assignedTask: `Run automated E2E suites for ${plats}`,
      activeAction: `Executing Android 14 & Windows 11 emulator tests`,
      standbyAction: `Verifying full functional regression coverage`,
    },
    {
      assignedTask: `Audit OWASP security & RBAC access policies`,
      activeAction: `Scanning API endpoints, encryption & token scopes`,
      standbyAction: `Reviewing compliance checklist prior to release`,
    },
    {
      assignedTask: `Benchmark load tolerance & p95 system latency`,
      activeAction: `Stress-testing 10,000 req/s stability gates`,
      standbyAction: `Profiling client RAM/CPU memory footprints`,
    },
    {
      assignedTask: `Monitor 24/7 production SLA (99.98% uptime)`,
      activeAction: `Watching live telemetry streams & error logs`,
      standbyAction: `Maintaining server availability & early anomaly alerts`,
    },
    {
      assignedTask: `Handle customer support & ${months}-month warranty`,
      activeAction: `Triaging incoming customer tickets & diagnostics`,
      standbyAction: `Staffing 24/7 post-handoff SLA support desk`,
    },
    {
      assignedTask: `Ship Hotfix patches & OTA / Auto-Updater builds`,
      activeAction: `Packaging hotfix & validating backward compatibility`,
      standbyAction: `Standing by for under-2-hour critical SLA patches`,
    },
  ];

  const list = isEnglish() ? enTasks : viTasks;
  return list[idx] || list[list.length - 1];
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
      const projName = proj?.name || tr('SmartPOS Bán Hàng', 'SmartPOS Omnichannel Suite');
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
        stateLabel: tr(`Đang điều hành tổng thể (${overallPct}%)`, `Coordinating Hub (${overallPct}%)`),
        assignedTask: tr(
          `Điều phối 6 phòng ban (18 AI Agent) hoàn thiện "${projName}" (${plats})`,
          `Direct 6 departments (18 AI Agents) shipping "${projName}" (${plats})`
        ),
        currentAction: tr(
          `Đang chỉ đạo ${activeDept.name} triển khai "${projName}" (${overallPct}%)`,
          `Directing ${activeDept.name} on "${projName}" (${overallPct}%)`
        ),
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
        ? tr(`Đang thực thi (${pct}%)`, `In Progress (${pct}%)`)
        : st === 'done'
          ? tr('Đã hoàn tất bàn giao (100%)', 'Completed Handoff (100%)')
          : tr('Đang chuẩn bị tiếp nhận', 'Standing By');

    const currentAction =
      st === 'active'
        ? tasks.activeAction
        : st === 'done'
          ? tr(
              `Đã xong phần việc giai đoạn ${profile.dept.shortName}, sẵn sàng hỗ trợ chéo`,
              `Completed ${profile.dept.shortName} deliverables, ready for cross-support`
            )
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
    // Dialogue must talk about THIS project's real features, not a hard-coded POS script
    const feats = proj?.features?.length ? proj.features : [tr('chức năng chính', 'core feature')];
    const f0 = feats[0];
    const f1 = feats[1] || feats[0];
    const fList = feats.slice(0, 4).join(', ');
    const domLabel = proj?.domainLabel || tr('ứng dụng', 'application');

    if (isEnglish()) {
      if (stageIdx === 0) {
        return [
          [0, 1, `Minh Thu, please lock the core feature list for "${projName}" (${plats}).`],
          [1, 2, `Quoc Anh, check the "${f0}" flow — I split the SRS into ${feats.length} screens/modules matching the boss request.`],
          [2, 3, `Huy Hoang, please review these wireframes tailored for both touch & desktop.`],
        ];
      }
      if (stageIdx === 1) {
        return [
          [3, 4, `Tuan Kiet, architecture for "${projName}" (${domLabel}) is ready — please split Sprint tasks across: ${fList}.`],
          [4, 9, `Phuc Thinh, scaffold the Kotlin Android app starting with "${f0}".`],
          [4, 10, `Bao Long, initialize the C# .NET 10 WinForms shell for Windows.`],
          [5, 12, `Khang Do, review the 4-Sprint plan so QA can prepare automated test cases early.`],
        ];
      }
      if (stageIdx === 2) {
        const list = [
          [11, 9, `Phuc Thinh, the "${f0}" core is done — wire it into the Android client.`],
          [11, 10, `Bao Long, reuse the "${f0}" logic for Windows Desktop too.`],
          [9, 10, `The "${f1}" screen is complete on Android; cross-checking behavior with Windows.`],
        ];
        if (!hasAndroid) list[0] = [4, 11, `Linh Tran, please profile database queries for "${projName}".`];
        if (!hasWin) list[1] = [9, 11, `Android screens are stable (${fList}) — pushing commit to main.`];
        return list;
      }
      if (stageIdx === 3) {
        return [
          [12, 9, `Phuc Thinh, screens ${fList} passed testing on Android with zero UI crashes.`],
          [12, 10, `Bao Long, Windows 11 150% DPI scaling checks just passed QA.`],
          [13, 11, `Linh Tran, local storage and system permissions reviewed — 0 critical issues.`],
          [14, 6, `Hai Yen, "${fList}" run smoothly and match the request — ready for release!`],
        ];
      }
      if (stageIdx === 4) {
        const pkgText = hasAndroid && hasWin ? '.AAB and .MSIX/.EXE' : hasAndroid ? '.AAB/.APK' : '.MSIX/.EXE';
        return [
          [6, 7, `Minh Nguyen, trigger CI packaging for ${pkgText} (${projName} ${simState.version}).`],
          [7, 8, `All builds are green Duc Vo — moving to EV Code Signing.`],
          [8, 6, `EV Code Signing and SHA-256 verification done; ready for Store/CDN.`],
          [6, 15, `Nam Phan, prepare for production handoff and 24/7 SLA telemetry.`],
        ];
      }
      return [
        [15, 16, `"${projName}" ${simState.version} is holding 99.98% SLA uptime with zero P1 incidents.`],
        [16, 17, `An Pham, keep the Hotfix branch warm — covering the ${proj?.warrantyMonths || 24}M warranty desk.`],
        [17, 12, `Khang Do, ready to run fast regression whenever an OTA hotfix ships.`],
      ];
    }

    if (stageIdx === 0) {
      return [
        [0, 1, `Minh Thư ơi, chốt giúp mình danh sách tính năng cốt lõi cho "${projName}" (${plats}) nhé.`],
        [1, 2, `Quốc Anh kiểm tra luồng "${f0}", mình đã tách xong ${feats.length} màn hình/module đúng theo yêu cầu của sếp.`],
        [2, 3, `Anh Huy Hoàng xem trước wireframe nhé, em thiết kế tương thích cả cảm ứng lẫn desktop.`],
      ];
    }
    if (stageIdx === 1) {
      return [
        [3, 4, `Tuấn Kiệt, mình chốt kiến trúc cho "${projName}" (${domLabel}), cậu chia task Sprint theo các màn: ${fList} nhé.`],
        [4, 9, `Phúc Thịnh chuẩn bị khung Kotlin (Android SDK) cho bản Android, bắt đầu từ màn "${f0}" nhé.`],
        [4, 10, `Bảo Long chuẩn bị cấu trúc C# .NET 10 WinForms cho bản Windows nhé.`],
        [5, 12, `Khang Đỗ xem trước kế hoạch 4 Sprint để chuẩn bị bộ test case sớm.`],
      ];
    }
    if (stageIdx === 2) {
      const list = [
        [11, 9, `Phúc Thịnh ơi, phần lõi "${f0}" xong rồi, cậu ghép vào app Android nhé.`],
        [11, 10, `Bảo Long lấy logic "${f0}" tích hợp cho bản Windows luôn nha.`],
        [9, 10, `Mình xong màn "${f1}" trên Android rồi, đang đối chiếu hành vi với bản Windows.`],
      ];
      if (!hasAndroid) list[0] = [4, 11, `Linh Trần kiểm tra lại tối ưu truy vấn DB cho "${projName}" giúp team nhé.`];
      if (!hasWin) list[1] = [9, 11, `Bản Android chạy ổn các màn: ${fList}, mình đẩy commit lên nhánh chính đây.`];
      return list;
    }
    if (stageIdx === 3) {
      return [
        [12, 9, `Phúc Thịnh ơi, đã kiểm thử các màn ${fList} trên Android — đều đạt, không còn lỗi giao diện.`],
        [12, 10, `Bảo Long kiểm tra giúp case DPI 150% trên Windows 11, QA vừa xác nhận đạt chuẩn.`],
        [13, 11, `Linh Trần yên tâm nhé, dữ liệu lưu cục bộ và các quyền hệ thống của ứng dụng đã rà soát an toàn.`],
        [14, 6, `Chị Hải Yến ơi, các chức năng "${fList}" chạy mượt và đúng yêu cầu — sẵn sàng đóng gói phát hành!`],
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
    if (isEnglish()) {
      const handoffsEn = {
        1: [LEADER_STATION_IDX, 3, `Great work BA team! Leader MRT approved "${projName}" SRS — Huy Hoang, start Architecture & Sprints.`],
        2: [LEADER_STATION_IDX, 9, `Architecture locked! Leader MRT instructs Engineering (Android, Windows, Backend) to start building.`],
        3: [LEADER_STATION_IDX, 12, `Build green! Leader MRT hands off to Khang Do & QA team for automated & security checks.`],
        4: [LEADER_STATION_IDX, 6, `QA 100% passed! Leader MRT approves Hai Yen to sign & release "${projName}".`],
        5: [LEADER_STATION_IDX, 15, `"${projName}" ${simState.version} shipped! Nam Phan & Warranty team now monitoring 24/7 SLA.`],
      };
      return handoffsEn[nextIdx] || [LEADER_STATION_IDX, nextIdx * 3, `Leader MRT advanced "${projName}" stage.`];
    }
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
      tr(
        `Leader MRT phát lệnh khởi động "${projName}" (${plats})! Trang Bùi và đội BA bắt đầu phân tích yêu cầu ngay.`,
        `Leader MRT kicked off "${projName}" (${plats})! Trang Bui and Intake BA team are scoping requirements now.`
      ),
      'handoff',
      5.2
    );
  }

  function update(delta, simState, stageChanged) {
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

    const isTaskQ = /(nhiệm vụ|vai trò|phụ trách|task|role|mission)/i.test(q);
    const isPeerQ = /(trao đổi|phối hợp|talking|who|team|peer|collaborat)/i.test(q);
    const isQaQ = /(qa|kiểm thử|lỗi|bug|test)/i.test(q);
    const isWarrantyQ = /(bảo hành|sla|hotfix|warranty|support)/i.test(q);
    const isDoingQ = !q || /(làm gì|đang làm|việc|doing|working|status)/i.test(q);

    if (stationIndex === LEADER_STATION_IDX) {
      const overallPct = Math.round((simState?.overallProgress ?? 0) * 100);
      if (isTaskQ) {
        reply = tr(
          `Mình là Leader MRT (${agent.code}) — người điều hành chung toàn công ty MRT SOFT HUB: điều phối 6 phòng ban, duyệt từng giai đoạn từ Yêu cầu đến Bảo hành.`,
          `I'm Leader MRT (${agent.code}), Executive Coordinator overseeing all 6 departments from Intake through 24/7 Warranty.`
        );
      } else if (isPeerQ) {
        const lead = AGENT_PROFILES_18[activeDept.stations[0]];
        reply = tr(
          `Leader MRT đang trao đổi trực tiếp với ${lead.name} (${activeDept.name}) và giám sát đồng bộ cả 6 bộ phận cho "${projName}".`,
          `Leader MRT is syncing directly with ${lead.name} (${activeDept.name}) across all 6 departments for "${projName}".`
        );
      } else if (isQaQ) {
        pingPeerIdx = 12;
        reply = tr(
          `Leader MRT đã yêu cầu Khang Đỗ (QA Lead) siết chặt test tự động & bảo mật OWASP cho "${projName}" trước khi phát hành.`,
          `Leader MRT instructed Khang Do (QA Lead) to tighten automated E2E & OWASP checks on "${projName}" prior to release.`
        );
      } else if (q.includes('android')) {
        pingPeerIdx = 9;
        reply = tr(
          `Leader MRT báo cáo mảng Android của "${projName}" do Phúc Thịnh dẫn dắt, build .AAB/.APK theo đúng chuẩn Google Play.`,
          `Leader MRT confirms Phuc Thinh leads Android (.AAB/.APK) delivery for "${projName}" meeting Google Play standards.`
        );
      } else if (q.includes('windows')) {
        pingPeerIdx = 10;
        reply = tr(
          `Leader MRT báo cáo mảng Windows Desktop (.MSIX/.EXE) của "${projName}" do Bảo Long phụ trách, tiến độ đang đồng bộ.`,
          `Leader MRT confirms Bao Long leads Windows Desktop (.MSIX/.EXE) delivery for "${projName}".`
        );
      } else if (isWarrantyQ) {
        pingPeerIdx = 16;
        reply = tr(
          `Leader MRT cam kết gói bảo hành ${simState?.project?.warrantyMonths || 24} tháng (SLA 99.98%) do Nam Phan & Vy Trương trực 24/7.`,
          `Leader MRT backs a ${simState?.project?.warrantyMonths || 24}-month SLA (99.98% uptime) staffed 24/7 by Nam Phan & Vy Truong.`
        );
      } else {
        reply = tr(
          `Leader MRT báo cáo tổng thể: Dự án "${projName}" (${plats}) đã đạt ${overallPct}%, đang ở bước ${activeDept.name} (${simState?.version || 'v1.0.0'}).`,
          `Executive summary: "${projName}" (${plats}) is at ${overallPct}% overall progress in ${activeDept.name} (${simState?.version || 'v1.0.0'}).`
        );
      }
    } else if (isDoingQ) {
      reply = tr(
        `Mình là ${agent.name} (${agent.role} • ${agent.code}). Hiện tại mình ${status.currentAction.toLowerCase()} cho dự án "${projName}" (${status.stateLabel}).`,
        `I'm ${agent.name} (${agent.role} • ${agent.code}). Currently ${status.currentAction} for "${projName}" (${status.stateLabel}).`
      );
    } else if (isTaskQ) {
      reply = tr(
        `Nhiệm vụ chính của mình tại bộ phận ${status.deptName} là: ${status.assignedTask}. Đầu ra phối hợp với ${getProfile(pingPeerIdx).name}.`,
        `My core responsibility in ${status.deptName} is: ${status.assignedTask}. Collaborating closely with ${getProfile(pingPeerIdx).name}.`
      );
    } else if (isQaQ) {
      pingPeerIdx = 12;
      reply = tr(
        `Mình vừa nhắn kiểm tra nhanh với Khang Đỗ (QA Automation Lead) về chất lượng "${projName}" — các ca test chính đều đang được theo dõi chặt chẽ.`,
        `I just synced with Khang Do (QA Automation Lead) on "${projName}" quality — all core suites are tracked cleanly.`
      );
    } else if (q.includes('android')) {
      pingPeerIdx = 9;
      reply = tr(
        `Phần Android của "${projName}" do Phúc Thịnh phụ trách bằng Kotlin + Jetpack Compose, đang đồng bộ luồng dữ liệu với đội mình.`,
        `Android (Kotlin + Jetpack Compose) for "${projName}" is led by Phuc Thinh and synced with my pipeline.`
      );
    } else if (q.includes('windows') || q.includes('desktop')) {
      pingPeerIdx = 10;
      reply = tr(
        `Phần Windows Desktop (.NET 8 WinUI 3 / .MSIX/.EXE) do Bảo Long phụ trách, mình đang phối hợp đồng bộ API & định dạng dữ liệu.`,
        `Windows Desktop (.NET 8 WinUI 3 / .MSIX/.EXE) is led by Bao Long, aligned on shared API schemas.`
      );
    } else if (isWarrantyQ) {
      pingPeerIdx = 16;
      reply = tr(
        `Sau khi phát hành, Vy Trương và An Phạm ở bộ phận Bảo hành (${simState?.project?.warrantyMonths || 24} tháng) sẽ trực 24/7 và vá lỗi Hotfix dưới 2 giờ.`,
        `Post-release, Vy Truong & An Pham run 24/7 Ops & Warranty (${simState?.project?.warrantyMonths || 24}M SLA) with <2h hotfix turnaround.`
      );
    } else if (isPeerQ) {
      const p1 = getProfile(agent.peers[0]);
      const p2 = getProfile(agent.peers[1] ?? agent.peers[0]);
      reply = tr(
        `Mình đang trao đổi trực tiếp với ${p1.name} (${p1.role}) và ${p2.name} (${p2.role}) để đồng bộ tiến độ "${projName}" trên ${plats}.`,
        `I'm collaborating directly with ${p1.name} (${p1.role}) and ${p2.name} (${p2.role}) on "${projName}" across ${plats}.`
      );
    } else {
      reply = tr(
        `Đã rõ yêu cầu "${rawQuestion.trim()}"! Mình (${agent.name} — ${agent.role}) đang ${status.currentAction.toLowerCase()} và sẽ báo lại cho ${getProfile(pingPeerIdx).name}.`,
        `Copy that ("${rawQuestion.trim()}")! I'm ${agent.name} (${agent.role}), currently ${status.currentAction} and updating ${getProfile(pingPeerIdx).name}.`
      );
    }

    const userMsg = {
      id: `msg-${++msgCounter}`,
      timeStr: formatTime(),
      fromStation: -1,
      fromCode: 'USER',
      fromName: tr('Bạn (Quản lý)', 'You (Lead)'),
      fromRole: tr('Chỉ đạo trực tiếp', 'Direct Instruction'),
      fromColor: '#f8fafc',
      toStation: stationIndex,
      toCode: agent.code,
      toName: agent.name,
      toRole: agent.role,
      toColor: agent.dept.color,
      text: rawQuestion?.trim() || tr('Hỏi trạng thái công việc', 'Check live task status'),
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
      toName: tr('Bạn', 'You'),
      toRole: tr('Phản hồi tiếng Việt', 'Live Reply'),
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
          ? tr(
              `Leader MRT chỉ đạo @${peer.name}: kiểm tra & cập nhật tiến độ "${projName}" ngay nhé!`,
              `Leader MRT directs @${peer.name}: review and report progress on "${projName}" now!`
            )
          : tr(
              `@${peer.name}, vừa nhận câu hỏi từ quản lý về "${projName}" — xác nhận tiến độ giúp mình nhé!`,
              `@${peer.name}, received an executive check-in on "${projName}" — please confirm status!`
            ),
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
      fromName: tr('Bạn (Giám đốc)', 'You (Executive)'),
      fromRole: tr('Chỉ đạo qua Leader MRT', 'Via Leader MRT'),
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
      tr(
        `Leader MRT tiếp nhận chỉ đạo "${text}"! ${lead.name} (${dept.shortName}) triển khai ngay cho "${simState?.project?.name || 'dự án'}" nhé.`,
        `Leader MRT received directive "${text}"! ${lead.name} (${dept.shortName}), execute immediately for "${simState?.project?.name || 'project'}".`
      ),
      'directive',
      5.0
    );
    return { userMsg, followUp };
  }

  function onWarrantyTicket(ticket) {
    const first = pushExchange(
      LEADER_STATION_IDX,
      16,
      tr(
        `Leader MRT kích hoạt ưu tiên SLA cho ${ticket.id} (${ticket.platform}): Vy Trương điều phối vá lỗi gấp!`,
        `Leader MRT prioritized SLA ${ticket.id} (${ticket.platform}): Vy Truong, triage urgent fix!`
      ),
      'warranty',
      5.0
    );
    const second = pushExchange(
      17,
      12,
      tr(
        `An Phạm đã build xong Hotfix ${ticket.version} cho ${ticket.id}, Khang Đỗ verify trước khi đẩy OTA!`,
        `An Pham built Hotfix ${ticket.version} for ${ticket.id}; Khang Do verifying before OTA rollout!`
      ),
      'warranty',
      5.2
    );
    addReplyBubble(
      LEADER_STATION_IDX,
      tr(
        `Đang chỉ đạo xử lý khẩn ${ticket.id} (${ticket.version})`,
        `Directing urgent hotfix ${ticket.id} (${ticket.version})`
      ),
      4.8
    );
    return { first, second };
  }

  function runAgentTask(stationIndex, simState) {
    const status = getAgentStatus(stationIndex, simState);
    const agent = getProfile(stationIndex);
    const proj = simState?.project;
    const projName = proj?.name || tr('SmartPOS Bán Hàng', 'SmartPOS Omnichannel Suite');
    const plats = pickPlatformsText(proj);
    const deliverable =
      proj?.stageDetails?.[status.dept?.index ?? simState?.stageIndex ?? 0]?.deliverables?.[0] ||
      status.assignedTask;

    const report = tr(
      `[${status.modelName}] ${status.name} (${status.role}) đang thực thi nhiệm vụ "${status.concreteMission}" cho dự án ${projName} (${plats}). Đầu ra trọng tâm: ${deliverable}.`,
      `[${status.modelName}] ${status.name} (${status.role}) executing "${status.concreteMission}" for ${projName} (${plats}). Key deliverable: ${deliverable}.`
    );
    const speechText = tr(
      `Xin báo cáo, tôi là ${status.name}, dùng mô hình ${status.modelName}. Hiện tôi đang thực hiện nhiệm vụ ${status.concreteMission} cho dự án ${projName}.`,
      `Reporting in: I am ${status.name}, powered by ${status.modelName}, currently executing ${status.concreteMission} for ${projName}.`
    );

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
  }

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
