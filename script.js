const APP_PASSWORD = 'jarvis';
const DEFAULT_CITY = 'Brienne-le-Château 10500';
const DEFAULT_SETTINGS = {
  displayName: 'M. Stark',
  backendUrl: 'http://localhost:3000/api/chat',
  city: DEFAULT_CITY,
  compactMode: false,
};
const DEFAULT_SHORTCUTS = [
  { name: 'Pronote', url: 'https://www.index-education.com/fr/pronote.php' },
  { name: 'M@gistère', url: 'https://magistere.education.fr/' },
  { name: 'Éduscol', url: 'https://eduscol.education.fr/' },
  { name: 'Gmail', url: 'https://mail.google.com/' },
  { name: 'Canva', url: 'https://www.canva.com/' },
  { name: 'YouTube', url: 'https://www.youtube.com/' },
];
const DEFAULT_WIDGET_ORDER = ['weather', 'agenda', 'shortcuts', 'news', 'calc', 'standings', 'notes', 'assistant'];
const BOOT_LINES = [
  'Handshake Stark secure profile…',
  'Chargement du noyau tactique…',
  'Connexion des modules météo, F1 et actualités…',
  'Calibration de l’interface holographique…',
  'Systèmes opérationnels. Bienvenue.'
];

const state = {
  settings: loadJson('jarvis-v2-settings', DEFAULT_SETTINGS),
  shortcuts: loadJson('jarvis-v2-shortcuts', DEFAULT_SHORTCUTS),
  agenda: loadJson('jarvis-v2-agenda', []),
  memo: localStorage.getItem('jarvis-v2-memo') || '',
  widgetOrder: loadJson('jarvis-v2-widget-order', DEFAULT_WIDGET_ORDER),
  news: { space: [], f1: [], comics: [] },
  newsTopic: 'space',
  newsIndex: 0,
  standingsMode: 'drivers',
  f1: { drivers: [], constructors: [], round: null, season: null },
  editMode: false,
};

