/* ============================================================ CHAT & INTEREST DATA (PRODUCTION) ============================================================ */
window.INCOMING_REQUESTS = window.INCOMING_REQUESTS || [];
window.OUTGOING_REQUESTS = window.OUTGOING_REQUESTS || [];
window.CHAT_THREADS = window.CHAT_THREADS || [];
var INCOMING_REQUESTS = window.INCOMING_REQUESTS;
var OUTGOING_REQUESTS = window.OUTGOING_REQUESTS;
var CHAT_THREADS = window.CHAT_THREADS;

// Immediate boot hydration from storage so interests never disappear on reload
(function hydrateFromStorageImmediate() {
    try {
        const sInc = sessionStorage.getItem('mangalSetu_incomingRequests') || localStorage.getItem('mangalSetu_incomingRequests_v2');
        if (sInc && !INCOMING_REQUESTS.length) {
            const parsed = JSON.parse(sInc);
            if (Array.isArray(parsed) && parsed.length) {
                parsed.forEach(r => INCOMING_REQUESTS.push(r));
            }
        }
        const sOut = sessionStorage.getItem('mangalSetu_outgoingRequests') || localStorage.getItem('mangalSetu_outgoingRequests_v2');
        if (sOut && !OUTGOING_REQUESTS.length) {
            const parsed = JSON.parse(sOut);
            if (Array.isArray(parsed) && parsed.length) {
                parsed.forEach(r => OUTGOING_REQUESTS.push(r));
            }
        }
        const sThr = sessionStorage.getItem('mangalSetu_chatThreads');
        if (sThr && !CHAT_THREADS.length) {
            const parsed = JSON.parse(sThr);
            if (Array.isArray(parsed) && parsed.length) {
                parsed.forEach(t => CHAT_THREADS.push(t));
            }
        }
    } catch (_) {}
})();

// Local Seen Messages Cache (Production-grade persistence against page reloads)
const LS_SEEN_CACHE_PREFIX = 'ls_seen_msg_ids_';

function getLocalSeenMsgIds(userId) {
    if (!userId) return new Set();
    try {
        const raw = localStorage.getItem(LS_SEEN_CACHE_PREFIX + userId);
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) return new Set(arr);
        }
    } catch (_) {}
    return new Set();
}

function markMessagesSeenLocally(userId, msgIds) {
    if (!userId || !Array.isArray(msgIds) || msgIds.length === 0) return;
    try {
        const set = getLocalSeenMsgIds(userId);
        let changed = false;
        msgIds.forEach(id => {
            if (id && !set.has(String(id))) {
                set.add(String(id));
                changed = true;
            }
        });
        if (changed) {
            const arr = Array.from(set);
            const trimmed = arr.length > 2500 ? arr.slice(arr.length - 2500) : arr;
            localStorage.setItem(LS_SEEN_CACHE_PREFIX + userId, JSON.stringify(trimmed));
        }
    } catch (_) {}
}

/**
 * Master Purge: Completely removes a deleted user from all chat threads,
 * incoming requests, outgoing requests, localStorage caches, and active views.
 */
function purgeDeletedUserFromAllChatsAndInterests(userId, userEmail, otherIds = []) {
    const rawIds = [userId, ...(Array.isArray(otherIds) ? otherIds : [otherIds])].filter(Boolean).map(v => String(v).trim());
    const rawEmails = [userEmail].filter(Boolean).map(v => String(v).trim().toLowerCase());

    if (rawIds.length === 0 && rawEmails.length === 0) return;

    if (typeof registerPurgedUserId === 'function') {
        registerPurgedUserId(...rawIds, ...rawEmails);
    }

    const matchIdOrEmail = (id, email) => {
        const sid = String(id || '').trim();
        const seml = String(email || '').trim().toLowerCase();
        if (sid && rawIds.includes(sid)) return true;
        if (seml && rawEmails.includes(seml)) return true;
        if (typeof isUserPurged === 'function' && (isUserPurged(sid) || isUserPurged(seml))) return true;
        return false;
    };

    // 1. Purge from in-memory CHAT_THREADS
    if (typeof CHAT_THREADS !== 'undefined' && Array.isArray(CHAT_THREADS)) {
        const filteredThreads = CHAT_THREADS.filter(t => {
            if (!t) return false;
            return !matchIdOrEmail(t.profileId, t.peerEmail);
        });
        CHAT_THREADS.length = 0;
        filteredThreads.forEach(t => CHAT_THREADS.push(t));
        window.CHAT_THREADS = CHAT_THREADS;
        try {
            sessionStorage.setItem('mangalSetu_chatThreads', JSON.stringify(CHAT_THREADS));
            localStorage.setItem('mangalSetu_chatThreads', JSON.stringify(CHAT_THREADS));
        } catch (_) {}
    }

    // 2. Purge from in-memory INCOMING_REQUESTS
    if (typeof INCOMING_REQUESTS !== 'undefined' && Array.isArray(INCOMING_REQUESTS)) {
        const filteredInc = INCOMING_REQUESTS.filter(r => {
            if (!r) return false;
            return !matchIdOrEmail(r.profileId || r.senderId, r.senderEmail);
        });
        INCOMING_REQUESTS.length = 0;
        filteredInc.forEach(r => INCOMING_REQUESTS.push(r));
        window.INCOMING_REQUESTS = INCOMING_REQUESTS;
        try {
            sessionStorage.setItem('mangalSetu_incomingRequests', JSON.stringify(INCOMING_REQUESTS));
            localStorage.setItem('mangalSetu_incomingRequests', JSON.stringify(INCOMING_REQUESTS));
            localStorage.setItem('mangalSetu_incomingRequests_v2', JSON.stringify(INCOMING_REQUESTS));
        } catch (_) {}
    }

    // 3. Purge from in-memory OUTGOING_REQUESTS
    if (typeof OUTGOING_REQUESTS !== 'undefined' && Array.isArray(OUTGOING_REQUESTS)) {
        const filteredOut = OUTGOING_REQUESTS.filter(r => {
            if (!r) return false;
            return !matchIdOrEmail(r.profileId || r.receiverId, r.receiverEmail);
        });
        OUTGOING_REQUESTS.length = 0;
        filteredOut.forEach(r => OUTGOING_REQUESTS.push(r));
        window.OUTGOING_REQUESTS = OUTGOING_REQUESTS;
        try {
            sessionStorage.setItem('mangalSetu_outgoingRequests', JSON.stringify(OUTGOING_REQUESTS));
            localStorage.setItem('mangalSetu_outgoingRequests', JSON.stringify(OUTGOING_REQUESTS));
            localStorage.setItem('mangalSetu_outgoingRequests_v2', JSON.stringify(OUTGOING_REQUESTS));
        } catch (_) {}
    }

    // 4. Purge from localStorage chat message keys
    try {
        rawIds.forEach(id => {
            localStorage.removeItem('mangalSetu_chat_' + id);
            localStorage.removeItem('chat_thread_' + id);
        });
        rawEmails.forEach(eml => {
            localStorage.removeItem('mangalSetu_chat_' + eml);
            localStorage.removeItem('chat_thread_' + eml);
        });

        const keysToInspect = [];
        if (typeof localStorage.length === 'number') {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k) keysToInspect.push(k);
            }
        }
        Object.keys(localStorage).forEach(k => {
            if (!keysToInspect.includes(k)) keysToInspect.push(k);
        });

        keysToInspect.forEach(k => {
            if (k.startsWith('mangalSetu_chat_') || k.startsWith('chat_thread_')) {
                if (rawIds.some(id => k.includes(id)) || rawEmails.some(eml => k.includes(eml))) {
                    localStorage.removeItem(k);
                }
            }
        });
    } catch (_) {}

    // 5. Purge from state
    if (typeof state !== 'undefined') {
        if (state.chats) {
            rawIds.forEach(id => delete state.chats[id]);
            rawEmails.forEach(eml => delete state.chats[eml]);
        }
        if (state.chatMessages) {
            rawIds.forEach(id => delete state.chatMessages[id]);
            rawEmails.forEach(eml => delete state.chatMessages[eml]);
        }
        if (state.favorites) {
            rawIds.forEach(id => {
                if (typeof state.favorites.delete === 'function') {
                    state.favorites.delete(Number(id));
                    state.favorites.delete(id);
                } else if (Array.isArray(state.favorites)) {
                    state.favorites = state.favorites.filter(f => Number(f) !== Number(id) && String(f) !== String(id));
                }
            });
        }
    }
    if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE && typeof window.AUTHORIZED_CONTACT_CACHE.delete === 'function') {
        rawIds.forEach(id => window.AUTHORIZED_CONTACT_CACHE.delete(Number(id)));
    }

    // 6. Close chat screen if currently chatting with this deleted user
    const chatScreen = typeof document !== 'undefined' && document.getElementById ? document.getElementById('scr-chat') : null;
    if (chatScreen && chatScreen.classList && chatScreen.classList.contains('active')) {
        const activeId = String(state.activeChatId || '');
        const activeEmail = String(state.activeChatEmail || '').trim().toLowerCase();
        if (rawIds.includes(activeId) || rawEmails.includes(activeEmail)) {
            if (typeof showToast === 'function') showToast('આ સભ્યનું એકાઉન્ટ ડિલીટ થઈ ગયું છે. (This profile is no longer available.)');
            if (typeof goBack === 'function') goBack();
            else if (typeof go === 'function') go('scr-inbox', true);
        }
    }

    // 7. Update UI
    if (typeof updateInboxBadge === 'function') updateInboxBadge();
    const inboxScreen = document.getElementById('scr-inbox');
    if (inboxScreen && inboxScreen.classList.contains('active')) {
        if (typeof renderInbox === 'function') renderInbox();
    }
}
window.purgeDeletedUserFromAllChatsAndInterests = purgeDeletedUserFromAllChatsAndInterests;

function findProfile(id, email) { 
    if (!id && !email) return null;
    const pid = Number(id);
    const strId = String(id || '').trim();
    const strEmail = String(email || (strId.includes('@') ? strId : '')).trim().toLowerCase();

    if (typeof isUserPurged === 'function') {
        if (strId && isUserPurged(strId)) return null;
        if (!isNaN(pid) && pid > 0 && isUserPurged(pid)) return null;
        if (strEmail && isUserPurged(strEmail)) return null;
    }

    const profilesList = Array.isArray(window.PROFILES) ? window.PROFILES : [];

    // 1. Direct match by id or userId / user_id in window.PROFILES
    if (id) {
        let p = profilesList.find(x => x && (
            x.id === id || 
            String(x.id) === strId || 
            (!isNaN(pid) && pid > 0 && Number(x.id) === pid) ||
            (x.userId && (String(x.userId) === strId || (!isNaN(pid) && pid > 0 && Number(x.userId) === pid))) ||
            (x.user_id && (String(x.user_id) === strId || (!isNaN(pid) && pid > 0 && Number(x.user_id) === pid)))
        ));
        if (p) {
            if (p.accountStatus === 'deleted' || p.account_status === 'deleted' || p.name === '[Deleted Account]') return null;
            if (typeof isUserPurged === 'function' && isUserPurged(p)) return null;
            return p;
        }
    }

    // 2. Match by email in window.PROFILES
    if (strEmail && !strEmail.includes('•')) {
        let p = profilesList.find(x => x && x.email && x.email.trim().toLowerCase() === strEmail);
        if (p) {
            if (p.accountStatus === 'deleted' || p.account_status === 'deleted' || p.name === '[Deleted Account]') return null;
            if (typeof isUserPurged === 'function' && isUserPurged(p)) return null;
            return p;
        }
    }

    // 2B. Match from sessionStorage / localStorage cached profiles
    try {
        const cachedRaw = sessionStorage.getItem('mangalSetu_profiles') || localStorage.getItem('LS_COMMUNITY_PROFILES');
        if (cachedRaw) {
            const cachedList = JSON.parse(cachedRaw);
            if (Array.isArray(cachedList) && cachedList.length > 0) {
                let p = cachedList.find(x => x && (
                    (id && (x.id === id || String(x.id) === strId || (!isNaN(pid) && pid > 0 && Number(x.id) === pid) || (x.userId && (String(x.userId) === strId || Number(x.userId) === pid)))) ||
                    (strEmail && !strEmail.includes('•') && x.email && x.email.trim().toLowerCase() === strEmail)
                ));
                if (p && p.name && p.name !== 'Community Match' && p.name !== 'Community Member') {
                    if (p.accountStatus === 'deleted' || p.account_status === 'deleted' || p.name === '[Deleted Account]') return null;
                    if (typeof isUserPurged === 'function' && isUserPurged(p)) return null;
                    return p;
                }
            }
        }
    } catch (_) {}

    // 3. Match from existing CHAT_THREADS in memory
    if (typeof CHAT_THREADS !== 'undefined' && Array.isArray(CHAT_THREADS)) {
        const thread = CHAT_THREADS.find(t => t && (
            (id && (String(t.profileId) === strId || (!isNaN(pid) && pid > 0 && Number(t.profileId) === pid))) ||
            (strEmail && t.peerEmail && t.peerEmail.trim().toLowerCase() === strEmail)
        ));
        if (thread && thread.name && thread.name !== 'Community Member' && thread.name !== 'Community Match' && thread.name !== 'Member') {
            return {
                id: thread.profileId || pid || id,
                name: thread.name,
                img: thread.img || thread.peerAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop',
                email: thread.peerEmail || strEmail || ''
            };
        }
    }

    // 4. Fallback: Lookup in INCOMING_REQUESTS and OUTGOING_REQUESTS
    const allReqs = [
        ...(typeof INCOMING_REQUESTS !== 'undefined' && Array.isArray(INCOMING_REQUESTS) ? INCOMING_REQUESTS : []),
        ...(typeof OUTGOING_REQUESTS !== 'undefined' && Array.isArray(OUTGOING_REQUESTS) ? OUTGOING_REQUESTS : [])
    ];
    const matchedReq = allReqs.find(r => r && (
        (id && (Number(r.profileId) === pid || Number(r.senderId) === pid || Number(r.receiverId) === pid || String(r.profileId) === strId)) ||
        (strEmail && ((r.senderEmail && r.senderEmail.trim().toLowerCase() === strEmail) || (r.receiverEmail && r.receiverEmail.trim().toLowerCase() === strEmail)))
    ));
    if (matchedReq) {
        const isSender = (id && (Number(matchedReq.senderId) === pid || String(matchedReq.senderId) === strId)) || 
                         (strEmail && matchedReq.senderEmail && matchedReq.senderEmail.trim().toLowerCase() === strEmail);
        const reqEmail = (isSender ? matchedReq.senderEmail : matchedReq.receiverEmail) || strEmail || '';
        if (typeof isUserPurged === 'function' && (isUserPurged(reqEmail) || isUserPurged(pid))) return null;
        if (reqEmail && !reqEmail.includes('•')) {
            let p = profilesList.find(x => x && x.email && x.email.trim().toLowerCase() === reqEmail.trim().toLowerCase());
            if (p) {
                if (p.accountStatus === 'deleted' || p.account_status === 'deleted' || p.name === '[Deleted Account]') return null;
                if (typeof isUserPurged === 'function' && isUserPurged(p)) return null;
                return p;
            }
        }
        const name = (isSender ? matchedReq.senderName : matchedReq.receiverName) || 'Community Member';
        const img = (isSender ? matchedReq.senderPhoto : matchedReq.receiverPhoto) || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
        return {
            id: (isSender ? matchedReq.senderId : matchedReq.receiverId) || pid || id,
            name: name,
            img: img,
            email: reqEmail,
            age: (isSender ? matchedReq.senderAge : matchedReq.receiverAge) || 24,
            city: (isSender ? matchedReq.senderCity : matchedReq.receiverCity) || 'Gujarat',
            community: (isSender ? matchedReq.senderCaste : matchedReq.receiverCaste) || 'Community Member'
        };
    }

    // 5. Fallback: Match from getStoredAccounts (LocalStorage)
    if (typeof getStoredAccounts === 'function') {
        try {
            const accs = getStoredAccounts();
            if (Array.isArray(accs) && accs.length > 0) {
                const acc = accs.find(a => a && (
                    (id && (String(a.id) === strId || (!isNaN(pid) && pid > 0 && Number(a.id) === pid))) ||
                    (strEmail && a.email && a.email.trim().toLowerCase() === strEmail)
                ));
                if (acc && acc.name && acc.name !== 'Community Member' && acc.name !== 'Community Match' && acc.name !== 'Member') {
                    return {
                        id: acc.id || pid || id,
                        name: acc.name,
                        img: acc.photo || acc.img || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop',
                        email: acc.email || strEmail || ''
                    };
                }
            }
        } catch (_) {}
    }

    return null;
}

/* ============================================================ INTEREST REQUESTS ============================================================ */
function findChatThread(profileId) {
    if (!profileId) return null;
    const pidNum = Number(profileId);
    const pidStr = String(profileId).trim();
    if (!Array.isArray(CHAT_THREADS)) return null;
    return CHAT_THREADS.find(t => t && (
        String(t.profileId) === pidStr ||
        (!isNaN(pidNum) && pidNum > 0 && Number(t.profileId) === pidNum)
    )) || null;
}
window.findChatThread = findChatThread;

function interestStatusFor(profileId) {
    if (!profileId) return null;
    const pid = Number(profileId);
    if (!pid || isNaN(pid)) return null;

    const cur = (typeof state !== 'undefined' && state.currentUser) || null;
    if (!cur) return null;

    const myId = Number(cur.id || cur.profileId || cur.userId || 0);
    const myEmail = (cur.email && !cur.email.includes('•')) ? cur.email.trim().toLowerCase() : '';

    const p = (typeof findProfile === 'function') ? findProfile(profileId) : null;
    if (typeof isUserPurged === 'function' && isUserPurged(profileId)) return null;
    if (p && (p.accountStatus === 'deleted' || p.account_status === 'deleted')) return null;
    const pEmail = (p && p.rawEmail && !p.rawEmail.includes('•'))
        ? p.rawEmail.trim().toLowerCase()
        : ((p && p.email && !p.email.includes('•')) ? p.email.trim().toLowerCase() : '');
    if (pEmail && typeof isUserPurged === 'function' && isUserPurged(pEmail)) return null;

    // Strict two-party check: The request MUST be specifically between currentUser AND profileId!
    const matchOut = (r) => {
        if (!r) return false;
        const rReceiverId = Number(r.receiverId || 0);
        const rProfId = Number(r.profileId || 0);
        const rReceiverEmail = (r.receiverEmail || '').trim().toLowerCase();
        return (pid > 0 && (rReceiverId === pid || rProfId === pid)) ||
               (pEmail && (rReceiverEmail === pEmail || (rProfId === pid)));
    };

    const matchInc = (r) => {
        if (!r) return false;
        const rSenderId = Number(r.senderId || 0);
        const rProfId = Number(r.profileId || 0);
        const rSenderEmail = (r.senderEmail || '').trim().toLowerCase();
        return (pid > 0 && (rSenderId === pid || rProfId === pid)) ||
               (pEmail && (rSenderEmail === pEmail || (rProfId === pid)));
    };

    const out = Array.isArray(OUTGOING_REQUESTS) ? OUTGOING_REQUESTS.find(matchOut) : null;
    const inc = Array.isArray(INCOMING_REQUESTS) ? INCOMING_REQUESTS.find(matchInc) : null;

    // Verify chat thread belongs strictly to currentUser and pid
    let thread = null;
    if (Array.isArray(CHAT_THREADS)) {
        thread = CHAT_THREADS.find(t => {
            if (!t) return false;
            const tPid = Number(t.profileId || 0);
            const tPeerEmail = (t.peerEmail || '').trim().toLowerCase();
            const tMyEmail = (t.myEmail || '').trim().toLowerCase();
            if (myEmail && tMyEmail && tMyEmail !== myEmail) return false;
            return (pid > 0 && tPid === pid) || (pEmail && tPeerEmail === pEmail);
        }) || null;
    }

    // PRIORITY 1: Explicit Accepted Match
    if ((out && out.status === 'accepted') || (inc && inc.status === 'accepted')) {
        return 'accepted';
    }
    if (thread && (!out || out.status !== 'disconnected') && (!inc || inc.status !== 'disconnected') && (!thread.status || thread.status === 'accepted')) {
        return 'accepted';
    }

    // PRIORITY 2: Disconnected Match
    // User requirement: ONLY if interest was previously accepted, and then disconnected!
    const isExplicitlyDisconnected = (out && out.status === 'disconnected') || (inc && inc.status === 'disconnected') || (thread && thread.status === 'disconnected');
    if (isExplicitlyDisconnected) {
        // Ensure this connection actually was accepted/connected before disconnecting
        const hadAcceptedConnection = (out && (out.wasAccepted || out.acceptedDate || out.chatStarted)) ||
                                      (inc && (inc.wasAccepted || inc.acceptedDate || inc.chatStarted)) ||
                                      (thread && (thread.chatStarted || thread.acceptedDate || thread.status === 'disconnected'));
        if (hadAcceptedConnection) {
            return 'disconnected';
        }
        // If it was never accepted, treat as null (clean new state -> show I'm interested)
        return null;
    }

    // PRIORITY 3: Declined Request
    if ((out && out.status === 'declined') || (inc && inc.status === 'declined')) {
        return 'declined';
    }

    // PRIORITY 4: Pending Request
    if ((out && out.status === 'pending') || (inc && inc.status === 'pending')) {
        return 'pending';
    }

    return null;
}

/* ============================================================ DAILY INTEREST LIMIT (3 / DAY) ============================================================ */
const DAILY_INTEREST_LIMIT = 3;

/**
 * Get daily interest usage for the current user (female or male)
 * Enforces a maximum limit of 3 requests per 24 hours
 */
