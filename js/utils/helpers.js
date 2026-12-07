/* ============================================================ UTILITY HELPERS ============================================================ */
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function sanitizeSafeImageUrl(url, fallback = '') {
    const cleanFallback = (typeof fallback === 'string' && fallback) ? fallback : '';
    if (!url || typeof url !== 'string') return cleanFallback;
    const trimmed = url.replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (!trimmed) return cleanFallback;
    // Reject attribute-breaking quotes, angle brackets, backslashes, or backticks
    if (/["'<>\\`]/.test(trimmed)) return cleanFallback;

    const lower = trimmed.toLowerCase();
    if (lower.startsWith('https://') || lower.startsWith('http://')) {
        return trimmed;
    }
    if (
        (lower.startsWith('images/') || lower.startsWith('./images/') || lower.startsWith('assets/') || lower.startsWith('./assets/')) &&
        !lower.includes('..')
    ) {
        return trimmed;
    }
    // Allow raster base64 data URLs only (strictly block data:image/svg+xml & data:text/html)
    if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(trimmed)) {
        return trimmed.replace(/\s+/g, '');
    }
    return cleanFallback;
}

if (typeof window !== 'undefined') {
    window.escapeHtml = escapeHtml;
    window.sanitizeSafeImageUrl = sanitizeSafeImageUrl;
}


/* ============================================================ TOAST ============================================================ */
var toastTimer;
function showToast(msg, duration = 3000) {
    const t = document.getElementById('toast');
    const msgEl = document.getElementById('toastMsg');
    if (!t || !msgEl) return;
    msgEl.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), duration || 3000);
}


/* ============================================================ MODALS ============================================================ */
function openModal(id) {
    if (id === 'modalCompleteProfile') {
        const activeScreen = document.querySelector('.screen.active')?.id || '';
        // Strict UX Guard: Never pop up completion modal if user is already on registration screens, edit profile, or my profile
        if (activeScreen.startsWith('scr-reg') || activeScreen.startsWith('scr-otp') || activeScreen === 'scr-welcome' || activeScreen.includes('editprofile') || activeScreen.includes('edit-profile') || activeScreen === 'scr-my-profile') {
            return;
        }
    }
    if (id === 'modalPaywall' || id === 'modalBoyComplete') {
        const u = (typeof state !== 'undefined') ? (state.currentUser || state.regData) : null;
        if (u && (typeof isGirlGender === 'function' ? isGirlGender(u.gender) : (u.gender === 'Girl' || u.gender === 'girls' || u.gender === 'girl' || u.gender === 'Female'))) {
            console.warn('[Security Guard] Paywall/Membership modal strictly blocked for Girl account');
            return;
        }
    }
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
}
function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
}
function closeAllModals() {
    document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
}
function openGuide() {
    renderHowItWorks();
    openModal('modalGuide');
}
function openMenu() {
    if (!state.currentUser || !state.currentUser.email) {
        if (typeof go === 'function') go('scr-welcome', true);
        return;
    }
    if (!state.profileComplete) {
        openModal('modalCompleteProfile');
        return;
    }
    openModal('modalMenu');
}
function closeIfOverlay() { go(state.currentUser ? 'scr-home' : 'scr-welcome'); }

/* ============================================================ SPLASH & SPA PAGE RELOAD RESTORATION ============================================================ */
/* ============================================================ MAINTENANCE MODE ============================================================ */
var LS_COMMUNITY_MAINTENANCE = window.LS_COMMUNITY_MAINTENANCE || 'LS_COMMUNITY_MAINTENANCE';
window.LS_COMMUNITY_MAINTENANCE = LS_COMMUNITY_MAINTENANCE;

