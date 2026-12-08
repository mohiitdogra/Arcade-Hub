import { getArcadeData, saveArcadeData } from './storage.js';

let currentTab = 'retro';
let isDarkMode = true;
let activeGridId = 'retroGrid';

const TAB_TO_GRID = {
    retro: 'retroGrid',
    brain: 'brainGrid',
    newera: 'newEraGrid'
};

export function getActiveGridId() {
    return activeGridId;
}

export function setActiveGridId(gridId) {
    activeGridId = gridId;
}

export function getCurrentTab() {
    return currentTab;
}

export function getIsDarkMode() {
    return isDarkMode;
}

export function initTheme() {
    const data = getArcadeData();
    isDarkMode = data.settings?.darkMode !== false;
    const toggle = document.getElementById('themeToggle');
    if (toggle) toggle.checked = isDarkMode;
    switchTab('retro');
}

export function toggleThemeMode() {
    const toggle = document.getElementById('themeToggle');
    isDarkMode = toggle ? toggle.checked : !isDarkMode;
    const data = getArcadeData();
    data.settings = { ...(data.settings || {}), darkMode: isDarkMode };
    saveArcadeData(data);
    applyTheme();
}

export function switchTab(tab) {
    if (!TAB_TO_GRID[tab]) tab = 'retro';
    currentTab = tab;
    activeGridId = TAB_TO_GRID[tab];

    const retroGrid = document.getElementById('retroGrid');
    const brainGrid = document.getElementById('brainGrid');
    const newEraGrid = document.getElementById('newEraGrid');
    const tabRetro = document.getElementById('tabRetro');
    const tabBrain = document.getElementById('tabBrain');
    const tabNewEra = document.getElementById('tabNewEra');

    retroGrid?.classList.toggle('hidden', tab !== 'retro');
    brainGrid?.classList.toggle('hidden', tab !== 'brain');
    newEraGrid?.classList.toggle('hidden', tab !== 'newera');

    // Re-trigger snappy cartridge entrance animation on active grid
    const activeGrid = tab === 'retro' ? retroGrid : tab === 'brain' ? brainGrid : newEraGrid;
    if (activeGrid) {
        activeGrid.classList.remove('grid-enter');
        void activeGrid.offsetWidth;
        activeGrid.classList.add('grid-enter');
    }

    tabRetro?.classList.toggle('active', tab === 'retro');
    tabBrain?.classList.toggle('active', tab === 'brain');
    tabNewEra?.classList.toggle('active', tab === 'newera');

    applyTheme();
}

export function applyTheme() {
    const root = document.documentElement;
    const body = document.body;

    body.classList.remove('theme-retro', 'theme-brain', 'theme-newera', 'theme-light');
    if (!isDarkMode) body.classList.add('theme-light');

    if (currentTab === 'retro') {
        root.style.setProperty('--accent', isDarkMode ? '#00f3ff' : '#0284c7');
        root.style.setProperty('--accent-2', '#fbbf24');
        root.style.setProperty('--grid-color', isDarkMode ? 'rgba(0, 243, 255, 0.08)' : 'rgba(2, 132, 199, 0.1)');
        if (isDarkMode) {
            root.style.setProperty('--bg-color', '#060914');
            root.style.setProperty('--text', '#e2f1ff');
            root.style.setProperty('--card-bg', '#0e1629');
            root.style.setProperty('--card-border', '#1d3557');
            root.style.setProperty('--nav-bg', '#090e1d');
        } else {
            root.style.setProperty('--bg-color', '#e6f4fa');
            root.style.setProperty('--text', '#0f172a');
            root.style.setProperty('--card-bg', '#ffffff');
            root.style.setProperty('--card-border', '#7dd3fc');
            root.style.setProperty('--nav-bg', '#f0f9ff');
        }
        body.classList.add('theme-retro');
    } else if (currentTab === 'brain') {
        root.style.setProperty('--accent', isDarkMode ? '#c084fc' : '#7e22ce');
        root.style.setProperty('--accent-2', '#34d399');
        root.style.setProperty('--grid-color', isDarkMode ? 'rgba(192, 132, 252, 0.08)' : 'rgba(126, 34, 206, 0.1)');
        if (isDarkMode) {
            root.style.setProperty('--bg-color', '#0b0a1c');
            root.style.setProperty('--text', '#f5f3ff');
            root.style.setProperty('--card-bg', '#161433');
            root.style.setProperty('--card-border', '#3b2d6e');
            root.style.setProperty('--nav-bg', '#110f28');
        } else {
            root.style.setProperty('--bg-color', '#f3e8ff');
            root.style.setProperty('--text', '#1e1b4b');
            root.style.setProperty('--card-bg', '#ffffff');
            root.style.setProperty('--card-border', '#d8b4fe');
            root.style.setProperty('--nav-bg', '#faf5ff');
        }
        body.classList.add('theme-brain');
    } else if (currentTab === 'newera') {
        root.style.setProperty('--accent', isDarkMode ? '#fb7185' : '#e11d48');
        root.style.setProperty('--accent-2', '#f59e0b');
        root.style.setProperty('--grid-color', isDarkMode ? 'rgba(251, 113, 133, 0.08)' : 'rgba(225, 29, 72, 0.1)');
        if (isDarkMode) {
            root.style.setProperty('--bg-color', '#14070c');
            root.style.setProperty('--text', '#ffe4e6');
            root.style.setProperty('--card-bg', '#210d15');
            root.style.setProperty('--card-border', '#591b31');
            root.style.setProperty('--nav-bg', '#1a0a10');
        } else {
            root.style.setProperty('--bg-color', '#fff1f2');
            root.style.setProperty('--text', '#4c0519');
            root.style.setProperty('--card-bg', '#ffffff');
            root.style.setProperty('--card-border', '#fda4af');
            root.style.setProperty('--nav-bg', '#fff5f6');
        }
        body.classList.add('theme-newera');
    }
}