function getDailyInterestUsage() {
    const curUser = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : null;
    if (!curUser) return { count: 0, remaining: DAILY_INTEREST_LIMIT, isLimitReached: false, resetInHours: 0, resetInMinutes: 0, timestamps: [] };

    const normId = String(curUser.id || curUser.userId || '');
    const normEmail = (curUser.email || '').toLowerCase().trim();
    const userKey = 'LS_DAILY_INTERESTS_' + (normId || normEmail || 'guest');

    const now = Date.now();
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

    let localItems = [];
    try {
        const raw = localStorage.getItem(userKey);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                localItems = parsed;
            }
        }
    } catch (_) {
        localItems = [];
    }

    // Merge entries: each entry has { profileId, timestamp }
    const mergedMap = new Map();

    // 1. From localStorage
    localItems.forEach(item => {
        if (typeof item === 'number') {
            const diff = now - item;
            if (diff >= -60000 && diff < TWENTY_FOUR_HOURS) {
                mergedMap.set('ts_' + item, { timestamp: item });
            }
        } else if (item && typeof item === 'object' && item.timestamp) {
            const diff = now - item.timestamp;
            if (diff >= -60000 && diff < TWENTY_FOUR_HOURS) {
                const key = 'ts_' + item.timestamp + '_' + (item.profileId || '');
                mergedMap.set(key, item);
            }
        }
    });

    // 2. From OUTGOING_REQUESTS (in-memory & loaded from Supabase)
    if (typeof OUTGOING_REQUESTS !== 'undefined' && Array.isArray(OUTGOING_REQUESTS)) {
        OUTGOING_REQUESTS.forEach(r => {
            if (!r) return;
            const ts = r.timestamp || (r.createdAt ? new Date(r.createdAt).getTime() : 0);
            if (ts > 0) {
                const diff = now - ts;
                if (diff >= -60000 && diff < TWENTY_FOUR_HOURS) {
                    const key = 'ts_' + ts + '_' + (r.profileId || '');
                    mergedMap.set(key, { profileId: r.profileId, timestamp: ts });
                }
            }
        });
    }

    // Collect all valid entries within last 24 hours
    const validEntries = Array.from(mergedMap.values());
    validEntries.sort((a, b) => a.timestamp - b.timestamp);

    // Save cleaned list back to localStorage
    try {
        localStorage.setItem(userKey, JSON.stringify(validEntries));
    } catch (_) {}

    const count = validEntries.length;
    const remaining = Math.max(0, DAILY_INTEREST_LIMIT - count);
    const isLimitReached = count >= DAILY_INTEREST_LIMIT;

    let resetInHours = 0;
    let resetInMinutes = 0;
    let resetDiffMs = 0;
    let resetTimeText = '';

    if (validEntries.length > 0) {
        // Use the timestamp of the LAST (most recent / 5th) interest sent
        const lastEntry = validEntries[validEntries.length - 1];
        const lastTimestamp = lastEntry.timestamp;
        resetDiffMs = Math.max(0, (lastTimestamp + TWENTY_FOUR_HOURS) - now);
        resetInHours = Math.ceil(resetDiffMs / (60 * 60 * 1000));
        resetInMinutes = Math.ceil(resetDiffMs / (60 * 1000));
        resetTimeText = formatRemainingTime(resetDiffMs);
    }

    return {
        count,
        remaining,
        isLimitReached,
        resetInHours,
        resetInMinutes,
        resetDiffMs,
        resetTimeText,
        timestamps: validEntries.map(e => e.timestamp)
    };
}
window.getDailyInterestUsage = getDailyInterestUsage;

/**
 * Format milliseconds into human-readable hours and minutes text
 * e.g., "12 hours", "12 hours 30 mins", "45 minutes", "1 hour", etc.
 */
function formatRemainingTime(ms) {
    if (!ms || ms <= 0) return 'a few moments';
    const totalMinutes = Math.ceil(ms / (60 * 1000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours >= 24) {
        return '24 hours';
    }
    if (hours > 0 && minutes > 0) {
        return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} min${minutes > 1 ? 's' : ''}`;
    } else if (hours > 0) {
        return `${hours} hour${hours > 1 ? 's' : ''}`;
    } else {
        return `${Math.max(1, minutes)} minute${minutes > 1 ? 's' : ''}`;
    }
}
window.formatRemainingTime = formatRemainingTime;

/**
 * Returns clean single toast message based on the last (3rd) sent interest request
 * e.g., "Daily limit reached! Your daily credit of 3 interest requests is finished for today. You can send 3 more interest requests in 5 hours 48 mins."
 */
function getDailyInterestLimitMessage(usage) {
    const u = usage || (typeof getDailyInterestUsage === 'function' ? getDailyInterestUsage() : null);
    const timeText = (u && u.resetTimeText) ? u.resetTimeText : '24 hours';
    return `Daily limit reached! Your daily credit of 3 interest requests is finished for today. You can send 3 more interest requests in ${timeText}.`;
}
window.getDailyInterestLimitMessage = getDailyInterestLimitMessage;

function recordDailyInterestSent(profileId, timestamp = Date.now()) {
    const curUser = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : null;
    if (!curUser) return;
    const normId = String(curUser.id || curUser.userId || '');
    const normEmail = (curUser.email || '').toLowerCase().trim();
    const userKey = 'LS_DAILY_INTERESTS_' + (normId || normEmail || 'guest');

    let current = [];
    try {
        const raw = localStorage.getItem(userKey);
        if (raw) current = JSON.parse(raw);
        if (!Array.isArray(current)) current = [];
    } catch (_) {
        current = [];
    }

    current.push({ profileId: Number(profileId) || 0, timestamp });
    try {
        localStorage.setItem(userKey, JSON.stringify(current));
    } catch (_) {}
}
window.recordDailyInterestSent = recordDailyInterestSent;

function openInterestModal(id) {
    const p = findProfile(id);
    if (!p) return;

    // Security Gatekeeper 0: Unpaid boy must purchase ₹199 Pass
    const isViewerBoy = state.currentUser && (typeof isBoyGender === 'function' ? isBoyGender(state.currentUser.gender) : (state.currentUser.gender === 'Boy' || state.currentUser.gender === 'boy'));
    const isViewerUnpaidBoy = isViewerBoy && (typeof checkBoyPassStatus === 'function' ? !checkBoyPassStatus(state.currentUser).active : (state.currentUser.paymentStatus !== 'Active' && state.currentUser.paymentStatus !== 'paid'));
    if (isViewerUnpaidBoy) {
        if (typeof openPaymentModal === 'function') openPaymentModal('interest');
        else if (typeof openModal === 'function') openModal('modalPaywall');
        if (typeof showToast === 'function') showToast('🔒 દીકરીઓને ઇન્ટરેસ્ટ મોકલવા માટે ₹૧૯૯ પાસ જરૂરી છે.');
        return;
    }

    // Security Gatekeeper 1: Prevent sending interest to own profile
    if (typeof isSelfProfile === 'function' && isSelfProfile(p)) {
        showToast('You cannot send an interest request to your own profile.');
        return;
    }

    // Security Gatekeeper 2: Prevent resending interest if already accepted
    const curStatus = (typeof interestStatusFor === 'function') ? interestStatusFor(id) : null;
    if (curStatus === 'accepted') {
        showToast('You are already connected with this member. Safe chat and details are unlocked.');
        return;
    }
    if (curStatus === 'pending') {
        showToast('An interest request has already been sent to this member. Please wait for acceptance.');
        return;
    }

    // Strict Anti-Spam: Daily Limit of 3 Requests (for both girls and boys)
    const usage = getDailyInterestUsage();
    if (usage.isLimitReached) {
        showToast(getDailyInterestLimitMessage(usage), 3500);
        return;
    }

    state.activeInterestId = id;
    const txtEl = document.getElementById('interestText');
    if (txtEl) {
        const resetNote = (usage.count > 0 && usage.resetTimeText) ? ` (resets in ${usage.resetTimeText})` : '';
        txtEl.innerHTML =
            `You're about to send an interest request to <b>${escapeHtml(p.name || 'this member')}</b>. They will receive an instant email notification on their registered email with your profile details. If they accept, <b>safe 1-on-1 text chat</b> will unlock immediately.<br><br>` +
            `<div style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;background:rgba(123,44,191,0.08);color:var(--primary,#7B2CBF);border:1px solid rgba(123,44,191,0.2);border-radius:20px;font-size:12px;font-weight:700;">` +
            `<i class="fa-solid fa-clock-rotate-left"></i> Daily Limit: ${usage.remaining} of 3 interest requests left today${resetNote}</div>`;
    }
    openModal('modalInterest');
}

async function confirmSendInterest() {
    const id = state.activeInterestId;
    const p = findProfile(id);
    if (!p) {
        closeModal('modalInterest');
        return;
    }
    const currentUsr = state.currentUser;
    if (!currentUsr || !currentUsr.email) {
        closeModal('modalInterest');
        showToast('Please log in or register to send an interest');
        if (typeof go === 'function') go('scr-welcome', true);
        return;
    }

    // Security Gatekeeper 0: Unpaid boy cannot send interest
    const isViewerBoy = currentUsr && (typeof isBoyGender === 'function' ? isBoyGender(currentUsr.gender) : (currentUsr.gender === 'Boy' || currentUsr.gender === 'boy'));
    const isViewerUnpaidBoy = isViewerBoy && (typeof checkBoyPassStatus === 'function' ? !checkBoyPassStatus(currentUsr).active : (currentUsr.paymentStatus !== 'Active' && currentUsr.paymentStatus !== 'paid'));
    if (isViewerUnpaidBoy) {
        closeModal('modalInterest');
        if (typeof openPaymentModal === 'function') openPaymentModal('interest');
        else if (typeof openModal === 'function') openModal('modalPaywall');
        if (typeof showToast === 'function') showToast('🔒 દીકરીઓને ઇન્ટરેસ્ટ મોકલવા માટે ₹૧૯૯ પાસ જરૂરી છે.');
        return;
    }

    // Security Gatekeeper 1: Prevent sending interest to own profile
    if (typeof isSelfProfile === 'function' && isSelfProfile(p)) {
        closeModal('modalInterest');
        showToast('You cannot send an interest request to your own profile.');
        return;
    }

    // Security Gatekeeper 2: Prevent tamper / resend if already accepted or pending
    const curStatus = (typeof interestStatusFor === 'function') ? interestStatusFor(id) : null;
    if (curStatus === 'accepted') {
        closeModal('modalInterest');
        showToast('You are already connected with this member. Safe chat is unlocked.');
        return;
    }
    if (curStatus === 'pending') {
        closeModal('modalInterest');
        showToast('An interest request is already pending for this member.');
        return;
    }

    if (!state.profileComplete) {
        closeModal('modalInterest');
        if (typeof openModal === 'function') openModal('modalCompleteProfile');
        return;
    }

    // Strict Anti-Spam: Check 3 daily interest requests limit
    const usage = getDailyInterestUsage();
    if (usage.isLimitReached) {
        closeModal('modalInterest');
        showToast(getDailyInterestLimitMessage(usage), 3500);
        return;
    }

    const pid = Number(id);
    const nowTs = Date.now();

    const cleanEmailCheck = (em) => {
        if (!em || typeof em !== 'string') return '';
        const c = em.trim().toLowerCase();
        if (c.includes('•') || c.includes('Ã') || c.includes('â') || c.includes('*') || c.includes('..')) return '';
        return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(c) ? c : '';
    };

    let realReceiverEmail = cleanEmailCheck(p.rawEmail) || cleanEmailCheck(p.email) || '';
    if (!realReceiverEmail && typeof getStoredAccounts === 'function') {
        try {
            const accs = getStoredAccounts();
            const m = (accs || []).find(a => (pid && (Number(a.id) === pid || Number(a.profileId) === pid)) || (p.name && a.name === p.name));
            if (m && cleanEmailCheck(m.email)) realReceiverEmail = cleanEmailCheck(m.email);
        } catch (_) {}
    }
    if (!realReceiverEmail) {
        try {
            const rawUsers = localStorage.getItem('LS_COMMUNITY_USERS');
            if (rawUsers) {
                const uList = JSON.parse(rawUsers);
                const m = (uList || []).find(u => (pid && (Number(u.id) === pid || String(u.id) === String(pid))) || (p.name && u.name === p.name));
                if (m && cleanEmailCheck(m.email)) realReceiverEmail = cleanEmailCheck(m.email);
            }
        } catch (_) {}
    }

    const existing = OUTGOING_REQUESTS.find(r => Number(r.profileId) === pid);
    if (existing) {
        existing.status = 'pending';
        existing.date = 'Just now';
        existing.timestamp = nowTs;
        if (realReceiverEmail && (!existing.receiverEmail || !cleanEmailCheck(existing.receiverEmail))) {
            existing.receiverEmail = realReceiverEmail;
        }
    } else {
        OUTGOING_REQUESTS.push({
            id: `int_${currentUsr.id}_${pid}`,
            profileId: pid,
            receiverEmail: realReceiverEmail,
            receiverName: p.name || 'Member',
            status: 'pending',
            date: 'Just now',
            timestamp: nowTs
        });
    }
    if (typeof window !== 'undefined') window.OUTGOING_REQUESTS = OUTGOING_REQUESTS;

    // Clean up any old incoming disconnected reference for this peer to avoid stale status
    if (Array.isArray(INCOMING_REQUESTS)) {
        INCOMING_REQUESTS = INCOMING_REQUESTS.filter(r => Number(r.profileId) !== pid && Number(r.senderId) !== pid && (!realReceiverEmail || r.senderEmail?.toLowerCase() !== realReceiverEmail.toLowerCase()));
    }

    // Record the sent request to update daily count
    recordDailyInterestSent(pid, nowTs);
    const newUsage = getDailyInterestUsage();
    const remainingCount = newUsage.remaining;

    closeModal('modalInterest');
    showToast(`Interest request sent to ${p.name}! (${remainingCount} of 3 daily requests remaining) 💍`);
    refreshProfileButtons();
    if (typeof window.refreshProfileContactState === 'function') {
        window.refreshProfileContactState(pid);
    }
    updateInboxBadge();
    saveSessionState();

    // Persist to Supabase PostgreSQL & Send Notification Email in background (Optimistic Non-Blocking)
    const sendInterestFn = (typeof supabaseSendInterest === 'function')
        ? supabaseSendInterest
        : ((typeof window !== 'undefined' && typeof window.supabaseSendInterest === 'function') ? window.supabaseSendInterest : null);

    if (sendInterestFn) {
        try {
            const senderObj = resolveFullUserProfile(currentUsr);
            const receiverObj = {
                ...(p || {}),
                id: pid,
                name: p.name || 'Member',
                email: realReceiverEmail,
                rawEmail: realReceiverEmail || cleanEmailCheck(p.rawEmail)
            };
            sendInterestFn(senderObj, receiverObj).then(() => {
                console.info('[Interest] Successfully persisted to Supabase for:', p.name);
            }).catch(err => {
                if (err && err.message === 'DAILY_LIMIT_EXCEEDED') {
                    // Rollback local state because server confirmed daily limit was exceeded
                    OUTGOING_REQUESTS = OUTGOING_REQUESTS.filter(r => Number(r.profileId) !== pid);
                    if (typeof window !== 'undefined') window.OUTGOING_REQUESTS = OUTGOING_REQUESTS;
                    saveSessionState();
                    refreshProfileButtons();
                    if (typeof window.refreshProfileContactState === 'function') {
                        window.refreshProfileContactState(pid);
                    }
                    updateInboxBadge();
                    const curUsage = getDailyInterestUsage();
                    showToast(getDailyInterestLimitMessage(curUsage), 3500);
                } else {
                    console.warn('[Interest] Supabase note:', err);
                }
            });
        } catch (syncErr) {
            console.warn('[Interest] Background sync dispatch error:', syncErr);
        }
    }
}

/**
 * Helper to ensure real uploaded photo is always linked to user session
 */
function resolveFullUserProfile(userObj) {
    if (!userObj) return {};
    const normEmail = (userObj.email || userObj.rawEmail || '').toLowerCase().trim();
    const cleanEmail = (normEmail && !normEmail.includes('•')) ? normEmail : '';
    const normId = String(userObj.id || userObj.userId || '');
    
    let found = (window.PROFILES || []).find(p => 
        (normId && String(p.id) === normId) ||
        (cleanEmail && ((p.rawEmail && p.rawEmail.toLowerCase().trim() === cleanEmail) || (p.email && p.email.toLowerCase().trim() === cleanEmail)))
    );
    if (!found) {
        try {
            const raw = localStorage.getItem('LS_COMMUNITY_PROFILES');
            if (raw) {
                const list = JSON.parse(raw);
                if (Array.isArray(list)) {
                    found = list.find(p => 
                        (normId && String(p.id) === normId) ||
                        (cleanEmail && ((p.rawEmail && p.rawEmail.toLowerCase().trim() === cleanEmail) || (p.email && p.email.toLowerCase().trim() === cleanEmail)))
                    );
                }
            }
        } catch(e) {}
    }

    const resolvedPhoto = (found && (found.img || (Array.isArray(found.photos) ? found.photos[0] : ''))) ||
                          userObj.img || userObj.photo || (Array.isArray(userObj.photos) ? userObj.photos[0] : '') ||
                          (typeof state !== 'undefined' && state.regData && (state.regData.photo || (Array.isArray(state.regData.photos) ? state.regData.photos[0] : ''))) || '';

    const finalEmail = cleanEmail || (found && found.rawEmail && !found.rawEmail.includes('•') ? found.rawEmail : '') || (userObj.email && !userObj.email.includes('•') ? userObj.email : '') || '';

    return {
        ...(found || {}),
        ...userObj,
        email: finalEmail || userObj.email || '',
        rawEmail: finalEmail || userObj.rawEmail || '',
        photo: resolvedPhoto,
        img: resolvedPhoto,
        photos: (found && found.photos) || userObj.photos || (resolvedPhoto ? [resolvedPhoto] : [])
    };
}

function refreshProfileButtons() {
    const btn = document.getElementById('fullInterestBtn');
    if (btn) {
        const pid = (btn.dataset && btn.dataset.pid) ? parseInt(btn.dataset.pid) : (typeof btn.getAttribute === 'function' ? parseInt(btn.getAttribute('data-pid') || 0) : 0);
        if (pid) {
            setInterestBtnState(btn, pid);
            if (typeof window.refreshProfileContactState === 'function') {
                window.refreshProfileContactState(pid);
            }
        }
    }
}

function setInterestBtnState(btn, pid) {
    if (!btn) return;
    const profileId = Number(pid);
    btn.dataset.pid = profileId;

    const status = (typeof interestStatusFor === 'function') 
        ? interestStatusFor(profileId) 
        : (typeof getEffectiveInterestStatus === 'function' ? getEffectiveInterestStatus(profileId) : null);

    btn.classList.remove('btn-sent', 'btn-accepted');
    btn.removeAttribute('disabled');
    btn.style.opacity = '1';
    btn.style.cursor = 'pointer';

    const discWrap = document.getElementById('profileDisconnectActionWrap');
    if (discWrap) {
        discWrap.style.display = (status === 'accepted') ? 'block' : 'none';
    }

    if (status === 'accepted') {
        btn.classList.add('btn-accepted');
        btn.innerHTML = '<i class="fa-solid fa-comment-dots"></i> Message (Text Only)';
        btn.className = 'btn btn-primary btn-grow';
        btn.onclick = () => openChatFor(profileId);
        return;
    }
    if (status === 'pending') {
        btn.classList.add('btn-sent');
        btn.innerHTML = '<i class="fa-solid fa-clock"></i> Request sent';
        btn.className = 'btn btn-outline btn-grow';
        btn.onclick = () => showToast('Interest request already sent. Waiting for acceptance.');
        btn.disabled = true;
        return;
    }
    if (status === 'declined') {
        btn.innerHTML = '<i class="fa-solid fa-ban"></i> Request declined';
        btn.className = 'btn btn-outline btn-grow';
        btn.onclick = () => showToast('This request was declined.');
        btn.disabled = true;
        return;
    }
    if (status === 'disconnected') {
        if (discWrap) discWrap.style.display = 'none';
        btn.innerHTML = '<i class="fa-solid fa-rotate-left"></i> Re-connect (ફરી રિક્વેસ્ટ મોકલો)';
        btn.className = 'btn btn-gold btn-grow';
        btn.disabled = false;
        btn.onclick = () => openInterestModal(profileId);
        return;
    }

    btn.innerHTML = '<i class="fa-solid fa-heart-circle-check"></i> I\'m interested';
    btn.className = 'btn btn-gold btn-grow';
    btn.disabled = false;
    btn.onclick = () => openInterestModal(profileId);
}

/* ============================================================ INBOX & CHAT ============================================================ */
function setInboxTab(t) {
    state.inboxTab = t;
    const rT = document.getElementById('inboxTabRequests'), cT = document.getElementById('inboxTabChats');
    if (rT && cT) { rT.classList.toggle('active', t === 'requests'); cT.classList.toggle('active', t === 'chats'); }
    try {
        renderInbox();
    } catch (e) {
        console.warn('[Inbox] setInboxTab render error:', e);
    }
}
window.setInboxTab = setInboxTab;

/**
 * Compute total unread count for badges (pending incoming requests + unread chat messages)
 */
function getInboxBadgeCount() {
    const pendingRequests = (INCOMING_REQUESTS || []).filter(r => r && r.status === 'pending').length;
    let unreadMessages = 0;
    (CHAT_THREADS || []).forEach(t => {
        if (t && Array.isArray(t.messages)) {
            unreadMessages += t.messages.filter(m => m && m.from === 'them' && !m.isRead && !m.is_read).length;
        }
    });
    return pendingRequests + unreadMessages;
}

/**
 * Update all unread badges across the entire application:
 * - Home header button (#inboxDotHome)
 * - Desktop sidebar (#dsInboxBadge)
 * - Bottom tabbar (.tab-badge)
 * - Inbox segmented toggle buttons (#inboxReqBadge & #inboxChatBadge)
 */
function updateInboxBadge() {
    const pendingCount = (INCOMING_REQUESTS || []).filter(r => r && r.status === 'pending').length;
    const myId = Number(state.currentUser ? state.currentUser.id : 0);
    const myProfId = Number(state.currentUser && state.currentUser.profileId ? state.currentUser.profileId : 0);
    const myEmail = (state.currentUser && state.currentUser.email ? state.currentUser.email : '').trim().toLowerCase();

    let unreadMsgsCount = 0;
    (CHAT_THREADS || []).forEach(t => {
        if (t && Array.isArray(t.messages)) {
            // Exclude self-thread
            if (typeof isSelfProfile === 'function' && isSelfProfile(t.profileId)) return;
            unreadMsgsCount += t.messages.filter(m => {
                if (!m || m.isDeleted) return false;
                if (m.isRead || m.is_read) return false;
                const sId = Number(m.senderId || m.sender_id || 0);
                const sEmail = (m.senderEmail || m.sender_email || '').trim().toLowerCase();
                // Never count messages sent by current user
                if (sId && (sId === myId || sId === myProfId)) return false;
                if (myEmail && sEmail && sEmail === myEmail) return false;
                return m.from === 'them' || (m.from !== 'me' && sId !== myId);
            }).length;
        }
    });
    const totalCount = pendingCount + unreadMsgsCount;

    // 1. Home header badge
    const homeBadge = document.getElementById('inboxDotHome');
    if (homeBadge) {
        if (totalCount > 0) {
            homeBadge.textContent = totalCount > 99 ? '99+' : totalCount;
            homeBadge.style.display = 'block';
        } else {
            homeBadge.style.display = 'none';
        }
    }

    // 2. Desktop sidebar badge
    const dsBadge = document.getElementById('dsInboxBadge');
    if (dsBadge) {
        if (totalCount > 0) {
            dsBadge.textContent = totalCount > 99 ? '99+' : totalCount;
            dsBadge.style.display = 'block';
        } else {
            dsBadge.style.display = 'none';
        }
    }

    // 3. Tabbar badges
    document.querySelectorAll('.tabbar button[onclick*="scr-inbox"]').forEach(btn => {
        let badge = btn.querySelector('.tab-badge');
        if (totalCount > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'tab-badge';
                btn.appendChild(badge);
            }
            badge.textContent = totalCount > 99 ? '99+' : totalCount;
        } else if (badge) {
            badge.remove();
        }
    });

    // 4. Inbox screen segment toggle badges
    const reqBadge = document.getElementById('inboxReqBadge');
    if (reqBadge) {
        if (pendingCount > 0) {
            reqBadge.textContent = pendingCount;
            reqBadge.style.display = 'inline-flex';
        } else {
            reqBadge.style.display = 'none';
        }
    }
    const chatBadge = document.getElementById('inboxChatBadge');
    if (chatBadge) {
        if (unreadMsgsCount > 0) {
            chatBadge.textContent = unreadMsgsCount;
            chatBadge.style.display = 'inline-flex';
        } else {
            chatBadge.style.display = 'none';
        }
    }
}