async function checkMaintenanceMode() {
    const modal = document.getElementById('modalMaintenance');
    // 1. Instant check from localStorage cache (eliminates UI flicker)
    const cachedMaint = localStorage.getItem(LS_COMMUNITY_MAINTENANCE) === 'true';
    if (modal) {
        if (cachedMaint) modal.classList.add('open');
        else modal.classList.remove('open');
    }

    // 2. Fetch live status from Supabase Cloud
    if (typeof supabaseGetMaintenanceMode === 'function') {
        try {
            const isMaint = await supabaseGetMaintenanceMode();
            localStorage.setItem(LS_COMMUNITY_MAINTENANCE, isMaint ? 'true' : 'false');
            if (modal) {
                if (isMaint) modal.classList.add('open');
                else modal.classList.remove('open');
            }
            return isMaint;
        } catch (e) {
            console.warn('[Maintenance] Live check error:', e);
        }
    }
    return cachedMaint;
}

async function checkMaintenanceStatusManual() {
    // Spin the refresh icon while checking
    const icon = document.getElementById('maintCheckIcon');
    const btn = document.getElementById('maintCheckBtn');
    const msgDiv = document.getElementById('maintStatusMsg');
    if (icon) icon.classList.add('fa-spin');
    if (btn) btn.disabled = true;

    try {
        let isMaint = false;
        if (typeof supabaseGetMaintenanceMode === 'function') {
            isMaint = await supabaseGetMaintenanceMode();
        } else {
            isMaint = localStorage.getItem(LS_COMMUNITY_MAINTENANCE) === 'true';
        }
        localStorage.setItem(LS_COMMUNITY_MAINTENANCE, isMaint ? 'true' : 'false');

        if (icon) icon.classList.remove('fa-spin');
        if (btn) btn.disabled = false;

        const modal = document.getElementById('modalMaintenance');

        if (!isMaint) {
            // Platform is back — show green success banner inside modal, then close
            if (msgDiv) {
                msgDiv.style.display = 'block';
                msgDiv.style.background = 'rgba(40,167,69,0.12)';
                msgDiv.style.color = '#1D7A44';
                msgDiv.style.border = '1px solid rgba(40,167,69,0.25)';
                msgDiv.innerHTML = '<i class="fa-solid fa-circle-check"></i> &nbsp;Platform is back online! Redirecting you now…';
            }
            setTimeout(() => {
                if (modal) modal.classList.remove('open');
                if (msgDiv) msgDiv.style.display = 'none';
            }, 1300);
        } else {
            // Still in maintenance — show orange warning banner inside modal
            if (msgDiv) {
                msgDiv.style.display = 'block';
                msgDiv.style.background = 'rgba(230,81,0,0.10)';
                msgDiv.style.color = '#E65100';
                msgDiv.style.border = '1px solid rgba(230,81,0,0.22)';
                msgDiv.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> &nbsp;Maintenance still in progress. Our team is working hard — please try again in a few minutes.';
            }
            // Auto-hide the inline message after 5 seconds
            setTimeout(() => {
                if (msgDiv) msgDiv.style.display = 'none';
            }, 5000);
        }
    } catch (err) {
        if (icon) icon.classList.remove('fa-spin');
        if (btn) btn.disabled = false;
    }
}

/* ============================================================ PASSWORD TOGGLE ============================================================ */
function togglePw(id, btn) {
    const el = document.getElementById(id);
    if (!el) return;
    const isPassword = el.type === 'password';
    el.type = isPassword ? 'text' : 'password';

    if (btn) {
        let icon = null;
        if (btn.tagName === 'I' || btn.tagName === 'SPAN') {
            icon = btn;
        } else {
            icon = btn.querySelector('i') || btn.querySelector('.fa-solid') || btn;
        }
        if (icon) {
            if (isPassword) {
                icon.className = 'fa-solid fa-eye-slash';
            } else {
                icon.className = 'fa-solid fa-eye';
            }
        }
    }
}
window.togglePw = togglePw;

