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

    const starField = document.querySelector('.star-field');
    const glowOrb = document.querySelector('.glow-orb');
    const retroBgEffect = document.querySelector('.retro-grid');
    const brainBg = document.querySelector('.brain-bg');
    const retroBg = document.querySelector('.retro-bg');
    const newEraBg = document.querySelector('.newera-bg');
    const ufo = document.querySelector('.ufo-container');
    const scanlines = document.querySelector('.scanlines');

    retroGrid?.classList.toggle('hidden', tab !== 'retro');
    brainGrid?.classList.toggle('hidden', tab !== 'brain');
    newEraGrid?.classList.toggle('hidden', tab !== 'newera');

    tabRetro?.classList.toggle('active', tab === 'retro');
    tabBrain?.classList.toggle('active', tab === 'brain');
    tabNewEra?.classList.toggle('active', tab === 'newera');

    const isRetro = tab === 'retro';
    starField?.classList.toggle('hidden', !isRetro);
    glowOrb?.classList.toggle('hidden', !isRetro);
    retroBgEffect?.classList.toggle('hidden', !isRetro);
    retroBg?.classList.toggle('hidden', !isRetro);
    ufo?.classList.toggle('hidden', !isRetro);
    scanlines?.classList.toggle('hidden', !isRetro);
    brainBg?.classList.toggle('hidden', tab !== 'brain');
    newEraBg?.classList.toggle('hidden', tab !== 'newera');

    applyTheme();
}

export function applyTheme() {
    const root = document.documentElement;
    const bgAnimation = document.querySelector('.bg-animation');
    const body = document.body;

    body.classList.remove('theme-retro', 'theme-brain', 'theme-newera');

    if (currentTab === 'retro') {
        root.style.setProperty('--accent', '#38bdf8');
        root.style.setProperty('--grid-color', 'rgba(56, 189, 248, 0.2)');
        if (isDarkMode) {
            root.style.setProperty('--bg-color', '#050b14');
            root.style.setProperty('--text', '#e0f2fe');
            root.style.setProperty('--card-bg', 'linear-gradient(145deg, rgba(20, 30, 50, 0.8), rgba(10, 15, 25, 0.9))');
            root.style.setProperty('--card-border', 'rgba(56, 189, 248, 0.1)');
            root.style.setProperty('--nav-bg', 'rgba(5, 11, 20, 0.8)');
            root.style.setProperty('--desc-bg', 'rgba(10, 20, 35, 0.7)');
            root.style.setProperty('--star-color', '#fff');
            root.style.setProperty('--bg-elem-opacity', '0.15');
            if (bgAnimation) bgAnimation.style.background = 'radial-gradient(circle at center, #0f172a 0%, #000000 100%)';
        } else {
            root.style.setProperty('--bg-color', '#e0f7fa');
            root.style.setProperty('--text', '#0f172a');
            root.style.setProperty('--card-bg', 'linear-gradient(145deg, #ffffff, #e0f2fe)');
            root.style.setProperty('--card-border', 'rgba(56, 189, 248, 0.3)');
            root.style.setProperty('--nav-bg', 'rgba(255, 255, 255, 0.9)');
            root.style.setProperty('--desc-bg', 'rgba(255, 255, 255, 0.6)');
            root.style.setProperty('--star-color', '#0f172a');
            root.style.setProperty('--bg-elem-opacity', '0.3');
            if (bgAnimation) bgAnimation.style.background = 'radial-gradient(circle at center, #e0f7fa 0%, #ffffff 100%)';
        }
        body.classList.add('theme-retro');
    } else if (currentTab === 'brain') {
        root.style.setProperty('--accent', '#a855f7');
        root.style.setProperty('--grid-color', 'rgba(168, 85, 247, 0.2)');
        if (isDarkMode) {
            root.style.setProperty('--bg-color', '#0f172a');
            root.style.setProperty('--text', '#f8fafc');
            root.style.setProperty('--card-bg', 'linear-gradient(145deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))');
            root.style.setProperty('--card-border', 'rgba(168, 85, 247, 0.1)');
            root.style.setProperty('--nav-bg', 'rgba(15, 23, 42, 0.9)');
            root.style.setProperty('--desc-bg', 'rgba(30, 41, 59, 0.6)');
            root.style.setProperty('--bg-elem-opacity', '0.15');
            if (bgAnimation) bgAnimation.style.background = 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)';
        } else {
            root.style.setProperty('--bg-color', '#f8fafc');
            root.style.setProperty('--text', '#1e293b');
            root.style.setProperty('--card-bg', 'linear-gradient(145deg, #ffffff, #f3e8ff)');
            root.style.setProperty('--card-border', 'rgba(168, 85, 247, 0.3)');
            root.style.setProperty('--nav-bg', 'rgba(255, 255, 255, 0.9)');
            root.style.setProperty('--desc-bg', 'rgba(255, 255, 255, 0.6)');
            root.style.setProperty('--bg-elem-opacity', '0.4');
            if (bgAnimation) bgAnimation.style.background = 'linear-gradient(135deg, #f5f3ff 0%, #e0f2fe 100%)';
        }
        body.classList.add('theme-brain');
    } else if (currentTab === 'newera') {
        root.style.setProperty('--accent', '#f43f5e');
        root.style.setProperty('--grid-color', 'rgba(244, 63, 94, 0.2)');
        if (isDarkMode) {
            root.style.setProperty('--bg-color', '#0f0505');
            root.style.setProperty('--text', '#ffe4e6');
            root.style.setProperty('--card-bg', 'linear-gradient(145deg, rgba(40, 10, 20, 0.8), rgba(20, 5, 10, 0.9))');
            root.style.setProperty('--card-border', 'rgba(244, 63, 94, 0.1)');
            root.style.setProperty('--nav-bg', 'rgba(20, 5, 10, 0.9)');
            root.style.setProperty('--desc-bg', 'rgba(40, 10, 20, 0.6)');
            root.style.setProperty('--bg-elem-opacity', '0.15');
            if (bgAnimation) bgAnimation.style.background = 'linear-gradient(135deg, #1c0505 0%, #380808 100%)';
        } else {
            root.style.setProperty('--bg-color', '#fff1f2');
            root.style.setProperty('--text', '#881337');
            root.style.setProperty('--card-bg', 'linear-gradient(145deg, #ffffff, #ffe4e6)');
            root.style.setProperty('--card-border', 'rgba(244, 63, 94, 0.3)');
            root.style.setProperty('--nav-bg', 'rgba(255, 255, 255, 0.9)');
            root.style.setProperty('--desc-bg', 'rgba(255, 255, 255, 0.6)');
            root.style.setProperty('--bg-elem-opacity', '0.4');
            if (bgAnimation) bgAnimation.style.background = 'linear-gradient(135deg, #fff1f2 0%, #fecdd3 100%)';
        }
        body.classList.add('theme-newera');
    }
}