/**
 * Unified Chat & Interests Synchronization with Supabase Database
 * Fetches all persistent chat messages and match inquiries
 * Guaranteed to restore messages even after 5 days, page reloads, or logging into a new device!
 */
async function syncUserChatAndInterests() {
    if (!state.currentUser || !state.currentUser.email) return;
    try {
        const myIdStr = String(state.currentUser.id || '');
        const myProfId = (state.currentUser && state.currentUser.profileId) ? Number(state.currentUser.profileId) : 0;
        const myCleanId = Number(myIdStr.replace(/\D/g, '')) || myProfId || 0;
        const myId = myCleanId;
        const myEmail = state.currentUser.email.trim().toLowerCase();

        // Canonical peer ID resolver by email and profile lookup
        function getCanonicalPeerId(rawPid, rawEmail) {
            if (rawEmail) {
                const norm = rawEmail.trim().toLowerCase();
                const matched = (window.PROFILES || []).find(prof => prof && prof.email && prof.email.trim().toLowerCase() === norm);
                if (matched && matched.id) return Number(matched.id);
            }
            if (rawPid && typeof findProfile === 'function') {
                const fp = findProfile(rawPid, rawEmail);
                if (fp && fp.id) return Number(fp.id);
            }
            return Number(rawPid);
        }

        // 1. Fetch Interests from Supabase
        let interestsRes = { incoming: [], outgoing: [] };
        if (typeof supabaseFetchUserInterests === 'function') {
            interestsRes = await supabaseFetchUserInterests(myEmail, myCleanId);
            if (interestsRes) {
                if (Array.isArray(interestsRes.incoming)) {
                    const seenIn = new Set();
                    const mergedIn = [];
                    interestsRes.incoming.forEach(r => {
                        if (!r) return;
                        const pid = getCanonicalPeerId(r.profileId || r.senderId, r.senderEmail);
                        const pEmail = (r.senderEmail || '').trim().toLowerCase();
                        if (pid === myId || (myProfId && pid === myProfId)) return;
                        if (myEmail && pEmail && pEmail === myEmail) return;
                        if (typeof isSelfProfile === 'function' && isSelfProfile(pid)) return;
                        if (typeof isUserPurged === 'function' && (isUserPurged(pid) || isUserPurged(pEmail))) return;

                        // Security & Consistency Guard: Database disconnection/declination takes absolute precedence!
                        if (r.status === 'disconnected') {
                            if (Array.isArray(CHAT_THREADS)) {
                                CHAT_THREADS = CHAT_THREADS.filter(t => Number(t.profileId) !== pid && (!pEmail || t.peerEmail?.toLowerCase() !== pEmail));
                            }
                            if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE) {
                                window.AUTHORIZED_CONTACT_CACHE.delete(pid);
                            }
                            const activeScreen = document.querySelector('.screen.active');
                            if (activeScreen && activeScreen.id === 'scr-chat' && Number(state.activeChatId) === pid) {
                                showToast('Connection ended. Chat closed.');
                                go('scr-inbox', true);
                            }
                        } else if (r.status === 'pending') {
                            const localAccepted = INCOMING_REQUESTS.find(lr => {
                                if (!lr) return false;
                                const lPid = Number(lr.profileId || lr.senderId);
                                const lEmail = (lr.senderEmail || '').trim().toLowerCase();
                                return ((pid && lPid === pid) || (pEmail && lEmail && pEmail === lEmail)) && lr.status === 'accepted';
                            });
                            if (localAccepted) {
                                r.status = 'accepted';
                            }
                        }

                        const pidKey = pid ? String(pid) : '';
                        const emailKey = (pEmail && !pEmail.includes('•')) ? pEmail : '';
                        const isAlreadySeen = (pidKey && seenIn.has(pidKey)) || (emailKey && seenIn.has(emailKey));
                        if (!isAlreadySeen) {
                            if (pidKey) seenIn.add(pidKey);
                            if (emailKey) seenIn.add(emailKey);
                            r.profileId = pid;
                            mergedIn.push(r);
                        }
                    });
                    INCOMING_REQUESTS.forEach(lr => {
                        if (!lr) return;
                        const lPid = Number(lr.profileId || lr.senderId);
                        const lEmail = (lr.senderEmail || '').trim().toLowerCase();
                        if (typeof isUserPurged === 'function' && (isUserPurged(lPid) || isUserPurged(lEmail))) return;
                        const lProf = typeof findProfile === 'function' ? findProfile(lPid, lEmail) : null;
                        if (lProf && (lProf.accountStatus === 'deleted' || lProf.account_status === 'deleted')) return;
                        const lPidKey = lPid ? String(lPid) : '';
                        const lEmailKey = (lEmail && !lEmail.includes('•')) ? lEmail : '';
                        const isAlreadySeen = (lPidKey && seenIn.has(lPidKey)) || (lEmailKey && seenIn.has(lEmailKey));
                        if (!isAlreadySeen) {
                            if (lPidKey) seenIn.add(lPidKey);
                            if (lEmailKey) seenIn.add(lEmailKey);
                            mergedIn.push(lr);
                        }
                    });
                    INCOMING_REQUESTS.length = 0;
                    mergedIn.forEach(r => INCOMING_REQUESTS.push(r));
                }
                if (Array.isArray(interestsRes.outgoing)) {
                    const seenOut = new Set();
                    const mergedOut = [];
                    interestsRes.outgoing.forEach(r => {
                        if (!r) return;
                        const pid = getCanonicalPeerId(r.profileId || r.receiverId, r.receiverEmail);
                        const pEmail = (r.receiverEmail || '').trim().toLowerCase();
                        if (pid === myId || (myProfId && pid === myProfId)) return;
                        if (myEmail && pEmail && pEmail === myEmail) return;
                        if (typeof isSelfProfile === 'function' && isSelfProfile(pid)) return;
                        if (typeof isUserPurged === 'function' && (isUserPurged(pid) || isUserPurged(pEmail))) return;
                        const pProf = typeof findProfile === 'function' ? findProfile(pid, pEmail) : null;
                        if (pProf && (pProf.accountStatus === 'deleted' || pProf.account_status === 'deleted')) return;

                        // Security & Consistency Guard: Database disconnection/declination takes absolute precedence!
                        if (r.status === 'disconnected') {
                            if (Array.isArray(CHAT_THREADS)) {
                                CHAT_THREADS = CHAT_THREADS.filter(t => Number(t.profileId) !== pid && (!pEmail || t.peerEmail?.toLowerCase() !== pEmail));
                            }
                            if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE) {
                                window.AUTHORIZED_CONTACT_CACHE.delete(pid);
                            }
                            const activeScreen = document.querySelector('.screen.active');
                            if (activeScreen && activeScreen.id === 'scr-chat' && Number(state.activeChatId) === pid) {
                                showToast('Connection ended. Chat closed.');
                                go('scr-inbox', true);
                            }
                        } else if (r.status === 'pending') {
                            const isPeerAccepted = (INCOMING_REQUESTS || []).some(ir => {
                                if (!ir) return false;
                                const iPid = Number(ir.profileId || ir.senderId);
                                const iEmail = (ir.senderEmail || '').trim().toLowerCase();
                                return ((pid && iPid === pid) || (pEmail && iEmail && pEmail === iEmail)) && ir.status === 'accepted';
                            }) || (OUTGOING_REQUESTS || []).some(lr => {
                                if (!lr) return false;
                                const lPid = Number(lr.profileId || lr.receiverId);
                                const lEmail = (lr.receiverEmail || '').trim().toLowerCase();
                                return ((pid && lPid === pid) || (pEmail && lEmail && pEmail === lEmail)) && lr.status === 'accepted';
                            }) || (CHAT_THREADS || []).some(t => {
                                if (!t) return false;
                                const tPid = Number(t.profileId || 0);
                                const tEmail = (t.peerEmail || '').trim().toLowerCase();
                                return ((pid && tPid === pid) || (pEmail && tEmail && pEmail === tEmail)) && (!t.status || t.status === 'accepted');
                            });
                            if (isPeerAccepted) {
                                r.status = 'accepted';
                            }
                        }

                        const pidKey = pid ? String(pid) : '';
                        const emailKey = (pEmail && !pEmail.includes('•')) ? pEmail : '';
                        const isAlreadySeen = (pidKey && seenOut.has(pidKey)) || (emailKey && seenOut.has(emailKey));
                        if (!isAlreadySeen) {
                            if (pidKey) seenOut.add(pidKey);
                            if (emailKey) seenOut.add(emailKey);
                            r.profileId = pid;
                            mergedOut.push(r);
                        }
                    });
                    OUTGOING_REQUESTS.forEach(lr => {
                        if (!lr) return;
                        const lPid = Number(lr.profileId || lr.receiverId);
                        const lEmail = (lr.receiverEmail || '').trim().toLowerCase();
                        if (typeof isUserPurged === 'function' && (isUserPurged(lPid) || isUserPurged(lEmail))) return;
                        const lProf = typeof findProfile === 'function' ? findProfile(lPid, lEmail) : null;
                        if (lProf && (lProf.accountStatus === 'deleted' || lProf.account_status === 'deleted')) return;
                        const lPidKey = lPid ? String(lPid) : '';
                        const lEmailKey = (lEmail && !lEmail.includes('•')) ? lEmail : '';
                        const isAlreadySeen = (lPidKey && seenOut.has(lPidKey)) || (lEmailKey && seenOut.has(lEmailKey));
                        if (!isAlreadySeen) {
                            if (lPidKey) seenOut.add(lPidKey);
                            if (lEmailKey) seenOut.add(lEmailKey);
                            mergedOut.push(lr);
                        }
                    });
                    OUTGOING_REQUESTS.length = 0;
                    mergedOut.forEach(r => OUTGOING_REQUESTS.push(r));
                }

                // Global Cross-Reconciliation Pass: Any peer accepted anywhere must be marked accepted across both arrays!
                const allAcceptedPeers = new Set();
                const allAcceptedEmails = new Set();
                (INCOMING_REQUESTS || []).forEach(r => {
                    if (r && r.status === 'accepted') {
                        const p = Number(r.profileId || r.senderId || 0);
                        const e = (r.senderEmail || '').trim().toLowerCase();
                        if (p) allAcceptedPeers.add(p);
                        if (e && !e.includes('•')) allAcceptedEmails.add(e);
                    }
                });
                (OUTGOING_REQUESTS || []).forEach(r => {
                    if (r && r.status === 'accepted') {
                        const p = Number(r.profileId || r.receiverId || 0);
                        const e = (r.receiverEmail || '').trim().toLowerCase();
                        if (p) allAcceptedPeers.add(p);
                        if (e && !e.includes('•')) allAcceptedEmails.add(e);
                    }
                });
                (CHAT_THREADS || []).forEach(t => {
                    if (t && (!t.status || t.status === 'accepted')) {
                        const p = Number(t.profileId || 0);
                        const e = (t.peerEmail || '').trim().toLowerCase();
                        if (p) allAcceptedPeers.add(p);
                        if (e && !e.includes('•')) allAcceptedEmails.add(e);
                    }
                });
                (INCOMING_REQUESTS || []).forEach(r => {
                    if (!r || r.status === 'disconnected') return;
                    const p = Number(r.profileId || r.senderId || 0);
                    const e = (r.senderEmail || '').trim().toLowerCase();
                    if ((p && allAcceptedPeers.has(p)) || (e && allAcceptedEmails.has(e))) {
                        r.status = 'accepted';
                    }
                });
                (OUTGOING_REQUESTS || []).forEach(r => {
                    if (!r || r.status === 'disconnected') return;
                    const p = Number(r.profileId || r.receiverId || 0);
                    const e = (r.receiverEmail || '').trim().toLowerCase();
                    if ((p && allAcceptedPeers.has(p)) || (e && allAcceptedEmails.has(e))) {
                        r.status = 'accepted';
                    }
                });
                if (typeof window !== 'undefined') {
                    window.INCOMING_REQUESTS = INCOMING_REQUESTS;
                    window.OUTGOING_REQUESTS = OUTGOING_REQUESTS;
                }
                saveSessionState();
                if (typeof syncUserNotificationsFromData === 'function') {
                    syncUserNotificationsFromData();
                }
                if (typeof updateUserNotifBadge === 'function') {
                    updateUserNotifBadge();
                }
                updateInboxBadge();
                refreshProfileButtons();
            }
        }

        // 2. Fetch All Messages from Supabase
        let allDbMessages = [];
        if (typeof supabaseFetchAllUserMessages === 'function') {
            allDbMessages = await supabaseFetchAllUserMessages(myId, myEmail);
        }

        const localSeenIds = getLocalSeenMsgIds(myId);
        const pendingCloudSyncIds = [];

        // Group messages by peerId
        const messagesByPeer = new Map();
        (allDbMessages || []).forEach(m => {
            const senderNum = Number(m.senderId);
            const isMe = senderNum === myId || (myProfId && senderNum === myProfId) || (myEmail && m.senderEmail && m.senderEmail.toLowerCase() === myEmail);
            const rawPeerId = isMe ? Number(m.receiverId) : Number(m.senderId);
            const rawPeerEmail = isMe ? (m.receiverEmail || '') : (m.senderEmail || '');
            const peerId = getCanonicalPeerId(rawPeerId, rawPeerEmail);
            if (!peerId) return;
            // Strictly exclude self-messages
            if (peerId === myId || (myProfId && peerId === myProfId)) return;
            if (typeof isSelfProfile === 'function' && isSelfProfile(peerId)) return;

            // Strictly exclude messages that are marked deleted or cleared for this user
            if (typeof isUserInDeletedList === 'function' && isUserInDeletedList(m.deletedForUsers || m.deleted_for_users, myId, myEmail, myProfId)) return;
            if (typeof isChatClearedForUser === 'function' && isChatClearedForUser(myId, peerId, myEmail, rawPeerEmail, m.createdAt)) return;

            const isSeenLocally = m.id && localSeenIds.has(String(m.id));
            const finalIsRead = isMe || !!m.isRead || !!m.is_read || isSeenLocally;

            if (!isMe && isSeenLocally && (!m.isRead && !m.is_read) && m.id) {
                pendingCloudSyncIds.push(String(m.id));
            }

            if (!messagesByPeer.has(peerId)) {
                messagesByPeer.set(peerId, []);
            }
            messagesByPeer.get(peerId).push({
                id: m.id,
                from: isMe ? 'me' : 'them',
                senderId: Number(m.senderId) || m.senderId,
                receiverId: Number(m.receiverId) || m.receiverId,
                senderEmail: m.senderEmail,
                receiverEmail: m.receiverEmail,
                text: m.text,
                time: m.time,
                edited: !!m.edited,
                isDeleted: !!m.isDeleted,
                deletedForUsers: Array.isArray(m.deletedForUsers) ? m.deletedForUsers : [],
                isRead: finalIsRead,
                is_read: finalIsRead,
                createdAt: m.createdAt
            });
        });

        if (pendingCloudSyncIds.length > 0 && typeof supabaseMarkMessagesAsRead === 'function') {
            supabaseMarkMessagesAsRead(myId, 0, myEmail, '', pendingCloudSyncIds).catch(() => {});
        }

        // 3. Reconstruct CHAT_THREADS
        const updatedThreads = [];
        const processedPeers = new Set();
        const fallbackAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';

        // A. Add threads for accepted matches from interests
        [...INCOMING_REQUESTS, ...OUTGOING_REQUESTS].forEach(r => {
            if (r.status === 'accepted') {
                const pid = Number(r.profileId);
                if (pid === myId || (myProfId && pid === myProfId)) return;
                if (typeof isSelfProfile === 'function' && isSelfProfile(pid)) return;
                const pEmail = (r.senderEmail === myEmail ? r.receiverEmail : r.senderEmail) || '';
                if (typeof isUserPurged === 'function' && (isUserPurged(pid) || isUserPurged(pEmail))) return;
                const peerProf = findProfile(pid, pEmail);
                if (!peerProf || peerProf.accountStatus === 'deleted' || peerProf.account_status === 'deleted') return;

                if (!processedPeers.has(pid)) {
                    processedPeers.add(pid);
                    const msgs = messagesByPeer.get(pid) || [];
                    const peerName = (peerProf && peerProf.name && peerProf.name !== 'Community Match' && peerProf.name !== 'Community Member')
                        ? peerProf.name
                        : ((r.senderName === state.currentUser.name ? r.receiverName : r.senderName) || 'Member');
                    const peerImg = (peerProf && peerProf.img && !peerProf.img.includes('default_avatar'))
                        ? peerProf.img
                        : ((r.senderPhoto === (state.currentUser.photo || state.currentUser.img) ? r.receiverPhoto : r.senderPhoto) || fallbackAvatar);

                    updatedThreads.push({
                        profileId: pid,
                        peerEmail: pEmail,
                        name: peerName,
                        img: peerImg,
                        messages: msgs
                    });
                }
            }
        });

        // B. Also include any peer who has exchanged messages
        messagesByPeer.forEach((msgs, pid) => {
            if (pid === myId || (myProfId && pid === myProfId)) return;
            if (typeof isSelfProfile === 'function' && isSelfProfile(pid)) return;
            const firstMsg = (msgs && msgs.length > 0) ? msgs[0] : null;
            const peerEmail = firstMsg
                ? ((Number(firstMsg.senderId) === myId || (firstMsg.senderEmail || '').toLowerCase() === myEmail)
                    ? (firstMsg.receiverEmail || '')
                    : (firstMsg.senderEmail || ''))
                : '';
            if (typeof isUserPurged === 'function' && (isUserPurged(pid) || isUserPurged(peerEmail))) return;
            let peerProf = findProfile(pid, peerEmail);
            if (!peerProf || peerProf.accountStatus === 'deleted' || peerProf.account_status === 'deleted') return;

            if (!processedPeers.has(pid)) {
                processedPeers.add(pid);
                let peerName = (peerProf && peerProf.name && peerProf.name !== 'Community Match' && peerProf.name !== 'Community Member')
                    ? peerProf.name
                    : '';
                let peerImg = (peerProf && peerProf.img && !peerProf.img.includes('default_avatar'))
                    ? peerProf.img
                    : '';

                if (!peerName) {
                    const allReqs = [...INCOMING_REQUESTS, ...OUTGOING_REQUESTS];
                    const matchedReq = allReqs.find(r => r && (
                        Number(r.profileId) === pid || 
                        Number(r.senderId) === pid || 
                        Number(r.receiverId) === pid ||
                        (peerEmail && ((r.senderEmail && r.senderEmail.toLowerCase() === peerEmail.toLowerCase()) || (r.receiverEmail && r.receiverEmail.toLowerCase() === peerEmail.toLowerCase())))
                    ));
                    if (matchedReq) {
                        const isSender = (Number(matchedReq.senderId) === pid) || (peerEmail && matchedReq.senderEmail && matchedReq.senderEmail.toLowerCase() === peerEmail.toLowerCase());
                        peerName = (isSender ? matchedReq.senderName : matchedReq.receiverName) || '';
                        peerImg = peerImg || (isSender ? matchedReq.senderPhoto : matchedReq.receiverPhoto) || '';
                    }
                }
                if (!peerName && peerEmail) {
                    const parts = peerEmail.split('@')[0].split(/[._-]/).filter(Boolean);
                    peerName = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
                }
                if (!peerName || peerName === 'Community Match') peerName = 'Member';
                if (!peerImg) peerImg = fallbackAvatar;

                updatedThreads.push({
                    profileId: pid,
                    peerEmail: peerEmail,
                    name: peerName,
                    img: peerImg,
                    messages: msgs
                });
            }
        });

        // C. Sort threads: threads with newest message at the top
        updatedThreads.sort((a, b) => {
            const aLast = a.messages && a.messages.length > 0 ? a.messages[a.messages.length - 1] : null;
            const bLast = b.messages && b.messages.length > 0 ? b.messages[b.messages.length - 1] : null;
            const aTime = aLast && aLast.createdAt ? new Date(aLast.createdAt).getTime() : 0;
            const bTime = bLast && bLast.createdAt ? new Date(bLast.createdAt).getTime() : 0;
            return bTime - aTime;
        });

        CHAT_THREADS.length = 0;
        updatedThreads.forEach(t => CHAT_THREADS.push(t));

        saveSessionState();
        updateInboxBadge();
        refreshProfileButtons();

        // Refresh currently active screen
        const activeScreen = document.querySelector('.screen.active');
        if (activeScreen) {
            if (activeScreen.id === 'scr-inbox') {
                renderInbox();
            } else if (activeScreen.id === 'scr-chat' && state.activeChatId) {
                renderChatMessages();
            }
        }
    } catch (e) {
        console.warn('[Chat] syncUserChatAndInterests error:', e);
    }
}

// Backward compatibility alias
const syncUserInterests = syncUserChatAndInterests;

