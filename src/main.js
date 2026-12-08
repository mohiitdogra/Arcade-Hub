import { getCurrentUser } from './core/storage.js';
import { initPlayerSession, openPlayerSetupModal } from './core/playerSession.js';
import { initTheme, switchTab, toggleThemeMode, setActiveGridId } from './core/theme.js';
import { initGameRunner, loadGame, setOnExitRefresh } from './core/gameRunner.js';
import { initNavbar, updateUserDisplay } from './ui/navbar.js';
import { openProfileModal, setOnProfileUpdated } from './ui/profileModal.js';
import { openScoreboardModal } from './ui/scoreboardModal.js';
import { initSettingsModal, openSettingsModal } from './ui/settingsModal.js';
import { initLibraryView, refreshLibraryStatus } from './ui/libraryView.js';

const modalCallbacks = {
    onOpenProfile: () => openProfileModal(() => openPlayerSetupModal({ allowClose: true })),
    onOpenSwitchPlayer: () => openPlayerSetupModal({ allowClose: true }),
    onOpenScoreboard: openScoreboardModal,
    onOpenSettings: () => openSettingsModal({
        onProfileReset: () => {
            updateUserDisplay(null, null, () => openPlayerSetupModal({ allowClose: true }));
            refreshLibraryStatus();
            openPlayerSetupModal({ allowClose: true });
        }
    }),
    onPlayerChanged: () => {
        refreshLibraryStatus();
    }
};

function bootstrap() {
    initTheme();
    initSettingsModal();
    initNavbar(modalCallbacks);
    initLibraryView((gameId) => loadGame(gameId));
    initGameRunner();

    setOnExitRefresh(refreshLibraryStatus);
    setOnProfileUpdated(() => refreshLibraryStatus());

    initPlayerSession(modalCallbacks);

    if (!getCurrentUser()) {
        updateUserDisplay(null, modalCallbacks.onOpenProfile, modalCallbacks.onOpenSwitchPlayer);
    }

    document.getElementById('stripHighScoresBtn')?.addEventListener('click', openScoreboardModal);
    document.getElementById('stripSwitchPilotBtn')?.addEventListener('click', () => openPlayerSetupModal({ allowClose: true }));

    // Optional console/window helpers
    window.loadGame = loadGame;
    window.switchTab = switchTab;
    window.toggleThemeMode = toggleThemeMode;
    window.setActiveGrid = setActiveGridId;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
} else {
    bootstrap();
}
