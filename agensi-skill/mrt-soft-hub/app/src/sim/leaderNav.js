export const NAV_NODES = {
  home: { id: 'home', x: 0, z: -4.11, y: 0.08, lookAt: [0, 0] },
  northHub: { id: 'northHub', x: 0, z: -3.45, y: 0 },
  dept0: { id: 'dept0', x: -4.1, z: -3.25, y: 0, lookAt: [-4.1, -2.0] },
  dept1: { id: 'dept1', x: 0, z: -2.45, y: 0, lookAt: [0, -1.15] },
  dept4: { id: 'dept4', x: 4.1, z: -3.25, y: 0, lookAt: [4.1, -2.0] },
  nwCorner: { id: 'nwCorner', x: -7.55, z: -3.45, y: 0 },
  neCorner: { id: 'neCorner', x: 7.55, z: -3.45, y: 0 },
  swCorner: { id: 'swCorner', x: -7.55, z: 3.7, y: 0 },
  seCorner: { id: 'seCorner', x: 7.55, z: 3.7, y: 0 },
  dept2: { id: 'dept2', x: -4.55, z: 3.75, y: 0, lookAt: [-4.4, 1.5] },
  dept3: { id: 'dept3', x: 0, z: 4.18, y: 0, lookAt: [0, 2.35] },
  dept5: { id: 'dept5', x: 4.55, z: 3.75, y: 0, lookAt: [4.4, 1.5] },
};

export const DEPT_TO_NODE = ['dept0', 'dept1', 'dept2', 'dept3', 'dept4', 'dept5'];

const EDGES = [
  ['home', 'northHub'],
  ['northHub', 'dept1'],
  ['northHub', 'dept0'],
  ['northHub', 'dept4'],
  ['dept0', 'nwCorner'],
  ['nwCorner', 'swCorner'],
  ['swCorner', 'dept2'],
  ['dept2', 'dept3'],
  ['dept3', 'dept5'],
  ['dept5', 'seCorner'],
  ['seCorner', 'neCorner'],
  ['neCorner', 'dept4'],
];

const ADJ = {};
for (const key of Object.keys(NAV_NODES)) {
  ADJ[key] = [];
}
for (const [a, b] of EDGES) {
  ADJ[a].push(b);
  ADJ[b].push(a);
}

/**
 * Shortest obstacle-free corridor path between any two office navigation nodes.
 */
export function computeLeaderPath(fromNodeId, toNodeId) {
  const start = NAV_NODES[fromNodeId] ? fromNodeId : 'home';
  const goal = NAV_NODES[toNodeId] ? toNodeId : 'home';
  if (start === goal) return [NAV_NODES[goal]];

  const queue = [[start]];
  const visited = new Set([start]);

  while (queue.length > 0) {
    const path = queue.shift();
    const cur = path[path.length - 1];
    for (const nxt of ADJ[cur] || []) {
      if (visited.has(nxt)) continue;
      const nextPath = [...path, nxt];
      if (nxt === goal) {
        return nextPath.slice(1).map((id) => NAV_NODES[id]);
      }
      visited.add(nxt);
      queue.push(nextPath);
    }
  }
  return [NAV_NODES[goal]];
}

export function getBriefingFacingYaw(deptIndex) {
  const nodeId = DEPT_TO_NODE[deptIndex];
  const node = NAV_NODES[nodeId] || NAV_NODES.home;
  if (!node.lookAt) return 0;
  return Math.atan2(node.lookAt[0] - node.x, node.lookAt[1] - node.z);
}