/* ============================================================ OTP ============================================================ */
function otpMove(el, event) {
    if (event && event.key === 'Backspace') {
        if (el.value.length === 0) {
            const prev = el.previousElementSibling;
            if (prev && prev.tagName === 'INPUT') {
                prev.focus();
                prev.select();
            }
        }
        return;
    }
    if (el.value.length >= 1) {
        el.value = el.value.slice(0, 1);
        const next = el.nextElementSibling;
        if (next && next.tagName === 'INPUT') {
            next.focus();
            next.select();
        }
    }
}

function handleOtpPaste(e, prefix) {
    e.preventDefault();
    const clip = (e.clipboardData || window.clipboardData).getData('text');
    if (!clip) return;
    const digits = clip.replace(/\D/g, '').slice(0, 4);
    for (let i = 0; i < digits.length; i++) {
        const inp = document.getElementById(`${prefix}${i + 1}`);
        if (inp) inp.value = digits[i];
    }
    const targetIdx = Math.min(digits.length + 1, 4);
    const targetInp = document.getElementById(`${prefix}${targetIdx}`);
    if (targetInp) targetInp.focus();
}

/* ============================================================ CUSTOM DROPDOWNS ============================================================ */
function ddOpen(id) {
    document.querySelectorAll('.dd.open').forEach(d => { if (d.id !== id) d.classList.remove('open'); });
    const target = document.getElementById(id);
    if (target) target.classList.toggle('open');
}
function ddPick(id, li, label) {
    const dd = document.getElementById(id);
    if (!dd) return;
    const span = dd.querySelector('.dd-trigger span');
    if (span) span.textContent = label;
    const trigger = dd.querySelector('.dd-trigger');
    if (trigger) {
        trigger.classList.remove('placeholder');
        trigger.classList.remove('input-error');
        trigger.style.borderColor = '';
    }
    dd.querySelectorAll('li').forEach(x => x.classList.remove('active'));
    li.classList.add('active');
    dd.classList.remove('open');
}
document.addEventListener('click', (e) => {
    document.querySelectorAll('.dd.open').forEach(d => { if (!d.contains(e.target)) d.classList.remove('open'); });
    const casteDD = document.getElementById('regCasteDropdown');
    const casteWrap = document.getElementById('regCasteSearchWrap');
    if (casteDD && casteWrap && !casteWrap.contains(e.target)) {
        casteDD.classList.remove('open');
    }
});


/* ============================================================ GMAIL VALIDATION ============================================================ */
function validateGmail(value) {
    const v = (value || '').trim().toLowerCase();
    if (!v) return { ok: false, msg: 'Please enter your Gmail address' };

    // Must have @ and . after @
    const atIdx = v.indexOf('@');
    if (atIdx < 1) return { ok: false, msg: 'Please enter a valid Gmail address (e.g. yourname@gmail.com)' };

    const domain = v.slice(atIdx + 1);
    const local = v.slice(0, atIdx);

    // Local part: no spaces, must be at least 1 char, no consecutive dots
    if (!local || local.includes(' ') || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
        return { ok: false, msg: 'Invalid Gmail format — please check before the @' };
    }

    // Domain must have a dot and valid extension
    if (!domain.includes('.')) return { ok: false, msg: 'Please enter a valid email (e.g. yourname@gmail.com)' };
    const domainParts = domain.split('.');
    if (domainParts.some(p => p.length < 1)) {
        return { ok: false, msg: 'Please enter a valid email domain (e.g. yourname@gmail.com)' };
    }

    // Must be @gmail.com specifically (this app is Gmail-based)
    if (domain !== 'gmail.com') {
        return { ok: false, msg: 'Only Gmail addresses (@gmail.com) are accepted on Mangal Setu' };
    }

    // Min 3 chars before @
    if (local.length < 3) {
        return { ok: false, msg: 'Gmail username must be at least 3 characters before @gmail.com' };
    }

    // No random-looking patterns: must have at least one letter
    const hasLetter = /[a-z]/.test(local);
    if (!hasLetter) {
        return { ok: false, msg: 'Please enter a valid Gmail address' };
    }

    return { ok: true, msg: '' };
}

function isValidRealEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const clean = email.trim().toLowerCase();
    if (clean.includes('•') || clean.includes('Ã') || clean.includes('â') || clean.includes('*') || clean.includes('..')) return false;
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(clean);
}
window.isValidRealEmail = isValidRealEmail;

function liveGmailValidate(inputEl) {
    if (!inputEl) return;
    const val = inputEl.value.trim();
    if (!val) { clearFieldError(inputEl); return; }
    const result = validateGmail(val);
    if (!result.ok) {
        inputEl.style.borderColor = 'var(--error)';
        inputEl.classList.add('input-error');
    } else {
        inputEl.style.borderColor = 'var(--success)';
        inputEl.classList.remove('input-error');
    }
}

/* ============================================================ 2026 PHONE NUMBER FORMATTER (+91 XXXXX XXXXX) ============================================================ */
function extract10DigitMobile(val) {
    if (!val) return '';
    let clean = String(val).trim();
    if (clean.includes('•') || clean.includes('*') || clean.includes('—')) return '';
    let digits = '';
    if (clean.startsWith('+91')) {
        clean = clean.slice(3).trim();
        digits = clean.replace(/\D/g, '');
    } else {
        let d = clean.replace(/\D/g, '');
        if (d.length === 12 && d.startsWith('91')) {
            d = d.slice(2);
        } else if (d.length === 11 && d.startsWith('0')) {
            d = d.slice(1);
        } else if (d.length > 10 && d.startsWith('91')) {
            d = d.slice(2);
        }
        digits = d;
    }
    return digits.slice(0, 10);
}

function formatPhoneNumber(val) {
    if (!val) return '';
    const s = String(val).trim();
    if (s.includes('•') || s.includes('*')) return s;
    const d = extract10DigitMobile(val);
    if (!d || d.length === 0) return '';
    if (d.length <= 5) return '+91 ' + d;
    return '+91 ' + d.slice(0, 5) + ' ' + d.slice(5);
}

/**
 * Validate Step 2 registration fields (Photos, Gender, Name, DOB/18+, Physical, Marital)
 * Called by submitProfileCompletion() before validating Address & saving profile.
 */