function renderInbox() {
    try {
        if (typeof buildTabbar === 'function') buildTabbar('tabbarInbox', 'inbox');
        const wrap = document.getElementById('inboxContent');
        if (!wrap) return;

        wrap.innerHTML = '';
        if (state.inboxTab === 'requests') {
            const isPeerValid = (pid, email) => {
                const sId = String(pid || '');
                const sEmail = String(email || '').trim().toLowerCase();
                if (typeof isUserPurged === 'function' && (isUserPurged(sId) || isUserPurged(sEmail))) return false;
                const prof = (typeof findProfile === 'function') ? findProfile(sId, sEmail) : null;
                if (prof && (prof.accountStatus === 'deleted' || prof.account_status === 'deleted')) return false;
                if (!prof && Array.isArray(window.PROFILES) && window.PROFILES.length > 0) {
                    const inProfs = window.PROFILES.some(p => p && (
                        (sId && (String(p.id) === sId || String(p.userId) === sId)) ||
                        (sEmail && p.email && p.email.toLowerCase() === sEmail)
                    ));
                    if (!inProfs) return false;
                }
                return true;
            };

            const receivedPeerIds = new Set();
            const receivedPeerEmails = new Set();
            const receivedPeerNames = new Set();

            const received = (INCOMING_REQUESTS || []).filter(r => {
                if (!r) return false;
                const valid = isPeerValid(r.profileId || r.senderId, r.senderEmail);
                if (valid) {
                    const p = Number(r.profileId || r.senderId || 0);
                    const e = (r.senderEmail || '').trim().toLowerCase();
                    const n = (r.senderName || '').trim().toLowerCase();
                    if (p) receivedPeerIds.add(p);
                    if (e && !e.includes('•')) receivedPeerEmails.add(e);
                    if (n) receivedPeerNames.add(n);
                    const prof = (typeof findProfile === 'function') ? findProfile(p, e) : null;
                    if (prof) {
                        if (prof.id) receivedPeerIds.add(Number(prof.id));
                        if (prof.userId) receivedPeerIds.add(Number(prof.userId));
                        if (prof.email && !prof.email.includes('•')) receivedPeerEmails.add(prof.email.toLowerCase().trim());
                        if (prof.name) receivedPeerNames.add(prof.name.toLowerCase().trim());
                    }
                }
                return valid;
            });
            const sent = (OUTGOING_REQUESTS || []).filter(r => {
                if (!r) return false;
                const p = Number(r.profileId || r.receiverId || 0);
                const e = (r.receiverEmail || '').trim().toLowerCase();
                const n = (r.receiverName || '').trim().toLowerCase();
                const prof = (typeof findProfile === 'function') ? findProfile(p, e) : null;
                const profId = prof ? Number(prof.id) : 0;
                const profUserId = prof ? Number(prof.userId) : 0;
                const profEmail = (prof && prof.email && !prof.email.includes('•')) ? prof.email.toLowerCase().trim() : '';
                const profName = (prof && prof.name) ? prof.name.toLowerCase().trim() : '';

                // Prevent duplicate card if this peer is already shown in RECEIVED!
                if ((p && receivedPeerIds.has(p)) ||
                    (profId && receivedPeerIds.has(profId)) ||
                    (profUserId && receivedPeerIds.has(profUserId)) ||
                    (e && !e.includes('•') && receivedPeerEmails.has(e)) ||
                    (profEmail && receivedPeerEmails.has(profEmail)) ||
                    (n && receivedPeerNames.has(n)) ||
                    (profName && receivedPeerNames.has(profName))) {
                    return false;
                }

                // If this outgoing request has been accepted, guarantee r.status is accepted
                const isAccepted = (r.status === 'accepted') ||
                                   (p && typeof interestStatusFor === 'function' && interestStatusFor(p) === 'accepted') ||
                                   (profId && typeof interestStatusFor === 'function' && interestStatusFor(profId) === 'accepted');
                if (isAccepted && r.status !== 'disconnected' && r.status !== 'declined') {
                    r.status = 'accepted';
                }

                return isPeerValid(r.profileId || r.receiverId, r.receiverEmail);
            });
            if (received.length === 0 && sent.length === 0) {
                wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-heart-circle-check"></i><h3>No requests yet</h3><p>Interest requests you send or receive will show up here permanently.</p></div>`;
                return;
            }
            if (received.length) {
                const label = document.createElement('div');
                label.className = 'p-muted';
                label.style.cssText = 'font-weight:800;font-size:11.5px;letter-spacing:.02em;color:var(--primary-dark);margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;';
                label.innerHTML = `<span>RECEIVED (${received.length})</span><span style="font-size:10.5px;color:var(--muted);font-weight:500;">Direct from community members</span>`;
                wrap.appendChild(label);
                received.forEach(r => {
                    const card = requestCard(r, 'received');
                    if (card) wrap.appendChild(card);
                });
            }
            if (sent.length) {
                const label = document.createElement('div');
                label.className = 'p-muted';
                label.style.cssText = 'font-weight:800;font-size:11.5px;letter-spacing:.02em;color:var(--primary-dark);margin:18px 0 10px;display:flex;align-items:center;justify-content:space-between;';
                label.innerHTML = `<span>SENT (${sent.length})</span><span style="font-size:10.5px;color:var(--muted);font-weight:500;">Requests you dispatched</span>`;
                wrap.appendChild(label);
                sent.forEach(r => {
                    const card = requestCard(r, 'sent');
                    if (card) wrap.appendChild(card);
                });
            }
        } else {
            // Strict Gatekeeper: Only show chats that have been ACCEPTED, exclude self-chat, and exclude deleted/purged users
            const activeAcceptedChats = (CHAT_THREADS || []).filter(t => {
                if (!t) return false;
                const tPid = Number(t.profileId || 0);
                const tEmail = (t.peerEmail || '').trim().toLowerCase();
                if (typeof isSelfProfile === 'function' && isSelfProfile(tPid)) return false;
                if (typeof isUserPurged === 'function' && (isUserPurged(tPid) || isUserPurged(tEmail))) return false;

                const peerProf = (typeof findProfile === 'function') ? findProfile(tPid, tEmail) : null;
                if (peerProf && (peerProf.accountStatus === 'deleted' || peerProf.account_status === 'deleted')) return false;

                if (!peerProf && Array.isArray(window.PROFILES) && window.PROFILES.length > 0) {
                    const inProfs = window.PROFILES.some(p => p && (
                        (tPid && (Number(p.id) === tPid || Number(p.userId) === tPid)) ||
                        (tEmail && p.email && p.email.toLowerCase() === tEmail)
                    ));
                    if (!inProfs) return false; // Deleted user ghost thread
                }

                return interestStatusFor(t.profileId) === 'accepted';
            });
            if (activeAcceptedChats.length === 0) {
                wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-comments"></i><h3>No unlocked chats yet</h3><p>Once another member accepts your interest request, safe text messaging unlocks here immediately.</p></div>`;
                return;
            }
            // Sort chats so the conversation with the newest message is always at the top
            activeAcceptedChats.sort((a, b) => {
                const aLast = a.messages && a.messages.length > 0 ? a.messages[a.messages.length - 1] : null;
                const bLast = b.messages && b.messages.length > 0 ? b.messages[b.messages.length - 1] : null;
                const aTime = aLast && aLast.createdAt ? new Date(aLast.createdAt).getTime() : 0;
                const bTime = bLast && bLast.createdAt ? new Date(bLast.createdAt).getTime() : 0;
                return bTime - aTime;
            });
            activeAcceptedChats.forEach(t => {
                const card = chatThreadCard(t);
                if (card) wrap.appendChild(card);
            });
        }
    } catch (err) {
        console.error('[Inbox] Error rendering inbox:', err);
    }
}

function requestCard(r, kind) {
    if (!r) return null;
    const pid = Number(r.profileId || (kind === 'received' ? r.senderId : r.receiverId));
    const reqEmail = (kind === 'received' ? r.senderEmail : r.receiverEmail) || '';
    if (typeof isUserPurged === 'function' && (isUserPurged(pid) || isUserPurged(reqEmail))) return null;

    let p = pid ? findProfile(pid, reqEmail) : null;
    if (p && (p.accountStatus === 'deleted' || p.account_status === 'deleted')) return null;

    if (!p && Array.isArray(window.PROFILES) && window.PROFILES.length > 0) {
        const inProfs = window.PROFILES.some(prof => prof && (
            (pid && (Number(prof.id) === pid || Number(prof.userId) === pid)) ||
            (reqEmail && prof.email && prof.email.toLowerCase() === reqEmail.toLowerCase())
        ));
        if (!inProfs) return null;
    }

    const fallbackAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
    if (!p) {
        p = {
            id: pid || 0,
            name: (kind === 'received' ? r.senderName : r.receiverName) || 'Member',
            img: (kind === 'received' ? r.senderPhoto : r.receiverPhoto) || fallbackAvatar,
            age: (kind === 'received' ? r.senderAge : r.receiverAge) || 24,
            city: (kind === 'received' ? r.senderCity : r.receiverCity) || 'Gujarat',
            community: (kind === 'received' ? r.senderCaste : r.receiverCaste) || 'Community Member'
        };
    }
    const card = document.createElement('div');
    card.className = 'card';
    card.style.cssText = 'display:flex;align-items:center;gap:12px;margin-bottom:10px;cursor:pointer;';

    // Auto-heal status: If this peer connection is accepted anywhere, guarantee r.status is accepted!
    const isPeerAccepted = (r.status === 'accepted') || 
                           (typeof interestStatusFor === 'function' && interestStatusFor(pid) === 'accepted') || 
                           (p && p.id && typeof interestStatusFor === 'function' && interestStatusFor(p.id) === 'accepted') ||
                           (reqEmail && !reqEmail.includes('•') && typeof interestStatusFor === 'function' && interestStatusFor(reqEmail) === 'accepted') ||
                           (typeof findChatThread === 'function' && Boolean(findChatThread(pid)));
    if (isPeerAccepted && r.status !== 'disconnected' && r.status !== 'declined') {
        r.status = 'accepted';
    }

    let actionContent = '';
    const isViewerBoy = state.currentUser && (typeof isBoyGender === 'function' ? isBoyGender(state.currentUser.gender) : (state.currentUser.gender === 'Boy' || state.currentUser.gender === 'boy'));
    const isViewerUnpaidBoy = isViewerBoy && (typeof checkBoyPassStatus === 'function' ? !checkBoyPassStatus(state.currentUser).active : (state.currentUser.paymentStatus !== 'Active' && state.currentUser.paymentStatus !== 'paid'));

    if (kind === 'received') {
        if (r.status === 'accepted') {
            if (isViewerUnpaidBoy) {
                actionContent = `<button class="btn btn-sm" onclick="event.stopPropagation();openPaymentCheckout('chat')" style="background:#FFFBEB;color:#92400E;border:1.2px solid #FCD34D;padding:6px 12px;font-size:11.5px;font-weight:700;flex-shrink:0;border-radius:8px;"><i class="fa-solid fa-lock" style="color:#D97706;"></i> Chat (₹૧૯૯)</button>`;
            } else {
                actionContent = `<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();openChatFor(${pid})" style="padding:6px 12px;font-size:11.5px;flex-shrink:0;"><i class="fa-solid fa-comment-dots"></i> Chat</button>`;
            }
        } else if (r.status === 'declined') {
            actionContent = `<span style="font-size:11px;font-weight:700;color:var(--error);flex-shrink:0;"><i class="fa-solid fa-xmark"></i> Declined</span>`;
        } else if (r.status === 'disconnected') {
            actionContent = `<span style="font-size:11px;font-weight:700;color:var(--muted);flex-shrink:0;"><i class="fa-solid fa-link-slash"></i> Disconnected</span>`;
        } else {
            actionContent = `
                <div style="display:flex;gap:6px;flex-shrink:0;">
                   <button class="icon-btn" style="color:var(--error);" title="Decline request" onclick="event.stopPropagation();declineRequest(${pid})"><i class="fa-solid fa-xmark"></i></button>
                   <button class="icon-btn" style="background:var(--grad-primary);color:#fff;" title="Accept request" onclick="event.stopPropagation();acceptRequest(${pid})"><i class="fa-solid fa-check"></i></button>
                </div>`;
        }
    } else {
        if (r.status === 'accepted') {
            if (isViewerUnpaidBoy) {
                actionContent = `<button class="btn btn-sm" onclick="event.stopPropagation();openPaymentCheckout('chat')" style="background:#FFFBEB;color:#92400E;border:1.2px solid #FCD34D;padding:6px 12px;font-size:11.5px;font-weight:700;flex-shrink:0;border-radius:8px;"><i class="fa-solid fa-lock" style="color:#D97706;"></i> Chat (₹૧૯૯)</button>`;
            } else {
                actionContent = `<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();openChatFor(${pid})" style="padding:6px 12px;font-size:11.5px;flex-shrink:0;"><i class="fa-solid fa-comment-dots"></i> Chat</button>`;
            }
        } else if (r.status === 'declined') {
            actionContent = `<span style="font-size:11px;font-weight:700;color:var(--error);flex-shrink:0;"><i class="fa-solid fa-xmark"></i> Declined</span>`;
        } else if (r.status === 'disconnected') {
            actionContent = `<button class="btn btn-sm btn-gold" onclick="event.stopPropagation();openInterestModal(${pid})" style="padding:6px 12px;font-size:11.5px;flex-shrink:0;"><i class="fa-solid fa-rotate-left"></i> Re-connect</button>`;
        } else {
            actionContent = `<span class="p-muted" style="font-size:11px;font-weight:800;color:var(--pending);flex-shrink:0;"><i class="fa-solid fa-clock"></i> Pending</span>`;
        }
    }

    const cardName = (p && p.name && p.name !== 'Community Match' && p.name !== 'Community Member')
        ? p.name
        : ((kind === 'received' ? r.senderName : r.receiverName) || 'Member');
    const cardImg = (p && p.img && !p.img.includes('default_avatar'))
        ? p.img
        : ((kind === 'received' ? r.senderPhoto : r.receiverPhoto) || fallbackAvatar);

    const rawCardThumb = (typeof getAvatarThumbUrl === 'function') ? getAvatarThumbUrl(cardImg, 120) : cardImg;
    const cardThumb = (typeof sanitizeSafeImageUrl === 'function') ? sanitizeSafeImageUrl(rawCardThumb, fallbackAvatar) : fallbackAvatar;
    const safeAge = escapeHtml(String(p.age || ''));
    const safeDate = escapeHtml(String(r.date || 'Recently'));

    card.innerHTML = `
            <img src="${cardThumb}" onerror="this.onerror=null;this.src='${fallbackAvatar}';" style="width:52px;height:52px;border-radius:14px;object-fit:cover;flex-shrink:0;" loading="lazy" decoding="async" alt="${escapeHtml(cardName)}">
            <div style="flex:1;min-width:0;">
              <div style="font-weight:800;font-size:14px;">${escapeHtml(cardName)}${safeAge ? ', ' + safeAge : ''}</div>
              <div class="p-muted" style="font-size:11.5px;"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(p.village || p.city || 'Gujarat')} · ${escapeHtml(p.community || '')}</div>
              <div class="p-muted" style="font-size:10.5px;margin-top:2px;">${safeDate}</div>
            </div>
            ${actionContent}
            `;
    card.addEventListener('click', () => {
        if (p.id) openProfile(p.id);
    });
    return card;
}

function chatThreadCard(t) {
    if (!t) return null;
    const pid = Number(t.profileId);
    const peerEmail = (t.peerEmail || '').trim().toLowerCase();
    if (typeof isUserPurged === 'function' && (isUserPurged(pid) || isUserPurged(peerEmail))) return null;

    let p = findProfile(pid, peerEmail);
    if (p && (p.accountStatus === 'deleted' || p.account_status === 'deleted')) return null;

    if (!p && Array.isArray(window.PROFILES) && window.PROFILES.length > 0) {
        const inProfs = window.PROFILES.some(prof => prof && (
            (pid && (Number(prof.id) === pid || Number(prof.userId) === pid)) ||
            (peerEmail && prof.email && prof.email.toLowerCase() === peerEmail)
        ));
        if (!inProfs) return null; // Ghost thread for deleted member
    }

    const fallbackAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
    let resolvedName = (p && p.name && p.name !== 'Community Match' && p.name !== 'Community Member')
        ? p.name
        : ((t.name && t.name !== 'Community Match' && t.name !== 'Community Member' && t.name !== 'Member')
            ? t.name
            : '');
    let resolvedImg = (p && p.img && !p.img.includes('default_avatar'))
        ? p.img
        : ((t.img && !t.img.includes('default_avatar')) ? t.img : '');

    if (!resolvedName) {
        const allReqs = [...(INCOMING_REQUESTS || []), ...(OUTGOING_REQUESTS || [])];
        const matchReq = allReqs.find(r => r && (
            Number(r.profileId) === pid || 
            Number(r.senderId) === pid || 
            Number(r.receiverId) === pid || 
            (t.peerEmail && ((r.senderEmail && r.senderEmail.toLowerCase() === t.peerEmail.toLowerCase()) || (r.receiverEmail && r.receiverEmail.toLowerCase() === t.peerEmail.toLowerCase())))
        ));
        if (matchReq) {
            const isSender = (Number(matchReq.senderId) === pid) || (t.peerEmail && matchReq.senderEmail && matchReq.senderEmail.toLowerCase() === t.peerEmail.toLowerCase());
            resolvedName = (isSender ? matchReq.senderName : matchReq.receiverName) || '';
            resolvedImg = resolvedImg || (isSender ? matchReq.senderPhoto : matchReq.receiverPhoto) || '';
        }
    }
    if (!resolvedName && t.peerEmail) {
        const parts = t.peerEmail.split('@')[0].split(/[._-]/).filter(Boolean);
        resolvedName = parts.map(pt => pt.charAt(0).toUpperCase() + pt.slice(1)).join(' ');
    }
    if (!resolvedName || resolvedName === 'Community Match') resolvedName = 'Member';
    if (!resolvedImg) resolvedImg = fallbackAvatar;

    // Sync back into thread
    t.name = resolvedName;
    t.img = resolvedImg;

    const last = t.messages && t.messages.length > 0 ? t.messages[t.messages.length - 1] : null;
    const myId = Number(state.currentUser ? state.currentUser.id : 0);
    const myProfId = Number(state.currentUser && state.currentUser.profileId ? state.currentUser.profileId : 0);
    const myEmail = (state.currentUser && state.currentUser.email ? state.currentUser.email : '').trim().toLowerCase();

    const unreadCount = (t.messages || []).filter(m => {
        if (!m || m.isDeleted) return false;
        if (m.isRead || m.is_read) return false;
        const sId = Number(m.senderId || m.sender_id || 0);
        const sEmail = (m.senderEmail || m.sender_email || '').trim().toLowerCase();
        // Never count messages sent by current user
        if (sId && (sId === myId || sId === myProfId)) return false;
        if (myEmail && sEmail && sEmail === myEmail) return false;
        return m.from === 'them' || (m.from !== 'me' && sId !== myId);
    }).length;

    const card = document.createElement('div');
    card.className = 'card';
    card.style.cssText = 'display:flex;align-items:center;gap:12px;margin-bottom:10px;cursor:pointer;position:relative;';

    let metaSnippet = 'Say hello 👋';
    if (last) {
        const prefix = last.from === 'me' ? 'You: ' : '';
        metaSnippet = prefix + escapeHtml(last.text || '');
    }

    let unreadBadgeHtml = '';
    if (unreadCount > 0) {
        unreadBadgeHtml = `<span class="chat-thread-unread-pill">${unreadCount > 99 ? '99+' : unreadCount}</span>`;
    }

    const rawThumb = (typeof getAvatarThumbUrl === 'function') ? getAvatarThumbUrl(resolvedImg, 120) : resolvedImg;
    const resolvedThumb = (typeof sanitizeSafeImageUrl === 'function') ? sanitizeSafeImageUrl(rawThumb, fallbackAvatar) : fallbackAvatar;
    const safeLastTime = (last && last.time) ? escapeHtml(String(last.time)) : '';

    card.innerHTML = `
            <div style="position:relative;flex-shrink:0;">
                <img src="${resolvedThumb}" onerror="this.onerror=null;this.src='${fallbackAvatar}';" style="width:52px;height:52px;border-radius:14px;object-fit:cover;display:block;" loading="lazy" decoding="async" alt="${escapeHtml(resolvedName)}">
                ${unreadCount > 0 ? '<span style="position:absolute;top:-3px;right:-3px;width:11px;height:11px;border-radius:50%;background:linear-gradient(135deg,#e63946,#d90429);border:2px solid #fff;"></span>' : ''}
            </div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
                <span style="font-weight:800;font-size:14px;color:var(--text);">${escapeHtml(resolvedName)}</span>
                <span class="p-muted" style="font-size:11px;font-weight:600;">${safeLastTime}</span>
              </div>
              <div class="p-muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${unreadCount > 0 ? 'font-weight:700;color:var(--primary);' : ''}">
                ${metaSnippet}
              </div>
            </div>
            ${unreadBadgeHtml}
            <i class="fa-solid fa-chevron-right chev" style="color:var(--text-faint);font-size:12px;margin-left:4px;"></i>`;
    card.addEventListener('click', () => openChatFor(pid));
    return card;
}

async function acceptRequest(profileId) {
    const pid = Number(profileId);

    // Unpaid Boy Gatekeeper: incoming interest accept is locked until ₹199 pass is active
    const isViewerBoy = state.currentUser && (typeof isBoyGender === 'function' ? isBoyGender(state.currentUser.gender) : (state.currentUser.gender === 'Boy' || state.currentUser.gender === 'boy'));
    const isViewerUnpaidBoy = isViewerBoy && (typeof checkBoyPassStatus === 'function' ? !checkBoyPassStatus(state.currentUser).active : (state.currentUser.paymentStatus !== 'Active' && state.currentUser.paymentStatus !== 'paid'));
    if (isViewerUnpaidBoy) {
        if (typeof openPaymentModal === 'function') openPaymentModal('accept');
        else if (typeof openModal === 'function') openModal('modalPaywall');
        if (typeof showToast === 'function') showToast('🔒 રિક્વેસ્ટ સ્વીકારવા અને દીકરી સાથે ચેટ કરવા માટે ₹૧૯૯ પાસ જરૂરી છે.');
        return;
    }

    const r = INCOMING_REQUESTS.find(x => Number(x.profileId) === pid || Number(x.senderId) === pid);
    if (!r || r.status === 'accepted') {
        if (!r) showToast('No pending request found for this member.');
        return;
    }
    r.status = 'accepted';
    
    // Also update matching outgoing request if bidirectional record exists
    if (Array.isArray(window.OUTGOING_REQUESTS)) {
        window.OUTGOING_REQUESTS.forEach(o => {
            if (o && (Number(o.profileId) === pid || Number(o.receiverId) === pid || (r.senderEmail && o.receiverEmail && o.receiverEmail.toLowerCase() === r.senderEmail.toLowerCase()))) {
                o.status = 'accepted';
            }
        });
    }
    if (Array.isArray(OUTGOING_REQUESTS)) {
        OUTGOING_REQUESTS.forEach(o => {
            if (o && (Number(o.profileId) === pid || Number(o.receiverId) === pid || (r.senderEmail && o.receiverEmail && o.receiverEmail.toLowerCase() === r.senderEmail.toLowerCase()))) {
                o.status = 'accepted';
            }
        });
    }

    const p = findProfile(pid, r ? r.senderEmail : '');
    const peerName = (p && p.name && p.name !== 'Community Match' && p.name !== 'Community Member')
        ? p.name
        : ((r && r.senderName) || 'Member');
    const peerImg = (p && p.img && !p.img.includes('default_avatar'))
        ? p.img
        : ((r && r.senderPhoto) || '');

    // Resolve clean unmasked sender email (never masked with bullets)
    const realSenderEmail = (r && r.senderEmail && !r.senderEmail.includes('•'))
        ? r.senderEmail.trim().toLowerCase()
        : ((p && p.rawEmail && !p.rawEmail.includes('•'))
            ? p.rawEmail.trim().toLowerCase()
            : ((p && p.email && !p.email.includes('•')) ? p.email.trim().toLowerCase() : ''));

    const peerEmail = realSenderEmail || (p && p.email && !p.email.includes('•') ? p.email : '') || (r && r.senderEmail && !r.senderEmail.includes('•') ? r.senderEmail : '') || '';

    let thread = CHAT_THREADS.find(t => Number(t.profileId) === pid || (peerEmail && t.peerEmail && t.peerEmail.toLowerCase() === peerEmail.toLowerCase()));
    if (!thread) {
        thread = { profileId: pid, peerEmail, name: peerName, img: peerImg, messages: [] };
        CHAT_THREADS.push(thread);
    } else {
        if (!thread.name || thread.name === 'Community Match' || thread.name === 'Member') thread.name = peerName;
        if (!thread.img || thread.img.includes('default_avatar')) thread.img = peerImg;
        if (!thread.peerEmail && peerEmail) thread.peerEmail = peerEmail;
    }

    showToast(`Matched with ${peerName}! Safe text chat unlocked 🎉`);
    saveSessionState();
    renderInbox();
    updateInboxBadge();
    refreshProfileButtons();
    if (typeof window.refreshProfileContactState === 'function') {
        window.refreshProfileContactState(pid);
    }

    // Persist to Supabase and send congratulatory email to sender
    const updateStatusFn = (typeof supabaseUpdateInterestStatus === 'function')
        ? supabaseUpdateInterestStatus
        : ((typeof window !== 'undefined' && typeof window.supabaseUpdateInterestStatus === 'function') ? window.supabaseUpdateInterestStatus : null);

    if (updateStatusFn) {
        const cleanMyId = Number(String(state.currentUser?.id || state.currentUser?.profileId || 0).replace(/\D/g, '')) || 0;
        const interestId = (r && r.id && !r.id.includes('usr_')) ? r.id : (r?.id ? r.id.replace(/usr_/g, '') : (cleanMyId ? `int_${pid}_${cleanMyId}` : ''));
        try {
            const receiverObj = resolveFullUserProfile(state.currentUser);
            const senderObj = {
                ...(p || {}),
                id: pid,
                name: peerName,
                email: realSenderEmail,
                rawEmail: realSenderEmail,
                photo: peerImg,
                img: peerImg
            };
            await updateStatusFn(interestId, 'accepted', senderObj, receiverObj).catch(e => {
                console.warn('[Interest] Background accept sync note:', e);
            });
        } catch (e) {
            console.warn('[Interest] Update status error:', e);
        }
    }
}

