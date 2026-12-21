/* ============================================================ MANGAL SETU APPLICATION ENTRY POINT ============================================================ */

function initApp() {
    loadSessionState();
    window._sessionTimedOutOnBoot = false;

    if (typeof restoreRememberedLogin === 'function') {
        restoreRememberedLogin();
    }

    // Clean up any legacy payment redirect query parameters (platform is now 100% Free for everyone)
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const paymentStatus = urlParams.get('payment_status') || urlParams.get('payment') || urlParams.get('status');

        if (paymentStatus) {
            const cleanUrl = window.location.origin + window.location.pathname + (window.location.hash || '');
            try { window.history.replaceState({}, document.title, cleanUrl); } catch (_) {}
            try { localStorage.removeItem('mangalSetu_pendingPaymentUser'); } catch (_) {}
        }
    } catch (e) {
        console.warn('[Init] Query cleanup note:', e);
    }

    if (typeof syncAndPruneDeletedAccounts === 'function') {
        syncAndPruneDeletedAccounts();
    }

    // Live validation against Supabase Single Source of Truth
    // Only check users whose profile is already complete and who are not in a fresh registration session
    const isFreshRegSession = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('mangalSetu_just_registered') === 'true');
    if (state.currentUser && state.currentUser.email && state.profileComplete && !isFreshRegSession) {
        if (typeof checkCurrentUserStatus === 'function') {
            checkCurrentUserStatus();
        }
        if (typeof supabaseCheckUserExists === 'function') {
            supabaseCheckUserExists(state.currentUser.email).then(check => {
                if (check && check.online && !check.exists) {
                    console.warn('[MangalSetu] Active session user was deleted in Supabase. Logging out.');
                    if (typeof purgeUserAccountLocally === 'function') {
                        purgeUserAccountLocally(state.currentUser.email, state.currentUser.id);
                    } else {
                        state.currentUser = null;
                        state.profileComplete = false;
                        sessionStorage.clear();
                    }
                    if (typeof showToast === 'function') showToast('Your account was deleted. Please register again.');
                    if (typeof go === 'function') go('scr-welcome', true);
                } else if (check && check.online && check.isSuspended) {
                    if (typeof enforceUserSuspendedModal === 'function') {
                        enforceUserSuspendedModal(check.suspensionReason);
                    }
                }
            }).catch(e => {});
        }
    }

    if (typeof checkMaintenanceMode === 'function') {
        checkMaintenanceMode();
    }
    if (typeof supabaseSubscribeMaintenance === 'function') {
        supabaseSubscribeMaintenance((isMaint) => {
            const modal = document.getElementById('modalMaintenance');
            if (modal) {
                if (isMaint) modal.classList.add('open');
                else modal.classList.remove('open');
            }
        });
    }
    try { renderHowItWorks(); } catch (e) { console.warn('[Init] renderHowItWorks note:', e); }
    try { renderFaqs(); } catch (e) { console.warn('[Init] renderFaqs note:', e); }
    try { updateInboxBadge(); } catch (e) { console.warn('[Init] updateInboxBadge note:', e); }
    try { updateHeaderUserDisplay(); } catch (e) { console.warn('[Init] updateHeaderUserDisplay note:', e); }
    if (typeof syncUserNotificationsFromData === 'function') {
        try { syncUserNotificationsFromData(); } catch (e) {}
    }
    if (typeof updateUserNotifBadge === 'function') {
        try { updateUserNotifBadge(); } catch (e) {}
    }

    // Start live sync, real-time chat listener & presence tracking (no auto-logout timeout)
    if (state.currentUser && state.currentUser.email) {
        if (typeof syncUserChatAndInterests === 'function') {
            syncUserChatAndInterests();
        }
        if (typeof initChatRealtimeListener === 'function') {
            initChatRealtimeListener();
        }
        if (typeof supabaseInitPresence === 'function') {
            supabaseInitPresence(state.currentUser);
        }
    }

    const visited = sessionStorage.getItem('mangalSetu_visited');
    const savedScreen = sessionStorage.getItem('mangalSetu_activeScreen') || localStorage.getItem('mangalSetu_activeScreen');
    const rawHash = (window.location.hash || '').replace('#/', '').replace('#', '');

    const PUBLIC_GUEST_SCREENS = new Set([
        'scr-welcome', 'scr-splash', 'scr-howitworks', 'scr-help'
    ]);

    const INCOMPLETE_ALLOWED = new Set([
        'scr-reg-caste', 'scr-reg2', 'scr-reg3', 'scr-reg4',
        'scr-welcome', 'scr-splash', 'scr-howitworks', 'scr-help'
    ]);

    const hasExplicitHash = Boolean(rawHash && rawHash !== 'splash');
    const hasExistingSession = Boolean(visited || savedScreen || hasExplicitHash || (state.currentUser && state.currentUser.email));

    if (hasExistingSession) {
        let targetScreen = 'scr-welcome';

        // -------------------------------------------------------------
        // SCENARIO 1: UNAUTHENTICATED VISITOR / SHARED LINK RECIPIENT / GUEST
        // -------------------------------------------------------------
        if (!state.currentUser || !state.currentUser.email) {
            state.currentUser = null;
            state.profileComplete = false;
            state.membershipPaid = false;

            const isSupabaseRecovery = (window.location.hash && window.location.hash.includes('type=recovery')) ||
                                       (window.location.search && window.location.search.includes('type=recovery'));
            if (isSupabaseRecovery) {
                targetScreen = 'scr-welcome';
            } else if (hasExplicitHash) {
                const requestedScreen = 'scr-' + rawHash;
                // Only explicitly public guest screens are allowed directly
                if (PUBLIC_GUEST_SCREENS.has(requestedScreen) && document.getElementById(requestedScreen)) {
                    targetScreen = requestedScreen;
                } else {
                    // ANY protected internal screen link (e.g. #/browse, #/home, #/profile, #/editprofile, #/membership)
                    // MUST strictly land unauthenticated visitors on scr-welcome.
                    targetScreen = 'scr-welcome';
                }
            } else {
                targetScreen = 'scr-welcome';
            }

            // Clean up URL hash so recipient does not see an internal hash like #/browse or #/home with dummy data
            if (targetScreen === 'scr-welcome' && rawHash && !PUBLIC_GUEST_SCREENS.has('scr-' + rawHash)) {
                try {
                    history.replaceState({ screen: 'scr-welcome' }, null, '#/welcome');
                } catch (e) {
                    window.location.hash = '#/welcome';
                }
            }
        }
        // -------------------------------------------------------------
        // SCENARIO 2: AUTHENTICATED ACTIVE USER
        // -------------------------------------------------------------
        else {
            targetScreen = savedScreen;
            if (hasExplicitHash) {
                const hashScr = 'scr-' + rawHash;
                if (document.getElementById(hashScr)) targetScreen = hashScr;
            }
            if (targetScreen === 'scr-profile' && !state.activeProfileId) {
                targetScreen = 'scr-home';
            }
            if (targetScreen === 'scr-chat' && !state.activeChatId) {
                targetScreen = 'scr-inbox';
            }
            if (!targetScreen || !document.getElementById(targetScreen) || targetScreen === 'scr-splash' || targetScreen === 'scr-welcome' || targetScreen === 'scr-login') {
                targetScreen = 'scr-home';
            }

            // Strict Profile Completion Evaluation
            if (state.currentUser) {
                const isComplete = typeof isProfileFullyComplete === 'function'
                    ? isProfileFullyComplete(state.currentUser)
                    : false;
                state.profileComplete = isComplete;
                state.currentUser.profileComplete = isComplete;
            }

            // Route Guard 0: Suspended Account Check (Strict non-dismissible modal)
            if (state.currentUser && state.currentUser.status === 'Suspended') {
                targetScreen = 'scr-home';
                setTimeout(() => {
                    if (typeof enforceUserSuspendedModal === 'function') {
                        enforceUserSuspendedModal(state.currentUser.suspensionReason);
                    }
                }, 100);
            }
            // Route Guard A: Incomplete Profile Check (ONLY if profile is truly incomplete)
            else if (!state.profileComplete) {
                if (!INCOMPLETE_ALLOWED.has(targetScreen) || targetScreen === 'scr-home') {
                    const draft = (typeof loadRegDraft === 'function' && state.currentUser.email) ? loadRegDraft(state.currentUser.email) : null;
                    if (draft && typeof state.regData !== 'undefined') {
                        state.regData = { ...state.regData, ...draft };
                    }
                    const pendingStep = (typeof determineRemainingRegStep === 'function')
                        ? determineRemainingRegStep(draft || state.regData, state.currentUser)
                        : 'scr-reg-caste';
                    targetScreen = pendingStep;
                    // Do not pop up modal over the actual registration screen
                    if (typeof closeModal === 'function') closeModal('modalCompleteProfile');
                }
            }
            // 100% Free Ad-Supported Access for all verified members (both Girls & Boys)
            else {
                state.currentUser.paymentStatus = 'Free';
                state.membershipPaid = true;
            }
        }

        // Activate targeted screen in DOM
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const targetEl = document.getElementById(targetScreen);
        if (targetEl) {
            targetEl.classList.add('active');
            targetEl.scrollTop = 0;
        }

        if (targetScreen === 'scr-welcome' && typeof renderSmartWelcomeScreen === 'function') {
            renderSmartWelcomeScreen();
        }

        if (targetScreen === 'scr-chat') {
            document.body.classList.add('in-chat-screen');
        } else {
            document.body.classList.remove('in-chat-screen');
        }
        state.history = [targetScreen];
        updateDesktopNav(targetScreen);

        // Render authorized screen components
        if (state.currentUser && state.currentUser.email) {
            // Restore persistent favorites from database & storage
            if (typeof restoreUserFavorites === 'function') {
                restoreUserFavorites(state.currentUser.email, state.currentUser.id);
            }

            if (targetScreen === 'scr-profile' && state.activeProfileId) {
                openProfile(state.activeProfileId);
            } else if (targetScreen === 'scr-chat' && state.activeChatId) {
                openChatFor(state.activeChatId);
            } else if (targetScreen === 'scr-editprofile') {
                populateEditProfile();
            } else if (targetScreen === 'scr-home') {
                renderHome();
                if (typeof updateHeaderUserDisplay === 'function') updateHeaderUserDisplay();
            } else if (targetScreen === 'scr-browse') {
                renderBrowse();
            } else if (targetScreen === 'scr-favorites') {
                renderFavorites();
            } else if (targetScreen === 'scr-inbox') {
                renderInbox();
            } else if (targetScreen === 'scr-membership') {
                updateMembershipScreen();
            }
        }

        if (targetScreen === 'scr-howitworks') { try { renderHowItWorks(); } catch (_) {} }
        if (targetScreen === 'scr-help') { try { renderFaqs(); } catch (_) {} }
        if (typeof hideGlobalLoader === 'function') hideGlobalLoader(true);
        sessionStorage.setItem('mangalSetu_visited', 'true');
        saveSessionState();
    } else {
        // First fresh visit to root without session or hash: show splash briefly, then welcome
        setTimeout(() => {
            state.history = ['scr-welcome'];
            go('scr-welcome', true);
            sessionStorage.setItem('mangalSetu_visited', 'true');
            saveSessionState();
        }, 850);
    }
}

