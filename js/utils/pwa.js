/* ============================================================
   MANGAL SETU — PWA (PROGRESSIVE WEB APP) MANAGER
   Features:
   - Immediate Service Worker registration so install prompt is ready early
   - Native 1-tap install prompt on "Continue with Google" (Login & Register)
   - Smart post-Google-Auth install fallback (Android/Desktop & iOS Safari)
   - Manual install trigger from Menu/Settings for existing users
   - Standalone app detection
   ============================================================ */

(function () {
    'use strict';

    window.deferredPwaPrompt = null;
    const AUTO_INSTALL_AUTH_KEY = 'mangalSetu_autoInstallOnAuth';
    const AUTO_INSTALL_WINDOW_MS = 15 * 60 * 1000;

    // Detect if running in standalone mode (already installed & opened from home screen)
    function isRunningStandalone() {
        return (
            (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
            (window.navigator && window.navigator.standalone === true) ||
            (typeof document !== 'undefined' && document.referrer && document.referrer.includes('android-app://'))
        );
    }

    // Detect iOS devices
    function isIosDevice() {
        return /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');
    }

    // Detect in-app browsers (WhatsApp, Instagram, Facebook) where Chrome PWA install is hidden
    function isInAppWebView() {
        const ua = window.navigator.userAgent || '';
        return /FBAN|FBAV|Instagram|WhatsApp|Line\/|Twitter|Snapchat|\bwv\b/i.test(ua);
    }

    function markAppInstalled() {
        window.deferredPwaPrompt = null;
        try {
            localStorage.setItem('mangalSetu_pwa_dismissed', 'true');
            localStorage.setItem('mangalSetu_pwa_installed', 'true');
            localStorage.removeItem(AUTO_INSTALL_AUTH_KEY);
            sessionStorage.removeItem('mangalSetu_just_registered');
        } catch (_) {}
        updatePwaMenuUI();
    }

    function resetManualHintBox() {
        const hint = document.getElementById('pwaManualHintBox');
        if (hint) {
            hint.style.display = 'none';
            hint.innerHTML = '';
        }
    }

    function showManualInstallHint() {
        const hint = document.getElementById('pwaManualHintBox');
        let htmlMsg = '';
        if (isInAppWebView()) {
            htmlMsg = '<b>તમે WhatsApp / Instagram બ્રાઉઝરમાં છો:</b> ઉપર જમણી બાજુ <b>⋮ (3 dots)</b> પર ક્લિક કરીને <b>"Open in Chrome"</b> પસંદ કરો અને પછી એપ ઇન્સ્ટોલ કરો.';
        } else {
            htmlMsg = '<b>ઇન્સ્ટોલ કરવાની સરળ રીત:</b> બ્રાઉઝરના ઉપર જમણા ખૂણે <b>⋮ (Menu)</b> પર ક્લિક કરો અને <b>"Add to Home screen"</b> અથવા <b>"Install app"</b> પર ક્લિક કરો.';
        }
        if (hint) {
            hint.innerHTML = `<i class="fa-solid fa-circle-info" style="margin-right:6px;"></i>${htmlMsg}`;
            hint.style.display = 'block';
        }
        if (typeof showToast === 'function') {
            showToast(isInAppWebView()
                ? 'બ્રાઉઝર મેનૂ (⋮) માંથી "Open in Chrome" કરીને એપ ઇન્સ્ટોલ કરો'
                : 'બ્રાઉઝર મેનૂ (⋮) → "Add to Home screen / Install app" પર ક્લિક કરો', 4500);
        }
    }

    // 1. REGISTER SERVICE WORKER IMMEDIATELY (do not wait for full page load so beforeinstallprompt fires early)
    if ('serviceWorker' in navigator) {
        try {
            navigator.serviceWorker.register('./sw.js?v=10.9')
                .then((reg) => {
                    console.log('[PWA] Service Worker registered with scope:', reg.scope);

                    // Check for updates
                    reg.onupdatefound = () => {
                        const installingWorker = reg.installing;
                        if (!installingWorker) return;
                        installingWorker.onstatechange = () => {
                            if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                console.log('[PWA] New version available. Refresh to view latest updates.');
                            }
                        };
                    };
                })
                .catch((err) => {
                    console.warn('[PWA] Service Worker registration failed:', err);
                });
        } catch (swErr) {
            console.warn('[PWA] Service Worker init note:', swErr);
        }
    }

    // 2. CAPTURE INSTALL PROMPT
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent default mini-infobar on mobile Chrome
        e.preventDefault();
        window.deferredPwaPrompt = e;
        console.log('[PWA] Captured beforeinstallprompt event.');

        // Update menu item visibility or state
        updatePwaMenuUI();

        // Trigger post-auth or new-user install prompt if pending
        checkPostAuthPwaInstallPrompt();
    });

    // 3. LISTEN FOR SUCCESSFUL INSTALLATION
    window.addEventListener('appinstalled', () => {
        console.log('[PWA] App successfully installed to Home Screen / App Drawer.');
        markAppInstalled();
        resetManualHintBox();

        if (typeof closeModal === 'function') {
            closeModal('modalPwaInstall');
            closeModal('modalIosInstallGuide');
        }

        if (typeof showToast === 'function') {
            showToast('✓ Mangal Setu app successfully added to your phone!');
        }
    });

    // 4. SYNCHRONOUS INSTALL PROMPT WHEN CLICKING "CONTINUE WITH GOOGLE" (Login & Registration)
    // IMPORTANT: prompt() MUST be called synchronously before any await inside the click gesture!
    window.triggerNativePwaInstallDuringClick = function () {
        if (isRunningStandalone()) {
            return Promise.resolve({ handled: false, reason: 'standalone' });
        }
        try {
            if (localStorage.getItem('mangalSetu_pwa_installed') === 'true') {
                return Promise.resolve({ handled: false, reason: 'already_installed' });
            }
            // Mark that user clicked Continue with Google so post-OAuth return can prompt if needed
            localStorage.setItem(AUTO_INSTALL_AUTH_KEY, String(Date.now()));
        } catch (_) {}

        const promptEvt = window.deferredPwaPrompt;
        if (!promptEvt) {
            return Promise.resolve({ handled: false, reason: 'prompt_not_ready' });
        }

        try {
            window.deferredPwaPrompt = null;
            promptEvt.prompt();

            if (typeof showToast === 'function') {
                showToast('ફોનમાં એપ ઇન્સ્ટોલ કરવા "Install" પર ક્લિક કરો, પછી Google લોગિન ચાલુ થશે 📲', 4500);
            }

            const choicePromise = Promise.resolve(promptEvt.userChoice)
                .then((choiceResult) => {
                    if (choiceResult && choiceResult.outcome === 'accepted') {
                        console.log('[PWA] User accepted native install during Continue with Google click.');
                        markAppInstalled();
                        return new Promise((resolve) => {
                            setTimeout(() => resolve({ handled: true, outcome: 'accepted' }), 250);
                        });
                    }
                    console.log('[PWA] User dismissed native install during Continue with Google click.');
                    try {
                        sessionStorage.setItem('mangalSetu_postAuthPromptShown', 'true');
                        localStorage.removeItem(AUTO_INSTALL_AUTH_KEY);
                    } catch (_) {}
                    updatePwaMenuUI();
                    return { handled: true, outcome: choiceResult ? choiceResult.outcome : 'dismissed' };
                })
                .catch(() => ({ handled: false, reason: 'choice_error' }));

            const safetyPromise = new Promise((resolve) => {
                setTimeout(() => resolve({ handled: true, outcome: 'timeout' }), 20000);
            });

            return Promise.race([choicePromise, safetyPromise]);
        } catch (err) {
            console.warn('[PWA] Native install prompt during click note:', err);
            return Promise.resolve({ handled: false, reason: 'prompt_exception' });
        }
    };

    // 5. POST-GOOGLE-AUTH / NEW REGISTRATION AUTO-INSTALL PROMPT
    // Handles cases where user came back from Google OAuth (Login or Register) or on iOS Safari
    let _postAuthPromptTimer = null;
    function checkPostAuthPwaInstallPrompt() {
        if (isRunningStandalone()) return;
        if (typeof state !== 'undefined' && (!state.currentUser || !state.currentUser.email)) return;

        let isInstalled = false;
        let autoInstallTs = 0;
        let isJustRegistered = false;
        let alreadyShownThisSession = false;

        try {
            isInstalled = localStorage.getItem('mangalSetu_pwa_installed') === 'true';
            autoInstallTs = Number(localStorage.getItem(AUTO_INSTALL_AUTH_KEY) || 0);
            isJustRegistered = sessionStorage.getItem('mangalSetu_just_registered') === 'true';
            alreadyShownThisSession = sessionStorage.getItem('mangalSetu_postAuthPromptShown') === 'true';
        } catch (_) {}

        if (isInstalled) return;

        const hasRecentGoogleIntent = autoInstallTs > 0 && ((Date.now() - autoInstallTs) <= AUTO_INSTALL_WINDOW_MS);
        if (!hasRecentGoogleIntent && !isJustRegistered) return;
        if (alreadyShownThisSession && !isJustRegistered) return;

        // Wait until either native prompt is ready, or device is iOS/WebView
        const canPromptNow = Boolean(window.deferredPwaPrompt) || isIosDevice() || isInAppWebView();
        if (!canPromptNow) {
            return;
        }

        if (_postAuthPromptTimer) clearTimeout(_postAuthPromptTimer);
        _postAuthPromptTimer = setTimeout(() => {
            if (isRunningStandalone()) return;
            try {
                if (localStorage.getItem('mangalSetu_pwa_installed') === 'true') return;
                sessionStorage.setItem('mangalSetu_postAuthPromptShown', 'true');
                sessionStorage.removeItem('mangalSetu_just_registered');
                localStorage.removeItem(AUTO_INSTALL_AUTH_KEY);
            } catch (_) {}

            resetManualHintBox();
            if (isIosDevice()) {
                if (typeof openModal === 'function') openModal('modalIosInstallGuide');
            } else if (typeof openModal === 'function') {
                openModal('modalPwaInstall');
                if (!window.deferredPwaPrompt && isInAppWebView()) {
                    showManualInstallHint();
                }
            }
        }, 900);
    }

    // Preserve legacy helper name for existing callers
    function checkNewUserAutoPrompt() {
        checkPostAuthPwaInstallPrompt();
    }

    // 6. MANUAL TRIGGER FROM MENU / MODAL BUTTON
    window.triggerPwaInstall = function () {
        if (isRunningStandalone()) {
            if (typeof showToast === 'function') {
                showToast('✓ Mangal Setu app is already installed on your device.');
            }
            return;
        }

        // Close user menu first
        if (typeof closeModal === 'function') {
            closeModal('modalMenu');
        }

        // If native beforeinstallprompt is ready
        if (window.deferredPwaPrompt) {
            const promptEvt = window.deferredPwaPrompt;
            window.deferredPwaPrompt = null;
            resetManualHintBox();
            promptEvt.prompt();
            Promise.resolve(promptEvt.userChoice).then((choiceResult) => {
                if (choiceResult && choiceResult.outcome === 'accepted') {
                    console.log('[PWA] User accepted the install prompt.');
                    markAppInstalled();
                    if (typeof closeModal === 'function') {
                        closeModal('modalPwaInstall');
                    }
                } else {
                    console.log('[PWA] User dismissed the install prompt.');
                }
                updatePwaMenuUI();
            }).catch(() => {});
            return;
        }

        // If iOS device (Safari doesn't support beforeinstallprompt)
        if (isIosDevice()) {
            if (typeof closeModal === 'function') closeModal('modalPwaInstall');
            if (typeof openModal === 'function') openModal('modalIosInstallGuide');
            return;
        }

        // If modalPwaInstall is already open (user clicked "Install App Now" without deferredPrompt), display clear instructions
        const modal = document.getElementById('modalPwaInstall');
        const isModalAlreadyOpen = modal && modal.classList.contains('open');
        if (!isModalAlreadyOpen && typeof openModal === 'function') {
            openModal('modalPwaInstall');
        }
        showManualInstallHint();
    };

    // 7. DISMISS INSTALL PROMPT
    window.dismissPwaInstall = function () {
        resetManualHintBox();
        try {
            sessionStorage.setItem('mangalSetu_postAuthPromptShown', 'true');
            sessionStorage.removeItem('mangalSetu_just_registered');
            localStorage.removeItem(AUTO_INSTALL_AUTH_KEY);
        } catch (_) {}
        if (typeof closeModal === 'function') {
            closeModal('modalPwaInstall');
        }
    };

    // 8. SYNC MENU UI (UPDATE TEXT IF INSTALLED)
    function updatePwaMenuUI() {
        let isInstalled = isRunningStandalone();
        try {
            isInstalled = isInstalled || localStorage.getItem('mangalSetu_pwa_installed') === 'true';
        } catch (_) {}

        // Mobile menu item
        const menuItem = document.getElementById('menuItemInstallApp');
        if (menuItem && isInstalled) {
            const badge = menuItem.querySelector('.badge-new-install');
            if (badge) {
                badge.textContent = 'INSTALLED';
                badge.style.background = 'var(--success, #2a9d8f)';
            }
            const subtext = menuItem.querySelector('.pwa-menu-subtext');
            if (subtext) {
                subtext.textContent = 'App Active';
            }
        }

        // Desktop sidebar button
        const dsBtn = document.getElementById('dsInstallAppBtn');
        if (dsBtn && isInstalled) {
            dsBtn.style.opacity = '0.7';
            dsBtn.title = 'App Installed';
            const span = dsBtn.querySelector('span');
            if (span) span.textContent = 'Installed';
        }
    }

    // Expose functions globally
    window.checkNewUserAutoPrompt = checkNewUserAutoPrompt;
    window.checkPostAuthPwaInstallPrompt = checkPostAuthPwaInstallPrompt;
    window.updatePwaMenuUI = updatePwaMenuUI;
    window.isRunningStandalone = isRunningStandalone;

    // Run UI check on DOM Ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updatePwaMenuUI);
    } else {
        updatePwaMenuUI();
    }
})();