function validateRegStep2Details() {
    // 1. Profile Photo Validation (Slot 1 Main photo is required)
    const hasPhoto = state.regData.photo || (state.regData.photos && state.regData.photos[0]);
    if (!hasPhoto) {
        showToast('Profile photo is required. Please upload your Slot 1 photo. (પ્રથમ ફોટો અપલોડ કરવો ફરજિયાત છે.)');
        const box = document.getElementById('regSlotCard1') || document.getElementById('regAvatarBox');
        if (box) {
            highlightFieldError(box, 'Profile photo is required. Please upload your Slot 1 photo.');
        }
        return false;
    }

    // 2. Gender Selection (Strict Mandatory: Boy or Girl)
    if (!state.regData.gender || (state.regData.gender !== 'Boy' && state.regData.gender !== 'Girl')) {
        const grid = document.getElementById('genderCardGrid');
        const err = document.getElementById('genderErrorMsg');
        if (err) err.style.display = 'block';
        if (grid) {
            grid.style.outline = '2px solid var(--error)';
            grid.style.borderRadius = '14px';
            grid.style.padding = '4px';
            if (typeof grid.scrollIntoView === 'function') {
                grid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
        showToast('Please select your gender: Boy (વર) or Girl (કન્યા) is mandatory.');
        return false;
    }

    // 3. Full Name
    const nameInput = document.getElementById('regFullName');
    const nameVal = nameInput ? nameInput.value.trim() : '';
    if (!nameVal || nameVal.length < 3) {
        highlightFieldError(nameInput, 'Please enter your full name (પૂરું નામ લખો - minimum 3 characters)');
        return false;
    }

    // 4. Date of Birth & 18+ Age Validation
    const dobInput = document.getElementById('regDobInput');
    if (!state.regData.dob || !state.regData.dob.trim()) {
        const wrap = (dobInput && typeof dobInput.closest === 'function') ? dobInput.closest('.input-icon-wrap') : dobInput;
        highlightFieldError(wrap, 'Please select your Date of Birth (જન્મ તારીખ પસંદ કરો)');
        openDobModal('reg');
        return false;
    }
    if (!state.regData.age || state.regData.age < 18) {
        const wrap = (dobInput && typeof dobInput.closest === 'function') ? dobInput.closest('.input-icon-wrap') : dobInput;
        highlightFieldError(wrap, 'You must be at least 18 years old to register (ઓછામાં ઓછી ઉંમર ૧૮ વર્ષ હોવી જરૂરી છે)');
        return false;
    }

    // 5. Physical Status Validation
    if (!state.regData.physical) {
        const ddPhysical = document.getElementById('ddPhysical');
        const trigger = ddPhysical ? ddPhysical.querySelector('.dd-trigger') : null;
        highlightFieldError(trigger, 'Please select your physical status (શારીરિક સ્થિતિ પસંદ કરો)');
        return false;
    }

    // 6. Marital Status Validation
    if (!state.regData.marital) {
        const ddMarital = document.getElementById('ddMarital');
        const trigger = ddMarital ? ddMarital.querySelector('.dd-trigger') : null;
        highlightFieldError(trigger, 'Please select your marital status (વૈવાહિક સ્થિતિ પસંદ કરો)');
        return false;
    }

    state.regData.name = nameVal;
    return true;
}
window.validateRegStep2Details = validateRegStep2Details;


/* ============================================================ QUICK ACTIONS (REPORT) ============================================================ */
function quickInterest(id) {
    openInterestModal(id);
}
function openQuickReport(id) {
    state.activeReportId = id;
    openModal('modalQuickReport');
}
function pickReportReason(reason, li) {
    const txtEl = document.getElementById('reportReasonText');
    if (txtEl) txtEl.textContent = reason;
    document.querySelectorAll('#ddReportReason li').forEach(x => x.classList.remove('active'));
    if (li) li.classList.add('active');
    const ddEl = document.getElementById('ddReportReason');
    if (ddEl) ddEl.classList.remove('open');
}
async function submitQuickReport() {
    const reasonEl = document.getElementById('reportReasonText');
    const reason = reasonEl ? reasonEl.textContent.trim() : 'Inappropriate profile';
    const notesEl = document.getElementById('reportNotes');
    const notes = notesEl ? notesEl.value.trim() : '';
    const targetId = state.activeReportId || state.activeProfileId || 4;

    let targetProfile = null;
    if (typeof findProfile === 'function') {
        targetProfile = findProfile(targetId);
    }
    if (!targetProfile && typeof PROFILES !== 'undefined' && Array.isArray(PROFILES)) {
        targetProfile = PROFILES.find(p => p && (String(p.id) === String(targetId) || String(p.user_id) === String(targetId)));
    }

    const reporter = state.currentUser || state.regData || null;
    const reportData = {
        reporterId: reporter ? (reporter.id || reporter.userId || 1) : 1,
        reporterName: reporter ? (reporter.name || 'Member') : 'Member',
        reporterEmail: reporter ? (reporter.email || '') : '',
        targetUserId: targetId,
        targetUserName: targetProfile ? (targetProfile.name || 'Reported Member') : 'Member',
        targetUserEmail: targetProfile ? (targetProfile.email || '') : '',
        targetUserPhoto: targetProfile ? (targetProfile.img || targetProfile.avatar_url || '') : '',
        reason: reason,
        details: notes || 'Submitted via in-app quick report from profile card.',
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    if (typeof supabaseSubmitReport === 'function') {
        supabaseSubmitReport(reportData).catch(err => console.warn('[Report] Cloud submit note:', err));
    } else {
        try {
            const raw = localStorage.getItem(LS_REPORTS_KEY);
            const rList = raw ? JSON.parse(raw) : [];
            rList.unshift({
                id: Date.now(),
                userId: targetId,
                reporterId: reportData.reporterId,
                reason: reason,
                details: reportData.details,
                date: reportData.date,
                status: 'open'
            });
            localStorage.setItem(LS_REPORTS_KEY, JSON.stringify(rList));
        } catch(e) {}
    }

    if (notesEl) notesEl.value = '';
    closeModal('modalQuickReport');
    showToast('Report submitted to admin team. Thank you.');
}

function initAppHelpers() {
    if (typeof setupChatMobileHandlers === 'function') setupChatMobileHandlers();
    if (typeof renderFilterCasteOptions === 'function') renderFilterCasteOptions();
    if (typeof renderFilterCityOptions === 'function') renderFilterCityOptions();
    if (typeof updateAgeSliderView === 'function') updateAgeSliderView();
}

function isBoyGender(g) {
    if (!g) return false;
    const s = String(g).trim().toLowerCase();
    return s === 'boys' || s === 'boy' || s === 'male' || s === 'm';
}

function isGirlGender(g) {
    if (!g) return false;
    const s = String(g).trim().toLowerCase();
    return s === 'girls' || s === 'girl' || s === 'female' || s === 'f';
}

// Global Window Exports
if (typeof isBoyGender !== 'undefined') window.isBoyGender = isBoyGender;
if (typeof isGirlGender !== 'undefined') window.isGirlGender = isGirlGender;
if (typeof checkMaintenanceMode !== 'undefined') window.checkMaintenanceMode = checkMaintenanceMode;
if (typeof checkMaintenanceStatusManual !== 'undefined') window.checkMaintenanceStatusManual = checkMaintenanceStatusManual;
if (typeof showToast !== 'undefined') window.showToast = showToast;
if (typeof openModal !== 'undefined') window.openModal = openModal;
if (typeof closeModal !== 'undefined') window.closeModal = closeModal;
if (typeof closeAllModals !== 'undefined') window.closeAllModals = closeAllModals;
if (typeof initAppHelpers !== 'undefined') window.initAppHelpers = initAppHelpers;
if (typeof escapeHtml !== 'undefined') window.escapeHtml = escapeHtml;
if (typeof togglePw !== 'undefined') window.togglePw = togglePw;
if (typeof otpMove !== 'undefined') window.otpMove = otpMove;
if (typeof handleOtpPaste !== 'undefined') window.handleOtpPaste = handleOtpPaste;

/* ============================================================ 10-MINUTE INACTIVITY AUTO-LOGOUT ============================================================ */
let inactivityTimerInterval = null;
let lastUserActivityTimestamp = Date.now();
let isActivityListenersAttached = false;
let INACTIVITY_LIMIT_MS = 10 * 60 * 1000; // 10 minutes (600,000 ms)
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click', 'wheel', 'pointerdown'];

function recordUserActivity(force = false) {
    const now = Date.now();
    if (force || (now - lastUserActivityTimestamp >= 2000)) {
        lastUserActivityTimestamp = now;
        if (typeof state !== 'undefined' && state.currentUser && state.currentUser.email) {
            try {
                localStorage.setItem('mangalSetu_lastActiveTimestamp', String(now));
            } catch (_) {}
        }
    }
}

function onUserMovementOrActivity() {
    recordUserActivity(false);
}

function onVisibilityOrFocusChange() {
    if (typeof state === 'undefined' || !state.currentUser || !state.currentUser.email) return;
    const now = Date.now();

    if (document.hidden) {
        // App / tab sent to background: record exact departure time
        recordUserActivity(true);
    } else {
        // App / tab resumed / foregrounded: check if > 10 minutes passed while away
        const storedActive = Number(localStorage.getItem('mangalSetu_lastActiveTimestamp') || lastUserActivityTimestamp || 0);
        const idleTime = now - storedActive;
        if (idleTime >= INACTIVITY_LIMIT_MS) {
            console.warn(`[AutoLogout] User resumed after ${Math.round(idleTime / 1000)}s (>10 minutes). Logging out.`);
            clearInactivityTimer();
            if (typeof doLogout === 'function') {
                doLogout(true);
            }
        } else {
            // User resumed within 10 minutes: refresh session timestamp
            recordUserActivity(true);
        }
    }
}

function initInactivityTimer(customTimeoutMs) {
    if (typeof customTimeoutMs === 'number' && customTimeoutMs > 0) {
        INACTIVITY_LIMIT_MS = customTimeoutMs;
    }
    lastUserActivityTimestamp = Date.now();
    recordUserActivity(true);

    if (!isActivityListenersAttached && typeof window !== 'undefined') {
        ACTIVITY_EVENTS.forEach(evt => {
            window.addEventListener(evt, onUserMovementOrActivity, { passive: true });
        });
        document.addEventListener('visibilitychange', onVisibilityOrFocusChange);
        window.addEventListener('focus', onVisibilityOrFocusChange);
        window.addEventListener('blur', () => recordUserActivity(true), { passive: true });
        window.addEventListener('beforeunload', () => recordUserActivity(true), { passive: true });
        isActivityListenersAttached = true;
    }

    if (inactivityTimerInterval) {
        clearInterval(inactivityTimerInterval);
    }

    // Check inactivity every 10 seconds
    inactivityTimerInterval = setInterval(() => {
        // Only run inactivity logout if an active user session exists
        if (typeof state === 'undefined' || !state.currentUser || !state.currentUser.email) {
            return;
        }

        const now = Date.now();
        const storedActive = Number(localStorage.getItem('mangalSetu_lastActiveTimestamp') || 0);
        const effectiveLast = Math.max(lastUserActivityTimestamp, storedActive);
        const idleTime = now - effectiveLast;

        if (idleTime >= INACTIVITY_LIMIT_MS) {
            console.warn(`[AutoLogout] 10 minutes inactivity limit reached (${idleTime}ms). Performing safe logout.`);
            clearInactivityTimer();
            if (typeof doLogout === 'function') {
                doLogout(true);
            } else {
                sessionStorage.clear();
                try {
                    localStorage.removeItem('mangalSetu_activeUser');
                    localStorage.removeItem('mangalSetu_lastActiveTimestamp');
                } catch (_) {}
                if (typeof go === 'function') go('scr-welcome', true);
                if (typeof showToast === 'function') {
                    showToast('Logged out due to 10 minutes of inactivity.');
                }
            }
        }
    }, 10000);
}

function resetInactivityTimer() {
    lastUserActivityTimestamp = Date.now();
    recordUserActivity(true);
}

function clearInactivityTimer() {
    if (inactivityTimerInterval) {
        clearInterval(inactivityTimerInterval);
        inactivityTimerInterval = null;
    }
    if (isActivityListenersAttached && typeof window !== 'undefined') {
        ACTIVITY_EVENTS.forEach(evt => {
            window.removeEventListener(evt, onUserMovementOrActivity);
        });
        document.removeEventListener('visibilitychange', onVisibilityOrFocusChange);
        window.removeEventListener('focus', onVisibilityOrFocusChange);
        isActivityListenersAttached = false;
    }
    lastUserActivityTimestamp = Date.now();
}

function setInactivityTimeoutForTesting(ms) {
    if (typeof ms === 'number' && ms > 0) {
        INACTIVITY_LIMIT_MS = ms;
    }
}

window.recordUserActivity = recordUserActivity;
window.initInactivityTimer = initInactivityTimer;
window.resetInactivityTimer = resetInactivityTimer;
window.clearInactivityTimer = clearInactivityTimer;
window.setInactivityTimeoutForTesting = setInactivityTimeoutForTesting;

/* ============================================================ UNIFIED GLOBAL LOADER ============================================================ */
var _globalLoaderStartTime = 0;
var _globalLoaderAutoHideTimer = null;
var _globalLoaderSafetyTimer = null;

function showGlobalLoader(text = 'Loading...', minDuration = 0) {
    if (typeof document === 'undefined') return;

    // 1. Fullscreen page loader
    const gloader = document.getElementById('globalPageLoader');
    const txtEl = document.getElementById('globalLoaderText');
    if (txtEl) txtEl.textContent = text;
    if (gloader) {
        gloader.classList.add('active');
        gloader.style.display = 'flex';
        gloader.style.opacity = '1';
        gloader.style.visibility = 'visible';
        gloader.style.pointerEvents = 'all';
    }

    // 2. Secondary floating pill loader (if present)
    const routeLoader = document.getElementById('pageRouteLoader') || document.getElementById('adminGlobalLoader');
    const routeTxt = document.getElementById('pageRouteLoaderText') || document.getElementById('adminGlobalLoaderText');
    if (routeTxt) routeTxt.textContent = text;
    if (routeLoader) {
        routeLoader.classList.add('open');
        routeLoader.style.display = 'flex';
    }

    _globalLoaderStartTime = Date.now();

    if (_globalLoaderAutoHideTimer) {
        clearTimeout(_globalLoaderAutoHideTimer);
        _globalLoaderAutoHideTimer = null;
    }
    if (_globalLoaderSafetyTimer) {
        clearTimeout(_globalLoaderSafetyTimer);
        _globalLoaderSafetyTimer = null;
    }

    // Auto-dismiss if caller passed a duration (e.g. 240ms on screen navigation)
    if (minDuration > 0) {
        _globalLoaderAutoHideTimer = setTimeout(() => {
            hideGlobalLoader();
        }, minDuration);
    }

    // Unbreakable safety timer: always dismiss within 2000ms so UI never locks
    _globalLoaderSafetyTimer = setTimeout(() => {
        hideGlobalLoader(true);
    }, 2000);
}

function hideGlobalLoader(force = false) {
    if (_globalLoaderAutoHideTimer) {
        clearTimeout(_globalLoaderAutoHideTimer);
        _globalLoaderAutoHideTimer = null;
    }
    if (_globalLoaderSafetyTimer) {
        clearTimeout(_globalLoaderSafetyTimer);
        _globalLoaderSafetyTimer = null;
    }

    const doDismiss = () => {
        if (typeof document === 'undefined') return;

        // Dismiss fullscreen page loader
        const gloader = document.getElementById('globalPageLoader');
        if (gloader) {
            gloader.classList.remove('active');
            gloader.style.opacity = '0';
            gloader.style.visibility = 'hidden';
            gloader.style.pointerEvents = 'none';
            gloader.style.display = 'none';
        }

        // Dismiss secondary floating pill loaders
        const pageLoader = document.getElementById('pageRouteLoader');
        if (pageLoader) {
            pageLoader.classList.remove('open');
            pageLoader.style.display = 'none';
        }
        const adminLoader = document.getElementById('adminGlobalLoader');
        if (adminLoader) {
            adminLoader.classList.remove('open');
            adminLoader.style.display = 'none';
        }

        // Clean up preloader style and splash bypass
        const preloadStyle = document.getElementById('spa-preload-css');
        if (preloadStyle) preloadStyle.remove();
        if (document.documentElement) {
            document.documentElement.classList.remove('bypassing-splash');
        }
    };

    if (force) {
        doDismiss();
        return;
    }

    const elapsed = Date.now() - _globalLoaderStartTime;
    const minWait = 100;
    if (elapsed < minWait && _globalLoaderStartTime > 0) {
        setTimeout(doDismiss, minWait - elapsed);
    } else {
        doDismiss();
    }
}

window.showGlobalLoader = showGlobalLoader;
window.hideGlobalLoader = hideGlobalLoader;



