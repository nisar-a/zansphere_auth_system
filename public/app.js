const apiBase = '/api/auth';

const statusEl = document.getElementById('status');
const notificationList = document.getElementById('notificationList');
const notificationEmpty = document.getElementById('notificationEmpty');
let notificationCount = 0;

function getStatusIcon(type) {
  if (type === 'success') return '✓';
  if (type === 'error') return '!';
  return 'i';
}

function setStatus(text, type = 'info') {
  const cleanText = String(text || '').trim() || 'Ready';
  statusEl.dataset.type = type;
  statusEl.innerHTML = `
    <span class="status-icon" aria-hidden="true">${getStatusIcon(type)}</span>
    <span class="status-text">${cleanText}</span>
  `;
}

function toPrettyText(value) {
  if (value == null) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

function getNotificationType(value, fallbackType = 'info') {
  if (value && typeof value === 'object' && value.success === true) {
    return 'success';
  }

  if (value && typeof value === 'object' && (value.code || fallbackType === 'error')) {
    return value.code && String(value.code).includes('EXPIRED') ? 'error' : fallbackType;
  }

  return fallbackType;
}

function getNotificationIcon(type) {
  if (type === 'success') return '✓';
  if (type === 'error') return '!';
  return 'i';
}

function getNotificationTitle(type, title) {
  if (title) {
    return title;
  }

  if (type === 'success') return 'Success';
  if (type === 'error') return 'Action failed';
  return 'Info';
}

function renderEmptyState() {
  notificationEmpty.style.display = notificationCount > 0 ? 'none' : 'grid';
}

function writeOutput(value, options = {}) {
  const type = getNotificationType(value, options.type || 'info');
  const title = getNotificationTitle(type, options.title);
  const message = toPrettyText(options.message || (value && value.message ? value.message : value));
  const detailsValue = options.details !== undefined ? options.details : value && typeof value === 'object' ? value : null;
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  notificationCount += 1;
  renderEmptyState();

  const card = document.createElement('article');
  card.className = `notification-item ${type}`;
  card.innerHTML = `
    <div class="notification-icon" aria-hidden="true">${getNotificationIcon(type)}</div>
    <div>
      <div class="notification-title">
        <span>${title}</span>
        <span class="notification-meta">${timestamp}</span>
      </div>
      <p class="notification-body">${message}</p>
      ${detailsValue ? `<div class="notification-details">${toPrettyText(detailsValue)}</div>` : ''}
    </div>
  `;

  notificationList.prepend(card);

  const maxItems = 5;
  const items = notificationList.querySelectorAll('.notification-item');
  if (items.length > maxItems) {
    items[items.length - 1].remove();
    notificationCount = maxItems;
  }

  setStatus(title, type);
}

function saveTokens(accessToken, refreshToken) {
  if (accessToken) localStorage.setItem('jwt_access_token', accessToken);
  if (refreshToken) localStorage.setItem('jwt_refresh_token', refreshToken);

  document.getElementById('accessToken').value = accessToken || document.getElementById('accessToken').value;
  document.getElementById('refreshToken').value = refreshToken || document.getElementById('refreshToken').value;
}

function loadSavedTokens() {
  document.getElementById('accessToken').value = localStorage.getItem('jwt_access_token') || '';
  document.getElementById('refreshToken').value = localStorage.getItem('jwt_refresh_token') || '';
  writeOutput({ success: true, message: 'Loaded saved tokens from localStorage.' }, { title: 'Tokens loaded' });
  setStatus('Tokens ready', 'info');
}

function fillDemo() {
  const suffix = Math.random().toString(36).slice(2, 8);
  document.getElementById('regName').value = 'Test User';
  document.getElementById('regEmail').value = `user-${suffix}@example.com`;
  document.getElementById('regPassword').value = 'Password123!';
  document.getElementById('loginEmail').value = document.getElementById('regEmail').value;
  document.getElementById('loginPassword').value = 'Password123!';
  writeOutput({ success: true, message: 'Demo values filled.' }, { title: 'Demo ready' });
  setStatus('Demo data loaded', 'info');
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  const data = await response.json().catch(() => ({ message: 'Invalid JSON response' }));

  if (!response.ok) {
    throw data;
  }

  return data;
}

async function registerUser() {
  setStatus('Registering...', 'info');
  try {
    const data = await requestJson(`${apiBase}/register`, {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('regName').value,
        email: document.getElementById('regEmail').value,
        password: document.getElementById('regPassword').value,
      }),
    });

    writeOutput(data, {
      title: 'Registration successful',
      details: {
        user: data.user,
      },
    });
  } catch (error) {
    writeOutput(error, {
      type: 'error',
      title: 'Registration failed',
      details: error,
    });
    setStatus('Registration failed', 'error');
  }
}

async function loginUser() {
  setStatus('Logging in...', 'info');
  try {
    const data = await requestJson(`${apiBase}/login`, {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value,
      }),
    });

    saveTokens(data.accessToken, data.refreshToken);
    writeOutput(data, {
      title: 'Login successful',
      details: {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      },
    });
    setStatus('Login successful', 'success');
  } catch (error) {
    writeOutput(error, {
      type: 'error',
      title: 'Login failed',
      details: error,
    });
    setStatus('Login failed', 'error');
  }
}

async function getMe() {
  setStatus('Fetching profile...', 'info');
  try {
    const token = document.getElementById('accessToken').value || localStorage.getItem('jwt_access_token');
    const data = await requestJson(`${apiBase}/me`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    writeOutput(data, {
      title: 'Profile loaded',
      details: data.user,
    });
    setStatus('Profile loaded', 'success');
  } catch (error) {
    writeOutput(error, {
      type: 'error',
      title: 'Profile request failed',
      details: error,
    });
    setStatus('Profile request failed', 'error');
  }
}

async function refreshAccess() {
  setStatus('Refreshing token...', 'info');
  try {
    const refreshToken = document.getElementById('refreshToken').value || localStorage.getItem('jwt_refresh_token');
    const data = await requestJson(`${apiBase}/refresh`, {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    saveTokens(data.accessToken, refreshToken);
    writeOutput(data, {
      title: 'Access token refreshed',
      details: data.accessToken,
    });
    setStatus('Access token refreshed', 'success');
  } catch (error) {
    writeOutput(error, {
      type: 'error',
      title: 'Refresh failed',
      details: error,
    });
    setStatus('Refresh failed', 'error');
  }
}

async function logoutUser() {
  setStatus('Logging out...', 'info');
  try {
    const refreshToken = document.getElementById('refreshToken').value || localStorage.getItem('jwt_refresh_token');
    const data = await requestJson(`${apiBase}/logout`, {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    localStorage.removeItem('jwt_access_token');
    localStorage.removeItem('jwt_refresh_token');
    document.getElementById('accessToken').value = '';
    document.getElementById('refreshToken').value = '';
    writeOutput(data, {
      title: 'Logout successful',
    });
    setStatus('Logout successful', 'success');
  } catch (error) {
    writeOutput(error, {
      type: 'error',
      title: 'Logout failed',
      details: error,
    });
    setStatus('Logout failed', 'error');
  }
}

document.getElementById('registerBtn').addEventListener('click', registerUser);
document.getElementById('fillDemoBtn').addEventListener('click', fillDemo);
document.getElementById('loginBtn').addEventListener('click', loginUser);
document.getElementById('loadTokensBtn').addEventListener('click', loadSavedTokens);
document.getElementById('meBtn').addEventListener('click', getMe);
document.getElementById('refreshBtn').addEventListener('click', refreshAccess);
document.getElementById('logoutBtn').addEventListener('click', logoutUser);

loadSavedTokens();