async function declineRequest(profileId) {
    const pid = Number(profileId);

    // Unpaid Boy Gatekeeper: incoming interest response is locked until ₹199 pass is active
    const isViewerBoy = state.currentUser && (typeof isBoyGender === 'function' ? isBoyGender(state.currentUser.gender) : (state.currentUser.gender === 'Boy' || state.currentUser.gender === 'boy'));
    const isViewerUnpaidBoy = isViewerBoy && (typeof checkBoyPassStatus === 'function' ? !checkBoyPassStatus(state.currentUser).active : (state.currentUser.paymentStatus !== 'Active' && state.currentUser.paymentStatus !== 'paid'));
    if (isViewerUnpaidBoy) {
        if (typeof openPaymentModal === 'function') openPaymentModal('decline');
        else if (typeof openModal === 'function') openModal('modalPaywall');
        if (typeof showToast === 'function') showToast('🔒 રિક્વેસ્ટ મેનેજ કરવા માટે ₹૧૯૯ પાસ જરૂરી છે.');
        return;
    }

    const r = INCOMING_REQUESTS.find(x => Number(x.profileId) === pid || Number(x.senderId) === pid);
    if (!r || r.status === 'declined') {
        if (!r) showToast('No pending request found for this member.');
        return;
    }
    r.status = 'declined';
    const p = findProfile(pid, r ? r.senderEmail : '');
    const peerName = (p && p.name && p.name !== 'Community Match' && p.name !== 'Community Member')
        ? p.name
        : ((r && r.senderName) || 'Member');
    const realSenderEmail = (r && r.senderEmail && !r.senderEmail.includes('•'))
        ? r.senderEmail.trim().toLowerCase()
        : ((p && p.rawEmail && !p.rawEmail.includes('•'))
            ? p.rawEmail.trim().toLowerCase()
            : ((p && p.email && !p.email.includes('•')) ? p.email.trim().toLowerCase() : ''));

    showToast('Request declined');
    saveSessionState();
    renderInbox();
    updateInboxBadge();
    refreshProfileButtons();

    // Persist to Supabase and send polite notification to sender
    const updateStatusFn = (typeof supabaseUpdateInterestStatus === 'function')
        ? supabaseUpdateInterestStatus
        : ((typeof window !== 'undefined' && typeof window.supabaseUpdateInterestStatus === 'function') ? window.supabaseUpdateInterestStatus : null);

    if (updateStatusFn) {
        const cleanMyId = Number(String(state.currentUser?.id || state.currentUser?.profileId || 0).replace(/\D/g, '')) || 0;
        const interestId = (r && r.id && !r.id.includes('usr_')) ? r.id : (r?.id ? r.id.replace(/usr_/g, '') : (cleanMyId ? `int_${pid}_${cleanMyId}` : ''));
        try {
            const receiverObj = resolveFullUserProfile(state.currentUser);
            const senderObj = {
                ...(p || {}),
                id: pid,
                name: peerName,
                email: realSenderEmail,
                rawEmail: realSenderEmail
            };
            await updateStatusFn(interestId, 'declined', senderObj, receiverObj).catch(e => {
                console.warn('[Interest] Background decline sync note:', e);
            });
        } catch (e) {
            console.warn('[Interest] Update status error:', e);
        }
    }
}

/* ============================================================ STRICT TEXT-ONLY CHAT (WHATSAPP ARCHITECTURE) ============================================================ */
function scrollChatToBottom(smooth = false) {
    const wrap = document.getElementById('chatMessagesWrap') || document.getElementById('chatMessages');
    if (wrap) {
        if (smooth) {
            wrap.scrollTo({ top: wrap.scrollHeight, behavior: 'smooth' });
        } else {
            wrap.scrollTop = wrap.scrollHeight;
        }
    }
    const list = document.getElementById('chatMessages');
    if (list && list !== wrap) {
        list.scrollTop = list.scrollHeight;
    }
}

let editingMessageId = null;
let pendingDeleteMsgId = null;

function openChatFor(profileId) {
    if (!state.currentUser || !state.currentUser.email) {
        if (typeof go === 'function') go('scr-welcome', true);
        return;
    }

    const pid = Number(profileId);
    let thread = findChatThread(pid);
    const knownEmail = thread ? thread.peerEmail : '';
    const p = findProfile(pid, knownEmail);
    const myEmail = (state.currentUser.email || '').trim().toLowerCase();

    // 1. Instantly block and purge if peer is deleted or purged
    if (typeof isUserPurged === 'function' && (isUserPurged(pid) || isUserPurged(knownEmail))) {
        if (typeof showToast === 'function') showToast('આ સભ્યનું એકાઉન્ટ ડિલીટ થઈ ગયું છે. (This profile is no longer available.)');
        if (typeof purgeDeletedUserFromAllChatsAndInterests === 'function') {
            purgeDeletedUserFromAllChatsAndInterests(pid, knownEmail);
        }
        return;
    }
    if (!p || p.accountStatus === 'deleted' || p.account_status === 'deleted') {
        if (typeof showToast === 'function') showToast('આ સભ્યનું એકાઉન્ટ ડિલીટ થઈ ગયું છે. (This profile is no longer available.)');
        if (typeof purgeDeletedUserFromAllChatsAndInterests === 'function') {
            purgeDeletedUserFromAllChatsAndInterests(pid, knownEmail);
        }
        return;
    }

    if (!state.profileComplete) {
        if (typeof openModal === 'function') openModal('modalCompleteProfile');
        return;
    }

    const isViewerBoy = state.currentUser && (typeof isBoyGender === 'function' ? isBoyGender(state.currentUser.gender) : (state.currentUser.gender === 'Boy' || state.currentUser.gender === 'boy'));
    const isViewerUnpaidBoy = isViewerBoy && (typeof checkBoyPassStatus === 'function' ? !checkBoyPassStatus(state.currentUser).active : (state.currentUser.paymentStatus !== 'Active' && state.currentUser.paymentStatus !== 'paid'));
    if (isViewerUnpaidBoy) {
        if (typeof openPaymentModal === 'function') openPaymentModal('chat');
        else if (typeof openModal === 'function') openModal('modalPaywall');
        if (typeof showToast === 'function') showToast('🔒 દીકરીઓ સાથે ચેટ કરવા માટે ₹૧૯૯ પાસ જરૂરી છે.');
        return;
    }

    if (typeof isSelfProfile === 'function' && isSelfProfile(pid)) {
        if (typeof showToast === 'function') showToast('You cannot chat with yourself');
        return;
    }

    // Strict Gatekeeper: verify that interest between currentUser and profileId is ACCEPTED
    let status = interestStatusFor(pid);
    if (!status && thread && (!thread.status || thread.status === 'accepted')) {
        status = 'accepted';
    }
    if (status !== 'accepted') {
        if (status === 'pending') {
            showToast(`🔒 Chat is locked. Messaging unlocks as soon as ${p ? p.name : 'member'} accepts your interest request.`);
        } else if (status === 'declined') {
            showToast(`🔒 Chat unavailable. This interest request was declined.`);
        } else if (status === 'disconnected') {
            showToast(`🔒 Chat is locked. Connection has ended. Send a re-connect request if you wish to talk again.`);
        } else {
            showToast(`🔒 Chat is locked. Please send an interest request first — chat unlocks once accepted.`);
            if (p && typeof openInterestModal === 'function') {
                openInterestModal(pid);
            }
        }
        return;
    }

    if (!thread) { 
        thread = { profileId: pid, peerEmail: (p && p.email) || '', name: (p && p.name) || '', img: (p && p.img) || '', messages: [] }; 
        CHAT_THREADS.push(thread); 
    }

    const peerEmail = (p && p.email && !p.email.includes('•')) ? p.email.trim().toLowerCase() : ((thread && thread.peerEmail) ? thread.peerEmail.trim().toLowerCase() : '');
    const fallbackAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
    let peerName = (p && p.name && p.name !== 'Community Match' && p.name !== 'Community Member' && p.name !== 'Member')
        ? p.name
        : ((thread && thread.name && thread.name !== 'Community Match' && thread.name !== 'Community Member' && thread.name !== 'Member')
            ? thread.name
            : '');

    if (!peerName) {
        const allReqs = [...(INCOMING_REQUESTS || []), ...(OUTGOING_REQUESTS || [])];
        const matchReq = allReqs.find(r => r && (
            Number(r.profileId) === pid || 
            Number(r.senderId) === pid || 
            Number(r.receiverId) === pid ||
            (peerEmail && ((r.senderEmail && r.senderEmail.toLowerCase() === peerEmail.toLowerCase()) || (r.receiverEmail && r.receiverEmail.toLowerCase() === peerEmail.toLowerCase())))
        ));
        if (matchReq) {
            const isSender = (Number(matchReq.senderId) === pid) || (peerEmail && matchReq.senderEmail && matchReq.senderEmail.toLowerCase() === peerEmail.toLowerCase());
            peerName = (isSender ? matchReq.senderName : matchReq.receiverName) || '';
        }
    }
    if (!peerName && peerEmail) {
        const parts = peerEmail.split('@')[0].split(/[._-]/).filter(Boolean);
        peerName = parts.map(pt => pt.charAt(0).toUpperCase() + pt.slice(1)).join(' ');
    }
    if (!peerName || peerName === 'Community Match') peerName = 'Member';

    let peerImg = (p && p.img && !p.img.includes('default_avatar')) ? p.img : ((thread && thread.img && !thread.img.includes('default_avatar')) ? thread.img : '');
    if (!peerImg) peerImg = fallbackAvatar;

    thread.name = peerName;
    thread.img = peerImg;
    if (peerEmail) thread.peerEmail = peerEmail;

    state.activeChatId = pid;
    cancelChatEdit();
    closeAllChatActions();

    // Mark all incoming messages in this thread as read immediately
    let hadUnread = false;
    const readMsgIds = [];
    if (thread && Array.isArray(thread.messages)) {
        thread.messages.forEach(m => {
            if (m.from === 'them') {
                if (!m.isRead || !m.is_read) {
                    hadUnread = true;
                    if (m.id) readMsgIds.push(String(m.id));
                }
                m.isRead = true;
                m.is_read = true;
            }
        });
    }
    if (hadUnread) {
        updateInboxBadge();
    }
    if (readMsgIds.length > 0 && state.currentUser && state.currentUser.id) {
        markMessagesSeenLocally(state.currentUser.id, readMsgIds);
    }
    saveSessionState();

    if (typeof supabaseMarkMessagesAsRead === 'function' && state.currentUser && state.currentUser.id) {
        supabaseMarkMessagesAsRead(state.currentUser.id, pid, myEmail, peerEmail, readMsgIds).catch(e => console.warn('[Chat] Mark read note:', e));
    }

    const aEl = document.getElementById('chatAvatar');
    const nEl = document.getElementById('chatName');
    if (aEl) {
        aEl.src = (typeof getAvatarThumbUrl === 'function') ? getAvatarThumbUrl(peerImg, 120) : peerImg;
        aEl.onerror = function() { this.src = fallbackAvatar; };
    }
    if (nEl) nEl.textContent = peerName;
    updateChatOnlineStatus(pid);
    renderChatMessages();
    const inp = document.getElementById('chatInput');
    if (inp) {
        inp.value = '';
        autoResizeChatInput(inp);
    }
    go('scr-chat');
    setTimeout(() => scrollChatToBottom(false), 60);
    setTimeout(() => scrollChatToBottom(false), 240);

    // Asynchronously pull latest live messages from Supabase with Smart Merge
    if (typeof supabaseFetchChatMessages === 'function' && state.currentUser && state.currentUser.id) {
        const myProfId = (state.currentUser && state.currentUser.profileId) ? Number(state.currentUser.profileId) : 0;
        supabaseFetchChatMessages(state.currentUser.id, pid, myEmail, peerEmail).then(dbMsgs => {
            if (Array.isArray(dbMsgs)) {
                // Filter out messages that were cleared or deleted for this user
                const validDbMsgs = dbMsgs.filter(m => {
                    if (typeof isUserInDeletedList === 'function' && isUserInDeletedList(m.deletedForUsers || m.deleted_for_users, state.currentUser.id, myEmail, myProfId)) return false;
                    if (typeof isChatClearedForUser === 'function' && isChatClearedForUser(state.currentUser.id, pid, myEmail, peerEmail, m.createdAt)) return false;
                    return true;
                });

                const newlyReadDbIds = [];
                validDbMsgs.forEach(m => {
                    if (m.from === 'them') {
                        if (!m.isRead || !m.is_read) {
                            if (m.id) newlyReadDbIds.push(String(m.id));
                        }
                        m.isRead = true;
                        m.is_read = true;
                    }
                });
                if (newlyReadDbIds.length > 0 && state.currentUser && state.currentUser.id) {
                    markMessagesSeenLocally(state.currentUser.id, newlyReadDbIds);
                }

                // Prune any deleted or cleared messages from thread.messages in memory too
                thread.messages = (thread.messages || []).filter(m => {
                    if (typeof isUserInDeletedList === 'function' && isUserInDeletedList(m.deletedForUsers || m.deleted_for_users, state.currentUser.id, myEmail, myProfId)) return false;
                    if (typeof isChatClearedForUser === 'function' && isChatClearedForUser(state.currentUser.id, pid, myEmail, peerEmail, m.createdAt)) return false;
                    return true;
                });

                // SMART MERGE: Deduplicate by id
                const msgMap = new Map();
                thread.messages.forEach(m => {
                    if (m && m.id) msgMap.set(m.id, m);
                });
                validDbMsgs.forEach(m => {
                    if (m && m.id) {
                        const existing = msgMap.get(m.id);
                        if (existing) {
                            msgMap.set(m.id, { ...existing, ...m });
                        } else {
                            msgMap.set(m.id, m);
                        }
                    }
                });
                thread.messages = Array.from(msgMap.values()).sort((a, b) => {
                    const tA = new Date(a.createdAt || 0).getTime();
                    const tB = new Date(b.createdAt || 0).getTime();
                    return tA - tB;
                });

                saveSessionState();
                updateInboxBadge();
                renderChatMessages();
                if (typeof supabaseMarkMessagesAsRead === 'function') {
                    supabaseMarkMessagesAsRead(state.currentUser.id, pid, myEmail, peerEmail, newlyReadDbIds).catch(() => {});
                }
            }
        }).catch(e => console.warn('[Chat] Supabase messages fetch note:', e));
    }
}

function renderChatMessages() {
    const thread = findChatThread(state.activeChatId);
    const wrap = document.getElementById('chatMessages');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!thread || thread.messages.length === 0) {
        wrap.innerHTML = `
            <div class="chat-empty-state">
                <div class="chat-empty-icon"><i class="fa-solid fa-comments"></i></div>
                <h3>Safe Matrimonial Chat</h3>
                <p>Say hello and start a polite conversation. Strictly text-only messaging with end-to-end privacy.</p>
            </div>`;
        return;
    }

    // Defensive read-check: ensure all rendered incoming messages in active chat are marked read
    let unreadIncomingFound = false;
    const incomingUnreadIds = [];
    thread.messages.forEach(m => {
        if (m && m.from === 'them' && (!m.isRead || !m.is_read)) {
            m.isRead = true;
            m.is_read = true;
            unreadIncomingFound = true;
            if (m.id) incomingUnreadIds.push(String(m.id));
        }
    });
    if (unreadIncomingFound) {
        if (incomingUnreadIds.length > 0 && state.currentUser && state.currentUser.id) {
            markMessagesSeenLocally(state.currentUser.id, incomingUnreadIds);
        }
        updateInboxBadge();
        saveSessionState();
        if (typeof supabaseMarkMessagesAsRead === 'function' && state.currentUser && state.currentUser.id) {
            const peerEmail = thread.peerEmail || '';
            const myEmail = (state.currentUser && state.currentUser.email) || '';
            supabaseMarkMessagesAsRead(state.currentUser.id, state.activeChatId, myEmail, peerEmail, incomingUnreadIds).catch(() => {});
        }
    }
    thread.messages.forEach(m => {
        if (!m.id) {
            m.id = 'msg_' + Math.random().toString(36).substring(2, 9);
        }
        const safeDomMsgId = String(m.id).replace(/[^a-zA-Z0-9_-]/g, '_');
        const safeMsgIdAttr = escapeHtml(String(m.id));
        const safeMsgTime = escapeHtml(String(m.time || ''));
        const isMe = m.from === 'me';
        const isDeleted = !!(m.isDeleted || m.is_deleted);
        const isEditingThis = editingMessageId === m.id;
        const row = document.createElement('div');
        row.className = `chat-msg-row ${isMe ? 'msg-me' : 'msg-them'}`;
        row.id = `msgRow-${safeDomMsgId}`;

        if (isDeleted) {
            // WhatsApp-style Deleted Message Bubble
            const deletedText = isMe ? '<i class="fa-solid fa-ban" style="font-size:12px;opacity:0.75;"></i> You deleted this message' : '<i class="fa-solid fa-ban" style="font-size:12px;opacity:0.75;"></i> This message was deleted';
            if (isMe) {
                row.innerHTML = `
                    <div class="chat-msg-actions-popup" id="actions-${safeDomMsgId}">
                        <button type="button" class="chat-bubble-action-btn btn-delete" data-msgid="${safeMsgIdAttr}" onclick="promptDeleteChatMessage(this.dataset.msgid, event)" title="Delete for me">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                    <div class="chat-bubble bubble-me is-deleted" data-msgid="${safeMsgIdAttr}" onclick="toggleChatMessageActions(this.dataset.msgid, event)" title="Deleted message">
                        <div class="chat-bubble-text chat-deleted-text">${deletedText}</div>
                        <div class="chat-bubble-meta">
                            <span class="chat-bubble-time">${safeMsgTime}</span>
                        </div>
                    </div>`;
            } else {
                row.innerHTML = `
                    <div class="chat-bubble bubble-them is-deleted" data-msgid="${safeMsgIdAttr}" onclick="toggleChatMessageActions(this.dataset.msgid, event)" title="Deleted message">
                        <div class="chat-bubble-text chat-deleted-text">${deletedText}</div>
                        <div class="chat-bubble-meta">
                            <span class="chat-bubble-time">${safeMsgTime}</span>
                        </div>
                    </div>
                    <div class="chat-msg-actions-popup" id="actions-${safeDomMsgId}">
                        <button type="button" class="chat-bubble-action-btn btn-delete" data-msgid="${safeMsgIdAttr}" onclick="promptDeleteChatMessage(this.dataset.msgid, event)" title="Delete for me">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>`;
            }
        } else if (isMe) {
            const isRead = !!(m.isRead || m.is_read);
            const checkIconHtml = isRead
                ? `<i class="fa-solid fa-check-double chat-bubble-check is-read" style="color:#38bdf8;font-size:11px;" title="Read"></i>`
                : `<i class="fa-solid fa-check-double chat-bubble-check" style="color:rgba(255,255,255,0.7);font-size:11px;" title="Delivered"></i>`;

            row.innerHTML = `
                <div class="chat-msg-actions-popup" id="actions-${safeDomMsgId}">
                    <button type="button" class="chat-bubble-action-btn btn-edit" data-msgid="${safeMsgIdAttr}" onclick="startEditChatMessage(this.dataset.msgid, event)" title="Edit Message">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button type="button" class="chat-bubble-action-btn btn-delete" data-msgid="${safeMsgIdAttr}" onclick="promptDeleteChatMessage(this.dataset.msgid, event)" title="Delete Message">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <div class="chat-bubble bubble-me ${isEditingThis ? 'is-editing' : ''}" data-msgid="${safeMsgIdAttr}" onclick="toggleChatMessageActions(this.dataset.msgid, event)" title="Click to edit or delete">
                    <div class="chat-bubble-text">${escapeHtml(m.text || '')}</div>
                    <div class="chat-bubble-meta">
                        ${m.edited ? '<span class="chat-bubble-edited"><i class="fa-solid fa-pen-nib" style="font-size:9px;margin-right:2px;"></i>Edited</span>' : ''}
                        <span class="chat-bubble-time">${safeMsgTime}</span>
                        ${checkIconHtml}
                    </div>
                </div>`;
        } else {
            row.innerHTML = `
                <div class="chat-bubble bubble-them" data-msgid="${safeMsgIdAttr}" onclick="toggleChatMessageActions(this.dataset.msgid, event)" title="Click for options">
                    <div class="chat-bubble-text">${escapeHtml(m.text || '')}</div>
                    <div class="chat-bubble-meta">
                        ${m.edited ? '<span class="chat-bubble-edited"><i class="fa-solid fa-pen-nib" style="font-size:9px;margin-right:2px;"></i>Edited</span>' : ''}
                        <span class="chat-bubble-time">${safeMsgTime}</span>
                    </div>
                </div>
                <div class="chat-msg-actions-popup" id="actions-${safeDomMsgId}">
                    <button type="button" class="chat-bubble-action-btn btn-delete" data-msgid="${safeMsgIdAttr}" onclick="promptDeleteChatMessage(this.dataset.msgid, event)" title="Delete Message">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>`;
        }
        wrap.appendChild(row);
    });
    scrollChatToBottom(false);
}