// Synchronize changes made in Admin in real-time across tabs or live Supabase
window.addEventListener('storage', (e) => {
    if (e.key === LS_COMMUNITY_MAINTENANCE) {
        checkMaintenanceMode();
    }
});

let appInitialized = false;
async function bootstrapApp() {
    if (appInitialized) return;
    appInitialized = true;

    // Check and process OAuth callback (e.g. returning from Google Sign-In)
    if (typeof checkAndProcessOAuthCallback === 'function') {
        try {
            const oauthHandled = await checkAndProcessOAuthCallback();
            if (oauthHandled) {
                if (typeof initAppHelpers === 'function') initAppHelpers();
                if (typeof syncHelpContentFromSupabase === 'function') syncHelpContentFromSupabase();
                if (typeof syncCastesFromSupabase === 'function') syncCastesFromSupabase();
                return;
            }
        } catch (e) {
            console.warn('[Bootstrap] OAuth check note:', e);
        }
    }

    // One-time cleanup of stale localStorage configs so app always uses fresh Supabase data
    try {
        localStorage.removeItem(LS_CASTES_KEY);
        localStorage.removeItem(LS_FAQS_KEY);
        localStorage.removeItem(LS_HOWITWORKS_KEY);
    } catch(e) {}

    try {
        if (typeof initAppHelpers === 'function') initAppHelpers();
        initApp();

        // Ensure Profiles Realtime & live community sync are active
        if (typeof bootProfilesInit === 'function') {
            bootProfilesInit();
        } else {
            if (typeof syncProfilesFromSupabase === 'function') syncProfilesFromSupabase(false, true);
            if (typeof setupProfilesRealtime === 'function') setupProfilesRealtime();
        }

        // Live sync FAQs, How It Works, and Castes directly from Supabase app_settings
        if (typeof syncHelpContentFromSupabase === 'function') syncHelpContentFromSupabase();
        if (typeof syncCastesFromSupabase === 'function') syncCastesFromSupabase();

        // Subscribe to live Supabase updates so any admin edits reflect immediately
        if (typeof supabaseSubscribeAppSettings === 'function') {
            supabaseSubscribeAppSettings((key, value) => {
                if (key === 'faqs' && Array.isArray(value)) {
                    window.REMOTE_FAQS = value;
                    if (typeof renderFaqs === 'function' && document.getElementById('faqList')) renderFaqs();
                } else if (key === 'guide_steps' && Array.isArray(value)) {
                    window.REMOTE_GUIDE_STEPS = value.map(s => typeof s === 'string' ? { title: s, desc: '' } : s);
                    if (typeof renderHowItWorks === 'function') renderHowItWorks();
                } else if (key === 'castes' && Array.isArray(value)) {
                    window.REMOTE_CASTES = value;
                    if (typeof renderFilterCasteOptions === 'function') renderFilterCasteOptions();
                } else if (key === 'contact_details' && value) {
                    window.REMOTE_CONTACT = value;
                    try { localStorage.setItem('mangal_setu_contact_info', JSON.stringify(value)); } catch(e) {}
                }
            });
        }
        // Platform is now 100% Free for everyone (ad-supported); no payment polling required.
    } finally {
        if (typeof hideGlobalLoader === 'function') hideGlobalLoader(true);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapApp);
    window.addEventListener('load', bootstrapApp);
} else {
    bootstrapApp();
}

if (typeof initApp !== 'undefined') window.initApp = initApp;

