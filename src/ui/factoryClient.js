async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

export function fetchFactoryStatus() {
  return apiRequest('/api/factory/status');
}

export function fetchFactoryProjects() {
  return apiRequest('/api/factory/projects');
}

export function scaffoldRealProject(payload) {
  return apiRequest('/api/factory/scaffold', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function buildRealProject(slug) {
  return apiRequest('/api/factory/build', {
    method: 'POST',
    body: JSON.stringify({ slug }),
  });
}

export function pushRealProjectToGithub({ slug, visibility = 'private', repoName = null }) {
  return apiRequest('/api/factory/github-push', {
    method: 'POST',
    body: JSON.stringify({ slug, visibility, repoName }),
  });
}

export function openRealProjectFolder(slug) {
  return apiRequest('/api/factory/open-folder', {
    method: 'POST',
    body: JSON.stringify({ slug }),
  });
}

export function launchRealProjectTest({ slug, platform }) {
  return apiRequest('/api/factory/launch-test', {
    method: 'POST',
    body: JSON.stringify({ slug, platform }),
  });
}