function toggleChatMessageActions(msgId, event) {
    if (event) event.stopPropagation();
    const targetRow = document.getElementById(`msgRow-${msgId}`);
    if (!targetRow) return;
    const isAlreadyOpen = targetRow.classList.contains('show-actions');
    closeAllChatActions();
    if (!isAlreadyOpen) {
        targetRow.classList.add('show-actions');
    }
}

function closeAllChatActions() {
    document.querySelectorAll('.chat-msg-row.show-actions').forEach(el => {
        el.classList.remove('show-actions');
    });
}

// Global click listener to close chat actions popups when clicking elsewhere
document.addEventListener('click', (e) => {
    if (!e.target.closest('.chat-msg-row') && !e.target.closest('.chat-msg-actions-popup')) {
        closeAllChatActions();
    }
});

function promptDeleteChatMessage(msgId, event) {
    if (event) event.stopPropagation();
    closeAllChatActions();
    pendingDeleteMsgId = msgId;

    const thread = findChatThread(state.activeChatId);
    const msg = thread && thread.messages ? thread.messages.find(m => m.id === msgId) : null;

    const titleEl = document.getElementById('delModalTitle');
    const descEl = document.getElementById('delModalDesc');
    const btnEveryone = document.getElementById('btnDelEveryone');
    const btnForMe = document.getElementById('btnDelForMe');

    if (msg && msg.from === 'me' && !msg.isDeleted && !msg.is_deleted) {
        // User's own active message: WhatsApp options (Delete for everyone OR Delete for me)
        if (titleEl) titleEl.textContent = 'Delete message?';
        if (descEl) descEl.textContent = 'Choose whether to delete this message for everyone or only for yourself.';
        if (btnEveryone) btnEveryone.style.display = 'inline-flex';
        if (btnForMe) btnForMe.style.display = 'inline-flex';
    } else {
        // Friend's message OR already deleted placeholder: ONLY Delete for Me
        if (titleEl) titleEl.textContent = 'Delete message?';
        if (descEl) descEl.textContent = 'This message will be removed from your chat. The other member will still be able to see it.';
        if (btnEveryone) btnEveryone.style.display = 'none';
        if (btnForMe) btnForMe.style.display = 'inline-flex';
    }
    openModal('modalDeleteChatMsg');
}

function confirmDeleteChatMessage(mode = 'everyone') {
    if (!pendingDeleteMsgId) {
        closeModal('modalDeleteChatMsg');
        return;
    }
    const thread = findChatThread(state.activeChatId);
    if (!thread || !Array.isArray(thread.messages)) {
        closeModal('modalDeleteChatMsg');
        return;
    }

    if (editingMessageId === pendingDeleteMsgId) {
        cancelChatEdit();
    }

    const msg = thread.messages.find(m => m.id === pendingDeleteMsgId);

    if (mode === 'everyone' && msg && msg.from === 'me') {
        // 1. WhatsApp Delete for Everyone
        msg.isDeleted = true;
        msg.is_deleted = true;
        msg.text = 'This message was deleted';
        msg.edited = false;
        saveSessionState();
        renderChatMessages();
        showToast('Message deleted for everyone');
        if (typeof supabaseDeleteChatMessageForEveryone === 'function') {
            supabaseDeleteChatMessageForEveryone(pendingDeleteMsgId).catch(e => console.warn('[Chat] Delete for everyone error:', e));
        }
    } else {
        // 2. Delete for Me
        thread.messages = thread.messages.filter(m => m.id !== pendingDeleteMsgId);
        saveSessionState();
        renderChatMessages();
        showToast('Message deleted for you');
        if (typeof supabaseDeleteChatMessageForMe === 'function' && state.currentUser && state.currentUser.id) {
            supabaseDeleteChatMessageForMe(pendingDeleteMsgId, state.currentUser.id, state.currentUser.email).catch(e => console.warn('[Chat] Delete for me error:', e));
        }
    }

    pendingDeleteMsgId = null;
    closeModal('modalDeleteChatMsg');
}

function promptClearChatHistory() {
    const thread = CHAT_THREADS.find(t => String(t.profileId) === String(state.activeChatId) || Number(t.profileId) === Number(state.activeChatId));
    if (!thread || !thread.messages || thread.messages.length === 0) {
        showToast('Chat is already empty');
        return;
    }
    openModal('modalClearChat');
}

async function confirmClearChatHistory() {
    const activeId = state.activeChatId;
    const thread = CHAT_THREADS.find(t => String(t.profileId) === String(activeId) || Number(t.profileId) === Number(activeId));
    if (thread) {
        if (editingMessageId) cancelChatEdit();

        // 1. Gather all message IDs and any peer sender/receiver IDs & emails from current thread
        const msgIdsToClear = (thread.messages || []).map(m => m.id).filter(Boolean);
        const extraPeerIds = [];
        const extraPeerEmails = [];
        const myIdStr = String(state.currentUser?.id || '');
        const myProfIdStr = String(state.currentUser?.profileId || '');
        const myEm = (state.currentUser?.email || '').trim().toLowerCase();

        (thread.messages || []).forEach(m => {
            if (m.senderId && String(m.senderId) !== myIdStr && String(m.senderId) !== myProfIdStr) {
                extraPeerIds.push(m.senderId);
            }
            if (m.receiverId && String(m.receiverId) !== myIdStr && String(m.receiverId) !== myProfIdStr) {
                extraPeerIds.push(m.receiverId);
            }
            if (m.senderEmail && m.senderEmail.trim().toLowerCase() !== myEm && !m.senderEmail.includes('•')) {
                extraPeerEmails.push(m.senderEmail.trim().toLowerCase());
            }
            if (m.receiverEmail && m.receiverEmail.trim().toLowerCase() !== myEm && !m.receiverEmail.includes('•')) {
                extraPeerEmails.push(m.receiverEmail.trim().toLowerCase());
            }
        });

        // 2. Clear locally immediately for snappy UI
        thread.messages = [];
        saveSessionState();
        renderChatMessages();
        updateInboxBadge();
        showToast('Chat history cleared');

        // 3. Register cleared timestamp
        const myId = state.currentUser ? (state.currentUser.id || state.currentUser.profileId) : '';
        const peer = (typeof findProfile === 'function') ? findProfile(activeId) : null;
        let peerEmail = peer ? (peer.rawEmail || peer.email || '') : (thread.peerEmail || '');
        if (peerEmail && peerEmail.includes('•')) peerEmail = '';

        if (typeof registerClearedChat === 'function') {
            registerClearedChat(myId, activeId, myEm, peerEmail);
            if (state.currentUser && state.currentUser.profileId) {
                registerClearedChat(state.currentUser.profileId, activeId, myEm, peerEmail);
            }
        }

        // 4. Persist to Supabase Database
        if (typeof supabaseClearUserChat === 'function' && state.currentUser && state.currentUser.id && activeId) {
            supabaseClearUserChat(state.currentUser.id, activeId, state.currentUser.email, peerEmail, {
                knownMsgIds: msgIdsToClear,
                extraPeerIds: extraPeerIds,
                extraPeerEmails: extraPeerEmails,
                myProfId: state.currentUser.profileId
            }).catch(e => console.warn('[Chat] Clear chat error:', e));
        }
    }
    closeModal('modalClearChat');
}

let pendingDisconnectPid = null;

function promptDisconnectConnection(targetPid) {
    const pid = targetPid !== undefined ? targetPid : state.activeChatId;
    if (!pid) return;

    // Security Gatekeeper: Only permit disconnect prompt if connection is currently accepted
    const status = (typeof interestStatusFor === 'function') ? interestStatusFor(pid) : null;
    if (status !== 'accepted') {
        showToast('You are not currently connected with this member.');
        return;
    }

    pendingDisconnectPid = pid;
    if (typeof window !== 'undefined') window.pendingDisconnectPid = pid;

    const p = (typeof findProfile === 'function') ? findProfile(pid) : null;
    const name = p ? p.name : 'this member';

    const titleEl = document.getElementById('disconnectModalTitle');
    const descEl = document.getElementById('disconnectModalDesc');
    if (titleEl) titleEl.textContent = `Disconnect with ${name}?`;
    if (descEl) descEl.textContent = `Are you sure you want to end connection with ${name}? Safe chat and contact details will be locked immediately.`;

    openModal('modalDisconnectMatch');
}

// Resilient Multi-Tier Resolution of Peer Email for Disconnect & Notification Services
async function resolvePeerUnmaskedEmail(targetPid, profileObj) {
    const numPid = Number(targetPid);
    const cleanCheck = (em) => {
        if (!em || typeof em !== 'string') return '';
        const c = em.trim().toLowerCase();
        if (c.includes('•') || c.includes('*') || c.includes('..') || c.includes(' ') || !c.includes('@')) return '';
        return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(c) ? c : '';
    };

    // Tier 1: Check provided profile object
    let found = cleanCheck(profileObj?.rawEmail) || cleanCheck(profileObj?.raw_data?.rawEmail) || cleanCheck(profileObj?.email);
    if (found) return found;

    // Tier 2: Check window.AUTHORIZED_CONTACT_CACHE
    if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE && window.AUTHORIZED_CONTACT_CACHE.has(numPid)) {
        const cached = window.AUTHORIZED_CONTACT_CACHE.get(numPid);
        found = cleanCheck(cached?.email) || cleanCheck(cached?.rawEmail);
        if (found) return found;
    }

    // Tier 3: Check INCOMING_REQUESTS & OUTGOING_REQUESTS
    const allReqs = [
        ...(typeof INCOMING_REQUESTS !== 'undefined' && Array.isArray(INCOMING_REQUESTS) ? INCOMING_REQUESTS : []),
        ...(typeof OUTGOING_REQUESTS !== 'undefined' && Array.isArray(OUTGOING_REQUESTS) ? OUTGOING_REQUESTS : [])
    ];
    for (const r of allReqs) {
        if (Number(r.profileId) === numPid || Number(r.senderId) === numPid || Number(r.receiverId) === numPid || Number(r.sender_id) === numPid || Number(r.receiver_id) === numPid) {
            found = cleanCheck(r.senderEmail) || cleanCheck(r.receiverEmail) || cleanCheck(r.sender_email) || cleanCheck(r.receiver_email);
            if (found) return found;
        }
    }

    // Tier 4: Check CHAT_THREADS
    if (typeof CHAT_THREADS !== 'undefined' && Array.isArray(CHAT_THREADS)) {
        const thread = CHAT_THREADS.find(t => Number(t.profileId) === numPid);
        if (thread) {
            found = cleanCheck(thread.peerEmail);
            if (found) return found;
        }
    }

    // Tier 5: Check state.interests
    if (typeof state !== 'undefined' && Array.isArray(state.interests)) {
        for (const i of state.interests) {
            if (Number(i.profileId) === numPid || Number(i.senderId) === numPid || Number(i.receiverId) === numPid) {
                found = cleanCheck(i.senderEmail) || cleanCheck(i.receiverEmail) || cleanCheck(i.sender_email) || cleanCheck(i.receiver_email);
                if (found) return found;
            }
        }
    }

    // Tier 6: Check LS_STORED_ACCOUNTS
    if (typeof getStoredAccounts === 'function') {
        try {
            const accounts = getStoredAccounts();
            const pName = profileObj?.name?.trim().toLowerCase();
            for (const acc of accounts) {
                if (acc && cleanCheck(acc.email)) {
                    if (Number(acc.id) === numPid || Number(acc.profileId) === numPid || (pName && acc.name && acc.name.trim().toLowerCase() === pName)) {
                        return cleanCheck(acc.email);
                    }
                }
            }
        } catch (_) {}
    }

    // Tier 7: Direct live Supabase fetch
    if (typeof getSupabaseClient === 'function') {
        try {
            const client = getSupabaseClient();
            if (client && numPid > 0) {
                // A. Query profiles table
                const { data: profRow } = await client.from('profiles').select('email, raw_data').eq('id', numPid).maybeSingle();
                if (profRow) {
                    found = cleanCheck(profRow.email) || cleanCheck(profRow.raw_data?.rawEmail) || cleanCheck(profRow.raw_data?.email);
                    if (found) return found;
                }
                // B. Query users table
                const { data: userRow } = await client.from('users').select('email').or(`id.eq.${numPid},id.eq.usr_${numPid}`).maybeSingle();
                if (userRow) {
                    found = cleanCheck(userRow.email);
                    if (found) return found;
                }
                // C. Query interests table
                const { data: intRows } = await client.from('interests').select('sender_email, receiver_email').or(`sender_id.eq.${numPid},receiver_id.eq.${numPid}`).limit(3);
                if (Array.isArray(intRows)) {
                    for (const ir of intRows) {
                        found = cleanCheck(ir.sender_email) || cleanCheck(ir.receiver_email);
                        if (found) return found;
                    }
                }
            }
        } catch (dbErr) {
            console.warn('[Chat] Supabase email resolution fallback note:', dbErr);
        }
    }

    return '';
}
window.resolvePeerUnmaskedEmail = resolvePeerUnmaskedEmail;

async function confirmDisconnectConnection(targetPid) {
    const pid = targetPid || pendingDisconnectPid || (typeof window !== 'undefined' && window.pendingDisconnectPid) || state.activeChatId;
    if (!pid || !state.currentUser) {
        closeModal('modalDisconnectMatch');
        return;
    }

    // Security Gatekeeper: Strictly verify that connection is currently accepted before permitting disconnect
    const curConnStatus = (typeof interestStatusFor === 'function') ? interestStatusFor(pid) : null;
    if (curConnStatus !== 'accepted') {
        closeModal('modalDisconnectMatch');
        showToast('You are not currently connected with this member.');
        return;
    }

    // Immediate UI Feedback: Close modal and hide disconnect button right away without waiting
    closeModal('modalDisconnectMatch');
    const discActionWrap = document.getElementById('profileDisconnectActionWrap');
    if (discActionWrap) discActionWrap.style.display = 'none';

    const numPid = Number(pid);
    const myId = state.currentUser.id || state.currentUser.profileId;
    let resolvedMyNumericId = 0;
    if (state.currentUser.profileId && !isNaN(Number(state.currentUser.profileId))) {
        resolvedMyNumericId = Number(state.currentUser.profileId);
    } else if (state.currentUser.id && !isNaN(Number(state.currentUser.id))) {
        resolvedMyNumericId = Number(state.currentUser.id);
    }
    if (!resolvedMyNumericId && typeof getCurrentUserProfile === 'function') {
        const prof = getCurrentUserProfile();
        if (prof && prof.id && !isNaN(Number(prof.id))) {
            resolvedMyNumericId = Number(prof.id);
        }
    }

    const myEmail = (state.currentUser.email || '').trim().toLowerCase();
    const p = (typeof findProfile === 'function') ? findProfile(pid) : null;
    const peerName = p ? p.name : 'Member';

    try {
        // 1. Update local state and requests immediately
        if (Array.isArray(state.interests)) {
            state.interests.forEach(i => {
                if (Number(i.profileId) === numPid || Number(i.senderId) === numPid || Number(i.receiverId) === numPid) {
                    i.status = 'disconnected';
                }
            });
        }
        const normPeerEmail = p?.email?.trim()?.toLowerCase() || p?.rawEmail?.trim()?.toLowerCase() || '';
        if (typeof INCOMING_REQUESTS !== 'undefined' && Array.isArray(INCOMING_REQUESTS)) {
            INCOMING_REQUESTS.forEach(i => {
                const sEm = i.senderEmail?.trim()?.toLowerCase();
                const rEm = i.receiverEmail?.trim()?.toLowerCase();
                if (Number(i.profileId) === numPid || Number(i.senderId) === numPid || Number(i.receiverId) === numPid ||
                    (normPeerEmail && (sEm === normPeerEmail || rEm === normPeerEmail))) {
                    i.status = 'disconnected';
                }
            });
        }
        if (typeof OUTGOING_REQUESTS !== 'undefined' && Array.isArray(OUTGOING_REQUESTS)) {
            OUTGOING_REQUESTS.forEach(i => {
                const sEm = i.senderEmail?.trim()?.toLowerCase();
                const rEm = i.receiverEmail?.trim()?.toLowerCase();
                if (Number(i.profileId) === numPid || Number(i.senderId) === numPid || Number(i.receiverId) === numPid ||
                    (normPeerEmail && (sEm === normPeerEmail || rEm === normPeerEmail))) {
                    i.status = 'disconnected';
                }
            });
        }

        CHAT_THREADS = CHAT_THREADS.filter(t => Number(t.profileId) !== numPid && String(t.profileId) !== String(pid));
        if (typeof window !== 'undefined') window.CHAT_THREADS = CHAT_THREADS;
        if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE) {
            window.AUTHORIZED_CONTACT_CACHE.delete(numPid);
        }

        saveSessionState();

        // 3. Resolve genuine peer unmasked email asynchronously
        const cleanPeerEmail = await resolvePeerUnmaskedEmail(numPid, p);

        // 4. Persist to Supabase Database with parallel execution & realtime broadcast
        if (typeof supabaseDisconnectConnection === 'function') {
            supabaseDisconnectConnection(resolvedMyNumericId || myId, pid, myEmail, cleanPeerEmail).catch(e => {
                console.warn('[Chat] Supabase disconnect error:', e);
            });
        }

        // 5. Dispatch respectful & polite email notification so peer does not feel bad
        const emailFn = (typeof sendMatrimonialEmailNotification === 'function')
            ? sendMatrimonialEmailNotification
            : ((typeof window !== 'undefined' && typeof window.sendMatrimonialEmailNotification === 'function') ? window.sendMatrimonialEmailNotification : null);

        if (emailFn) {
            const myObj = (typeof resolveFullUserProfile === 'function') ? resolveFullUserProfile(state.currentUser) : (state.currentUser || {});
            try {
                await emailFn({
                    type: 'CONNECTION_DISCONNECTED',
                    toEmail: cleanPeerEmail,
                    toName: peerName,
                    senderData: {
                        id: resolvedMyNumericId || myId,
                        name: myObj.name || 'Member',
                        caste: myObj.community || myObj.caste || '',
                        city: myObj.village || myObj.city || '',
                        photo: (typeof getSafeProfilePhoto === 'function') ? getSafeProfilePhoto(myObj) : ''
                    },
                    receiverData: {
                        id: numPid,
                        name: peerName,
                        email: cleanPeerEmail
                    }
                });
            } catch (e) {
                console.warn('[Disconnect] Email dispatch note:', e);
            }
        }
    } catch (err) {
        console.error('[Disconnect] Error during disconnect execution:', err);
    } finally {
        closeModal('modalDisconnectMatch');
        pendingDisconnectPid = null;
    }

    showToast(`Connection with ${peerName} disconnected. Chat closed.`);

    // 6. Update UI screens
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen && activeScreen.id === 'scr-chat') {
        go('scr-inbox', true);
    } else if (activeScreen && activeScreen.id === 'scr-profile') {
        if (typeof refreshProfileContactState === 'function') {
            refreshProfileContactState(pid);
        }
        const fullBtn = document.getElementById('fullInterestBtn');
        if (fullBtn) setInterestBtnState(fullBtn, pid);
        const discWrap = document.getElementById('profileDisconnectActionWrap');
        if (discWrap) discWrap.style.display = 'none';
    }
    updateInboxBadge();
    if (typeof renderInbox === 'function') renderInbox();
}

