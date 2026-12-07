import { getArcadeData } from './core/storage.js';
import { initAuth, loginUser, showAuthModal } from './core/auth.js';
import { initTheme, switchTab, toggleThemeMode, setActiveGridId } from './core/theme.js';
import { initGameRunner, loadGame } from './core/gameRunner.js';
import { initNavbar } from './ui/navbar.js';
import { openProfileModal } from './ui/profileModal.js';
import { openScoreboardModal } from './ui/scoreboardModal.js';
import { initSettingsModal, openSettingsModal } from './ui/settingsModal.js';
import { initLibraryView } from './ui/libraryView.js';
import { initHeroLetters, initHomePageAnimation, initUfoController, initAuthAliens } from './ui/homeAnimations.js';

const modalCallbacks = {
    onOpenProfile: openProfileModal,
    onOpenScoreboard: openScoreboardModal,
    onOpenSettings: openSettingsModal
};

function bootstrap() {
    initHeroLetters();
    initAuthAliens();
    initTheme();
    initSettingsModal();
    initNavbar(modalCallbacks);
    initLibraryView((gameId) => loadGame(gameId));
    initGameRunner();
    initAuth(modalCallbacks);

    // Preserve optional window hooks for convenience/debugging
    window.loadGame = loadGame;
    window.switchTab = switchTab;
    window.toggleThemeMode = toggleThemeMode;
    window.setActiveGrid = setActiveGridId;
    window.showModal = showAuthModal;

    const data = getArcadeData();
    if (data.lastUser && data.users[data.lastUser]) {
        loginUser(data.lastUser, modalCallbacks);
    } else {
        initHomePageAnimation();
        initUfoController();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
} else {
    bootstrap();
}
