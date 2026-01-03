export const state = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  alarms: JSON.parse(localStorage.getItem('alarms')) || [],
  theme: localStorage.getItem('theme') || 'light'
};

const listeners = [];

export const subscribe = (listener) => {
  listeners.push(listener);
};

export const notify = () => {
  listeners.forEach(l => l(state));
};

export const loginUser = (email) => {
  state.user = { email };
  localStorage.setItem('user', JSON.stringify(state.user));
  notify();
};

export const logoutUser = () => {
  state.user = null;
  localStorage.removeItem('user');
  notify();
};

export const addAlarm = (alarm) => {
  state.alarms.push(alarm);
  saveAlarms();
  notify();
};

export const updateAlarm = (id, updates) => {
  const index = state.alarms.findIndex(a => a.id === id);
  if (index !== -1) {
    state.alarms[index] = { ...state.alarms[index], ...updates };
    saveAlarms();
    notify();
  }
};

export const deleteAlarm = (id) => {
  state.alarms = state.alarms.filter(a => a.id !== id);
  saveAlarms();
  notify();
};

export const toggleTheme = (mode) => {
  state.theme = mode;
  localStorage.setItem('theme', mode);
  document.body.className = mode === 'dark' ? 'dark-mode' : '';
  notify(); // Optional: might not need re-render for theme only, but good for settings UI
};

const saveAlarms = () => {
  localStorage.setItem('alarms', JSON.stringify(state.alarms));
};

// Initial Theme Apply
if (state.theme === 'dark') document.body.classList.add('dark-mode');