function startEditChatMessage(msgId, event) {
    if (event) event.stopPropagation();
    closeAllChatActions();
    const thread = findChatThread(state.activeChatId);
    if (!thread) return;
    const msg = thread.messages.find(m => m.id === msgId);
    if (!msg) return;

    editingMessageId = msgId;
    const input = document.getElementById('chatInput');
    const banner = document.getElementById('chatEditBanner');
    const snippet = document.getElementById('chatEditSnippet');
    const sendIcon = document.getElementById('chatSendIcon');
    const sendBtn = document.getElementById('btnSendChat');

    if (banner) banner.style.display = 'flex';
    if (snippet) snippet.textContent = msg.text;
    if (input) {
        input.value = msg.text;
        autoResizeChatInput(input);
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
    }
    if (sendIcon) {
        sendIcon.className = 'fa-solid fa-check';
    }
    if (sendBtn) {
        sendBtn.title = 'Save edited message';
        sendBtn.classList.add('editing-active');
    }

    // Highlight the bubble
    document.querySelectorAll('.chat-bubble.is-editing').forEach(b => b.classList.remove('is-editing'));
    const bubbleEl = document.querySelector(`#msgRow-${msgId} .chat-bubble`);
    if (bubbleEl) bubbleEl.classList.add('is-editing');

    // Scroll to bubble
    const rowEl = document.getElementById(`msgRow-${msgId}`);
    if (rowEl) rowEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function cancelChatEdit() {
    editingMessageId = null;
    const banner = document.getElementById('chatEditBanner');
    const input = document.getElementById('chatInput');
    const sendIcon = document.getElementById('chatSendIcon');
    const sendBtn = document.getElementById('btnSendChat');

    if (banner) banner.style.display = 'none';
    if (input) {
        input.value = '';
        autoResizeChatInput(input);
    }
    if (sendIcon) {
        sendIcon.className = 'fa-solid fa-paper-plane';
    }
    if (sendBtn) {
        sendBtn.title = 'Send Message';
        sendBtn.classList.remove('editing-active');
    }
    document.querySelectorAll('.chat-bubble.is-editing').forEach(b => b.classList.remove('is-editing'));
}

/* escapeHtml is provided centrally by js/utils/helpers.js */

function autoResizeChatInput(el) {
    if (!el) return;
    el.style.height = 'auto';
    const minH = 46;
    const maxH = 125;
    const computed = window.getComputedStyle(el);
    const borderY = (parseFloat(computed.borderTopWidth) || 0) + (parseFloat(computed.borderBottomWidth) || 0);
    const targetHeight = el.scrollHeight + borderY;
    if (targetHeight > maxH) {
        el.style.height = maxH + 'px';
        el.style.overflowY = 'auto';
    } else {
        el.style.height = Math.max(targetHeight, minH) + 'px';
        el.style.overflowY = 'hidden';
    }
}

function handleChatInputKeyDown(event) {
    if (event.key === 'Escape' && editingMessageId) {
        cancelChatEdit();
        return;
    }
    if (event.key === 'Enter') {
        if (event.shiftKey) {
            setTimeout(() => {
                const el = document.getElementById('chatInput');
                if (el) autoResizeChatInput(el);
            }, 0);
            return;
        }
        // Enter without Shift:
        const isCoarseTouchOnly = (typeof window.matchMedia === 'function') ? window.matchMedia('(pointer: coarse) and (hover: none)').matches : false;
        if (!isCoarseTouchOnly) {
            event.preventDefault();
            sendChatMessage();
        } else {
            // Mobile touchscreen keyboard: Enter key adds a new line, paper-plane button sends
            setTimeout(() => {
                const el = document.getElementById('chatInput');
                if (el) autoResizeChatInput(el);
            }, 0);
        }
    }
}

function sendChatMessage() {
    if (!state.currentUser || !state.currentUser.email) {
        if (typeof go === 'function') go('scr-welcome', true);
        return;
    }
    if (!state.profileComplete) { openModal('modalCompleteProfile'); return; }

    // Gatekeeper: Unpaid or Expired Boy cannot send messages
    const isViewerBoy = state.currentUser && (typeof isBoyGender === 'function' ? isBoyGender(state.currentUser.gender) : (state.currentUser.gender === 'Boy' || state.currentUser.gender === 'boy'));
    const isViewerUnpaidBoy = isViewerBoy && (typeof checkBoyPassStatus === 'function' ? !checkBoyPassStatus(state.currentUser).active : (state.currentUser.paymentStatus !== 'Active' && state.currentUser.paymentStatus !== 'paid'));
    if (isViewerUnpaidBoy) {
        if (typeof openPaymentModal === 'function') openPaymentModal('chat');
        else if (typeof openModal === 'function') openModal('modalPaywall');
        if (typeof showToast === 'function') showToast('🔒 તમારો પાસ પૂર્ણ થઈ ગયો છે. ચેટિંગ કરવા માટે ₹૧૯૯ પાસ રીન્યૂ કરો.');
        return;
    }

    const activePid = state.activeChatId;
    let thread = findChatThread(activePid);
    let connStatus = (typeof interestStatusFor === 'function') ? interestStatusFor(activePid) : null;

    // Robust match fallback: If thread exists and has not been disconnected, ensure messaging is permitted
    if (thread && connStatus !== 'disconnected' && connStatus !== 'declined') {
        connStatus = 'accepted';
    }

    if (connStatus !== 'accepted') {
        showToast('Connection ended. Messaging is no longer available.');
        if (typeof go === 'function') go('scr-inbox', true);
        return;
    }
    const input = document.getElementById('chatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    if (!thread) {
        thread = { profileId: Number(activePid), messages: [] };
        CHAT_THREADS.push(thread);
    }

    // If in edit mode, save the updated message text
    if (editingMessageId) {
        const msg = thread.messages.find(m => m.id === editingMessageId);
        if (msg) {
            msg.text = text;
            msg.edited = true;
            msg.editedAt = Date.now();
            showToast('Message updated');
            if (typeof supabaseUpdateChatMessage === 'function') {
                supabaseUpdateChatMessage(editingMessageId, text).catch(e => console.warn('[Chat] Edit message note:', e));
            }
        }
        cancelChatEdit();
        saveSessionState();
        renderChatMessages();
        return;
    }

    // New message
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        from: 'me',
        senderId: Number(state.currentUser.id),
        receiverId: Number(state.activeChatId),
        text,
        time,
        edited: false,
        isDeleted: false,
        isRead: false,
        createdAt: now.toISOString()
    };
    thread.messages.push(newMsg);
    // Move this active thread to index 0 so it immediately appears first in Inbox
    const curIdx = CHAT_THREADS.indexOf(thread);
    if (curIdx > 0) {
        CHAT_THREADS.splice(curIdx, 1);
        CHAT_THREADS.unshift(thread);
    }
    input.value = '';
    autoResizeChatInput(input);
    saveSessionState();
    renderChatMessages();
    setTimeout(() => scrollChatToBottom(true), 40);
    if (window.innerWidth >= 1024) {
        input.focus();
    }

    // Persist to Supabase PostgreSQL
    if (typeof supabaseSaveChatMessage === 'function' && state.currentUser && state.currentUser.id) {
        const peer = findProfile(state.activeChatId);
        let resolvedReceiverEmail = (peer && peer.rawEmail && !peer.rawEmail.includes('•'))
            ? peer.rawEmail
            : ((peer && peer.email && !peer.email.includes('•'))
                ? peer.email
                : ((thread && thread.peerEmail && !thread.peerEmail.includes('•'))
                    ? thread.peerEmail
                    : ''));

        // Fallback: check unmasked email in INCOMING_REQUESTS and OUTGOING_REQUESTS
        if (!resolvedReceiverEmail) {
            const allReqs = [...(INCOMING_REQUESTS || []), ...(OUTGOING_REQUESTS || [])];
            const mReq = allReqs.find(r => r && (
                Number(r.profileId) === Number(state.activeChatId) ||
                Number(r.senderId) === Number(state.activeChatId) ||
                Number(r.receiverId) === Number(state.activeChatId)
            ));
            if (mReq) {
                resolvedReceiverEmail = (Number(mReq.senderId) === Number(state.activeChatId) ? mReq.senderEmail : mReq.receiverEmail) || '';
            }
        }
        if (!resolvedReceiverEmail && peer && typeof PROFILES !== 'undefined' && Array.isArray(PROFILES)) {
            const pMatch = PROFILES.find(x => x && (Number(x.id) === Number(state.activeChatId) || Number(x.userId) === Number(state.activeChatId)));
            if (pMatch && pMatch.rawEmail && !pMatch.rawEmail.includes('•')) {
                resolvedReceiverEmail = pMatch.rawEmail;
            }
        }
        supabaseSaveChatMessage({
            id: newMsg.id,
            senderId: state.currentUser.id,
            receiverId: state.activeChatId,
            senderEmail: state.currentUser.email,
            receiverEmail: resolvedReceiverEmail || '',
            text: text,
            time: time,
            edited: false
        }).then(saveRes => {
            if (saveRes && saveRes.error) {
                if (saveRes.error === 'CONNECTION_NOT_ACCEPTED') {
                    showToast('Connection ended. Chat closed.');
                    go('scr-inbox', true);
                } else {
                    console.warn('[Chat] Supabase save error:', saveRes.error);
                }
            }
        }).catch(e => {
            if (e === 'CONNECTION_NOT_ACCEPTED' || e?.message === 'CONNECTION_NOT_ACCEPTED') {
                showToast('Connection ended. Chat closed.');
                go('scr-inbox', true);
            } else {
                console.warn('[Chat] Supabase save error:', e);
            }
        });
    }
}

function viewChatProfile() {
    if (state.activeChatId) openProfile(state.activeChatId);
}

function setupChatMobileHandlers() {
    const input = document.getElementById('chatInput');
    if (input) {
        input.addEventListener('input', () => autoResizeChatInput(input));
        input.addEventListener('focus', () => {
            setTimeout(() => scrollChatToBottom(true), 150);
            setTimeout(() => scrollChatToBottom(true), 350);
        });
    }
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => {
            const activeScreen = document.querySelector('.screen.active');
            if (activeScreen && activeScreen.id === 'scr-chat') {
                scrollChatToBottom(false);
            }
        });
    }
}

/* ============================================================ REAL-TIME CHAT TOAST NOTIFICATION ============================================================ */
let activeChatToastPeerId = null;
let chatToastTimer = null;

function showChatToast(senderProfile, messageText, peerId) {
    const banner = document.getElementById('chatToastBanner');
    if (!banner) return;

    activeChatToastPeerId = Number(peerId);
    const avatarEl = document.getElementById('chatToastAvatar');
    const senderEl = document.getElementById('chatToastSender');
    const textEl = document.getElementById('chatToastText');

    const defaultImg = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
    let profileImg = (senderProfile?.img && !senderProfile.img.includes('default_avatar')) ? senderProfile.img : (senderProfile?.photo || '');
    if (!profileImg) {
        const thread = typeof CHAT_THREADS !== 'undefined' ? CHAT_THREADS.find(t => Number(t.profileId) === Number(peerId)) : null;
        if (thread && thread.img && !thread.img.includes('default_avatar')) {
            profileImg = thread.img;
        }
    }
    if (!profileImg) profileImg = defaultImg;

    if (avatarEl) {
        avatarEl.src = profileImg;
        avatarEl.onerror = function() { this.src = defaultImg; };
    }

    let name = senderProfile?.name || '';
    if (!name || name === 'Community Match' || name === 'Community Member') {
        const thread = typeof CHAT_THREADS !== 'undefined' ? CHAT_THREADS.find(t => Number(t.profileId) === Number(peerId)) : null;
        if (thread && thread.name && thread.name !== 'Community Match' && thread.name !== 'Community Member') {
            name = thread.name;
        } else if (typeof findProfile === 'function') {
            const fp = findProfile(peerId, senderProfile?.email);
            if (fp && fp.name && fp.name !== 'Community Match' && fp.name !== 'Community Member') {
                name = fp.name;
            }
        }
    }
    if (!name || name === 'Community Match' || name === 'Community Member') {
        if (senderProfile?.email) {
            const parts = senderProfile.email.split('@')[0].split(/[._-]/).filter(Boolean);
            name = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
        }
    }
    if (!name || name === 'Community Match') {
        name = 'Member';
    }

    if (senderEl) {
        senderEl.textContent = name;
    }
    if (textEl) textEl.textContent = messageText || 'Sent you a message';

    banner.classList.remove('dismissing');
    banner.style.display = 'flex';

    if (chatToastTimer) clearTimeout(chatToastTimer);
    chatToastTimer = setTimeout(() => {
        closeChatToast();
    }, 5500);
}

function openChatFromToast() {
    if (activeChatToastPeerId) {
        const pid = activeChatToastPeerId;
        closeChatToast();
        openChatFor(pid);
    }
}

function closeChatToast() {
    const banner = document.getElementById('chatToastBanner');
    if (!banner) return;
    banner.classList.add('dismissing');
    setTimeout(() => {
        banner.style.display = 'none';
        banner.classList.remove('dismissing');
        activeChatToastPeerId = null;
    }, 220);
}

/* ============================================================ REAL-TIME CHAT & INTEREST LISTENER ============================================================ */
function initChatRealtimeListener() {
    if (!state.currentUser || !state.currentUser.id || !state.currentUser.email) return;
    if (typeof supabaseSubscribeToUserChat !== 'function') return;

    supabaseSubscribeToUserChat(state.currentUser.id, state.currentUser.email, {
        onNewMessage: (dbMsg) => {
            handleIncomingRealtimeMessage(dbMsg);
        },
        onMessageUpdate: (dbMsg) => {
            handleRealtimeMessageUpdate(dbMsg);
        },
        onMessageDelete: (oldMsg) => {
            handleRealtimeMessageDelete(oldMsg);
        },
        onInterestUpdate: (dbInterest) => {
            handleRealtimeInterestUpdate(dbInterest);
        },
        onInterestInsert: (dbInterest) => {
            handleRealtimeInterestInsert(dbInterest);
        }
    });
}

function handleIncomingRealtimeMessage(dbMsg) {
    if (!dbMsg || !state.currentUser) return;
    const myId = Number(state.currentUser.id || 0);
    const myEmail = (state.currentUser.email || '').trim().toLowerCase();
    const senderId = Number(dbMsg.sender_id);
    const receiverId = Number(dbMsg.receiver_id);
    const senderEmail = (dbMsg.sender_email || '').trim().toLowerCase();
    const receiverEmail = (dbMsg.receiver_email || '').trim().toLowerCase();

    const myProfId = (state.currentUser && state.currentUser.profileId) ? Number(state.currentUser.profileId) : 0;
    const isMeSender = (myId && (senderId === myId || (myProfId && senderId === myProfId))) || (myEmail && senderEmail === myEmail);
    const isMeReceiver = (myId && (receiverId === myId || (myProfId && receiverId === myProfId))) || (myEmail && receiverEmail === myEmail);

    if (!isMeSender && !isMeReceiver) return;

    const peerId = isMeSender ? receiverId : senderId;
    const peerEmail = isMeSender ? receiverEmail : senderEmail;

    if (typeof isUserInDeletedList === 'function' && isUserInDeletedList(dbMsg.deleted_for_users, myId, myEmail, myProfId)) return;
    if (typeof isChatClearedForUser === 'function' && isChatClearedForUser(myId, peerId, myEmail, peerEmail, dbMsg.created_at)) return;

    // 1. Resolve peer profile through comprehensive multi-tier lookup (Profiles, Threads, Requests, Accounts)
    let peerProf = (typeof findProfile === 'function') ? findProfile(peerId, peerEmail) : null;

    // 2. Find thread by peerId OR by peerEmail OR by resolved profile ID
    let thread = CHAT_THREADS.find(t => {
        if (!t) return false;
        if (peerId && Number(t.profileId) === peerId) return true;
        if (peerProf && peerProf.id && Number(t.profileId) === Number(peerProf.id)) return true;
        if (peerEmail && t.peerEmail && t.peerEmail.trim().toLowerCase() === peerEmail) return true;
        return false;
    });

    const canonicalPeerId = (peerProf && peerProf.id)
        ? Number(peerProf.id)
        : (thread && thread.profileId ? Number(thread.profileId) : peerId);

    // If thread not found, initialize it with all known attributes
    if (!thread) {
        thread = {
            profileId: canonicalPeerId,
            peerEmail: peerEmail || (peerProf ? peerProf.email : ''),
            name: peerProf ? peerProf.name : '',
            img: peerProf ? peerProf.img : '',
            messages: []
        };
        CHAT_THREADS.push(thread);
    } else {
        // Backfill missing info in existing thread
        if (!thread.name && peerProf && peerProf.name) thread.name = peerProf.name;
        if (!thread.img && peerProf && peerProf.img) thread.img = peerProf.img;
        if (!thread.peerEmail && peerEmail) thread.peerEmail = peerEmail;
        if (canonicalPeerId && Number(thread.profileId) !== canonicalPeerId) {
            thread.profileId = canonicalPeerId;
        }
    }

    if (thread.messages.some(m => m.id === dbMsg.id)) return;

    const activeScreen = document.querySelector('.screen.active');
    const isInThisChat = activeScreen && activeScreen.id === 'scr-chat' && (
        Number(state.activeChatId) === peerId ||
        Number(state.activeChatId) === canonicalPeerId ||
        (thread && Number(state.activeChatId) === Number(thread.profileId))
    );

    const incomingObj = {
        id: dbMsg.id,
        from: isMeSender ? 'me' : 'them',
        senderId: senderId,
        receiverId: receiverId,
        senderEmail: dbMsg.sender_email,
        receiverEmail: dbMsg.receiver_email,
        text: dbMsg.text,
        time: dbMsg.time || new Date(dbMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        edited: !!dbMsg.edited,
        isDeleted: !!dbMsg.is_deleted,
        isRead: isInThisChat || isMeSender,
        is_read: isInThisChat || isMeSender,
        createdAt: dbMsg.created_at
    };

    thread.messages.push(incomingObj);
    // Move updated thread to the top of CHAT_THREADS so it pops up in Inbox
    const threadIdx = CHAT_THREADS.indexOf(thread);
    if (threadIdx > 0) {
        CHAT_THREADS.splice(threadIdx, 1);
        CHAT_THREADS.unshift(thread);
    }
    if (isInThisChat && !isMeSender && dbMsg.id && state.currentUser && state.currentUser.id) {
        markMessagesSeenLocally(state.currentUser.id, [dbMsg.id]);
    }
    saveSessionState();

    if (isInThisChat) {
        renderChatMessages();
        setTimeout(() => scrollChatToBottom(true), 40);
        if (!isMeSender && typeof supabaseMarkMessagesAsRead === 'function') {
            supabaseMarkMessagesAsRead(myId, canonicalPeerId, myEmail, peerEmail, [dbMsg.id]).catch(() => {});
        }
    } else {
        updateInboxBadge();
        if (activeScreen && activeScreen.id === 'scr-inbox') {
            renderInbox();
        }
        if (!isMeSender) {
            // High-fidelity sender name and avatar resolution
            const fallbackAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
            let bestName = '';
            if (peerProf && peerProf.name && peerProf.name !== 'Community Match' && peerProf.name !== 'Community Member' && peerProf.name !== 'Member') {
                bestName = peerProf.name;
            } else if (thread && thread.name && thread.name !== 'Community Match' && thread.name !== 'Community Member' && thread.name !== 'Member') {
                bestName = thread.name;
            } else if (peerEmail) {
                const parts = peerEmail.split('@')[0].split(/[._-]/).filter(Boolean);
                bestName = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
            }
            if (!bestName || bestName === 'Community Match') bestName = 'Member';

            let bestImg = (peerProf && peerProf.img && !peerProf.img.includes('default_avatar')) ? (peerProf.img || peerProf.photo) : null;
            if (!bestImg && thread && thread.img && !thread.img.includes('default_avatar')) {
                bestImg = thread.img;
            }
            if (!bestImg) {
                bestImg = fallbackAvatar;
            }

            const toastPeerObj = {
                id: canonicalPeerId,
                name: bestName,
                img: bestImg,
                email: peerEmail
            };

            showChatToast(toastPeerObj, dbMsg.text, canonicalPeerId);

            if (typeof addUserRealtimeNotification === 'function') {
                const activeScr = document.querySelector('.screen.active');
                if (!activeScr || activeScr.id !== 'scr-chat') {
                    addUserRealtimeNotification({
                        id: `msg_${dbMsg.id || Date.now()}`,
                        icon: 'fa-comment-dots',
                        title: `New message from ${bestName}`,
                        desc: String(dbMsg.text || 'Sent you a message').slice(0, 70),
                        time: 'Just now',
                        unread: true,
                        actionType: 'chat',
                        actionTarget: String(canonicalPeerId)
                    });
                }
            }

            // Realtime async backfill from Supabase to guarantee 100% profile accuracy
            if (typeof getSupabaseClient === 'function' && getSupabaseClient() && (peerEmail || canonicalPeerId)) {
                (async () => {
                    try {
                        const client = getSupabaseClient();
                        let pQuery = client.from('profiles').select('id, name, email, user_id, img, photos, avatar_url');
                        if (peerEmail && !peerEmail.includes('•')) {
                            pQuery = pQuery.ilike('email', peerEmail);
                        } else if (canonicalPeerId) {
                            const cidStr = String(canonicalPeerId).trim();
                            pQuery = /^\d+$/.test(cidStr)
                                ? pQuery.or(`id.eq.${cidStr},user_id.eq.${cidStr}`)
                                : pQuery.eq('user_id', cidStr);
                        }
                        const { data: dbProfs } = await pQuery.limit(1);
                        if (Array.isArray(dbProfs) && dbProfs.length > 0) {
                            const rawP = dbProfs[0];
                            const realName = rawP.name || '';
                            const realImg = rawP.img || rawP.avatar_url || (Array.isArray(rawP.photos) ? rawP.photos[0] : '');
                            if (realName && realName !== 'Community Match' && realName !== 'Member') {
                                if (thread) {
                                    thread.name = realName;
                                    if (realImg) thread.img = realImg;
                                    if (rawP.id) thread.profileId = Number(rawP.id);
                                }
                                if (Array.isArray(window.PROFILES)) {
                                    const ex = window.PROFILES.find(x => x && (Number(x.id) === Number(rawP.id) || (x.email && x.email.toLowerCase() === (rawP.email || '').toLowerCase())));
                                    if (ex) {
                                        ex.name = realName;
                                        if (realImg) ex.img = realImg;
                                    } else {
                                        window.PROFILES.push({
                                            id: rawP.id,
                                            userId: rawP.user_id || rawP.id,
                                            name: realName,
                                            email: rawP.email,
                                            img: realImg,
                                            photos: rawP.photos || [realImg]
                                        });
                                    }
                                }
                                // Update toast DOM live if currently visible
                                const banner = document.getElementById('chatToastBanner');
                                if (banner && banner.style.display !== 'none' && (activeChatToastPeerId === canonicalPeerId || activeChatToastPeerId === Number(rawP.id) || activeChatToastPeerId === Number(peerId))) {
                                    const senderEl = document.getElementById('chatToastSender');
                                    const avatarEl = document.getElementById('chatToastAvatar');
                                    if (senderEl) senderEl.textContent = realName;
                                    if (avatarEl && realImg) avatarEl.src = realImg;
                                }
                                // Refresh inbox if currently visible
                                const curScr = document.querySelector('.screen.active');
                                if (curScr && curScr.id === 'scr-inbox' && typeof renderInbox === 'function') {
                                    renderInbox();
                                }
                            }
                        }
                    } catch (e) {
                        console.warn('[Chat] Async profile backfill note:', e);
                    }
                })();
            }
        }
    }
}

function handleRealtimeMessageUpdate(dbMsg) {
    if (!dbMsg || !state.currentUser) return;
    const myId = state.currentUser.id;
    const myProfId = state.currentUser.profileId;
    const myEmail = (state.currentUser.email || '').trim().toLowerCase();
    
    // Check if THIS user deleted or cleared this message
    const deletedForMe = typeof isUserInDeletedList === 'function'
        ? isUserInDeletedList(dbMsg.deleted_for_users, myId, myEmail, myProfId)
        : (Array.isArray(dbMsg.deleted_for_users) && (dbMsg.deleted_for_users.includes(myId) || (myProfId && dbMsg.deleted_for_users.includes(myProfId)) || (myEmail && dbMsg.deleted_for_users.includes(myEmail))));

    if (deletedForMe) {
        // ONLY if it was deleted/cleared for THIS user, remove it from THIS user's in-memory view
        CHAT_THREADS.forEach(t => {
            if (Array.isArray(t.messages)) {
                t.messages = t.messages.filter(x => x.id !== dbMsg.id);
            }
        });
        saveSessionState();
        renderChatMessages();
        return;
    }

    // Match thread by ID or email
    const numMyId = Number(myId);
    const strMyId = String(myId).trim();
    const sEmail = (dbMsg.sender_email || '').trim().toLowerCase();
    const rEmail = (dbMsg.receiver_email || '').trim().toLowerCase();
    const isSenderMe = (!isNaN(numMyId) && Number(dbMsg.sender_id) === numMyId) || (strMyId && String(dbMsg.sender_id) === strMyId) || (myEmail && sEmail === myEmail);
    const peerId = isSenderMe ? dbMsg.receiver_id : dbMsg.sender_id;
    const peerEmail = isSenderMe ? rEmail : sEmail;

    let thread = CHAT_THREADS.find(t => String(t.profileId) === String(peerId) || Number(t.profileId) === Number(peerId));
    if (!thread && peerEmail) {
        const p = (window.PROFILES || []).find(prof => prof && prof.email && prof.email.toLowerCase().trim() === peerEmail);
        if (p) {
            thread = CHAT_THREADS.find(t => Number(t.profileId) === Number(p.id));
        }
    }
    if (thread && Array.isArray(thread.messages)) {
        const m = thread.messages.find(x => x.id === dbMsg.id);
        if (m) {
            m.text = dbMsg.text;
            m.edited = !!dbMsg.edited;
            m.isDeleted = !!dbMsg.is_deleted;
            const curUserId = state.currentUser ? state.currentUser.id : 0;
            const localSeen = curUserId ? getLocalSeenMsgIds(curUserId) : null;
            const wasRead = !!m.isRead || !!m.is_read || (localSeen && localSeen.has(String(dbMsg.id)));
            m.isRead = wasRead || !!dbMsg.is_read;
            m.is_read = m.isRead;
            m.readAt = dbMsg.read_at;
            saveSessionState();
            updateInboxBadge();
            const activeScreen = document.querySelector('.screen.active');
            if (activeScreen && activeScreen.id === 'scr-chat') {
                renderChatMessages();
            } else if (activeScreen && activeScreen.id === 'scr-inbox') {
                renderInbox();
            }
        }
    }
}

function handleRealtimeMessageDelete(oldMsg) {
    if (!oldMsg || !oldMsg.id) return;
    CHAT_THREADS.forEach(t => {
        if (Array.isArray(t.messages)) {
            t.messages = t.messages.filter(m => m.id !== oldMsg.id);
        }
    });
    saveSessionState();
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen && activeScreen.id === 'scr-chat') {
        renderChatMessages();
    } else if (activeScreen && activeScreen.id === 'scr-inbox') {
        renderInbox();
    }
}