const el = {
  body: document.body,
  loginOverlay: document.getElementById('loginOverlay'),
  bootOverlay: document.getElementById('bootOverlay'),
  bootTitle: document.getElementById('bootTitle'),
  bootLog: document.getElementById('bootLog'),
  app: document.getElementById('app'),
  passwordInput: document.getElementById('passwordInput'),
  loginBtn: document.getElementById('loginBtn'),
  loginError: document.getElementById('loginError'),
  currentTime: document.getElementById('currentTime'),
  currentDate: document.getElementById('currentDate'),
  weatherContent: document.getElementById('weatherContent'),
  weatherBadge: document.getElementById('weatherBadge'),
  widgetCount: document.getElementById('widgetCount'),
  widgetGrid: document.getElementById('widgetGrid'),
  openShortcutModal: document.getElementById('openShortcutModal'),
  shortcutModal: document.getElementById('shortcutModal'),
  shortcutName: document.getElementById('shortcutName'),
  shortcutUrl: document.getElementById('shortcutUrl'),
  cancelShortcut: document.getElementById('cancelShortcut'),
  saveShortcut: document.getElementById('saveShortcut'),
  shortcutsGrid: document.getElementById('shortcutsGrid'),
  newsTrack: document.getElementById('newsTrack'),
  newsIndicators: document.getElementById('newsIndicators'),
  prevNews: document.getElementById('prevNews'),
  nextNews: document.getElementById('nextNews'),
  calcDisplay: document.getElementById('calcDisplay'),
  standingsContent: document.getElementById('standingsContent'),
  f1RoundInfo: document.getElementById('f1RoundInfo'),
  memoArea: document.getElementById('memoArea'),
  chatMessages: document.getElementById('chatMessages'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  demoResponseBtn: document.getElementById('demoResponseBtn'),
  useBackendToggle: document.getElementById('useBackendToggle'),
  agendaInput: document.getElementById('agendaInput'),
  addAgendaItem: document.getElementById('addAgendaItem'),
  agendaList: document.getElementById('agendaList'),
  toggleEditMode: document.getElementById('toggleEditMode'),
  openSettings: document.getElementById('openSettings'),
  settingsModal: document.getElementById('settingsModal'),
  displayNameInput: document.getElementById('displayNameInput'),
  backendUrlInput: document.getElementById('backendUrlInput'),
  cityInput: document.getElementById('cityInput'),
  compactModeToggle: document.getElementById('compactModeToggle'),
  saveSettings: document.getElementById('saveSettings'),
  closeSettings: document.getElementById('closeSettings'),
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value = '') {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function truncate(text, max = 180) {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function formatDateTime() {
  const now = new Date();
  el.currentTime.textContent = now.toLocaleTimeString('fr-FR');
  el.currentDate.textContent = now.toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

function showApp() {
  el.loginOverlay.classList.add('hidden');
  el.bootOverlay.classList.remove('hidden');
  el.bootOverlay.classList.add('active');
  el.bootTitle.textContent = `Bienvenue ${state.settings.displayName}. Initialisation de JARVIS…`;
  el.bootLog.innerHTML = '';

  let i = 0;
  const timer = setInterval(() => {
    if (i < BOOT_LINES.length) {
      const line = document.createElement('div');
      line.textContent = `> ${BOOT_LINES[i]}`;
      el.bootLog.appendChild(line);
      i += 1;
    } else {
      clearInterval(timer);
      setTimeout(() => {
        el.bootOverlay.classList.add('hidden');
        el.app.classList.remove('hidden');
      }, 700);
    }
  }, 500);
}

function authenticate() {
  const pass = el.passwordInput.value.trim();
  if (pass === APP_PASSWORD) {
    el.loginError.textContent = '';
    showApp();
  } else {
    el.loginError.textContent = 'Mot de passe incorrect.';
  }
}

function applySettingsToUI() {
  el.displayNameInput.value = state.settings.displayName;
  el.backendUrlInput.value = state.settings.backendUrl;
  el.cityInput.value = state.settings.city;
  el.compactModeToggle.checked = !!state.settings.compactMode;
  document.body.classList.toggle('compact', !!state.settings.compactMode);
}

function saveSettings() {
  state.settings.displayName = el.displayNameInput.value.trim() || DEFAULT_SETTINGS.displayName;
  state.settings.backendUrl = el.backendUrlInput.value.trim() || DEFAULT_SETTINGS.backendUrl;
  state.settings.city = el.cityInput.value.trim() || DEFAULT_CITY;
  state.settings.compactMode = el.compactModeToggle.checked;
  saveJson('jarvis-v2-settings', state.settings);
  applySettingsToUI();
  closeSettingsModal();
  fetchWeather();
}

function openSettingsModal() {
  applySettingsToUI();
  el.settingsModal.classList.remove('hidden');
}

function closeSettingsModal() {
  el.settingsModal.classList.add('hidden');
}

function renderShortcuts() {
  el.shortcutsGrid.innerHTML = state.shortcuts.map((shortcut, index) => `
    <div class="shortcut-card">
      <a class="shortcut-link" href="${escapeHtml(shortcut.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(shortcut.name)}</a>
      <div class="shortcut-url">${escapeHtml(shortcut.url)}</div>
      <div class="shortcut-actions">
        <button type="button" data-shortcut-action="open" data-index="${index}">Ouvrir</button>
        <button type="button" data-shortcut-action="delete" data-index="${index}">Suppr.</button>
      </div>
    </div>
  `).join('');
}

function openShortcutModal() {
  el.shortcutName.value = '';
  el.shortcutUrl.value = '';
  el.shortcutModal.classList.remove('hidden');
}

function closeShortcutModal() {
  el.shortcutModal.classList.add('hidden');
}

function saveShortcut() {
  const name = el.shortcutName.value.trim();
  const url = el.shortcutUrl.value.trim();
  if (!name || !url) return;

  const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  state.shortcuts.push({ name, url: normalizedUrl });
  saveJson('jarvis-v2-shortcuts', state.shortcuts);
  renderShortcuts();
  closeShortcutModal();
}

function handleShortcutAction(event) {
  const button = event.target.closest('button[data-shortcut-action]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const action = button.dataset.shortcutAction;
  const shortcut = state.shortcuts[index];
  if (!shortcut) return;
  if (action === 'open') window.open(shortcut.url, '_blank', 'noopener,noreferrer');
  if (action === 'delete') {
    state.shortcuts.splice(index, 1);
    saveJson('jarvis-v2-shortcuts', state.shortcuts);
    renderShortcuts();
  }
}

async function fetchWeather() {
  try {
    el.weatherContent.textContent = 'Chargement météo…';
    el.weatherBadge.textContent = 'MÉTÉO EN COURS…';
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(state.settings.city)}&count=1&language=fr&format=json`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();
    const place = geoData?.results?.[0];
    if (!place) throw new Error('Lieu introuvable');

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,apparent_temperature,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=Europe%2FParis&forecast_days=1`;
    const weatherRes = await fetch(weatherUrl);
    const weather = await weatherRes.json();
    const current = weather.current;
    const daily = weather.daily;
    const description = weatherCodeToFrench(current.weather_code);

    el.weatherContent.innerHTML = `
      <div class="weather-main">
        <div>
          <div class="weather-temp">${Math.round(current.temperature_2m)}°C</div>
          <div class="weather-subtitle">${escapeHtml(place.name)} — ${escapeHtml(description)}</div>
          <div class="weather-subtitle">Ressenti ${Math.round(current.apparent_temperature)}°C</div>
        </div>
        <div class="glass-inner stat-card">
          <span>Min / Max</span>
          <strong>${Math.round(daily.temperature_2m_min[0])}° / ${Math.round(daily.temperature_2m_max[0])}°</strong>
        </div>
      </div>
      <div class="weather-stats">
        <div class="stat-card"><span>Vent</span><strong>${Math.round(current.wind_speed_10m)} km/h</strong></div>
        <div class="stat-card"><span>Humidité</span><strong>${Math.round(current.relative_humidity_2m)}%</strong></div>
        <div class="stat-card"><span>Précipitations</span><strong>${current.precipitation ?? 0} mm</strong></div>
        <div class="stat-card"><span>Soleil</span><strong>${formatHour(daily.sunrise[0])} / ${formatHour(daily.sunset[0])}</strong></div>
      </div>
    `;
    el.weatherBadge.textContent = `${Math.round(current.temperature_2m)}°C // ${description}`;
  } catch (error) {
    el.weatherContent.textContent = 'Impossible de charger la météo.';
    el.weatherBadge.textContent = 'MÉTÉO INDISPONIBLE';
    console.error(error);
  }
}

function weatherCodeToFrench(code) {
  const map = {
    0: 'Ciel dégagé', 1: 'Plutôt dégagé', 2: 'Partiellement nuageux', 3: 'Couvert',
    45: 'Brouillard', 48: 'Brouillard givrant', 51: 'Bruine légère', 53: 'Bruine modérée', 55: 'Bruine dense',
    61: 'Pluie légère', 63: 'Pluie modérée', 65: 'Pluie forte', 71: 'Neige faible', 73: 'Neige modérée',
    75: 'Neige forte', 80: 'Averses faibles', 81: 'Averses modérées', 82: 'Averses fortes', 95: 'Orage'
  };
  return map[code] || 'Conditions variables';
}

function formatHour(value) {
  return new Date(value).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

async function fetchNews() {
  const safeFetch = async (url, fallback = []) => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Erreur réseau');
      return await res.json();
    } catch {
      return fallback;
    }
  };

  const [spaceData, f1Data, comicsData] = await Promise.all([
    safeFetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=8&ordering=-published_at'),
    safeFetch('https://api.allorigins.win/raw?url=' + encodeURIComponent('https://www.motorsport.com/rss/f1/news/')),
    safeFetch('https://api.allorigins.win/raw?url=' + encodeURIComponent('https://www.cbr.com/feed/')),
  ]);

  state.news.space = normalizeSpaceNews(spaceData);
  state.news.f1 = normalizeRssItems(f1Data, 'F1');
  state.news.comics = normalizeRssItems(comicsData, 'Comics');
  renderNews();
}

function normalizeSpaceNews(data) {
  const items = Array.isArray(data?.results) ? data.results : [];
  return items.slice(0, 8).map(item => ({
    title: item.title,
    summary: item.summary || item.news_site || 'Actualité spatiale',
    url: item.url,
    image: item.image_url || '',
    source: item.news_site || 'Spaceflight News',
    date: item.published_at,
    topic: 'Espace',
  }));
}

function normalizeRssItems(xmlString, topicLabel) {
  if (!xmlString || typeof xmlString !== 'string') return [];
  try {
    const xml = new DOMParser().parseFromString(xmlString, 'application/xml');
    const items = [...xml.querySelectorAll('item')].slice(0, 8);
    return items.map(item => ({
      title: item.querySelector('title')?.textContent || `Actualité ${topicLabel}`,
      summary: truncate(stripHtml(item.querySelector('description')?.textContent || ''), 220),
      url: item.querySelector('link')?.textContent || '#',
      image: extractImageFromRss(item.querySelector('description')?.textContent || ''),
      source: item.querySelector('source')?.textContent || topicLabel,
      date: item.querySelector('pubDate')?.textContent || '',
      topic: topicLabel,
    }));
  } catch {
    return [];
  }
}

function stripHtml(input) {
  return input.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractImageFromRss(html) {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] || '';
}

function renderNews() {
  const items = state.news[state.newsTopic] || [];
  if (!items.length) {
    el.newsTrack.textContent = 'Aucune actualité disponible pour le moment.';
    el.newsIndicators.innerHTML = '';
    return;
  }
  if (state.newsIndex >= items.length) state.newsIndex = 0;

  el.newsTrack.innerHTML = items.map((item, index) => `
    <article class="news-slide ${index === state.newsIndex ? 'active' : ''}">
      <div class="news-topic">${escapeHtml(item.topic)}</div>
      ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">` : ''}
      <h4>${escapeHtml(item.title)}</h4>
      <p>${escapeHtml(item.summary || 'Résumé non disponible.')}</p>
      <div class="news-meta">
        <span>${escapeHtml(item.source)}${item.date ? ` • ${escapeHtml(formatNewsDate(item.date))}` : ''}</span>
        <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Lire</a>
      </div>
    </article>
  `).join('');

  el.newsIndicators.innerHTML = items.map((_, index) => `
    <button class="news-indicator ${index === state.newsIndex ? 'active' : ''}" data-news-index="${index}" aria-label="Aller à la news ${index + 1}"></button>
  `).join('');
}

function formatNewsDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

async function fetchF1Standings() {
  try {
    const [driversRes, constructorsRes] = await Promise.all([
      fetch('https://api.jolpi.ca/ergast/f1/current/driverstandings/'),
      fetch('https://api.jolpi.ca/ergast/f1/current/constructorstandings/')
    ]);
    const driversJson = await driversRes.json();
    const constructorsJson = await constructorsRes.json();

    const driversLists = driversJson?.MRData?.StandingsTable?.StandingsLists?.[0];
    const constructorsLists = constructorsJson?.MRData?.StandingsTable?.StandingsLists?.[0];

    state.f1.drivers = driversLists?.DriverStandings || [];
    state.f1.constructors = constructorsLists?.ConstructorStandings || [];
    state.f1.round = driversLists?.round || constructorsLists?.round || null;
    state.f1.season = driversJson?.MRData?.StandingsTable?.season || constructorsJson?.MRData?.StandingsTable?.season || '';
    el.f1RoundInfo.textContent = `Saison ${state.f1.season}${state.f1.round ? ` • Manche ${state.f1.round}` : ''}`;
    renderStandings();
  } catch (error) {
    el.standingsContent.textContent = 'Impossible de charger les classements F1.';
    console.error(error);
  }
}

function renderStandings() {
  const list = state.standingsMode === 'drivers' ? state.f1.drivers : state.f1.constructors;
  if (!list.length) {
    el.standingsContent.textContent = 'Aucune donnée disponible.';
    return;
  }

  el.standingsContent.innerHTML = list.slice(0, 10).map(item => {
    if (state.standingsMode === 'drivers') {
      const fullName = `${item.Driver.givenName} ${item.Driver.familyName}`;
      return `
        <div class="standing-row">
          <div class="standing-pos">${item.position}</div>
          <div class="standing-name">
            <strong>${escapeHtml(fullName)}</strong>
            <span>${escapeHtml(item.Constructors?.[0]?.name || '')}</span>
          </div>
          <div class="standing-points">${item.points} pts</div>
          <div class="standing-extra">${item.wins} victoire(s)</div>
        </div>
      `;
    }
    return `
      <div class="standing-row">
        <div class="standing-pos">${item.position}</div>
        <div class="standing-name">
          <strong>${escapeHtml(item.Constructor.name)}</strong>
          <span>${escapeHtml(item.Constructor.nationality || '')}</span>
        </div>
        <div class="standing-points">${item.points} pts</div>
        <div class="standing-extra">${item.wins} victoire(s)</div>
      </div>
    `;
  }).join('');
}

function setupCalculator() {
  let expr = '0';
  const setDisplay = () => { el.calcDisplay.value = expr; };
  setDisplay();

  document.querySelectorAll('[data-calc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.calc;
      if (value === 'AC') expr = '0';
      else if (value === 'DEL') expr = expr.length > 1 ? expr.slice(0, -1) : '0';
      else if (value === '=') {
        try {
          const sanitized = expr.replace(/[^0-9+\-*/().%]/g, '');
          const result = Function(`"use strict"; return (${sanitized})`)();
          expr = String(result);
        } catch {
          expr = 'Erreur';
        }
      } else {
        expr = expr === '0' || expr === 'Erreur' ? value : expr + value;
      }
      setDisplay();
    });
  });
}

function renderAgenda() {
  if (!state.agenda.length) {
    el.agendaList.innerHTML = '<div class="agenda-item"><span class="agenda-text">Aucune tâche pour le moment.</span></div>';
    return;
  }
  el.agendaList.innerHTML = state.agenda.map((item, index) => `
    <div class="agenda-item ${item.done ? 'done' : ''}">
      <span class="agenda-text">${escapeHtml(item.text)}</span>
      <div class="agenda-actions">
        <button data-agenda-action="toggle" data-index="${index}">${item.done ? 'Réactiver' : 'Valider'}</button>
        <button data-agenda-action="delete" data-index="${index}">Suppr.</button>
      </div>
    </div>
  `).join('');
}

function addAgendaItem() {
  const text = el.agendaInput.value.trim();
  if (!text) return;
  state.agenda.unshift({ text, done: false, createdAt: Date.now() });
  saveJson('jarvis-v2-agenda', state.agenda);
  el.agendaInput.value = '';
  renderAgenda();
}

function handleAgendaClick(event) {
  const button = event.target.closest('button[data-agenda-action]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const action = button.dataset.agendaAction;
  const item = state.agenda[index];
  if (!item) return;
  if (action === 'toggle') item.done = !item.done;
  if (action === 'delete') state.agenda.splice(index, 1);
  saveJson('jarvis-v2-agenda', state.agenda);
  renderAgenda();
}

function renderMemo() {
  el.memoArea.value = state.memo;
}

function appendChatMessage(role, content) {
  const msg = document.createElement('div');
  msg.className = `chat-message ${role}`;
  msg.textContent = content;
  el.chatMessages.appendChild(msg);
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
}

async function handleChatSubmit(event) {
  event.preventDefault();
  const prompt = el.chatInput.value.trim();
  if (!prompt) return;
  appendChatMessage('user', prompt);
  el.chatInput.value = '';

  if (el.useBackendToggle.checked) {
    try {
      const res = await fetch(state.settings.backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt })
      });
      if (!res.ok) throw new Error('Backend inaccessible');
      const data = await res.json();
      appendChatMessage('assistant', data.reply || 'Réponse vide du backend.');
      return;
    } catch {
      appendChatMessage('assistant', 'Connexion au backend impossible. Vérifiez votre serveur local ou votre URL dans les réglages.');
      return;
    }
  }

  const demoReply = buildDemoReply(prompt);
  appendChatMessage('assistant', demoReply);
}

function buildDemoReply(prompt) {
  const lower = prompt.toLowerCase();
  if (lower.includes('météo')) return 'Mode démo : la météo est visible dans le widget météo. Une vraie IA pourrait aussi vous la résumer et proposer des activités adaptées.';
  if (lower.includes('séance') || lower.includes('cours')) return 'Mode démo : je peux vous aider à structurer une séance, définir un objectif, prévoir une activité d’entrée, un exercice guidé et une trace écrite.';
  if (lower.includes('f1') || lower.includes('formule 1')) return 'Mode démo : le widget F1 vous affiche déjà les classements. Une vraie connexion IA pourrait aussi résumer la dernière course.';
  return 'Mode démonstration actif. Le frontend fonctionne, mais pour un vrai échange ChatGPT, activez le backend sécurisé fourni dans le dossier.';
}

function bindNewsEvents() {
  document.querySelectorAll('.topic-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.topic-tab').forEach(btn => btn.classList.remove('active'));
      tab.classList.add('active');
      state.newsTopic = tab.dataset.topic;
      state.newsIndex = 0;
      renderNews();
    });
  });

  el.prevNews.addEventListener('click', () => {
    const items = state.news[state.newsTopic] || [];
    if (!items.length) return;
    state.newsIndex = (state.newsIndex - 1 + items.length) % items.length;
    renderNews();
  });

  el.nextNews.addEventListener('click', () => {
    const items = state.news[state.newsTopic] || [];
    if (!items.length) return;
    state.newsIndex = (state.newsIndex + 1) % items.length;
    renderNews();
  });

  el.newsIndicators.addEventListener('click', (event) => {
    const button = event.target.closest('[data-news-index]');
    if (!button) return;
    state.newsIndex = Number(button.dataset.newsIndex);
    renderNews();
  });
}

function bindStandingsTabs() {
  document.querySelectorAll('.standing-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.standing-tab').forEach(btn => btn.classList.remove('active'));
      tab.classList.add('active');
      state.standingsMode = tab.dataset.standings;
      renderStandings();
    });
  });
}

function applyWidgetOrder() {
  const widgets = [...el.widgetGrid.querySelectorAll('.widget')];
  const widgetMap = new Map(widgets.map(widget => [widget.dataset.widget, widget]));
  state.widgetOrder.forEach(id => {
    const node = widgetMap.get(id);
    if (node) el.widgetGrid.appendChild(node);
  });
  el.widgetCount.textContent = String(el.widgetGrid.querySelectorAll('.widget').length);
}

function toggleEditMode() {
  state.editMode = !state.editMode;
  el.toggleEditMode.textContent = state.editMode ? 'Fin édition' : 'Mode édition';
  const widgets = [...el.widgetGrid.querySelectorAll('.widget')];
  widgets.forEach(widget => {
    widget.classList.toggle('editing', state.editMode);
    widget.draggable = state.editMode;
  });
}

function enableDragAndDrop() {
  let dragged = null;
  el.widgetGrid.addEventListener('dragstart', (event) => {
    const widget = event.target.closest('.widget');
    if (!state.editMode || !widget) return;
    dragged = widget;
  });

  el.widgetGrid.addEventListener('dragover', (event) => {
    if (!state.editMode) return;
    event.preventDefault();
    const over = event.target.closest('.widget');
    if (!dragged || !over || dragged === over) return;
    const rect = over.getBoundingClientRect();
    const before = event.clientY < rect.top + rect.height / 2;
    el.widgetGrid.insertBefore(dragged, before ? over : over.nextSibling);
  });

  el.widgetGrid.addEventListener('drop', () => {
    if (!state.editMode) return;
    state.widgetOrder = [...el.widgetGrid.querySelectorAll('.widget')].map(widget => widget.dataset.widget);
    saveJson('jarvis-v2-widget-order', state.widgetOrder);
  });
}

function initMemoAutosave() {
  el.memoArea.addEventListener('input', () => {
    state.memo = el.memoArea.value;
    localStorage.setItem('jarvis-v2-memo', state.memo);
  });
}

function initEvents() {
  el.loginBtn.addEventListener('click', authenticate);
  el.passwordInput.addEventListener('keydown', (event) => event.key === 'Enter' && authenticate());
  el.openShortcutModal.addEventListener('click', openShortcutModal);
  el.cancelShortcut.addEventListener('click', closeShortcutModal);
  el.saveShortcut.addEventListener('click', saveShortcut);
  el.shortcutsGrid.addEventListener('click', handleShortcutAction);
  el.addAgendaItem.addEventListener('click', addAgendaItem);
  el.agendaInput.addEventListener('keydown', (event) => event.key === 'Enter' && addAgendaItem());
  el.agendaList.addEventListener('click', handleAgendaClick);
  el.chatForm.addEventListener('submit', handleChatSubmit);
  el.demoResponseBtn.addEventListener('click', () => {
    const prompt = el.chatInput.value.trim() || 'Question de démonstration';
    appendChatMessage('user', prompt);
    appendChatMessage('assistant', buildDemoReply(prompt));
    el.chatInput.value = '';
  });
  el.toggleEditMode.addEventListener('click', toggleEditMode);
  el.openSettings.addEventListener('click', openSettingsModal);
  el.closeSettings.addEventListener('click', closeSettingsModal);
  el.saveSettings.addEventListener('click', saveSettings);
  el.settingsModal.addEventListener('click', (event) => event.target === el.settingsModal && closeSettingsModal());
  el.shortcutModal.addEventListener('click', (event) => event.target === el.shortcutModal && closeShortcutModal());
  bindNewsEvents();
  bindStandingsTabs();
}

async function init() {
  applySettingsToUI();
  formatDateTime();
  setInterval(formatDateTime, 1000);
  renderShortcuts();
  renderAgenda();
  renderMemo();
  applyWidgetOrder();
  setupCalculator();
  initMemoAutosave();
  initEvents();
  enableDragAndDrop();
  await Promise.allSettled([fetchWeather(), fetchNews(), fetchF1Standings()]);
}

init();
