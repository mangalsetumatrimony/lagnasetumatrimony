/* ============================================================ ADMIN ACTIONS & MANAGEMENT ============================================================ */
var escapeHtmlAdmin = window.escapeHtmlAdmin || function(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
};
var escapeHtml = escapeHtmlAdmin;
window.escapeHtmlAdmin = escapeHtmlAdmin;
window.escapeHtml = escapeHtmlAdmin;

        /* ============================================================ USERS ============================================================ */
        function setUserTab(t) {
            state.userTab = t;
            ['userTabAll', 'userTabBoys', 'userTabGirls', 'userTabSuspended'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.toggle('active', id.toLowerCase().includes(t));
            });
            renderUsers();
        }

                function renderUsers(query) {
            const wrap = document.getElementById('userList');
            if (!wrap) return;
            let list = USERS.slice();
            const checkBoy = typeof isBoyGender === 'function' ? isBoyGender : g => (g === 'boys' || g === 'Boy' || g === 'boy');
            const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');
            const isSuspendedUser = u => (u.accountStatus || u.account_status || u.status || '').toLowerCase() === 'suspended';

            if (state.userTab === 'suspended') {
                list = list.filter(u => isSuspendedUser(u));
            } else if (state.userTab === 'boys') {
                list = list.filter(u => checkBoy(u.gender) && !isSuspendedUser(u));
            } else if (state.userTab === 'girls') {
                list = list.filter(u => checkGirl(u.gender) && !isSuspendedUser(u));
            }
            if (query) {
                const q = query.toLowerCase();
                list = list.filter(u => (u.name && u.name.toLowerCase().includes(q)) || (u.email && u.email.toLowerCase().includes(q)) || (u.city && u.city.toLowerCase().includes(q)));
            }
            const boysCount = USERS.filter(u => u && (u.accountStatus || u.account_status) !== 'deleted' && checkBoy(u.gender) && !isSuspendedUser(u) && (typeof isUserPurged !== 'function' || !isUserPurged(u))).length;
            const girlsCount = USERS.filter(u => u && (u.accountStatus || u.account_status) !== 'deleted' && checkGirl(u.gender) && !isSuspendedUser(u) && (typeof isUserPurged !== 'function' || !isUserPurged(u))).length;
            const suspendedCount = USERS.filter(u => u && isSuspendedUser(u)).length;
            const allActiveCount = USERS.filter(u => u && (u.accountStatus || u.account_status) !== 'deleted' && (typeof isUserPurged !== 'function' || !isUserPurged(u))).length;

            if (document.getElementById('uCountAll')) document.getElementById('uCountAll').textContent = allActiveCount;
            if (document.getElementById('uCountBoys')) document.getElementById('uCountBoys').textContent = boysCount;
            if (document.getElementById('uCountGirls')) document.getElementById('uCountGirls').textContent = girlsCount;
            if (document.getElementById('uCountSuspended')) document.getElementById('uCountSuspended').textContent = suspendedCount;

            wrap.innerHTML = '';
            if (list.length === 0) {
                wrap.innerHTML =
                    `<div class="empty-state"><i class="fa-solid fa-user-slash"></i><h3>No members found</h3><p>Try a different search term or switch tabs.</p></div>`;
                return;
            }
            list.forEach(u => wrap.appendChild(userRow(u)));
        }

        function formatConsentDate(val) {
            if (!val) return 'Verified at Registration';
            try {
                const d = new Date(val);
                if (isNaN(d.getTime())) return String(val);
                return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' +
                       d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
            } catch (_) {
                return 'Verified at Registration';
            }
        }

        function isUserPaidInAdmin(u) {
            if (!u) return false;
            const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');
            if (checkGirl(u.gender)) return true;

            const st = String(u.paymentStatus || u.payment_status || '').trim().toLowerCase();
            if (st === 'rejected') return false;

            // Check if 30-day pass has expired
            if (u.planExpiry) {
                const exp = new Date(u.planExpiry);
                exp.setHours(23, 59, 59, 999);
                if (Date.now() > exp.getTime()) return false;
            }

            if (st === 'paid' || st === 'active' || st === 'free') return true;

            const paymentsList = (Array.isArray(window.PAYMENTS) && window.PAYMENTS.length > 0) ? window.PAYMENTS : (Array.isArray(PAYMENTS) ? PAYMENTS : []);
            if (paymentsList.length > 0) {
                const uId = String(u.id || u.userId || u.profileId || '');
                const uName = String(u.name || '').trim().toLowerCase();
                const uEmail = String(u.email || u.rawEmail || '').trim().toLowerCase();
                return paymentsList.some(p => {
                    if (!p) return false;
                    const pStatus = String(p.status || '').trim().toLowerCase();
                    if (pStatus !== 'success' && pStatus !== 'paid') return false;
                    const pUid = String(p.user_id || p.userId || '');
                    if (pUid && uId && (pUid === uId || pUid === uEmail)) return true;
                    const pEmail = String(p.email || p.user_email || '').trim().toLowerCase();
                    if (pEmail && uEmail && pEmail === uEmail) return true;
                    const pName = String(p.user_name || p.userName || '').trim().toLowerCase();
                    if (pName && uName && pName === uName) return true;
                    return false;
                });
            }
            return false;
        }
        window.isUserPaidInAdmin = isUserPaidInAdmin;

        function userRow(u) {
            const row = document.createElement('div');
            row.className = 'row-item';
            const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');
            const isGirl = checkGirl(u.gender);
            const isPaid = isUserPaidInAdmin(u);
            const isExpired = !isGirl && Boolean(u.planExpiry && (Date.now() > new Date(u.planExpiry).setHours(23, 59, 59, 999)));
            const isRejected = !isGirl && (String(u.paymentStatus || u.payment_status || '').toLowerCase() === 'rejected');

            let payBadge = '';
            let quickActionsHtml = '';

            const safeUidAttr = escapeHtmlAdmin(String(u.id));
            if (isGirl) {
                payBadge = '<span class="status-badge paid"><i class="fa-solid fa-heart"></i> Free</span>';
            } else if (isPaid) {
                payBadge = '<span class="status-badge paid"><i class="fa-solid fa-crown"></i> Paid ₹199</span>';
            } else if (isExpired) {
                payBadge = '<span class="status-badge" style="background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;font-weight:700;"><i class="fa-solid fa-clock-rotate-left"></i> Expired ₹199</span>';
                quickActionsHtml = `
                    <button class="btn btn-sm" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(5,150,105,0.25);" data-uid="${safeUidAttr}" onclick="event.stopPropagation();adminApproveBoyPass(this.dataset.uid)" title="Renew / Approve ₹199 Pass">
                        <i class="fa-solid fa-rotate"></i> Renew
                    </button>`;
            } else if (isRejected) {
                payBadge = '<span class="status-badge" style="background:#FEE2E2;color:#DC2626;border:1px solid #FCA5A5;font-weight:700;" title="Reason: ' + escapeHtmlAdmin(u.rejectReason || '') + '"><i class="fa-solid fa-ban"></i> Rejected ₹199</span>';
                quickActionsHtml = `
                    <button class="btn btn-sm" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(5,150,105,0.25);" data-uid="${safeUidAttr}" onclick="event.stopPropagation();adminApproveBoyPass(this.dataset.uid)" title="Re-Approve Pass">
                        <i class="fa-solid fa-circle-check"></i> Re-Approve
                    </button>`;
            } else {
                payBadge = '<span class="status-badge pending" style="background:#FFFBEB;color:#B45309;border:1px solid #FCD34D;font-weight:700;"><i class="fa-solid fa-clock"></i> Pending ₹199</span>';
                quickActionsHtml = `
                    <div style="display:inline-flex;gap:4px;align-items:center;">
                        <button class="btn btn-sm" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(5,150,105,0.25);" data-uid="${safeUidAttr}" onclick="event.stopPropagation();adminApproveBoyPass(this.dataset.uid)" title="Approve WhatsApp Payment">
                            <i class="fa-solid fa-circle-check"></i> Approve
                        </button>
                        <button class="btn btn-sm" style="background:#DC2626;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(220,38,38,0.2);" data-uid="${safeUidAttr}" onclick="event.stopPropagation();openRejectPassModal(this.dataset.uid)" title="Reject Pass with Note">
                            <i class="fa-solid fa-circle-xmark"></i> Reject
                        </button>
                    </div>`;
            }

            const isSuspended = (u.accountStatus || u.account_status || u.status || '').toLowerCase() === 'suspended';
            const statusBadge = isSuspended
                ? '<span class="status-badge rejected"><i class="fa-solid fa-ban"></i> Suspended</span>'
                : '<span class="status-badge active"><i class="fa-solid fa-check"></i> Active</span>';
            const termsBadge = '<span class="status-badge" style="background:rgba(46,196,182,0.12);color:#2EC4B6;border:1px solid rgba(46,196,182,0.3);font-size:10px;padding:2px 7px;font-weight:700;" title="Terms & Privacy Policy Agreed"><i class="fa-solid fa-shield-halved"></i> Terms Agreed</span>';
            const photoCount = (Array.isArray(u.photos) && u.photos.length > 0) ? u.photos.length : 1;
            const photoBadge = photoCount > 1 ? `<span style="display:inline-flex;align-items:center;gap:3px;font-size:10.5px;color:var(--primary);font-weight:700;"><i class="fa-solid fa-camera"></i> ${photoCount}</span> • ` : '';
            const emailDisplay = (u.rawEmail || u.email || (u.raw_data && u.raw_data.email) || '').trim();
            const casteShort = (u.community || u.caste || '').trim();
            const safeAvatar = sanitizeSafeImageUrlAdmin(u.img || ((u.photos && u.photos[0]) || ''), 'images/default_avatar.png');

            row.innerHTML = `
    <img class="ravatar" src="${safeAvatar}" alt="${escapeHtmlAdmin(u.name || '')}" onerror="this.onerror=null;this.src='images/default_avatar.png';">
    <div class="rbody">
      <div class="rtitle">${escapeHtmlAdmin(u.name || '')}${isSuspended ? ' <span style="color:var(--error);font-size:11px;font-weight:800;">(Suspended)</span>' : ''}</div>
      <div class="rsub">${photoBadge}${emailDisplay ? `<strong style="color:var(--primary);"><i class="fa-solid fa-envelope" style="font-size:10px;"></i> ${escapeHtmlAdmin(emailDisplay)}</strong> • ` : ''}<i class="fa-solid fa-location-dot"></i> ${escapeHtmlAdmin(u.village || u.city || '')}${u.district ? ', ' + escapeHtmlAdmin(u.district) : ''} • ${isGirl ? 'Girl' : 'Boy'}${casteShort ? ` • ${escapeHtmlAdmin(casteShort)}` : ''}</div>
    </div>
    <div class="rmeta">
      ${quickActionsHtml}
      ${statusBadge}
      ${payBadge}
      ${termsBadge}
    </div>
    <i class="fa-solid fa-chevron-right chev"></i>`;
            row.addEventListener('click', () => openUserDetail(u.id));
            return row;
        }

        /* ============================================================ USER DETAIL ============================================================ */

        function openUserDetail(id) {
            if (!id && id !== 0) return;
            let u = null;
            let cleanId = id;
            if (typeof id === 'object' && id !== null) {
                u = id;
                cleanId = id.id || id.userId || id.user_id || id.email;
            }
            state.activeUserId = cleanId;
            try { sessionStorage.setItem('admin_activeUserId', String(cleanId)); } catch(_) {}
            const el = document.getElementById('userDetailContent');
            if (!u) {
                u = typeof findUser === 'function' ? findUser(cleanId) : (window.findUser ? window.findUser(cleanId) : null);
            }
            if (!u && Array.isArray(window.PROFILES)) {
                u = window.PROFILES.find(p => p && (String(p.id) === String(cleanId) || String(p.userId) === String(cleanId) || (p.email && p.email.toLowerCase() === String(cleanId).toLowerCase())));
            }
            if (!u && Array.isArray(USERS)) {
                u = USERS.find(p => p && (String(p.id) === String(cleanId) || String(p.userId) === String(cleanId) || (p.email && p.email.toLowerCase() === String(cleanId).toLowerCase())));
            }
            if (!u) {
                // If users have not arrived from Supabase yet (initial page load / refresh)
                if (!Array.isArray(USERS) || USERS.length === 0) {
                    if (el) {
                        el.innerHTML = `
                            <div class="center-txt" style="padding:60px 20px;">
                                <div style="width:48px;height:48px;border-radius:50%;border:3px solid rgba(123,44,191,0.18);border-top-color:var(--primary);animation:spin 0.8s linear infinite;margin:0 auto 16px;"></div>
                                <div style="font-weight:700;font-size:15px;color:var(--text);">Loading member profile...</div>
                                <div class="p-muted" style="font-size:13px;margin-top:4px;">Fetching live details from database...</div>
                            </div>
                        `;
                    }
                    if (typeof go === 'function' && !document.getElementById('scr-userdetail')?.classList.contains('active')) {
                        go('scr-userdetail');
                    }
                    return;
                }
                // If users have arrived from Supabase and this profile doesn't exist
                if (el) {
                    el.innerHTML = `
                        <div class="card center-txt" style="padding:40px 20px;margin-top:20px;border-radius:18px;">
                            <div style="width:60px;height:60px;border-radius:50%;background:rgba(230,57,70,0.1);color:var(--error);display:flex;align-items:center;justify-content:center;font-size:26px;margin:0 auto 14px;">
                                <i class="fa-solid fa-user-slash"></i>
                            </div>
                            <div style="font-size:17px;font-weight:800;color:var(--text);">Member Profile Not Available</div>
                            <p class="p-muted" style="margin:8px auto 20px;font-size:13px;max-width:320px;">This account might have been deleted, suspended, or does not exist.</p>
                            <button class="btn btn-primary" onclick="go('scr-users', true)" style="display:inline-flex;align-items:center;gap:8px;">
                                <i class="fa-solid fa-arrow-left"></i> Back to Members List
                            </button>
                        </div>
                    `;
                }
                if (typeof go === 'function' && !document.getElementById('scr-userdetail')?.classList.contains('active')) {
                    go('scr-userdetail');
                }
                return;
            }
            if (!el) return;
            const isGirl = u.gender === 'girls' || u.gender === 'Girl';
            const isPaid = isUserPaidInAdmin(u);
            const isExpired = !isGirl && Boolean(u.planExpiry && (Date.now() > new Date(u.planExpiry).setHours(23, 59, 59, 999)));
            const isRejected = !isGirl && (String(u.paymentStatus || u.payment_status || '').toLowerCase() === 'rejected');
            const payText = isGirl ? '<span class="status-badge paid"><i class="fa-solid fa-heart"></i> 100% Free (Girls)</span>' : (isPaid ? '<span class="status-badge paid"><i class="fa-solid fa-crown"></i> Paid ₹199 / 30 Days</span>' : (isExpired ? '<span class="status-badge expired" style="background:#FEF3C7;color:#92400E;border:1px solid #FCD34D;"><i class="fa-solid fa-clock-rotate-left"></i> Pass Expired</span>' : (isRejected ? '<span class="status-badge rejected"><i class="fa-solid fa-circle-xmark"></i> Pass Rejected</span>' : '<span class="status-badge pending">Unpaid</span>')));
            const isSuspended = (u.accountStatus || u.account_status || u.status || '').toLowerCase() === 'suspended';
            const statusBadge = isSuspended
                ? '<span class="status-badge rejected"><i class="fa-solid fa-ban"></i> Suspended Account</span>'
                : '<span class="status-badge active"><i class="fa-solid fa-check"></i> Active Account</span>';
            const termsBadgeDetail = '<span class="status-badge" style="background:rgba(46,196,182,0.12);color:#2EC4B6;border:1px solid rgba(46,196,182,0.35);font-weight:700;"><i class="fa-solid fa-shield-halved"></i> Terms Agreed</span>';

            // Photos: 1, 2, or 3 photos
            let photos = [];
            if (Array.isArray(u.photos) && u.photos.filter(Boolean).length > 0) {
                photos = u.photos.filter(Boolean);
            } else if (u.img) {
                photos = [u.img];
            }
            if (photos.length === 0 && u.img) photos = [u.img];

            const safeDetailUidAttr = escapeHtmlAdmin(String(u.id));
            const safeHeroAvatar = sanitizeSafeImageUrlAdmin(u.img || (photos[0] || ''), 'images/default_avatar.png');
            el.innerHTML = `
    <div class="center-txt" style="margin:6px 0 6px;">
      <img src="${safeHeroAvatar}" style="width:96px;height:96px;border-radius:50%;object-fit:cover;margin:0 auto 12px;box-shadow:var(--shadow-card);border:3px solid #fff;" alt="${escapeHtmlAdmin(u.name || '')}" onerror="this.onerror=null;this.src='images/default_avatar.png';">
      <div class="h-display h-lg">${escapeHtmlAdmin(u.name || '')}, ${escapeHtmlAdmin(u.age || '')}</div>
      <div class="p-muted" style="font-size:12.5px;margin-top:2px;"><i class="fa-solid fa-location-dot"></i> ${escapeHtmlAdmin(u.village || u.city || '')}${u.district ? ', ' + escapeHtmlAdmin(u.district) : ''}</div>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap;">
        <span class="status-badge ${isGirl ? 'female' : 'male'}">${isGirl ? 'Girl' : 'Boy'}</span>
        ${statusBadge}
        ${payText}
        ${termsBadgeDetail}
      </div>
    </div>



    ${isSuspended ? `
    <div class="card" style="margin-top:14px;background:var(--error-bg);border:1px solid rgba(217,4,41,0.2);padding:12px 14px;">
      <div style="color:var(--error);font-weight:800;font-size:13px;display:flex;align-items:center;gap:8px;"><i class="fa-solid fa-circle-exclamation"></i> This account is currently Suspended</div>
      <p style="font-size:12px;color:var(--text);margin-top:4px;">This profile is hidden from the community. You can reactivate it below anytime.</p>
    </div>` : ''}

    ${(!isGirl && isPaid) ? `
    <div class="card" style="margin-top:14px;background:#EEF2FF;border:1.2px solid #C7D2FE;border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
      <div>
        <div style="font-weight:800;color:#3730A3;font-size:13px;display:flex;align-items:center;gap:6px;">
          <i class="fa-solid fa-crown" style="color:#F59E0B;"></i> 30-Day Pass Active (વેરિફાઈડ પેઇડ એકાઉન્ટ)
        </div>
        <div style="font-size:11.5px;color:#4F46E5;margin-top:2px;">
          Valid until: <b>${escapeHtmlAdmin(u.planExpiry || 'Active 30 Days')}</b>
        </div>
      </div>
      <span class="status-badge paid" style="background:#E0E7FF;color:#4338CA;border:1px solid #A5B4FC;font-weight:800;font-size:11px;padding:4px 10px;">
        ✓ Pass Active
      </span>
    </div>` : ''}

    ${(!isGirl && isExpired) ? `
    <div class="card" style="margin-top:14px;background:#FFFBEB;border:1.5px solid #FCD34D;border-radius:14px;padding:14px 16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <div style="color:#92400E;font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px;">
          <i class="fa-solid fa-clock-rotate-left" style="color:#D97706;"></i> 30-Day Pass Expired (પાસ સમાપ્ત થયો છે)
        </div>
        <span style="font-size:11px;font-weight:800;background:rgba(217,119,6,0.15);color:#92400E;padding:2px 8px;border-radius:8px;">Expired on ${escapeHtmlAdmin(u.planExpiry || '')}</span>
      </div>
      <p style="font-size:12px;color:#78350F;line-height:1.45;margin:0 0 12px;">
        આ ઉમેદવારનો ૩૦ દિવસનો પાસ પૂરો થઈ ગયો છે. જો તેમણે ફરી ₹199 નું રીન્યુઅલ પેમેન્ટ કર્યું હોય, તો નીચે ક્લિક કરીને ફરીથી ૩૦ દિવસ માટે એક્ટિવ કરો.
      </p>
      <button class="btn" style="background:#059669;color:#fff;border:none;border-radius:10px;padding:11px 16px;font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:8px;cursor:pointer;width:100%;justify-content:center;box-shadow:0 3px 12px rgba(5,150,105,0.3);" data-uid="${safeDetailUidAttr}" onclick="adminApproveBoyPass(this.dataset.uid)">
        <i class="fa-solid fa-rotate"></i> Renew ₹199 Pass (નવો ૩૦ દિવસનો પાસ શરૂ કરો)
      </button>
    </div>` : ''}

    ${(!isGirl && isRejected) ? `
    <div class="card" style="margin-top:14px;background:#FFF5F5;border:1.5px solid #FCA5A5;border-radius:14px;padding:14px 16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <div style="color:#991B1B;font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px;">
          <i class="fa-solid fa-circle-xmark" style="color:#DC2626;"></i> 30-Day Pass Rejected (પેમેન્ટ અસ્વીકાર થયેલ)
        </div>
        <span style="font-size:11px;font-weight:800;background:rgba(220,38,38,0.12);color:#991B1B;padding:2px 8px;border-radius:8px;">Rejected</span>
      </div>
      <div style="background:#fff;border:1px solid #FECACA;border-radius:8px;padding:10px 12px;font-size:12.5px;color:#7F1D1D;line-height:1.5;margin-bottom:12px;">
        <b>રિજેક્શન કારણ / Reason:</b> ${escapeHtmlAdmin(u.rejectReason || 'અમાન્ય અથવા અસ્પષ્ટ સ્ક્રીનશોટ')}
      </div>
      <button class="btn" style="background:#059669;color:#fff;border:none;border-radius:10px;padding:11px 16px;font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:8px;cursor:pointer;width:100%;justify-content:center;box-shadow:0 3px 12px rgba(5,150,105,0.3);" data-uid="${safeDetailUidAttr}" onclick="adminApproveBoyPass(this.dataset.uid)">
        <i class="fa-solid fa-circle-check"></i> Re-Approve ₹199 Pass (જો ફરી સાચું પેમેન્ટ મોકલ્યું હોય)
      </button>
    </div>` : ''}

    ${(!isGirl && !isPaid && !isExpired && !isRejected) ? `
    <div class="card" style="margin-top:14px;background:linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%);border:1.5px solid #FCD34D;border-radius:14px;padding:14px 16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <div style="color:#92400E;font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px;">
          <i class="fa-solid fa-clock" style="color:#D97706;"></i> 30-Day Pass Approval Pending (વોટ્સએપ સ્ક્રીનશોટ મંજૂરી)
        </div>
        <span style="font-size:11px;font-weight:800;background:rgba(217,119,6,0.15);color:#92400E;padding:2px 8px;border-radius:8px;">₹199 Plan</span>
      </div>
      <p style="font-size:12px;color:#78350F;line-height:1.45;margin:0 0 12px;">
        જો આ ઉમેદવારે WhatsApp પર ₹199 નો UPI પેમેન્ટ સ્ક્રીનશોટ મોકલ્યો હોય, તો નીચેથી Approve કરો અથવા જો સ્ક્રીનશોટ ખોટો હોય તો Reject કરો.
      </p>
      <div style="display:flex;gap:10px;">
        <button class="btn" style="background:#059669;color:#fff;border:none;border-radius:10px;padding:11px 16px;font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;justify-content:center;box-shadow:0 3px 12px rgba(5,150,105,0.3);" data-uid="${safeDetailUidAttr}" onclick="adminApproveBoyPass(this.dataset.uid)">
          <i class="fa-solid fa-circle-check"></i> ✓ Approve ₹199 Pass
        </button>
        <button class="btn" style="background:#DC2626;color:#fff;border:none;border-radius:10px;padding:11px 16px;font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;justify-content:center;box-shadow:0 3px 12px rgba(220,38,38,0.25);" data-uid="${safeDetailUidAttr}" onclick="openRejectPassModal(this.dataset.uid)">
          <i class="fa-solid fa-circle-xmark"></i> ✕ Reject Pass
        </button>
      </div>
    </div>` : ''}

    <div class="section-label">Admin Controls & Actions</div>
    <div class="card" style="padding:14px;margin-bottom:16px;">
      <div class="toggle-row" style="margin-bottom:12px;">
        <div><div class="tlabel" style="font-weight:700;">Live Search Visibility</div><div class="tsub">Toggle whether this profile appears in live searches</div></div>
        <button class="toggle ${(u.visible !== false && u.visible !== 'false' && u.visible !== 0) ? 'on' : ''}" data-uid="${safeDetailUidAttr}" onclick="toggleVisible(this.dataset.uid, this)"></button>
      </div>
      <div class="btn-row" style="margin-bottom:8px;">
        <button class="btn btn-primary" style="flex:1;" data-uid="${safeDetailUidAttr}" onclick="openAdminEditUserModal(this.dataset.uid)">
          <i class="fa-solid fa-user-pen"></i> Edit Profile Details
        </button>
      </div>
      <div class="btn-row">
        <button class="btn btn-outline" style="flex:1;" data-uid="${safeDetailUidAttr}" onclick="openSuspendModal(this.dataset.uid)">
          <i class="fa-solid fa-power-off"></i> ${isSuspended ? 'Reactivate Account' : 'Suspend Account'}
        </button>
        <button class="btn btn-danger" style="flex:1;" data-uid="${safeDetailUidAttr}" onclick="openDeleteModal(this.dataset.uid)">
          <i class="fa-solid fa-trash"></i> Delete Account
        </button>
      </div>
    </div>

    <!-- Legal Agreement & Consent Verification -->
    <div class="section-label">Legal Agreement & Consent Verification</div>
    <div class="card" style="padding:14px;margin-bottom:16px;background:linear-gradient(135deg, rgba(123,44,191,0.03), rgba(46,196,182,0.06));border:1.5px solid rgba(46,196,182,0.35);border-radius:16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="width:40px;height:40px;border-radius:12px;background:rgba(46,196,182,0.18);color:#2EC4B6;display:flex;align-items:center;justify-content:center;font-size:18px;border:1px solid rgba(46,196,182,0.3);">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <div>
            <div style="font-weight:800;font-size:13.5px;color:var(--text);">Terms &amp; Privacy Policy Agreed</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">User verified &amp; accepted Terms of Service, Privacy Policy &amp; Refund Policy</div>
          </div>
        </div>
        <span class="status-badge active" style="font-size:11px;padding:4px 10px;background:rgba(46,196,182,0.15);color:#2EC4B6;border:1px solid rgba(46,196,182,0.35);">
          <i class="fa-solid fa-check-double"></i> Verified
        </span>
      </div>
      <div style="margin-top:12px;padding-top:10px;border-top:1px dashed rgba(0,0,0,0.08);font-size:12px;color:var(--text-muted);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <span><i class="fa-regular fa-calendar-check" style="margin-right:5px;color:#2EC4B6;"></i> Acceptance Timestamp:</span>
        <span style="font-weight:800;color:var(--text);">${formatConsentDate(u.agreedTermsAt || u.registered || u.created_at)}</span>
      </div>
    </div>

    <!-- Uploaded Photos (1, 2, or 3) Gallery -->
    <div class="section-label" style="display:flex;align-items:center;justify-content:space-between;margin-top:16px;">
      <span>Uploaded Photos (${photos.length})</span>
      <span style="font-size:11.5px;color:var(--text-muted);font-weight:600;">
        ${photos.length === 1 ? '1 Photo uploaded' : `${photos.length} Photos uploaded`}
      </span>
    </div>
    <div class="admin-photo-grid count-${Math.min(photos.length, 3)}">
      ${photos.map((pUrl, idx) => {
          const isMain = idx === 0;
          const badgeTxt = isMain ? 'Slot 1 (Main Profile)' : `Photo ${idx + 1}`;
          const safeUrl = sanitizeSafeImageUrlAdmin(pUrl, 'images/default_avatar.png');
          const safeName = escapeHtmlAdmin(u.name || 'Member');
          return `
          <div class="admin-photo-card" data-url="${escapeHtmlAdmin(safeUrl)}" data-title="${safeName} - ${badgeTxt}" data-badge="${badgeTxt}" onclick="openAdminPhotoPreview(this.dataset.url, this.dataset.title, this.dataset.badge)" title="Click to view full photo">
            <span class="photo-badge ${isMain ? 'main' : ''}">${badgeTxt}</span>
            <img src="${safeUrl}" alt="${safeName} photo ${idx + 1}" onerror="this.onerror=null;this.src='images/default_avatar.png';">
            <div class="photo-zoom-hint"><i class="fa-solid fa-expand"></i></div>
          </div>`;
      }).join('')}
    </div>

    <div class="section-label">Personal Details</div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-calendar-days"></i> Date of Birth</div><div class="dval">${escapeHtmlAdmin(u.dob || (u.age ? u.age + ' Years' : '—'))}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-heart-pulse"></i> Physical Status</div><div class="dval">${escapeHtmlAdmin(u.physical || 'Normal')}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-ring"></i> Marital Status</div><div class="dval">${escapeHtmlAdmin(u.marital || 'Unmarried')}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-users"></i> Caste / Community</div><div class="dval">${escapeHtmlAdmin(u.community || u.caste || '—')}</div></div>

    <div class="section-label">Residential Address</div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-location-dot"></i> Village / City</div><div class="dval">${escapeHtmlAdmin(u.village || u.city || '—')}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-map"></i> Taluka</div><div class="dval">${escapeHtmlAdmin(u.taluka || '—')}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-map-location-dot"></i> District</div><div class="dval">${escapeHtmlAdmin(u.district || '—')}</div></div>

    <div class="section-label">Account Information</div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-envelope"></i> Email (Google Auth)</div><div class="dval"><strong style="font-size:14px;color:var(--text);">${escapeHtmlAdmin(u.rawEmail || u.email || (u.raw_data && u.raw_data.email) || '—')}</strong></div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-calendar-days"></i> Registered Date</div><div class="dval">${escapeHtmlAdmin(u.registered || '—')}</div></div>

    <div class="section-label">Interests & Matches <span class="sl-action" onclick="setInterestTab('pending');go('scr-interests')">View all</span></div>
    <div id="userInterestsWrap"></div>
`;
            if (typeof go === 'function' && !document.getElementById('scr-userdetail')?.classList.contains('active')) {
                go('scr-userdetail');
            }
            renderUserInterestsMini(u.id);
        }

        async function approveMemberProfile(id) {
            const u = (typeof findUser === 'function') ? findUser(id) : USERS.find(x => String(x.id) === String(id));
            if (!u) return;

            u.visible = true;
            u.accountStatus = 'active';
            u.verifyStatus = 'approved';
            u.approvedDate = new Date().toISOString();

            if (typeof saveAdminData === 'function') saveAdminData();

            // Synchronize local caches for any active tab or storage
            try {
                if (Array.isArray(window.PROFILES)) {
                    const pIdx = window.PROFILES.findIndex(p => p && (String(p.id) === String(u.id) || (p.email && u.email && p.email.toLowerCase() === u.email.toLowerCase())));
                    if (pIdx !== -1) {
                        window.PROFILES[pIdx].visible = true;
                        window.PROFILES[pIdx].accountStatus = 'active';
                        window.PROFILES[pIdx].verifyStatus = 'approved';
                    }
                }
                const cachedProfiles = JSON.parse(sessionStorage.getItem('mangalSetu_profiles') || '[]');
                if (Array.isArray(cachedProfiles) && cachedProfiles.length > 0) {
                    const cpIdx = cachedProfiles.findIndex(p => p && (String(p.id) === String(u.id) || (p.email && u.email && p.email.toLowerCase() === u.email.toLowerCase())));
                    if (cpIdx !== -1) {
                        cachedProfiles[cpIdx].visible = true;
                        cachedProfiles[cpIdx].accountStatus = 'active';
                        cachedProfiles[cpIdx].verifyStatus = 'approved';
                        sessionStorage.setItem('mangalSetu_profiles', JSON.stringify(cachedProfiles));
                    }
                }
            } catch (_) {}

            // Sync to live Supabase PostgreSQL
            if (typeof supabaseUpdateProfileStatus === 'function') {
                try {
                    await supabaseUpdateProfileStatus(u.id, {
                        visible: true,
                        accountStatus: 'active',
                        verifyStatus: 'approved',
                        email: u.email
                    });
                    console.info('[Admin] Member profile approved & activated in Supabase:', u.id);
                } catch (err) {
                    console.warn('[Admin] Approve sync note:', err);
                }
            }

            if (typeof showToast === 'function') {
                showToast(`✅ ${u.name}'s profile approved & published live! ✨`);
            }

            // Refresh UI
            if (typeof openUserDetail === 'function') {
                openUserDetail(u.id);
            }
            if (typeof renderUsers === 'function') {
                renderUsers();
            }
        }
        window.approveMemberProfile = approveMemberProfile;


        /* ============================================================ INTERESTS & MATCHES ============================================================ */
        function setInterestTab(t) {
            state.interestTab = t;
            document.querySelectorAll('#interestTabs button').forEach(b => b.classList.toggle('active', b.dataset.i === t));
            renderInterests();
        }

        function renderInterests() {
            buildTabbar('tabbarInterests', 'interests');
            const pCount = INTERESTS.filter(i => (i.status || '').toLowerCase() === 'pending').length;
            const aCount = INTERESTS.filter(i => (i.status || '').toLowerCase() === 'accepted').length;
            const dCount = INTERESTS.filter(i => (i.status || '').toLowerCase() === 'declined').length;

            const pEl = document.getElementById('intCountPending');
            const aEl = document.getElementById('intCountAccepted');
            const dEl = document.getElementById('intCountDeclined');
            if (pEl) pEl.textContent = pCount;
            if (aEl) aEl.textContent = aCount;
            if (dEl) dEl.textContent = dCount;

            const currentTab = (state.interestTab || 'pending').toLowerCase();
            const list = INTERESTS.filter(i => (i.status || '').toLowerCase() === currentTab);
            const wrap = document.getElementById('interestList');
            if (!wrap) return;
            wrap.innerHTML = '';

            if (list.length === 0) {
                const msg = {
                    pending: ['hourglass-half', 'No pending requests', 'Interest requests waiting on a response will show up here.'],
                    accepted: ['heart-circle-check', 'No matches yet', 'Accepted interest requests (matches) will show up here.'],
                    declined: ['circle-xmark', 'No declined requests', 'Declined interest requests will show up here.']
                }[currentTab] || ['hourglass-half', 'No requests', 'No data for this category.'];
                wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-${msg[0]}"></i><h3>${msg[1]}</h3><p>${msg[2]}</p></div>`;
                return;
            }

            list.forEach(i => {
                const from = findUser(i.fromUserId) || {
                    id: i.fromUserId,
                    name: i.senderName || ('Member #' + i.fromUserId),
                    img: i.senderPhoto || 'images/default_avatar.png'
                };
                const to = findUser(i.toUserId) || {
                    id: i.toUserId,
                    name: i.receiverName || ('Member #' + i.toUserId),
                    img: i.receiverPhoto || 'images/default_avatar.png'
                };

                const row = document.createElement('div');
                row.className = 'row-item';
                const safeFromImg = sanitizeSafeImageUrlAdmin(from.img, 'images/default_avatar.png');
                const safeToImg = sanitizeSafeImageUrlAdmin(to.img, 'images/default_avatar.png');
                const safeStatusCls = String(i.status || 'pending').replace(/[^a-zA-Z0-9_-]/g, '');
                row.innerHTML = `
      <div class="pair-row"><img src="${safeFromImg}" alt="${escapeHtmlAdmin(from.name)}"><img src="${safeToImg}" alt="${escapeHtmlAdmin(to.name)}"></div>
      <div class="rbody" style="margin-left:6px;">
        <div class="rtitle" style="font-size:13px;">${escapeHtmlAdmin(from.name)} <i class="fa-solid fa-arrow-right pair-arrow"></i> ${escapeHtmlAdmin(to.name)}</div>
        <div class="rsub">${escapeHtmlAdmin(i.date || '')}${i.senderCaste ? ' · ' + escapeHtmlAdmin(i.senderCaste) : ''}</div>
      </div>
      <span class="status-badge ${safeStatusCls}">${fmtStatus(i.status)}</span>
      <i class="fa-solid fa-chevron-right chev"></i>`;
                row.addEventListener('click', () => openInterestDetail(i.id));
                wrap.appendChild(row);
            });
        }

        function openInterestDetail(interestId) {
            if (!interestId && interestId !== 0) return;
            state.activeInterestId = interestId;
            try { sessionStorage.setItem('admin_activeInterestId', String(interestId)); } catch(_) {}
            const el = document.getElementById('interestDetailContent');
            const i = Array.isArray(INTERESTS) ? INTERESTS.find(x => String(x.id) === String(interestId)) : null;
            if (!i) {
                if (!Array.isArray(INTERESTS) || INTERESTS.length === 0) {
                    if (el) {
                        el.innerHTML = `
                            <div class="center-txt" style="padding:60px 20px;">
                                <div style="width:48px;height:48px;border-radius:50%;border:3px solid rgba(123,44,191,0.18);border-top-color:var(--primary);animation:spin 0.8s linear infinite;margin:0 auto 16px;"></div>
                                <div style="font-weight:700;font-size:15px;color:var(--text);">Loading request details...</div>
                                <div class="p-muted" style="font-size:13px;margin-top:4px;">Fetching live details from database...</div>
                            </div>
                        `;
                    }
                    if (typeof go === 'function' && !document.getElementById('scr-interestdetail')?.classList.contains('active')) {
                        go('scr-interestdetail');
                    }
                    return;
                }
                if (el) {
                    el.innerHTML = `
                        <div class="card center-txt" style="padding:40px 20px;margin-top:20px;border-radius:18px;">
                            <div style="font-size:17px;font-weight:800;color:var(--text);">Request Not Available</div>
                            <p class="p-muted" style="margin:8px auto 20px;font-size:13px;">This interest request may have been removed or does not exist.</p>
                            <button class="btn btn-primary" onclick="go('scr-interests', true)" style="display:inline-flex;align-items:center;gap:8px;">
                                <i class="fa-solid fa-arrow-left"></i> Back to Interests
                            </button>
                        </div>
                    `;
                }
                if (typeof go === 'function' && !document.getElementById('scr-interestdetail')?.classList.contains('active')) {
                    go('scr-interestdetail');
                }
                return;
            }
            const from = (typeof findUser === 'function' ? findUser(i.fromUserId) : null) || {
                id: i.fromUserId,
                name: i.senderName || ('Member #' + i.fromUserId),
                img: i.senderPhoto || 'images/default_avatar.png'
            };
            const to = (typeof findUser === 'function' ? findUser(i.toUserId) : null) || {
                id: i.toUserId,
                name: i.receiverName || ('Member #' + i.toUserId),
                img: i.receiverPhoto || 'images/default_avatar.png'
            };

            if (!el) return;
            const safeStatusCls = String(i.status || 'pending').toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '');
            const safeFromImg = sanitizeSafeImageUrlAdmin(from.img, 'images/default_avatar.png');
            const safeToImg = sanitizeSafeImageUrlAdmin(to.img, 'images/default_avatar.png');
            const safeFromId = escapeHtmlAdmin(String(from.id || ''));
            const safeToId = escapeHtmlAdmin(String(to.id || ''));
            el.innerHTML = `
    <div class="center-txt" style="margin-bottom:18px;">
      <span class="status-badge ${safeStatusCls}" style="font-size:12px;padding:7px 16px;">${fmtStatus(i.status)}</span>
      <div class="p-muted" style="margin-top:8px;font-size:12px;">${escapeHtmlAdmin(i.date || '')}</div>
    </div>
    <div style="display:flex;align-items:center;justify-content:center;gap:18px;margin-bottom:22px;">
      <div class="center-txt" style="cursor:pointer;" data-uid="${safeFromId}" onclick="openUserDetail(this.dataset.uid)">
        <img src="${safeFromImg}" style="width:72px;height:72px;border-radius:20px;object-fit:cover;box-shadow:var(--shadow-card);" alt="${escapeHtmlAdmin(from.name)}">
        <div style="font-weight:800;font-size:13px;margin-top:8px;">${escapeHtmlAdmin(from.name)}</div>
        <div class="p-muted" style="font-size:11px;">Sender</div>
      </div>
      <i class="fa-solid fa-heart" style="color:var(--primary);font-size:20px;"></i>
      <div class="center-txt" style="cursor:pointer;" data-uid="${safeToId}" onclick="openUserDetail(this.dataset.uid)">
        <img src="${safeToImg}" style="width:72px;height:72px;border-radius:20px;object-fit:cover;box-shadow:var(--shadow-card);" alt="${escapeHtmlAdmin(to.name)}">
        <div style="font-weight:800;font-size:13px;margin-top:8px;">${escapeHtmlAdmin(to.name)}</div>
        <div class="p-muted" style="font-size:11px;">Receiver</div>
      </div>
    </div>

    <div class="section-label" style="margin-top:0;">Details</div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-paper-plane"></i> Sent by</div><div class="dval">${escapeHtmlAdmin(from.name)}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-inbox"></i> Sent to</div><div class="dval">${escapeHtmlAdmin(to.name)}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-clock"></i> Sent</div><div class="dval">${escapeHtmlAdmin(i.date || '')}</div></div>
    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-circle-info"></i> Status</div><div class="dval"><span class="status-badge ${safeStatusCls}">${fmtStatus(i.status)}</span></div></div>

    ${(i.status || '').toLowerCase() === 'accepted' ? `
    <div class="section-label">Conversation</div>
    <p class="p-muted" style="margin-top:-8px;margin-bottom:12px;">This request turned into a match — view live chat messages for safety and moderation.</p>
    <button class="btn btn-outline" data-from="${safeFromId}" data-to="${safeToId}" onclick="openChatMonitor(this.dataset.from, this.dataset.to)"><i class="fa-solid fa-comments"></i> View live conversation</button>
    ` : ''}

    <button class="btn btn-ghost" style="margin-top:18px;" onclick="goBack()"><i class="fa-solid fa-arrow-left"></i> Back to list</button>
    `;
            if (typeof go === 'function' && !document.getElementById('scr-interestdetail')?.classList.contains('active')) {
                go('scr-interestdetail');
            }
        }

        async function openChatMonitor(userIdA, userIdB, silentRefresh = false) {
            window.activeChatMonitorPair = { userA: userIdA, userB: userIdB };
            try {
                sessionStorage.setItem('admin_chatUserA', userIdA);
                sessionStorage.setItem('admin_chatUserB', userIdB);
            } catch(e) {}
            const a = findUser(userIdA) || { id: userIdA, name: 'User #' + userIdA, img: 'images/default_avatar.png' };
            const b = findUser(userIdB) || { id: userIdB, name: 'User #' + userIdB, img: 'images/default_avatar.png' };

            const header = document.getElementById('chatMonitorHeader');
            if (header) {
                header.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;">
      <div class="pair-row"><img src="${escapeHtmlAdmin(a.img)}" alt="${escapeHtmlAdmin(a.name)}"><img src="${escapeHtmlAdmin(b.img)}" alt="${escapeHtmlAdmin(b.name)}"></div>
      <div style="margin-left:6px;">
        <div style="font-weight:800;font-size:14.5px;">${escapeHtmlAdmin(a.name)} &amp; ${escapeHtmlAdmin(b.name)}</div>
        <div class="p-muted" style="font-size:11.5px;"><i class="fa-solid fa-cloud" style="color:var(--success);margin-right:4px;"></i> Live Matched Conversation (Supabase DB)</div>
      </div>
    </div>`;
            }

            const wrap = document.getElementById('chatMonitorMessages');
            if (!wrap) return;
            if (!silentRefresh) {
                wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-circle-notch fa-spin"></i><h3>Loading conversation...</h3></div>`;
                go('scr-chatmonitor');
            }

            let messages = [];
            if (typeof supabaseFetchChatMessagesForAdmin === 'function') {
                messages = await supabaseFetchChatMessagesForAdmin(userIdA, userIdB);
            }
            if (!messages || messages.length === 0) {
                const key1 = `${userIdA}-${userIdB}`, key2 = `${userIdB}-${userIdA}`;
                messages = CHAT_LOGS[key1] || CHAT_LOGS[key2] || [];
            }

            wrap.innerHTML = '';
            if (messages.length === 0) {
                wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-comments"></i><h3>No messages yet</h3><p>This match hasn't exchanged any messages so far.</p></div>`;
            } else {
                messages.forEach(m => {
                    const senderId = m.from || m.senderId;
                    const isA = String(senderId) === String(userIdA);
                    const sender = isA ? a : b;
                    const isDeleted = !!(m.isDeleted || m.is_deleted);
                    const row = document.createElement('div');
                    row.className = 'chat-bubble-row';
                    row.style.justifyContent = isA ? 'flex-start' : 'flex-end';

                    let displayText = escapeHtmlAdmin(m.text || '');
                    if (isDeleted) {
                        displayText = `<i class="fa-solid fa-ban" style="opacity:0.75;margin-right:4px;"></i><span style="font-style:italic;opacity:0.85;">This message was deleted by author</span>`;
                    }
                    const editedBadge = m.edited ? `<span style="font-size:9.5px;opacity:0.85;margin-left:6px;"><i class="fa-solid fa-pen-nib"></i> Edited</span>` : '';

                    row.innerHTML = `<div class="chat-bubble" style="background:${isA ? 'var(--surface)' : 'var(--grad-primary)'};color:${isA ? 'var(--text)' : '#fff'};border:1px solid ${isA ? 'var(--border)' : 'transparent'};max-width:82%;border-radius:14px;padding:10px 14px;box-shadow:var(--shadow-card);">
                        <div style="font-size:10.5px;font-weight:800;opacity:.8;margin-bottom:3px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                            <span>${escapeHtmlAdmin(sender ? sender.name : ('User #' + senderId))}</span>
                            ${editedBadge}
                        </div>
                        <div style="font-size:13px;line-height:1.4;">${displayText}</div>
                        <div class="ctime" style="font-size:10px;opacity:0.75;margin-top:4px;text-align:right;">${escapeHtmlAdmin(m.time || '')}</div>
                    </div>`;
                    wrap.appendChild(row);
                });
            }
        }

        /* ============================================================ PAYMENTS ============================================================ */
        function setPayTab(t) {
            state.payTab = t;
            document.querySelectorAll('#payTabs button').forEach(b => b.classList.toggle('active', b.dataset.p === t));
            renderPayments();
        }

        function renderPayments() {
            buildTabbar('tabbarPay', 'pay');
            const revenue = PAYMENTS.filter(p => p.status === 'success' || p.status === 'paid').reduce((s, p) => s + (Number(p.amount) || 0), 0);
            document.getElementById('payTotalRevenue').textContent = '₹' + revenue;
            document.getElementById('payTotalTxns').textContent = PAYMENTS.length;
            document.getElementById('payFailedCount').textContent = PAYMENTS.filter(p => p.status === 'failed').length;

            let list = PAYMENTS.slice();
            if (state.payTab !== 'all') list = list.filter(p => p.status === state.payTab);
            const wrap = document.getElementById('payList');
            wrap.innerHTML = '';
            if (list.length === 0) {
                wrap.innerHTML =
                    `<div class="empty-state"><i class="fa-solid fa-receipt"></i><h3>No transactions</h3><p>Nothing to show for this filter yet.</p></div>`; return;
            }
            list.forEach(p => {
                const u = findUser(p.userId);
                const row = document.createElement('div');
                row.className = 'row-item';
                const safeAvatar = sanitizeSafeImageUrlAdmin(u ? u.img : '', 'images/default_avatar.png');
                const safeStatusCls = String(p.status || 'pending').toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '');
                const safeAmt = Number(p.amount) || 0;
                row.innerHTML = `
      <img class="ravatar" src="${safeAvatar}" alt="${escapeHtmlAdmin(u ? u.name : 'Member')}" onerror="this.onerror=null;this.src='images/default_avatar.png';">
      <div class="rbody">
        <div class="rtitle">${escapeHtmlAdmin(u ? u.name : 'Unknown member')}</div>
        <div class="rsub">${escapeHtmlAdmin(p.plan || '')} · ${escapeHtmlAdmin(p.method || '')} · ${escapeHtmlAdmin(p.id || '')}</div>
      </div>
      <div class="rmeta"><span class="ramount">₹${safeAmt}</span><span class="status-badge ${safeStatusCls}">${fmtStatus(p.status)}</span></div>`;
                row.addEventListener('click', () => openPayDetail(p.id));
                wrap.appendChild(row);
            });
        }

        function openPayDetail(txnId) {
            const p = PAYMENTS.find(x => x.id === txnId);
            if (!p) return;
            const u = findUser(p.userId);
            state.activePayId = txnId;
            try { sessionStorage.setItem('admin_activePayId', String(txnId)); } catch(_) {}

            const modalBody = document.getElementById('payDetailBody');
            if (modalBody) {
                const safeStatusCls = String(p.status || 'pending').toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '');
                const safeAmt = Number(p.amount) || 0;
                modalBody.innerHTML = `
                    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-receipt"></i> Transaction ID</div><div class="dval"><b style="color:var(--primary);">${escapeHtmlAdmin(p.id)}</b></div></div>
                    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-user"></i> Member Name</div><div class="dval" style="font-weight:700;">${escapeHtmlAdmin(u ? u.name : 'Unknown member')}</div></div>
                    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-layer-group"></i> Plan</div><div class="dval">${escapeHtmlAdmin(p.plan)}</div></div>
                    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-indian-rupee-sign"></i> Amount Paid</div><div class="dval" style="font-family:var(--font-display);font-size:15px;font-weight:700;color:var(--primary-dark);">₹${safeAmt}</div></div>
                    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-mobile-screen-button"></i> Payment Method</div><div class="dval">${escapeHtmlAdmin(p.method)}</div></div>
                    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-circle-info"></i> Status</div><div class="dval"><span class="status-badge ${safeStatusCls}">${fmtStatus(p.status)}</span></div></div>
                    <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-clock"></i> Date &amp; Time</div><div class="dval">${escapeHtmlAdmin(p.date)} · ${escapeHtmlAdmin(p.time || '')}</div></div>
                `;
                openModal('modalPayDetail');
            } else {
                showToast(`${p.id} · ${fmtStatus(p.status)} · ₹${p.amount}`);
            }
        }

        /* ============================================================ PROFILE VISIBILITY MANAGEMENT & PASS APPROVAL ============================================================ */
        let currentProfileMgmtTab = 'all';

        function setProfileMgmtTab(tab, btn) {
            currentProfileMgmtTab = tab;
            document.querySelectorAll('#profileMgmtTabs .filter-pill').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            const searchVal = document.getElementById('profileMgmtSearch') ? document.getElementById('profileMgmtSearch').value : '';
            renderProfileMgmt(searchVal);
        }
        window.setProfileMgmtTab = setProfileMgmtTab;

        function renderProfileMgmt(query) {
            const checkBoy = typeof isBoyGender === 'function' ? isBoyGender : g => (g === 'boys' || g === 'Boy' || g === 'boy');
            const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');
            const isPaidBoy = u => {
                if (!checkBoy(u.gender)) return false;
                const status = (u.paymentStatus || u.payment_status || '').toLowerCase();
                const isActive = (status === 'active' || status === 'paid');
                if (isActive && u.planExpiry) {
                    const exp = new Date(u.planExpiry);
                    exp.setHours(23, 59, 59, 999);
                    return exp.getTime() >= Date.now();
                }
                return isActive;
            };

            let allActive = USERS.filter(u => u && u.accountStatus !== 'suspended' && (u.accountStatus || u.account_status) !== 'deleted' && (typeof isUserPurged !== 'function' || !isUserPurged(u)));
            
            // Tab counter calculations
            const totalCount = allActive.length;
            const girlsCount = allActive.filter(u => checkGirl(u.gender)).length;
            const paidBoysCount = allActive.filter(u => isPaidBoy(u)).length;
            const unpaidBoysCount = allActive.filter(u => checkBoy(u.gender) && !isPaidBoy(u)).length;

            if (document.getElementById('pCountAll')) document.getElementById('pCountAll').textContent = totalCount;
            if (document.getElementById('pCountGirls')) document.getElementById('pCountGirls').textContent = girlsCount;
            if (document.getElementById('pCountPaidBoys')) document.getElementById('pCountPaidBoys').textContent = paidBoysCount;
            if (document.getElementById('pCountUnpaidBoys')) document.getElementById('pCountUnpaidBoys').textContent = unpaidBoysCount;

            // Filter list by selected tab
            let list = allActive.slice();
            if (currentProfileMgmtTab === 'girls') {
                list = list.filter(u => checkGirl(u.gender));
            } else if (currentProfileMgmtTab === 'paid_boys') {
                list = list.filter(u => isPaidBoy(u));
            } else if (currentProfileMgmtTab === 'unpaid_boys') {
                list = list.filter(u => checkBoy(u.gender) && !isPaidBoy(u));
            }

            // Search filter
            if (query) {
                const q = query.toLowerCase().trim();
                list = list.filter(u => {
                    return ((u.name || '').toLowerCase().includes(q)) ||
                           ((u.city || u.village || '').toLowerCase().includes(q)) ||
                           ((u.district || '').toLowerCase().includes(q)) ||
                           ((u.email || '').toLowerCase().includes(q)) ||
                           ((u.community || u.caste || '').toLowerCase().includes(q));
                });
            }

            const wrap = document.getElementById('profileMgmtList');
            if (!wrap) return;
            wrap.innerHTML = '';
            if (list.length === 0) {
                wrap.innerHTML =
                    `<div class="empty-state"><i class="fa-solid fa-id-card-clip"></i><h3>No profiles found</h3><p>Try switching tabs or clear your search term.</p></div>`; 
                return;
            }

            list.forEach(u => {
                const row = document.createElement('div');
                row.className = 'row-item';
                row.style.cursor = 'pointer';
                row.style.padding = '12px 14px';
                row.style.marginBottom = '10px';
                row.style.background = '#fff';
                row.style.border = '1px solid var(--border)';
                row.style.borderRadius = '12px';
                row.style.transition = 'all 0.15s ease';

                row.addEventListener('mouseenter', () => {
                    row.style.background = '#F9FAFB';
                    row.style.borderColor = 'rgba(123,44,191,0.35)';
                });
                row.addEventListener('mouseleave', () => {
                    row.style.background = '#fff';
                    row.style.borderColor = 'var(--border)';
                });

                row.addEventListener('click', () => {
                    if (typeof openUserDetail === 'function') {
                        openUserDetail(u.id);
                    }
                });

                const isGirl = checkGirl(u.gender);
                const isPaid = isPaidBoy(u);
                const isExpired = !isGirl && Boolean(u.planExpiry && (Date.now() > new Date(u.planExpiry).setHours(23, 59, 59, 999)));
                const isRejected = !isGirl && (String(u.paymentStatus || u.payment_status || '').toLowerCase() === 'rejected');
                const isUnpaidBoy = !isGirl && !isPaid && !isExpired && !isRejected;
                const emailLabel = (u.rawEmail || u.email || (u.raw_data && u.raw_data.email) || '—').trim();
                const fallbackPhoto = isGirl ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop';
                const photo = sanitizeSafeImageUrlAdmin(u.img, fallbackPhoto);
                const safeUidAttr = escapeHtmlAdmin(String(u.id));

                let badgeHtml = '';
                if (isGirl) {
                    badgeHtml = `<span style="font-size:11px;font-weight:700;background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;padding:2px 8px;border-radius:10px;display:inline-flex;align-items:center;gap:4px;"><i class="fa-solid fa-person-dress"></i> Girls Free</span>`;
                } else if (isPaid) {
                    badgeHtml = `<span style="font-size:11px;font-weight:700;background:#EEF2FF;color:#4338CA;border:1px solid #C7D2FE;padding:2px 8px;border-radius:10px;display:inline-flex;align-items:center;gap:4px;"><i class="fa-solid fa-crown" style="color:#F59E0B;"></i> Active Pass (${u.planExpiry ? 'Till ' + escapeHtmlAdmin(u.planExpiry) : '30-Day'})</span>`;
                } else if (isExpired) {
                    badgeHtml = `<span style="font-size:11px;font-weight:700;background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;padding:2px 8px;border-radius:10px;display:inline-flex;align-items:center;gap:4px;"><i class="fa-solid fa-clock-rotate-left"></i> Expired ₹199</span>`;
                } else if (isRejected) {
                    badgeHtml = `<span style="font-size:11px;font-weight:700;background:#FEE2E2;color:#DC2626;border:1px solid #FCA5A5;padding:2px 8px;border-radius:10px;display:inline-flex;align-items:center;gap:4px;" title="Reason: ${escapeHtmlAdmin(u.rejectReason || '')}"><i class="fa-solid fa-ban"></i> Rejected ₹199</span>`;
                } else {
                    badgeHtml = `<span style="font-size:11px;font-weight:700;background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;padding:2px 8px;border-radius:10px;display:inline-flex;align-items:center;gap:4px;"><i class="fa-solid fa-clock" style="color:#D97706;"></i> Unpaid / Pending ₹199</span>`;
                }

                let passActionsHtml = '';
                if (isUnpaidBoy || (!isGirl && !isPaid && !isExpired && !isRejected)) {
                    passActionsHtml = `
                        <div style="display:inline-flex;gap:6px;align-items:center;" onclick="event.stopPropagation()">
                            <button class="btn btn-sm" style="background:#059669;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;cursor:pointer;box-shadow:0 2px 6px rgba(5,150,105,0.25);white-space:nowrap;" data-uid="${safeUidAttr}" onclick="event.stopPropagation();adminApproveBoyPass(this.dataset.uid)" title="Approve ₹199 Pass">
                                <i class="fa-solid fa-circle-check"></i> Approve ₹199 Pass
                            </button>
                            <button class="btn btn-sm" style="background:#DC2626;color:#fff;border:none;border-radius:8px;padding:6px 11px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;cursor:pointer;box-shadow:0 2px 6px rgba(220,38,38,0.2);white-space:nowrap;" data-uid="${safeUidAttr}" onclick="event.stopPropagation();openRejectPassModal(this.dataset.uid)" title="Reject Pass with Note">
                                <i class="fa-solid fa-circle-xmark"></i> Reject
                            </button>
                        </div>`;
                } else if (isRejected) {
                    passActionsHtml = `
                        <button class="btn btn-sm" style="background:#059669;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;cursor:pointer;box-shadow:0 2px 6px rgba(5,150,105,0.25);white-space:nowrap;" data-uid="${safeUidAttr}" onclick="event.stopPropagation();adminApproveBoyPass(this.dataset.uid)" title="Re-Approve Pass">
                            <i class="fa-solid fa-circle-check"></i> Re-Approve Pass
                        </button>`;
                } else if (isExpired) {
                    passActionsHtml = `
                        <button class="btn btn-sm" style="background:#059669;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;cursor:pointer;box-shadow:0 2px 6px rgba(5,150,105,0.25);white-space:nowrap;" data-uid="${safeUidAttr}" onclick="event.stopPropagation();adminApproveBoyPass(this.dataset.uid)" title="Renew ₹199 Pass">
                            <i class="fa-solid fa-rotate"></i> Renew Pass
                        </button>`;
                }

                row.innerHTML = `
                    <img class="ravatar" src="${photo}" alt="${escapeHtmlAdmin(u.name || '')}" style="width:48px;height:48px;border-radius:10px;object-fit:cover;" onerror="this.onerror=null;this.src='images/default_avatar.png';">
                    <div class="rbody" style="flex:1;min-width:0;">
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span class="rtitle" style="font-weight:800;font-size:14px;">${escapeHtmlAdmin(u.name || 'Member')}${u.age ? ', ' + escapeHtmlAdmin(u.age) : ''}</span>
                            ${u.featured ? '<i class="fa-solid fa-star" style="color:var(--accent-deep);font-size:12px;"></i>' : ''}
                            ${badgeHtml}
                        </div>
                        <div class="rsub" style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                            <i class="fa-solid fa-location-dot" style="font-size:10px;"></i> ${escapeHtmlAdmin(u.city || u.village || '')}${u.district ? ', ' + escapeHtmlAdmin(u.district) : ''} · 
                            <i class="fa-solid fa-users" style="font-size:10px;"></i> ${escapeHtmlAdmin(u.community || u.caste || '')} · 
                            <i class="fa-solid fa-envelope" style="font-size:10px;"></i> ${escapeHtmlAdmin(emailLabel)}
                        </div>
                    </div>
                    <div class="rmeta" style="flex-direction:row;gap:8px;align-items:center;flex-shrink:0;">
                        ${passActionsHtml}
                        <button class="icon-btn" style="width:34px;height:34px;font-size:12px;${u.featured ? 'color:var(--accent-deep);' : ''}" data-uid="${safeUidAttr}" onclick="event.stopPropagation();toggleFeatured(this.dataset.uid, this)" title="Feature on homepage"><i class="${u.featured ? 'fa-solid' : 'fa-regular'} fa-star"></i></button>
                        <button class="toggle ${(u.visible !== false && u.visible !== 'false' && u.visible !== 0) ? 'on' : ''}" data-uid="${safeUidAttr}" onclick="event.stopPropagation();toggleVisible(this.dataset.uid, this)" title="Toggle visibility in search"></button>
                        <i class="fa-solid fa-chevron-right chev" style="color:var(--text-faint);margin-left:4px;font-size:12px;" title="View Profile"></i>
                    </div>`;
                wrap.appendChild(row);
            });
        }

        
        function openRejectPassModal(userId) {
            const u = (typeof findUser === 'function') ? findUser(userId) : USERS.find(x => String(x.id) === String(userId));
            if (!u) {
                if (typeof showToast === 'function') showToast('Member not found');
                return;
            }
            const nameEl = document.getElementById('rejectPassCandidateName');
            const idEl = document.getElementById('rejectPassUserId');
            const inputEl = document.getElementById('rejectPassReasonInput');
            if (nameEl) nameEl.textContent = `${u.name || 'Member'} (${u.gender || 'Boy'})`;
            if (idEl) idEl.value = String(u.id);
            if (inputEl) inputEl.value = '';
            if (typeof openModal === 'function') openModal('modalRejectPass');
        }
        window.openRejectPassModal = openRejectPassModal;

        function setRejectPreset(text) {
            const inputEl = document.getElementById('rejectPassReasonInput');
            if (inputEl) {
                inputEl.value = text;
                inputEl.focus();
            }
        }
        window.setRejectPreset = setRejectPreset;

        function confirmRejectPassAction() {
            const idEl = document.getElementById('rejectPassUserId');
            const inputEl = document.getElementById('rejectPassReasonInput');
            const uid = idEl ? idEl.value : null;
            const reason = (inputEl ? inputEl.value : '').trim();
            if (!uid) {
                if (typeof showToast === 'function') showToast('Invalid member reference');
                return;
            }
            if (!reason) {
                if (typeof showToast === 'function') showToast('કૃપા કરીને રિજેક્ટ કરવાનું કારણ લખો (Please write a reason)');
                if (inputEl) inputEl.focus();
                return;
            }
            if (typeof closeModal === 'function') closeModal('modalRejectPass');
            adminRejectBoyPass(uid, reason);
        }
        window.confirmRejectPassAction = confirmRejectPassAction;

        async function adminRejectBoyPass(id, reason) {
            const u = (typeof findUser === 'function') ? findUser(id) : USERS.find(x => String(x.id) === String(id));
            if (!u) {
                if (typeof showToast === 'function') showToast('Member profile not found');
                return;
            }

            const cleanReason = String(reason || 'UPI પેમેન્ટ વેરિફિકેશન અમાન્ય અથવા અસ્પષ્ટ સ્ક્રીનશોટ').trim();
            const nowIso = new Date().toISOString();

            // 1. Update in-memory user
            u.paymentStatus = 'Rejected';
            u.payment_status = 'unpaid';
            u.rejectReason = cleanReason;
            u.rejectedAt = nowIso;
            delete u.paymentToken;

            // 2. Sync to PROFILES in memory & session
            if (Array.isArray(window.PROFILES)) {
                const pIdx = window.PROFILES.findIndex(p => p && (String(p.id) === String(u.id) || (p.email && u.email && p.email.toLowerCase() === u.email.toLowerCase())));
                if (pIdx !== -1) {
                    window.PROFILES[pIdx].paymentStatus = 'unpaid';
                    window.PROFILES[pIdx].payment_status = 'unpaid';
                    window.PROFILES[pIdx].reject_reason = cleanReason;
                    window.PROFILES[pIdx].rejectReason = cleanReason;
                }
            }

            // 3. Persist admin data & log rejection in LS_ADMIN_PAYMENTS
            if (typeof saveAdminData === 'function') saveAdminData();

            const txnId = 'REJECT_' + Date.now().toString().slice(-6);
            try {
                const adminPayments = JSON.parse(localStorage.getItem('LS_ADMIN_PAYMENTS') || '[]');
                const newTxn = {
                    id: txnId,
                    userId: u.id,
                    profileId: u.id,
                    userEmail: u.email,
                    userName: u.name,
                    plan: 'Boys 30 Days Pass (₹199)',
                    amount: 199,
                    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                    method: 'UPI (WhatsApp Verification)',
                    status: 'rejected',
                    notes: cleanReason
                };
                adminPayments.unshift(newTxn);
                localStorage.setItem('LS_ADMIN_PAYMENTS', JSON.stringify(adminPayments));
            } catch (_) {}

            // 4. Record to Supabase PostgreSQL live
            if (typeof supabaseRecordPayment === 'function') {
                try {
                    await supabaseRecordPayment({
                        id: txnId,
                        userId: u.id,
                        profileId: u.id,
                        userName: u.name,
                        userEmail: u.email,
                        email: u.email,
                        method: 'UPI (WhatsApp Verification)',
                        amount: 199,
                        status: 'rejected',
                        notes: cleanReason
                    });
                } catch (err) {
                    console.warn('[Admin] Record rejected payment error:', err);
                }
            }

            // 5. Update profiles & users table directly in Supabase
            if (typeof supabaseUpdateProfileStatus === 'function') {
                try {
                    await supabaseUpdateProfileStatus(u.id, {
                        payment_status: 'unpaid',
                        reject_reason: cleanReason,
                        email: u.email
                    });
                } catch (_) {}
            }

            // 6. Send Pass Rejection Email Notification to the User
            const sendRejectEmailFn = (typeof sendPassRejectedEmail === 'function')
                ? sendPassRejectedEmail
                : ((typeof window !== 'undefined' && typeof window.sendPassRejectedEmail === 'function') ? window.sendPassRejectedEmail : null);

            if (sendRejectEmailFn) {
                sendRejectEmailFn(u, cleanReason).then(res => {
                    if (res && res.success) {
                        console.info(`[Admin] ✅ Pass rejection email successfully sent to ${res.email}`);
                    } else {
                        console.warn('[Admin] Pass rejection email note:', res);
                    }
                }).catch(err => {
                    console.warn('[Admin] Pass rejection email error:', err);
                });
            }

            if (typeof showToast === 'function') {
                showToast(`❌ Pass rejected for ${u.name}. Email sent with reason.`);
            }

            // 7. Refresh admin lists & open user detail
            const searchVal = document.getElementById('profileMgmtSearch') ? document.getElementById('profileMgmtSearch').value : '';
            if (typeof renderProfileMgmt === 'function') renderProfileMgmt(searchVal);
            if (typeof renderUsers === 'function') renderUsers();
            if (document.getElementById('scr-userdetail')?.classList.contains('active')) {
                openUserDetail(u.id);
            }
        }
        window.adminRejectBoyPass = adminRejectBoyPass;

        function openApprovePassModal(userId) {
            const u = (typeof findUser === 'function') ? findUser(userId) : (Array.isArray(USERS) ? USERS.find(x => String(x.id) === String(userId)) : null);
            if (!u) {
                if (typeof showToast === 'function') showToast('Member profile not found');
                return;
            }

            const nameEl = document.getElementById('approvePassCandidateName');
            const cityEl = document.getElementById('approvePassCandidateCity');
            const emailEl = document.getElementById('approvePassCandidateEmail');
            const imgEl = document.getElementById('approvePassCandidateImg');
            const expiryEl = document.getElementById('approvePassExpiryDate');
            const idEl = document.getElementById('approvePassUserId');

            const emailStr = u.rawEmail || u.email || '—';
            const photo = u.img || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop';

            const today = new Date();
            const expiry = new Date();
            expiry.setDate(today.getDate() + 30);
            const expiryFormatted = expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

            if (nameEl) nameEl.textContent = `${u.name || 'Member'}${u.age ? ', ' + u.age : ''}`;
            if (cityEl) cityEl.textContent = u.village || u.city || 'Botad';
            if (emailEl) emailEl.textContent = emailStr;
            if (imgEl) imgEl.src = photo;
            if (expiryEl) expiryEl.textContent = `${expiryFormatted} (30 Days)`;
            if (idEl) idEl.value = String(u.id);

            const btnConfirm = document.getElementById('btnConfirmApprovePass');
            if (btnConfirm) {
                btnConfirm.disabled = false;
                btnConfirm.innerHTML = `<i class="fa-solid fa-circle-check"></i> Approve &amp; Activate Pass`;
            }

            if (typeof openModal === 'function') {
                openModal('modalApprovePass');
            } else if (document.getElementById('modalApprovePass')) {
                document.getElementById('modalApprovePass').classList.add('open');
            }
        }
        window.openApprovePassModal = openApprovePassModal;

        async function confirmApprovePassAction() {
            const idEl = document.getElementById('approvePassUserId');
            const uid = idEl ? idEl.value : null;
            if (!uid) {
                if (typeof showToast === 'function') showToast('Invalid member reference');
                return;
            }

            const btnConfirm = document.getElementById('btnConfirmApprovePass');
            if (btnConfirm) {
                btnConfirm.disabled = true;
                btnConfirm.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Activating Pass...`;
            }

            try {
                await executeAdminApproveBoyPass(uid);
            } finally {
                if (typeof closeModal === 'function') {
                    closeModal('modalApprovePass');
                } else if (document.getElementById('modalApprovePass')) {
                    document.getElementById('modalApprovePass').classList.remove('open');
                }
                if (btnConfirm) {
                    btnConfirm.disabled = false;
                    btnConfirm.innerHTML = `<i class="fa-solid fa-circle-check"></i> Approve &amp; Activate Pass`;
                }
            }
        }
        window.confirmApprovePassAction = confirmApprovePassAction;

        async function executeAdminApproveBoyPass(id) {
            const u = (typeof findUser === 'function') ? findUser(id) : USERS.find(x => String(x.id) === String(id));
            if (!u) {
                if (typeof showToast === 'function') showToast('Member profile not found');
                return;
            }

            const today = new Date();
            const expiry = new Date();
            expiry.setDate(today.getDate() + 30);
            const planStart = today.toISOString().split('T')[0];
            const planExpiry = expiry.toISOString().split('T')[0];

            // 1. Update in-memory user
            u.paymentStatus = 'Active';
            u.payment_status = 'paid';
            u.planStart = planStart;
            u.planExpiry = planExpiry;
            u.visible = true;
            u.accountStatus = 'active';

            if (typeof computeSecureToken === 'function') {
                u.paymentToken = computeSecureToken('payment', u.id, u.email, planExpiry);
                u.genderToken = computeSecureToken('gender', u.id, u.email, 'Boy');
            }

            // 2. Sync to PROFILES in memory & session
            if (Array.isArray(window.PROFILES)) {
                const pIdx = window.PROFILES.findIndex(p => p && (String(p.id) === String(u.id) || (p.email && u.email && p.email.toLowerCase() === u.email.toLowerCase())));
                if (pIdx !== -1) {
                    window.PROFILES[pIdx].paymentStatus = 'paid';
                    window.PROFILES[pIdx].planStart = planStart;
                    window.PROFILES[pIdx].planExpiry = planExpiry;
                    window.PROFILES[pIdx].visible = true;
                    window.PROFILES[pIdx].accountStatus = 'active';
                }
            }

            // 3. Persist admin data & LS_ADMIN_PAYMENTS
            if (typeof saveAdminData === 'function') saveAdminData();

            const txnId = 'UPI_ADMIN_' + Date.now().toString().slice(-6);
            try {
                const adminPayments = JSON.parse(localStorage.getItem('LS_ADMIN_PAYMENTS') || '[]');
                const newTxn = {
                    id: txnId,
                    userId: u.id,
                    profileId: u.id,
                    userEmail: u.email,
                    userName: u.name,
                    plan: 'Boys 30 Days Pass (₹199)',
                    amount: 199,
                    planStart: planStart,
                    planExpiry: planExpiry,
                    date: today.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                    time: today.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                    method: 'UPI (WhatsApp Verified)',
                    status: 'success'
                };
                adminPayments.unshift(newTxn);
                localStorage.setItem('LS_ADMIN_PAYMENTS', JSON.stringify(adminPayments));
            } catch (_) {}

            // 4. Record to Supabase PostgreSQL live
            if (typeof supabaseRecordPayment === 'function') {
                try {
                    await supabaseRecordPayment({
                        id: txnId,
                        userId: u.id,
                        profileId: u.id,
                        userName: u.name,
                        userEmail: u.email,
                        email: u.email,
                        planStart: planStart,
                        planExpiry: planExpiry,
                        method: 'UPI (WhatsApp Verified)',
                        amount: 199
                    });
                } catch (err) {
                    console.warn('[Admin] Record payment error:', err);
                }
            }

            // 5. Update profiles table directly in Supabase
            if (typeof supabaseUpdateProfileStatus === 'function') {
                try {
                    await supabaseUpdateProfileStatus(u.id, {
                        accountStatus: 'active',
                        paymentStatus: 'paid',
                        payment_status: 'paid',
                        planStart: planStart,
                        planExpiry: planExpiry,
                        email: u.email
                    });
                } catch (_) {}
            }

            // 5b. Broadcast Realtime 'pass_approved' & 'profile_upserted' events so client immediately activates without reload
            try {
                if (typeof getSupabaseClient === 'function') {
                    const sb = getSupabaseClient();
                    if (sb && typeof sb.channel === 'function') {
                        const bChan = sb.channel('realtime:presence:community');
                        await bChan.send({
                            type: 'broadcast',
                            event: 'pass_approved',
                            payload: {
                                userId: u.id,
                                profileId: u.id,
                                user_id: u.userId || u.id,
                                email: u.email,
                                name: u.name,
                                paymentStatus: 'Active',
                                payment_status: 'paid',
                                planStart: planStart,
                                planExpiry: planExpiry,
                                amount: 199
                            }
                        });
                    }
                }
            } catch (bErr) {
                console.warn('[Admin] pass_approved broadcast notice:', bErr);
            }

            if (typeof supabaseBroadcastProfileUpsert === 'function') {
                try {
                    supabaseBroadcastProfileUpsert({
                        ...u,
                        paymentStatus: 'paid',
                        payment_status: 'paid',
                        planStart: planStart,
                        planExpiry: planExpiry,
                        accountStatus: 'active'
                    });
                } catch (_) {}
            }

            // 6. Send Pass Approval Email Notification to the User!
            const sendPassEmailFn = (typeof sendPassApprovedEmail === 'function')
                ? sendPassApprovedEmail
                : ((typeof window !== 'undefined' && typeof window.sendPassApprovedEmail === 'function') ? window.sendPassApprovedEmail : null);

            if (sendPassEmailFn) {
                sendPassEmailFn(u, planExpiry).then(res => {
                    if (res && res.success) {
                        console.info(`[Admin] ✅ Pass approval email successfully sent to ${res.email}`);
                    } else {
                        console.warn('[Admin] Pass approval email status note:', res);
                    }
                }).catch(err => {
                    console.warn('[Admin] Pass approval email error:', err);
                });
            }

            if (typeof showToast === 'function') {
                showToast(`✅ ₹199 Pass approved for ${u.name}! Email sent & account is Active 🎉`);
            }

            // 7. Refresh admin profiles list, users list, and active detail view
            const searchVal = document.getElementById('profileMgmtSearch') ? document.getElementById('profileMgmtSearch').value : '';
            renderProfileMgmt(searchVal);
            if (typeof renderUsers === 'function') renderUsers();
            if (document.getElementById('scr-userdetail')?.classList.contains('active')) {
                openUserDetail(u.id);
            }
        }
        window.executeAdminApproveBoyPass = executeAdminApproveBoyPass;

        async function adminApproveBoyPass(id, skipModal = false) {
            if (skipModal) {
                return await executeAdminApproveBoyPass(id);
            }
            openApprovePassModal(id);
        }
        window.adminApproveBoyPass = adminApproveBoyPass;

        function toggleFeatured(id, btn) {
            const u = findUser(id);
            if (!u) return;
            u.featured = !u.featured;
            btn.classList.toggle('fa-regular', !u.featured);
            btn.classList.toggle('fa-solid', u.featured);
            btn.style.color = u.featured ? 'var(--accent-deep)' : '';
            const icon = btn.querySelector('i');
            if (icon) icon.className = u.featured ? 'fa-solid fa-star' : 'fa-regular fa-star';
            saveAdminData();
            if (typeof supabaseUpdateProfileStatus === 'function') {
                supabaseUpdateProfileStatus(u.id, { featured: u.featured, email: u.email }).catch(() => {});
            }
            showToast(u.featured ? `${u.name} is now featured` : `${u.name} removed from featured`);
        }

        /* ============================================================ REPORTS ============================================================ */
        function setReportTab(t) {
            state.reportTab = t;
            document.querySelectorAll('#reportTabs button').forEach(b => b.classList.toggle('active', b.dataset.r === t));
            renderReports();
        }

        function renderReports() {
            const list = (Array.isArray(REPORTS) ? REPORTS : []).filter(r => r && (r.status === state.reportTab || (!r.status && state.reportTab === 'open')));
            const wrap = document.getElementById('reportList');
            if (!wrap) return;
            wrap.innerHTML = '';
            if (list.length === 0) {
                wrap.innerHTML =
                    `<div class="empty-state"><i class="fa-solid fa-flag"></i><h3>Nothing here</h3><p>No ${escapeHtmlAdmin(state.reportTab || '')} reports right now.</p></div>`; return;
            }
            list.forEach(r => {
                const u = findUser(r.userId || r.targetUserId);
                const reporter = findUser(r.reporterId);
                const card = document.createElement('div');
                card.className = 'card';
                card.style.marginBottom = '12px';
                const rawPhoto = (u && u.img) ? u.img : (r.targetUserPhoto || 'images/default_avatar.png');
                const photo = sanitizeSafeImageUrlAdmin(rawPhoto, 'images/default_avatar.png');
                const targetName = escapeHtmlAdmin(u ? u.name : (r.targetUserName || 'Member'));
                const reporterName = escapeHtmlAdmin(reporter ? reporter.name : (r.reporterName || 'a member'));
                const safeReportId = escapeHtmlAdmin(String(r.id || ''));
                const safeUserId = escapeHtmlAdmin(u ? String(u.id) : (r.userId ? String(r.userId) : (r.targetUserId ? String(r.targetUserId) : '')));
                const safeStatusCls = String(r.status || 'open').replace(/[^a-zA-Z0-9_-]/g, '');

                card.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;">
        <img src="${photo}" style="width:44px;height:44px;border-radius:12px;object-fit:cover;" alt="" onerror="this.onerror=null;this.src='images/default_avatar.png';">
        <div style="flex:1;"><div style="font-weight:800;font-size:14px;">${targetName}</div><div class="p-muted" style="font-size:11.5px;">Reported by ${reporterName} · ${escapeHtmlAdmin(r.date || 'Recent')}</div></div>
        <span class="status-badge ${safeStatusCls}">${fmtStatus(r.status || 'open')}</span>
      </div>
      <div class="chip-row" style="margin-top:10px;"><span class="chip" style="background:var(--error-bg);color:var(--error);">${escapeHtmlAdmin(r.reason || 'Violation report')}</span></div>
      <p class="p-muted" style="margin-top:10px;">${escapeHtmlAdmin(r.details || '')}</p>
      <div class="btn-row" style="margin-top:12px;display:flex;gap:8px;">
        ${safeUserId ? `<button class="btn btn-outline btn-sm" style="flex:1;" data-uid="${safeUserId}" onclick="openUserDetail(this.dataset.uid)"><i class="fa-solid fa-id-card"></i> View profile</button>` : ''}
        ${r.status === 'open' ? `<button class="btn btn-primary btn-sm" style="flex:1;" data-rid="${safeReportId}" onclick="openResolveReportModal(this.dataset.rid)"><i class="fa-solid fa-check"></i> Resolve</button>` : ''}
        <button class="btn btn-ghost btn-sm" style="color:var(--error);border:1px solid rgba(239,68,68,0.25);padding:6px 12px;border-radius:8px;" data-rid="${safeReportId}" onclick="openDeleteReportModal(this.dataset.rid)" title="Delete report permanently"><i class="fa-solid fa-trash-can"></i> Delete</button>
      </div>`;
                wrap.appendChild(card);
            });
        }

        function openResolveReportModal(id) {
            state.activeReportId = id;
            openModal('modalResolveReport');
        }

        async function doResolveReport() {
            const reportId = state.activeReportId;
            const r = REPORTS.find(x => String(x.id) === String(reportId));
            if (r) {
                r.status = 'resolved';
            }
            closeModal('modalResolveReport');
            renderReports();

            if (typeof supabaseUpdateReportStatus === 'function') {
                await supabaseUpdateReportStatus(reportId, 'resolved');
            }
            saveAdminData();
            showToast('Report marked as resolved');
            renderReports();
        }

        function openDeleteReportModal(id) {
            state.activeReportId = id;
            openModal('modalDeleteReport');
        }

        async function doDeleteReport() {
            const reportId = state.activeReportId;
            REPORTS = REPORTS.filter(x => String(x.id) !== String(reportId));
            window.REPORTS = REPORTS;
            closeModal('modalDeleteReport');
            renderReports();

            if (typeof supabaseDeleteReport === 'function') {
                await supabaseDeleteReport(reportId);
            }
            saveAdminData();
            showToast('Report permanently deleted');
            renderReports();
        }

        /* ============================================================ NOTIFICATIONS ============================================================ */
        function renderNotifs() {
            const wrap = document.getElementById('notifList');
            if (!wrap) return;
            wrap.innerHTML = '';

            // Filter out notifications of deleted/purged members
            const visibleNotifs = (Array.isArray(NOTIFS) ? NOTIFS : []).filter(n => {
                if (!n) return false;
                const tid = String(n.targetId || n.userId || '');
                const teml = (n.targetEmail || '').toLowerCase().trim();
                if (typeof isUserPurged === 'function') {
                    if (tid && isUserPurged(tid)) return false;
                    if (teml && isUserPurged(teml)) return false;
                }
                return true;
            });

            if (!visibleNotifs || visibleNotifs.length === 0) {
                wrap.innerHTML = `
                    <div class="empty-state" style="padding:60px 20px;text-align:center;">
                        <div style="width:72px;height:72px;border-radius:50%;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:28px;">
                            <i class="fa-solid fa-bell-slash"></i>
                        </div>
                        <h3 style="font-weight:800;font-size:17px;color:var(--text);margin-bottom:6px;">No notifications</h3>
                        <p class="p-muted" style="font-size:13px;max-width:280px;margin:0 auto;">
                            Live member registrations, payment alerts, and community reports will appear here in real-time.
                        </p>
                    </div>`;
                updateAdminNotifBadge();
                return;
            }

            visibleNotifs.forEach((n, idx) => {
                const row = document.createElement('div');
                row.className = 'notif-item' + (n.unread ? ' unread' : '');
                row.style.cursor = 'pointer';
                const notifRef = n.id || String(idx);
                row.onclick = () => handleAdminNotifClick(notifRef);

                const safeTxt = typeof escapeHtmlAdmin === 'function' ? escapeHtmlAdmin(n.txt) : escapeHtml(n.txt);
                const safeSub = typeof escapeHtmlAdmin === 'function' ? escapeHtmlAdmin(n.sub) : escapeHtml(n.sub);
                const safeTime = typeof escapeHtmlAdmin === 'function' ? escapeHtmlAdmin(n.time) : escapeHtml(n.time);
                const safeIcon = (n.icon || 'fa-bell').replace(/[^a-zA-Z0-9_-]/g, '');
                row.innerHTML =
                    `<div class="nicon"><i class="fa-solid ${safeIcon}"></i></div><div style="flex:1;min-width:0;"><div class="ntxt">${safeTxt}</div><div class="nsub" style="word-break:break-word;">${safeSub}</div><div class="ntime">${safeTime}</div></div>${n.unread ? '<div class="notif-dot"></div>' : ''}`;
                wrap.appendChild(row);
            });

            updateAdminNotifBadge();
        }

        function handleAdminNotifClick(notifRef) {
            const n = NOTIFS.find((item, idx) => item.id === notifRef || String(idx) === notifRef);
            if (!n) return;

            n.unread = false;
            updateAdminNotifBadge();

            const activeScr = document.querySelector('.screen.active');
            if (activeScr && activeScr.id === 'scr-notifs') {
                renderNotifs();
            }

            // Contextual navigation
            if (n.type === 'user' && n.targetId) {
                if (typeof openUserDetail === 'function') openUserDetail(n.targetId);
            } else if (n.type === 'payment') {
                if (typeof setPayTab === 'function') setPayTab('all');
                go('scr-payments');
            } else if (n.type === 'interest' && n.targetId) {
                if (typeof openInterestDetail === 'function') openInterestDetail(n.targetId);
                else go('scr-interests');
            } else if (n.type === 'report') {
                go('scr-reports');
            }
        }

        function markAllAdminNotifsAsRead() {
            if (!NOTIFS || NOTIFS.length === 0) return;
            NOTIFS.forEach(n => { n.unread = false; });
            updateAdminNotifBadge();
            renderNotifs();
            if (typeof renderDashboard === 'function') renderDashboard();
            showToast('All admin notifications marked as read');
        }

        function updateAdminNotifBadge() {
            const visibleNotifs = (Array.isArray(NOTIFS) ? NOTIFS : []).filter(n => {
                if (!n) return false;
                const tid = String(n.targetId || n.userId || '');
                const teml = (n.targetEmail || '').toLowerCase().trim();
                if (typeof isUserPurged === 'function') {
                    if (tid && isUserPurged(tid)) return false;
                    if (teml && isUserPurged(teml)) return false;
                }
                return true;
            });
            const unreadCount = visibleNotifs.filter(n => n.unread).length;
            const badge = document.getElementById('adminNotifBadge');
            if (badge) {
                if (unreadCount > 0) {
                    badge.style.display = 'flex';
                    badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
                } else {
                    badge.style.display = 'none';
                }
            }
        }

        window.handleAdminNotifClick = handleAdminNotifClick;
        window.markAllAdminNotifsAsRead = markAllAdminNotifsAsRead;
        window.updateAdminNotifBadge = updateAdminNotifBadge;

        /* ============================================================ HELP & SUPPORT (ADMIN MANAGE) ============================================================ */
        function setHelpTab(t) {
            state.helpTab = t;
            sessionStorage.setItem('admin_helpTab', t);
            const fTab = document.getElementById('helpTabFaq');
            const gTab = document.getElementById('helpTabGuide');
            const cTab = document.getElementById('helpTabContact');
            if (fTab) fTab.classList.toggle('active', t === 'faq');
            if (gTab) gTab.classList.toggle('active', t === 'guide');
            if (cTab) cTab.classList.toggle('active', t === 'contact');
            renderHelp();
        }

        function renderHelp() {
            const wrap = document.getElementById('helpContent');
            if (!wrap) return;

            if (state.helpTab === 'faq') {
                wrap.innerHTML = `
        <div class="section-label" style="margin-top:0;display:flex;justify-content:space-between;align-items:center;">
          <span>Published FAQs (${FAQS.length})</span> 
          <span class="sl-action" onclick="openFaqForm()"><i class="fa-solid fa-plus"></i> Add FAQ</span>
        </div>` +
                    FAQS.map(([q, a], i) => `
        <div class="card" style="margin-bottom:10px;padding:14px 16px;border-radius:16px;box-shadow:var(--shadow-card);">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;">
            <div style="flex:1;"><div style="font-weight:700;font-size:14px;color:var(--text);">${escapeHtml(q)}</div><div class="p-muted" style="margin-top:6px;font-size:12.5px;line-height:1.5;">${escapeHtml(a)}</div></div>
            <div class="action-group" style="flex-shrink:0;display:flex;gap:6px;">
              <button class="icon-btn edit" title="Edit FAQ" onclick="editFaq(${i})"><i class="fa-solid fa-pen"></i></button>
              <button class="icon-btn delete" title="Delete FAQ" onclick="confirmDelete('faq', ${i}, '${escapeHtml(q).replace(/'/g, "\\'")}')"><i class="fa-solid fa-trash"></i></button>
            </div>
          </div>
        </div>`).join('');
            } else if (state.helpTab === 'guide') {
                wrap.innerHTML = `
      <div class="section-label" style="margin-top:0;display:flex;justify-content:space-between;align-items:center;">
        <span>How it Works Steps (${GUIDE_STEPS.length})</span> 
        <span class="sl-action" onclick="openGuideForm()"><i class="fa-solid fa-plus"></i> Add Step</span>
      </div>
      <p class="p-muted" style="margin-top:4px;font-size:12.5px;">Step-by-step guide shown to members on Welcome screen popup modal and in-app Guide screen.</p>
      <div class="step-list" style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">
        ${GUIDE_STEPS.map((s, i) => {
            const step = typeof s === 'string' ? { title: s, desc: '' } : s;
            return `
        <div class="card" style="padding:14px 16px;border-radius:16px;display:flex;align-items:flex-start;justify-content:space-between;gap:14px;box-shadow:var(--shadow-card);">
          <div style="display:flex;align-items:flex-start;gap:12px;flex:1;min-width:0;">
            <div style="width:30px;height:30px;border-radius:50%;background:var(--grad-primary);color:#fff;font-weight:800;font-size:12.5px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;">
              ${i + 1}
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:14px;color:var(--text);">${escapeHtml(step.title || '')}</div>
              <div class="p-muted" style="margin-top:4px;font-size:12.5px;line-height:1.5;word-break:break-word;">${escapeHtml(step.desc || 'No description added.')}</div>
            </div>
          </div>
          <div class="action-group" style="flex-shrink:0;display:flex;gap:6px;">
            <button class="icon-btn edit" title="Edit Step" onclick="editGuideStep(${i})"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn delete" title="Delete Step" onclick="confirmDelete('guide', ${i}, '${escapeHtml(step.title || '').replace(/'/g, "\\'")}')"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>`;
        }).join('')}
      </div>`;
            } else {
                let contact = { whatsapp: '+91 97263 62863', phone: '+91 97263 62863', email: 'mangalsetu.in@gmail.com' };
                try {
                    const liveContact = (window.REMOTE_CONTACT && typeof window.REMOTE_CONTACT === 'object') ? window.REMOTE_CONTACT : null;
                    const stored = localStorage.getItem(LS_CONTACT_KEY);
                    const parsed = liveContact || (stored ? JSON.parse(stored) : null);
                    if (parsed) {
                        if (parsed.whatsapp && !parsed.whatsapp.includes('98765')) contact.whatsapp = parsed.whatsapp;
                        if (parsed.phone && !parsed.phone.includes('4000')) contact.phone = parsed.phone;
                        if (parsed.email) contact.email = parsed.email;
                    }
                } catch(e) {}
                wrap.innerHTML = `
      <div class="field"><label>Support WhatsApp number</label><input class="input" id="supportWhatsapp" value="${escapeHtml(contact.whatsapp)}"></div>
      <div class="field"><label>Support phone number</label><input class="input" id="supportPhone" value="${escapeHtml(contact.phone)}"></div>
      <div class="field"><label>Support email</label><input class="input" id="supportEmail" value="${escapeHtml(contact.email)}"></div>
      <button class="btn btn-primary" onclick="saveContactDetails()"><i class="fa-solid fa-floppy-disk"></i> Save contact details</button>`;
            }
        }

        async function saveContactDetails() {
            const wa = document.getElementById('supportWhatsapp')?.value.trim() || '+91 97263 62863';
            const phone = document.getElementById('supportPhone')?.value.trim() || '+91 97263 62863';
            const email = document.getElementById('supportEmail')?.value.trim() || 'mangalsetu.in@gmail.com';
            const contact = { whatsapp: wa, phone: phone, email: email };
            window.REMOTE_CONTACT = contact;
            try { localStorage.setItem(LS_CONTACT_KEY, JSON.stringify(contact)); } catch(e) {}
            if (typeof supabaseSetAppSetting === 'function') {
                await supabaseSetAppSetting('contact_details', contact);
            }
            showToast('Contact details saved successfully');
        }

        /* ========== DELETE CONFIRMATION ========== */
        function confirmDelete(type, index, name) {
            state.deleteTarget = { type: type, index: index };
            const title = document.getElementById('deleteConfirmTitle');
            const text = document.getElementById('deleteConfirmText');
            const btn = document.getElementById('deleteConfirmBtn');

            if (type === 'caste') {
                title.textContent = 'Delete Caste / Community?';
                text.textContent = `Are you sure you want to remove "${name}" from the community directory?`;
                btn.innerHTML = '<i class="fa-solid fa-trash"></i> Delete Caste';
            } else if (type === 'faq') {
                title.textContent = 'Delete FAQ?';
                text.textContent = `Are you sure you want to delete "${name}"? This action cannot be undone.`;
                btn.innerHTML = '<i class="fa-solid fa-trash"></i> Delete FAQ';
            } else {
                title.textContent = 'Delete Step?';
                text.textContent = `Are you sure you want to delete "${name}"? This action cannot be undone.`;
                btn.innerHTML = '<i class="fa-solid fa-trash"></i> Delete Step';
            }

            openModal('modalDeleteConfirm');
        }

        function executeDelete() {
            const target = state.deleteTarget;
            if (!target) return;

            if (target.type === 'caste') {
                if (target.index >= 0 && target.index < CASTES_DATA.length) {
                    const removed = CASTES_DATA.splice(target.index, 1);
                    saveCastesData();
                    showToast(`Caste "${removed[0]?.name || ''}" deleted`);
                    renderCastes();
                }
            } else if (target.type === 'faq') {
                if (target.index >= 0 && target.index < FAQS.length) {
                    FAQS.splice(target.index, 1);
                    saveAdminData();
                    showToast('FAQ deleted successfully');
                }
                renderHelp();
            } else if (target.type === 'guide') {
                if (target.index >= 0 && target.index < GUIDE_STEPS.length) {
                    GUIDE_STEPS.splice(target.index, 1);
                    saveAdminData();
                    showToast('Step deleted successfully');
                }
                renderHelp();
            }

            closeModal('modalDeleteConfirm');
            state.deleteTarget = null;
        }

        /* ========== FAQ CRUD ========== */
        function openFaqForm(index) {
            if (index !== undefined && index >= 0 && index < FAQS.length) {
                document.getElementById('faqFormTitle').textContent = 'Edit FAQ';
                document.getElementById('faqQuestion').value = FAQS[index][0];
                document.getElementById('faqAnswer').value = FAQS[index][1];
                document.getElementById('faqEditIndex').value = index;
            } else {
                document.getElementById('faqFormTitle').textContent = 'Add FAQ';
                document.getElementById('faqQuestion').value = '';
                document.getElementById('faqAnswer').value = '';
                document.getElementById('faqEditIndex').value = '-1';
            }
            openModal('modalFaqForm');
        }

        function editFaq(index) {
            openFaqForm(index);
        }

        function saveFaq() {
            const q = document.getElementById('faqQuestion').value.trim();
            const a = document.getElementById('faqAnswer').value.trim();
            if (!q || !a) {
                showToast('Please fill in both question and answer');
                return;
            }
            const idx = parseInt(document.getElementById('faqEditIndex').value);
            if (idx >= 0 && idx < FAQS.length) {
                FAQS[idx] = [q, a];
                saveAdminData();
                showToast('FAQ updated successfully');
            } else {
                FAQS.push([q, a]);
                saveAdminData();
                showToast('FAQ added successfully');
            }
            closeModal('modalFaqForm');
            renderHelp();
        }

        /* ========== GUIDE STEPS CRUD ========== */
        function openGuideForm(index) {
            if (index !== undefined && index >= 0 && index < GUIDE_STEPS.length) {
                const step = typeof GUIDE_STEPS[index] === 'string' ? { title: GUIDE_STEPS[index], desc: '' } : GUIDE_STEPS[index];
                document.getElementById('guideFormTitle').textContent = 'Edit Step';
                document.getElementById('guideStep').value = step.title || '';
                document.getElementById('guideStepDesc').value = step.desc || '';
                document.getElementById('guideEditIndex').value = index;
            } else {
                document.getElementById('guideFormTitle').textContent = 'Add Step';
                document.getElementById('guideStep').value = '';
                document.getElementById('guideStepDesc').value = '';
                document.getElementById('guideEditIndex').value = '-1';
            }
            openModal('modalGuideForm');
        }

        function editGuideStep(index) {
            openGuideForm(index);
        }

        function saveGuideStep() {
            const stepTitle = document.getElementById('guideStep').value.trim();
            const stepDesc = document.getElementById('guideStepDesc').value.trim();
            if (!stepTitle) {
                showToast('Please enter a step title');
                return;
            }
            const idx = parseInt(document.getElementById('guideEditIndex').value);
            const stepObj = { title: stepTitle, desc: stepDesc };
            if (idx >= 0 && idx < GUIDE_STEPS.length) {
                GUIDE_STEPS[idx] = stepObj;
                saveAdminData();
                showToast('Step updated successfully');
            } else {
                GUIDE_STEPS.push(stepObj);
                saveAdminData();
                showToast('Step added successfully');
            }
            closeModal('modalGuideForm');
            renderHelp();
        }

        /* ============================================================ TAB BARS (mobile) ============================================================ */
        function buildTabbar(elId, active) {
            const el = document.getElementById(elId);
            if (!el) return;
            el.innerHTML = `
    <button class="tab ${active === 'dashboard' ? 'active' : ''}" onclick="go('scr-dashboard')"><i class="fa-solid fa-gauge-high"></i>Home</button>
    <button class="tab ${active === 'users' ? 'active' : ''}" onclick="go('scr-users')"><i class="fa-solid fa-users"></i>Users</button>
    <div class="tab fab" onclick="openMenu()"><div class="fabcircle"><i class="fa-solid fa-bars"></i></div></div>
    <button class="tab ${active === 'pay' ? 'active' : ''}" onclick="setPayTab('all');go('scr-payments')"><i class="fa-solid fa-credit-card"></i>Payments</button>
    <button class="tab ${active === 'analytics' ? 'active' : ''}" onclick="go('scr-analytics')"><i class="fa-solid fa-chart-line"></i>Analytics</button>`;
        }

        
/* ============================================================ CASTE & COMMUNITY MANAGEMENT ============================================================ */
function renderCastes(query) {
    const wrap = document.getElementById('casteAdminList');
    if (!wrap) return;

    // Stats
    const total = CASTES_DATA.length;
    const customCount = CASTES_DATA.filter(c => c.custom).length;
    const groupSet = new Set(CASTES_DATA.map(c => c.group || 'Other'));

    const totalEl = document.getElementById('casteStatTotal');
    const customEl = document.getElementById('casteStatCustom');
    const groupsEl = document.getElementById('casteStatGroups');
    if (totalEl) totalEl.textContent = total;
    if (customEl) customEl.textContent = customCount;
    if (groupsEl) groupsEl.textContent = groupSet.size;

    // Filter tabs
    const tabsWrap = document.getElementById('casteGroupTabs');
    if (tabsWrap) {
        const tabs = [
            { id: 'all', label: 'All (' + total + ')' },
            { id: 'custom', label: 'Added by Admin (' + customCount + ')' },
            { id: 'Patidar', label: 'Patidar' },
            { id: 'Brahmin', label: 'Brahmin' },
            { id: 'Kshatriya', label: 'Kshatriya' },
            { id: 'Vishwakarma', label: 'Vishwakarma' },
            { id: 'Prajapati', label: 'Prajapati' },
            { id: 'Vanik', label: 'Vanik / Vaishnav' },
            { id: 'Traditional', label: 'Traditional' },
            { id: 'Scheduled', label: 'Scheduled' }
        ];
        tabsWrap.innerHTML = tabs.map(t => {
            const isActive = state.casteFilterGroup === t.id;
            return `<button class="${isActive ? 'active' : ''}" onclick="setCasteGroupFilter('${t.id}')">${t.label}</button>`;
        }).join('');
    }

    const currentQuery = query !== undefined ? query : (document.getElementById('casteSearchInput')?.value || '');
    const q = currentQuery.trim().toLowerCase();

    let list = CASTES_DATA.map((c, idx) => ({ ...c, originalIndex: idx }));

    if (state.casteFilterGroup === 'custom') {
        list = list.filter(c => c.custom);
    } else if (state.casteFilterGroup !== 'all') {
        list = list.filter(c => c.group && c.group.toLowerCase().includes(state.casteFilterGroup.toLowerCase()));
    }

    if (q) {
        list = list.filter(c =>
            (c.name && c.name.toLowerCase().includes(q)) ||
            (c.guj && c.guj.toLowerCase().includes(q)) ||
            (c.group && c.group.toLowerCase().includes(q)) ||
            (c.keywords && c.keywords.toLowerCase().includes(q))
        );
    }

    wrap.innerHTML = '';
    if (list.length === 0) {
        const isCustomTab = state.casteFilterGroup === 'custom';
        const emptyTitle = isCustomTab ? 'No custom castes added yet' : 'No castes found';
        const emptyDesc = isCustomTab 
            ? 'You haven\'t added any custom castes yet. Click below to add a new community.' 
            : (q ? `No communities match "${escapeHtmlAdmin(q)}".` : 'No communities under this filter.');

        wrap.innerHTML = `
            <div class="empty-state" style="text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:46px 20px;">
                <i class="fa-solid fa-layer-group" style="font-size:38px;color:var(--primary);opacity:0.6;margin-bottom:12px;"></i>
                <h3 style="margin:0 0 6px;">${emptyTitle}</h3>
                <p style="margin:0 auto 16px;max-width:320px;font-size:12.5px;color:var(--text-muted);">${emptyDesc}</p>
                <button class="btn btn-primary" style="margin:0 auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;" onclick="openCasteModal()">
                    <i class="fa-solid fa-plus"></i> Add New Caste
                </button>
            </div>`;
        return;
    }

    list.forEach(c => {
        const card = document.createElement('div');
        card.className = 'caste-admin-card';
        const safeName = escapeHtmlAdmin(c.name || '');
        const safeGuj = escapeHtmlAdmin(c.guj || '');
        const safeGroup = escapeHtmlAdmin(c.group || 'Community');
        const safeKeywords = escapeHtmlAdmin(c.keywords || '');

        card.innerHTML = `
            <div class="caste-meta">
                <div class="caste-title">
                    <span>${safeName}</span>
                    ${safeGuj ? `<span style="font-size:13.5px;color:var(--text-muted);font-weight:600;">(${safeGuj})</span>` : ''}
                    ${c.custom ? `<span class="privacy-tag" style="background:var(--success-bg);color:var(--success);font-size:10.5px;"><i class="fa-solid fa-shield-check"></i> Added by Admin</span>` : ''}
                </div>
                <div class="caste-sub">
                    <span class="caste-badge-admin"><i class="fa-solid fa-layer-group"></i> ${safeGroup}</span>
                    ${safeKeywords ? `<span><i class="fa-solid fa-tags" style="font-size:10.5px;opacity:0.7;"></i> ${safeKeywords}</span>` : ''}
                    ${c.dateAdded ? `<span style="font-size:11px;opacity:0.8;"><i class="fa-solid fa-calendar"></i> ${escapeHtmlAdmin(c.dateAdded)}</span>` : ''}
                </div>
            </div>
            <div class="action-group">
                <button class="icon-btn edit" onclick="openCasteModal(${Number(c.originalIndex)})" title="Edit caste"><i class="fa-solid fa-pen"></i></button>
                <button class="icon-btn delete" data-cname="${safeName}" onclick="confirmDelete('caste', ${Number(c.originalIndex)}, this.dataset.cname)" title="Delete caste"><i class="fa-solid fa-trash"></i></button>
            </div>`;
        wrap.appendChild(card);
    });
}

function setCasteGroupFilter(groupId) {
    state.casteFilterGroup = groupId;
    renderCastes();
}

function openCasteModal(index) {
    const isEdit = index !== undefined && index >= 0;
    const titleEl = document.getElementById('casteFormTitle');
    const nameEl = document.getElementById('casteNameInput');
    const gujEl = document.getElementById('casteGujInput');
    const groupEl = document.getElementById('casteGroupInput');
    const kwEl = document.getElementById('casteKeywordsInput');
    const idxEl = document.getElementById('casteEditIndex');

    if (isEdit && CASTES_DATA[index]) {
        const c = CASTES_DATA[index];
        if (titleEl) titleEl.textContent = 'Edit Community / Caste';
        if (nameEl) nameEl.value = c.name || '';
        if (gujEl) gujEl.value = c.guj || '';
        if (groupEl) groupEl.value = c.group || '';
        if (kwEl) kwEl.value = c.keywords || '';
        if (idxEl) idxEl.value = String(index);
    } else {
        if (titleEl) titleEl.textContent = 'Add New Community / Caste';
        if (nameEl) nameEl.value = '';
        if (gujEl) gujEl.value = '';
        if (groupEl) groupEl.value = '';
        if (kwEl) kwEl.value = '';
        if (idxEl) idxEl.value = '-1';
    }
    openModal('modalCasteForm');
    setTimeout(() => { if (nameEl) nameEl.focus(); }, 150);
}

function saveCasteForm() {
    const nameEl = document.getElementById('casteNameInput');
    const gujEl = document.getElementById('casteGujInput');
    const groupEl = document.getElementById('casteGroupInput');
    const kwEl = document.getElementById('casteKeywordsInput');
    const idxEl = document.getElementById('casteEditIndex');

    const name = (nameEl ? nameEl.value : '').trim();
    const guj = (gujEl ? gujEl.value : '').trim();
    const group = (groupEl ? groupEl.value : '').trim() || 'Other Communities';
    const keywords = (kwEl ? kwEl.value : '').trim();
    const editIdx = idxEl ? parseInt(idxEl.value) : -1;

    if (!name) {
        showToast('Please enter caste name in English');
        if (nameEl) nameEl.focus();
        return;
    }
    if (!guj) {
        showToast('Please enter caste name in Gujarati');
        if (gujEl) gujEl.focus();
        return;
    }

    const autoKeywords = [
        name.toLowerCase(),
        guj,
        group.toLowerCase(),
        keywords
    ].filter(Boolean).join(' ');

    if (editIdx >= 0 && editIdx < CASTES_DATA.length) {
        CASTES_DATA[editIdx] = {
            ...CASTES_DATA[editIdx],
            name,
            guj,
            group,
            keywords: keywords || autoKeywords
        };
        saveCastesData();
        showToast(`Caste "${name}" updated successfully`);
    } else {
        const newCaste = {
            name,
            guj,
            group,
            keywords: keywords || autoKeywords,
            custom: true,
            dateAdded: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        };
        CASTES_DATA.unshift(newCaste);
        saveCastesData();
        showToast(`New caste "${name} (${guj})" added to live directory`);
    }

    closeModal('modalCasteForm');
    renderCastes();
}


/* ============================================================ SETTINGS & PLATFORM CONTROLS ============================================================ */
function syncSettingsUI() {
    const dispEmail = document.getElementById('adminDisplayEmail');
    if (dispEmail && ADMIN_CREDS && ADMIN_CREDS.email) {
        dispEmail.textContent = ADMIN_CREDS.email;
    }
    const inputEmail = document.getElementById('settingsAdminEmail');
    if (inputEmail && ADMIN_CREDS && ADMIN_CREDS.email) {
        inputEmail.value = ADMIN_CREDS.email;
    }
    const emailToggle = document.getElementById('toggleEmailNotifs');
    const boysFeeInput = document.getElementById('settingsBoysFee');

    // Fetch live platform settings & pricing from Supabase app_settings
    if (typeof supabaseGetAppSetting === 'function') {
        Promise.all([
            supabaseGetAppSetting('platform_settings'),
            supabaseGetAppSetting('membership_pricing')
        ]).then(([plat, pricing]) => {
            if (plat && emailToggle) {
                emailToggle.classList.toggle('on', plat.email_notifications !== false);
            }
            if (pricing && boysFeeInput && typeof pricing.boys_fee === 'number') {
                boysFeeInput.value = pricing.boys_fee;
                localStorage.setItem('LS_MEMBERSHIP_PRICING', JSON.stringify(pricing));
            }
        }).catch(err => console.warn('[Admin] Sync settings error:', err));
    }

    // Cloudinary settings sync
    // Cloudinary CDN Configuration sync (public Cloud Name & API Key only — API Secret stays exclusively on backend Edge Functions)
    const cCloud = document.getElementById('settingsCloudinaryCloud');
    const cKey = document.getElementById('settingsCloudinaryKey');
    if (cCloud || cKey) {
        const applyCloudinaryCfg = (cfg) => {
            if (!cfg) return;
            if (cCloud && cfg.cloudName) cCloud.value = cfg.cloudName;
            if (cKey && cfg.apiKey) cKey.value = cfg.apiKey;
            if (cfg.apiKey) window.CLOUDINARY_API_KEY = cfg.apiKey;
        };
        try {
            const localCfg = JSON.parse(localStorage.getItem('mangalSetu_cloudinary_config') || '{}');
            if (localCfg && localCfg.apiSecret) {
                delete localCfg.apiSecret;
                localStorage.setItem('mangalSetu_cloudinary_config', JSON.stringify(localCfg));
            }
            applyCloudinaryCfg(localCfg);
        } catch(e) {}
        if (typeof supabaseGetAppSetting === 'function') {
            supabaseGetAppSetting('cloudinary_credentials').then(remoteCfg => {
                applyCloudinaryCfg(remoteCfg);
            }).catch(() => {});
        }
    }

    // Maintenance mode toggle sync
    const maintToggle = document.getElementById('toggleMaintenance');
    if (maintToggle) {
        if (typeof supabaseGetMaintenanceMode === 'function') {
            supabaseGetMaintenanceMode().then(liveMaint => {
                maintToggle.classList.toggle('on', !!liveMaint);
            }).catch(() => {});
        }
    }
}

async function updateAdminEmail() {
    const input = document.getElementById('settingsAdminEmail');
    if (!input) return;
    const newEmail = input.value.trim();
    if (!newEmail || !newEmail.includes('@') || !newEmail.includes('.')) {
        showToast('Please enter a valid email address');
        if (input) input.focus();
        return;
    }
    const creds = (typeof getEffectiveAdminCreds === 'function') ? getEffectiveAdminCreds() : (window.ADMIN_CREDS || ADMIN_CREDS || {});
    creds.email = newEmail;
    ADMIN_CREDS = creds;
    window.ADMIN_CREDS = creds;
    localStorage.setItem(LS_ADMIN_CREDS_KEY, JSON.stringify(creds));

    // Save directly to Supabase cloud via secure RPC
    if (typeof supabaseAdminUpdateCredentials === 'function') {
        try {
            await supabaseAdminUpdateCredentials(creds.passHash, newEmail, creds.passHash);
            console.info('[Admin] Admin email saved to Supabase cloud');
        } catch(e) {
            console.warn('[Admin] Failed saving email via RPC:', e);
        }
    } else if (typeof supabaseSetAppSetting === 'function') {
        try {
            await supabaseSetAppSetting('admin_credentials', creds);
            console.info('[Admin] Admin email saved to Supabase app_settings');
        } catch(e) {
            console.warn('[Admin] Failed saving email to Supabase:', e);
        }
    }

    // Refresh session token so active admin remains authenticated
    if (typeof generateAdminSessionToken === 'function') {
        try {
            const refreshedToken = await generateAdminSessionToken(ADMIN_CREDS.email, ADMIN_CREDS.passHash);
            sessionStorage.setItem('admin_session_token', refreshedToken);
        } catch(e) {}
    }

    // If Remember Me is active, sync stored email
    if (localStorage.getItem('mangalSetu_admin_rememberMe') === 'true') {
        localStorage.setItem('mangalSetu_admin_rememberEmail', newEmail);
    }

    syncSettingsUI();
    showToast('Admin email updated successfully! ✨');
}

async function savePlatformSettings() {
    const emailNotifsToggle = document.getElementById('toggleEmailNotifs');
    const boysFeeInput = document.getElementById('settingsBoysFee');

    const emailNotifsOn = emailNotifsToggle ? emailNotifsToggle.classList.contains('on') : true;
    const boysFee = boysFeeInput ? (parseInt(boysFeeInput.value) || 199) : 199;

    const platformSettings = {
        email_notifications: emailNotifsOn,
        auto_approve: true,
        updated_at: new Date().toISOString()
    };

    const membershipPricing = {
        boys_fee: boysFee,
        girls_fee: 0,
        currency: 'INR',
        duration_days: 30,
        updated_at: new Date().toISOString()
    };

    if (typeof supabaseSetAppSetting === 'function') {
        try {
            await Promise.all([
                supabaseSetAppSetting('platform_settings', platformSettings),
                supabaseSetAppSetting('membership_pricing', membershipPricing),
                supabaseSetAppSetting('auto_approve', { enabled: true })
            ]);
            console.info('[Admin] Platform settings & pricing saved to Supabase app_settings');
        } catch(e) {
            console.warn('[Admin] Failed saving platform settings to Supabase:', e);
        }
    }

    localStorage.setItem('LS_MEMBERSHIP_PRICING', JSON.stringify(membershipPricing));
    showToast('Platform settings & pricing saved to Supabase! ✨');
}

function toggleAutoApprove() {}

async function toggleMaintenanceMode(btn) {
    const isCurrentlyOn = btn.classList.contains('on');
    const newState = !isCurrentlyOn;
    btn.classList.toggle('on', newState);
    if (newState) {
        showToast('Maintenance mode ACTIVATED: Member app is now locked');
    } else {
        showToast('Maintenance mode DEACTIVATED: Member app restored');
    }

    if (typeof supabaseSetMaintenanceMode === 'function') {
        try {
            await supabaseSetMaintenanceMode(newState);
        } catch(e) {
            console.warn('[Admin] Maintenance mode cloud sync error:', e);
        }
    }
}

async function saveCloudinarySettings() {
    const cloudInput = document.getElementById('settingsCloudinaryCloud');
    const keyInput = document.getElementById('settingsCloudinaryKey');

    const cloudName = cloudInput ? cloudInput.value.trim() : 'yohel4bd';
    const apiKey = keyInput ? keyInput.value.trim() : '';

    if (!cloudName || !apiKey) {
        showToast('Please enter Cloudinary Cloud Name and API Key');
        return;
    }

    const cfg = {
        cloudName: cloudName || 'yohel4bd',
        apiKey: apiKey,
        updated_at: new Date().toISOString()
    };

    window.CLOUDINARY_API_KEY = apiKey;
    if (window.CLOUDINARY_CONFIG) {
        window.CLOUDINARY_CONFIG.cloudName = cfg.cloudName;
        window.CLOUDINARY_CONFIG.apiKey = cfg.apiKey;
    }

    try {
        localStorage.setItem('mangalSetu_cloudinary_config', JSON.stringify(cfg));
    } catch(e) {}

    if (typeof supabaseSetAppSetting === 'function') {
        try {
            await supabaseSetAppSetting('cloudinary_credentials', cfg);
            console.info('[Admin] Public Cloudinary config saved to Supabase app_settings (API Secret managed server-side)');
        } catch(e) {
            console.warn('[Admin] Failed saving Cloudinary config to Supabase:', e);
        }
    }

    showToast('Cloudinary Cloud Name & API Key saved! ✨');
}

// Global Window Exports
if (typeof renderUsers !== 'undefined') window.renderUsers = renderUsers;
if (typeof renderInterests !== 'undefined') window.renderInterests = renderInterests;
if (typeof renderPayments !== 'undefined') window.renderPayments = renderPayments;
if (typeof renderProfileMgmt !== 'undefined') window.renderProfileMgmt = renderProfileMgmt;
if (typeof setProfileMgmtTab !== 'undefined') window.setProfileMgmtTab = setProfileMgmtTab;
if (typeof adminApproveBoyPass !== 'undefined') window.adminApproveBoyPass = adminApproveBoyPass;
if (typeof openApprovePassModal !== 'undefined') window.openApprovePassModal = openApprovePassModal;
if (typeof confirmApprovePassAction !== 'undefined') window.confirmApprovePassAction = confirmApprovePassAction;
if (typeof executeAdminApproveBoyPass !== 'undefined') window.executeAdminApproveBoyPass = executeAdminApproveBoyPass;
if (typeof renderCastes !== 'undefined') window.renderCastes = renderCastes;
if (typeof renderReports !== 'undefined') window.renderReports = renderReports;
if (typeof renderNotifs !== 'undefined') window.renderNotifs = renderNotifs;
if (typeof renderHelp !== 'undefined') window.renderHelp = renderHelp;
if (typeof syncSettingsUI !== 'undefined') window.syncSettingsUI = syncSettingsUI;
if (typeof savePlatformSettings !== 'undefined') window.savePlatformSettings = savePlatformSettings;
if (typeof toggleAutoApprove !== 'undefined') window.toggleAutoApprove = toggleAutoApprove;
if (typeof approveMemberProfile !== 'undefined') window.approveMemberProfile = approveMemberProfile;
if (typeof setUserTab !== 'undefined') window.setUserTab = setUserTab;
if (typeof setReportTab !== 'undefined') window.setReportTab = setReportTab;
if (typeof openResolveReportModal !== 'undefined') window.openResolveReportModal = openResolveReportModal;
if (typeof doResolveReport !== 'undefined') window.doResolveReport = doResolveReport;
if (typeof openDeleteReportModal !== 'undefined') window.openDeleteReportModal = openDeleteReportModal;
if (typeof doDeleteReport !== 'undefined') window.doDeleteReport = doDeleteReport;
if (typeof saveCloudinarySettings !== 'undefined') window.saveCloudinarySettings = saveCloudinarySettings;