function handleRealtimeInterestUpdate(dbInterest) {
    if (!dbInterest || !state.currentUser) return;
    const myIdStr = String(state.currentUser.id || '');
    const myProfId = (state.currentUser && state.currentUser.profileId) ? Number(state.currentUser.profileId) : 0;
    const myUserId = (state.currentUser && state.currentUser.userId) ? Number(String(state.currentUser.userId).replace(/\D/g, '')) : 0;
    const myCleanId = Number(myIdStr.replace(/\D/g, '')) || myProfId || myUserId || 0;
    const myEmail = (state.currentUser.email || '').trim().toLowerCase();
    const myRawEmail = (state.currentUser.rawEmail || '').trim().toLowerCase();

    const sendId = Number(dbInterest.sender_id || 0);
    const recId = Number(dbInterest.receiver_id || 0);
    const sendEmail = (dbInterest.sender_email || '').trim().toLowerCase();
    const recEmail = (dbInterest.receiver_email || '').trim().toLowerCase();

    const isMeSender = (myCleanId && sendId === myCleanId) || (myProfId && sendId === myProfId) || (myUserId && sendId === myUserId) ||
                       (myEmail && sendEmail && myEmail === sendEmail) || (myRawEmail && sendEmail && myRawEmail === sendEmail);
    const isMeReceiver = (myCleanId && recId === myCleanId) || (myProfId && recId === myProfId) || (myUserId && recId === myUserId) ||
                         (myEmail && recEmail && myEmail === recEmail) || (myRawEmail && recEmail && myRawEmail === recEmail);

    if (!isMeSender && !isMeReceiver) return;

    // If an interest request was received or updated to pending, trigger receiver notification immediately
    if (isMeReceiver && dbInterest.status === 'pending') {
        handleRealtimeInterestInsert(dbInterest);
        return;
    }

    const peerId = isMeSender ? recId : sendId;

    if (isMeSender) {
        let out = OUTGOING_REQUESTS.find(r => Number(r.profileId) === peerId);
        if (out) {
            out.status = dbInterest.status;
        } else {
            OUTGOING_REQUESTS.push({
                id: dbInterest.id,
                profileId: peerId,
                receiverEmail: dbInterest.receiver_email,
                receiverName: dbInterest.receiver_name,
                status: dbInterest.status,
                date: 'Just now'
            });
        }
    } else {
        let inc = INCOMING_REQUESTS.find(r => Number(r.profileId) === peerId || Number(r.senderId) === peerId);
        if (inc) {
            inc.status = dbInterest.status;
        } else {
            INCOMING_REQUESTS.push({
                id: dbInterest.id,
                profileId: peerId,
                senderId: sendId,
                senderEmail: dbInterest.sender_email,
                senderName: dbInterest.sender_name,
                senderPhoto: dbInterest.sender_photo,
                status: dbInterest.status,
                date: 'Just now'
            });
        }
    }

    const peerEmail = (isMeSender ? dbInterest.receiver_email : dbInterest.sender_email) || '';
    const peerName = (isMeSender ? dbInterest.receiver_name : dbInterest.sender_name) || '';
    const peerPhoto = (isMeSender ? dbInterest.receiver_photo : dbInterest.sender_photo) || '';
    const peerProf = findProfile(peerId, peerEmail);
    const resolvedName = (peerProf && peerProf.name && peerProf.name !== 'Community Match' && peerProf.name !== 'Community Member')
        ? peerProf.name
        : (peerName || 'Member');
    const resolvedImg = (peerProf && peerProf.img && !peerProf.img.includes('default_avatar'))
        ? peerProf.img
        : (peerPhoto || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop');

    if (dbInterest.status === 'accepted') {
        let thread = CHAT_THREADS.find(t => Number(t.profileId) === peerId || (peerEmail && t.peerEmail && t.peerEmail.toLowerCase() === peerEmail.toLowerCase()));
        if (!thread) {
            thread = {
                profileId: peerId,
                peerEmail: peerEmail,
                name: resolvedName,
                img: resolvedImg,
                messages: []
            };
            CHAT_THREADS.push(thread);
        } else {
            if (!thread.name || thread.name === 'Community Match' || thread.name === 'Member') thread.name = resolvedName;
            if (!thread.img || thread.img.includes('default_avatar')) thread.img = resolvedImg;
            if (!thread.peerEmail && peerEmail) thread.peerEmail = peerEmail;
        }
    } else if (dbInterest.status === 'disconnected') {
        // Disconnected match handling in realtime
        if (Array.isArray(OUTGOING_REQUESTS)) {
            OUTGOING_REQUESTS.forEach(r => {
                if (Number(r.profileId) === peerId || (peerEmail && r.receiverEmail?.toLowerCase() === peerEmail)) {
                    r.status = 'disconnected';
                }
            });
        }
        if (Array.isArray(INCOMING_REQUESTS)) {
            INCOMING_REQUESTS.forEach(r => {
                if (Number(r.profileId) === peerId || Number(r.senderId) === peerId || (peerEmail && r.senderEmail?.toLowerCase() === peerEmail)) {
                    r.status = 'disconnected';
                }
            });
        }
        if (Array.isArray(state.interests)) {
            state.interests.forEach(r => {
                if (Number(r.profileId) === peerId || Number(r.senderId) === peerId || Number(r.receiverId) === peerId ||
                    (peerEmail && (r.senderEmail?.toLowerCase() === peerEmail || r.receiverEmail?.toLowerCase() === peerEmail))) {
                    r.status = 'disconnected';
                }
            });
        }
        CHAT_THREADS = CHAT_THREADS.filter(t => Number(t.profileId) !== peerId && (!peerEmail || t.peerEmail?.toLowerCase() !== peerEmail.toLowerCase()));
        if (typeof window !== 'undefined') window.CHAT_THREADS = CHAT_THREADS;
        if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE) {
            window.AUTHORIZED_CONTACT_CACHE.delete(peerId);
        }
        const isChatScreen = (document.getElementById('scr-chat')?.classList.contains('active')) && (Number(state.activeChatId) === peerId || String(state.activeChatId) === String(peerId));
        if (isChatScreen) {
            showToast(`${resolvedName} ended the connection. Chat closed.`);
            go('scr-inbox', true);
        } else if (document.getElementById('scr-profile')?.classList.contains('active')) {
            const curViewId = window.currentViewingProfileId || state.activeProfileId;
            if (Number(curViewId) === peerId) {
                if (typeof refreshProfileContactState === 'function') {
                    refreshProfileContactState(peerId);
                }
                const fullBtn = document.getElementById('fullInterestBtn');
                if (fullBtn) setInterestBtnState(fullBtn, peerId);
                const discWrap = document.getElementById('profileDisconnectActionWrap');
                if (discWrap) discWrap.style.display = 'none';
            }
        }
        if (document.getElementById('scr-inbox')?.classList.contains('active')) {
            renderInbox();
        }
    }

    saveSessionState();
    updateInboxBadge();
    refreshProfileButtons();
    if (typeof syncUserNotificationsFromData === 'function') {
        syncUserNotificationsFromData();
    }
    if (typeof updateUserNotifBadge === 'function') {
        updateUserNotifBadge();
    }

    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen && activeScreen.id === 'scr-inbox') {
        renderInbox();
    }

    // Celebratory instant alert when interest is accepted
    if (isMeSender && dbInterest.status === 'accepted') {
        showToast(`🎉 ${resolvedName} accepted your interest request! Safe text chat is now unlocked.`);
        if (typeof window.refreshProfileContactState === 'function') {
            window.refreshProfileContactState(peerId);
        }
        if (typeof addUserRealtimeNotification === 'function') {
            addUserRealtimeNotification({
                id: `interest_acc_${peerId}_${Date.now()}`,
                icon: 'fa-heart',
                title: `🎉 ${resolvedName} accepted your interest request!`,
                desc: 'Match accepted! Safe text chat is now unlocked.',
                time: 'Just now',
                unread: true,
                actionType: 'chat',
                actionTarget: String(peerId)
            });
        }
    } else if (isMeSender && dbInterest.status === 'declined') {
        if (typeof addUserRealtimeNotification === 'function') {
            addUserRealtimeNotification({
                id: `interest_dec_${peerId}_${Date.now()}`,
                icon: 'fa-user-xmark',
                title: `${resolvedName} was unable to accept`,
                desc: 'Explore more verified community profiles in Browse.',
                time: 'Just now',
                unread: false,
                actionType: 'screen',
                actionTarget: 'scr-browse'
            });
        }
    }
}

function handleRealtimeInterestInsert(dbInterest) {
    if (!dbInterest || !state.currentUser) return;
    const myIdStr = String(state.currentUser.id || '');
    const myProfId = (state.currentUser && state.currentUser.profileId) ? Number(state.currentUser.profileId) : 0;
    const myUserId = (state.currentUser && state.currentUser.userId) ? Number(String(state.currentUser.userId).replace(/\D/g, '')) : 0;
    const myCleanId = Number(myIdStr.replace(/\D/g, '')) || myProfId || myUserId || 0;
    const myEmail = (state.currentUser.email || '').trim().toLowerCase();
    const myRawEmail = (state.currentUser.rawEmail || '').trim().toLowerCase();

    const recId = Number(dbInterest.receiver_id || 0);
    const recEmail = (dbInterest.receiver_email || '').trim().toLowerCase();

    const isMeReceiver = (myCleanId && recId === myCleanId) ||
                         (myProfId && recId === myProfId) ||
                         (myUserId && recId === myUserId) ||
                         (myEmail && recEmail && myEmail === recEmail) ||
                         (myRawEmail && recEmail && myRawEmail === recEmail);

    if (isMeReceiver) {
        const pid = Number(dbInterest.sender_id);
        const existingIdx = INCOMING_REQUESTS.findIndex(r => Number(r.profileId) === pid || Number(r.senderId) === pid);
        const newReq = {
            id: dbInterest.id,
            profileId: pid,
            senderId: pid,
            senderEmail: dbInterest.sender_email,
            senderName: dbInterest.sender_name,
            senderPhoto: dbInterest.sender_photo,
            senderCaste: dbInterest.sender_caste,
            senderCity: dbInterest.sender_city,
            status: 'pending',
            date: 'Just now'
        };
        if (existingIdx !== -1) {
            INCOMING_REQUESTS[existingIdx] = newReq;
        } else {
            INCOMING_REQUESTS.unshift(newReq);
        }
        saveSessionState();
        updateInboxBadge();
        if (typeof addUserRealtimeNotification === 'function') {
            addUserRealtimeNotification({
                id: `interest_in_${pid}_${Date.now()}`,
                icon: 'fa-heart-circle-check',
                title: `${dbInterest.sender_name || 'A member'} sent you an interest request`,
                desc: 'Wants to connect with you. Visit your inbox to respond.',
                time: 'Just now',
                unread: true,
                actionType: 'screen',
                actionTarget: 'scr-inbox'
            });
        }
        if (typeof syncUserNotificationsFromData === 'function') {
            syncUserNotificationsFromData();
        }
        if (typeof updateUserNotifBadge === 'function') {
            updateUserNotifBadge();
        }
        const activeScreen = document.querySelector('.screen.active');
        if (activeScreen && activeScreen.id === 'scr-inbox') {
            renderInbox();
        }
        showToast(`💍 Interest request received from ${dbInterest.sender_name || 'a member'}!`);
    }
}

/**
 * Ultra-fast Realtime Peer Disconnect handler (<50ms):
 * Dispatched instantly when a connection is severed by either member.
 */
function handleRealtimePeerDisconnect(data) {
    if (!data || !state.currentUser) return;
    const myId = Number(state.currentUser.id || 0);
    const myProfId = Number(state.currentUser.profileId || 0);
    const myEmail = (state.currentUser.email || '').trim().toLowerCase();

    const dMyId = Number(data.disconnectorId || 0);
    const dPeerId = Number(data.peerId || 0);
    const dMyEmail = (data.disconnectorEmail || '').trim().toLowerCase();
    const dPeerEmail = (data.peerEmail || '').trim().toLowerCase();

    // Check if current user is the target peer or the disconnector
    const isMeTarget = (myId && dPeerId === myId) ||
                       (myProfId && dPeerId === myProfId) ||
                       (myEmail && dPeerEmail === myEmail);
    const isMeSender = (myId && dMyId === myId) ||
                       (myProfId && dMyId === myProfId) ||
                       (myEmail && dMyEmail === myEmail);

    if (!isMeTarget && !isMeSender) return;

    const targetPeerId = isMeTarget ? dMyId : dPeerId;
    const targetPeerEmail = isMeTarget ? dMyEmail : dPeerEmail;

    // 1. Update state.interests
    if (Array.isArray(state.interests)) {
        state.interests.forEach(i => {
            if (Number(i.profileId) === targetPeerId || Number(i.senderId) === targetPeerId || Number(i.receiverId) === targetPeerId ||
                (targetPeerEmail && (i.senderEmail?.toLowerCase() === targetPeerEmail || i.receiverEmail?.toLowerCase() === targetPeerEmail))) {
                i.status = 'disconnected';
            }
        });
    }

    // 2. Update INCOMING_REQUESTS & OUTGOING_REQUESTS
    if (typeof INCOMING_REQUESTS !== 'undefined' && Array.isArray(INCOMING_REQUESTS)) {
        INCOMING_REQUESTS.forEach(i => {
            if (Number(i.profileId) === targetPeerId || Number(i.senderId) === targetPeerId ||
                (targetPeerEmail && i.senderEmail?.toLowerCase() === targetPeerEmail)) {
                i.status = 'disconnected';
            }
        });
    }
    if (typeof OUTGOING_REQUESTS !== 'undefined' && Array.isArray(OUTGOING_REQUESTS)) {
        OUTGOING_REQUESTS.forEach(i => {
            if (Number(i.profileId) === targetPeerId || Number(i.receiverId) === targetPeerId ||
                (targetPeerEmail && i.receiverEmail?.toLowerCase() === targetPeerEmail)) {
                i.status = 'disconnected';
            }
        });
    }

    // 3. Remove from CHAT_THREADS
    if (Array.isArray(CHAT_THREADS)) {
        CHAT_THREADS = CHAT_THREADS.filter(t => Number(t.profileId) !== targetPeerId && (!targetPeerEmail || t.peerEmail?.toLowerCase() !== targetPeerEmail));
        if (typeof window !== 'undefined') window.CHAT_THREADS = CHAT_THREADS;
    }

    // 4. Invalidate cache
    if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE) {
        window.AUTHORIZED_CONTACT_CACHE.delete(targetPeerId);
    }
    const peerProf = (typeof findProfile === 'function') ? findProfile(targetPeerId, targetPeerEmail) : null;

    saveSessionState();
    updateInboxBadge();
    if (typeof renderInbox === 'function') renderInbox();

    // 5. Active screen handling
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen && activeScreen.id === 'scr-chat' && Number(state.activeChatId) === targetPeerId) {
        const peerName = (data.disconnectorName && isMeTarget) ? data.disconnectorName : (peerProf ? peerProf.name : 'Member');
        showToast(`Connection ended with ${peerName}. Chat closed.`);
        go('scr-inbox', true);
    } else if (activeScreen && activeScreen.id === 'scr-profile') {
        const curViewId = window.currentViewingProfileId || state.activeProfileId;
        if (Number(curViewId) === targetPeerId) {
            if (typeof refreshProfileContactState === 'function') {
                refreshProfileContactState(targetPeerId);
            }
            const fullBtn = document.getElementById('fullInterestBtn');
            if (fullBtn) setInterestBtnState(fullBtn, targetPeerId);
            const discWrap = document.getElementById('profileDisconnectActionWrap');
            if (discWrap) discWrap.style.display = 'none';
        }
    }
}
window.handleRealtimePeerDisconnect = handleRealtimePeerDisconnect;

// Global Window Exports
if (typeof updateInboxBadge !== 'undefined') window.updateInboxBadge = updateInboxBadge;
if (typeof getInboxBadgeCount !== 'undefined') window.getInboxBadgeCount = getInboxBadgeCount;
if (typeof renderInbox !== 'undefined') window.renderInbox = renderInbox;
if (typeof openChatFor !== 'undefined') window.openChatFor = openChatFor;
if (typeof sendChatMessage !== 'undefined') window.sendChatMessage = sendChatMessage;
if (typeof setInboxTab !== 'undefined') window.setInboxTab = setInboxTab;
if (typeof syncUserInterests !== 'undefined') window.syncUserInterests = syncUserInterests;
if (typeof syncUserChatAndInterests !== 'undefined') window.syncUserChatAndInterests = syncUserChatAndInterests;
if (typeof initChatRealtimeListener !== 'undefined') window.initChatRealtimeListener = initChatRealtimeListener;
if (typeof showChatToast !== 'undefined') window.showChatToast = showChatToast;
if (typeof openChatFromToast !== 'undefined') window.openChatFromToast = openChatFromToast;
if (typeof closeChatToast !== 'undefined') window.closeChatToast = closeChatToast;
if (typeof interestStatusFor !== 'undefined') window.interestStatusFor = interestStatusFor;
if (typeof openInterestModal !== 'undefined') window.openInterestModal = openInterestModal;
if (typeof setInterestBtnState !== 'undefined') window.setInterestBtnState = setInterestBtnState;
if (typeof confirmSendInterest !== 'undefined') window.confirmSendInterest = confirmSendInterest;
if (typeof acceptRequest !== 'undefined') window.acceptRequest = acceptRequest;
if (typeof declineRequest !== 'undefined') window.declineRequest = declineRequest;
if (typeof promptDeleteChatMessage !== 'undefined') window.promptDeleteChatMessage = promptDeleteChatMessage;
if (typeof confirmDeleteChatMessage !== 'undefined') window.confirmDeleteChatMessage = confirmDeleteChatMessage;
if (typeof promptClearChatHistory !== 'undefined') window.promptClearChatHistory = promptClearChatHistory;
if (typeof confirmClearChatHistory !== 'undefined') window.confirmClearChatHistory = confirmClearChatHistory;
if (typeof promptDisconnectConnection !== 'undefined') window.promptDisconnectConnection = promptDisconnectConnection;
if (typeof confirmDisconnectConnection !== 'undefined') window.confirmDisconnectConnection = confirmDisconnectConnection;
if (typeof handleRealtimePeerDisconnect !== 'undefined') window.handleRealtimePeerDisconnect = handleRealtimePeerDisconnect;
if (typeof promptDisconnectConnection !== 'undefined') window.promptDisconnectConnection = promptDisconnectConnection;
if (typeof confirmDisconnectConnection !== 'undefined') window.confirmDisconnectConnection = confirmDisconnectConnection;
if (typeof CHAT_THREADS !== 'undefined') window.CHAT_THREADS = CHAT_THREADS;
if (typeof OUTGOING_REQUESTS !== 'undefined') window.OUTGOING_REQUESTS = OUTGOING_REQUESTS;
if (typeof INCOMING_REQUESTS !== 'undefined') window.INCOMING_REQUESTS = INCOMING_REQUESTS;

/**
 * ==============================================================================
 * REALTIME CHAT ONLINE / OFFLINE STATUS INDICATOR
 * ==============================================================================
 */
function updateChatOnlineStatus(targetPid) {
    const pid = targetPid !== undefined ? targetPid : (typeof state !== 'undefined' ? state.activeChatId : null);
    if (!pid) return;
    const p = (typeof findProfile === 'function') ? findProfile(pid) : null;
    const sEl = document.getElementById('chatStatusText');
    const dotEl = document.querySelector('.chat-online-dot');
    if (!sEl && !dotEl) return;

    let isOnline = false;
    const checkFn = (typeof isUserOnline === 'function') ? isUserOnline : (typeof window !== 'undefined' ? window.isUserOnline : null);
    if (typeof checkFn === 'function') {
        isOnline = checkFn(p ? p.id : pid, p ? p.email : null);
    } else if (p && p.online !== undefined) {
        isOnline = Boolean(p.online);
    }

    if (sEl) {
        sEl.textContent = isOnline ? 'Online' : 'Offline';
        sEl.className = `chat-active-indicator ${isOnline ? 'online' : 'offline'}`;
    }
    if (dotEl) {
        dotEl.className = `chat-online-dot ${isOnline ? 'online' : 'offline'}`;
    }
}
window.updateChatOnlineStatus = updateChatOnlineStatus;

// Register presence updates to instantly refresh chat header status when active
const regFn = (typeof registerPresenceListener === 'function') ? registerPresenceListener : (typeof window !== 'undefined' ? window.registerPresenceListener : null);
if (typeof regFn === 'function') {
    regFn(() => {
        if (typeof state !== 'undefined' && state.activeChatId) {
            const chatScreen = document.getElementById('scr-chat');
            if (chatScreen && chatScreen.classList.contains('active')) {
                updateChatOnlineStatus(state.activeChatId);
            }
        }
    });
}

// Instant sync on browser tab focus & visibility change (ensures 0-delay updates when testing across tabs)
if (typeof window !== 'undefined') {
    window.addEventListener('focus', () => {
        if (typeof state !== 'undefined' && state.currentUser && state.currentUser.email) {
            if (typeof syncUserChatAndInterests === 'function') {
                syncUserChatAndInterests();
            }
        }
    });

    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                if (typeof state !== 'undefined' && state.currentUser && state.currentUser.email) {
                    if (typeof syncUserChatAndInterests === 'function') {
                        syncUserChatAndInterests();
                    }
                }
            }
        });
    }
}

