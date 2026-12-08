/**
 * Unified localStorage persistence & active player profile helpers.
 */

const STORAGE_KEY = 'arcadeData';

let currentUser = null;

export function getCurrentUser() {
    return currentUser;
}

export function setCurrentUser(name) {
    currentUser = name;
}

export function getArcadeData() {
    const defaultData = {
        users: {},
        settings: { music: true, sfx: true, darkMode: true },
        lastUser: null
    };
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultData;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return defaultData;
        return {
            ...defaultData,
            ...parsed,
            settings: { ...defaultData.settings, ...(parsed.settings || {}) },
            users: parsed.users || {}
        };
    } catch (e) {
        console.error('Could not parse arcadeData, resetting to default.', e);
        return defaultData;
    }
}

export function saveArcadeData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getAllPlayers() {
    const data = getArcadeData();
    return Object.entries(data.users).map(([name, info]) => ({
        name,
        avatar: info?.avatar || 0,
        totalScore: Object.values(info?.scores || {}).reduce((sum, s) => sum + (Number(s) || 0), 0)
    }));
}

export function savePlayerProfile(name, avatarIdx) {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const data = getArcadeData();
    if (!data.users[trimmed]) {
        data.users[trimmed] = {
            avatar: avatarIdx,
            scores: {},
            playCounts: {}
        };
    } else if (typeof avatarIdx === 'number') {
        data.users[trimmed].avatar = avatarIdx;
    }
    data.lastUser = trimmed;
    saveArcadeData(data);
    currentUser = trimmed;
    return trimmed;
}

export function deletePlayerProfile(name) {
    const data = getArcadeData();
    delete data.users[name];
    if (data.lastUser === name) data.lastUser = null;
    saveArcadeData(data);
    if (currentUser === name) currentUser = null;
}

export function getHighScore(game) {
    if (!currentUser) return 0;
    const data = getArcadeData();
    return data.users[currentUser]?.scores?.[game] || 0;
}

export function saveHighScore(game, score) {
    if (!currentUser) return false;
    const numericScore = Number(score) || 0;
    const data = getArcadeData();
    const user = data.users[currentUser];
    if (!user) return false;

    const userScores = user.scores || {};
    if (numericScore > (userScores[game] || 0)) {
        userScores[game] = numericScore;
        user.scores = userScores;
        saveArcadeData(data);
        return true;
    }
    return false;
}

export function incrementPlayCount(game) {
    if (!currentUser) return;
    const data = getArcadeData();
    const user = data.users[currentUser];
    if (!user) return;
    if (!user.playCounts) user.playCounts = {};
    user.playCounts[game] = (user.playCounts[game] || 0) + 1;
    saveArcadeData(data);
}
