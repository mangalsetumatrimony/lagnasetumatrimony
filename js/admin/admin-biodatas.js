/* ============================================================
   ADMIN — BIODATA MAKER MANAGEMENT
   Fetches live published biodatas from secure `biodata-api` Edge Function
   using the logged-in admin's cryptographic session token.
   ============================================================ */

(function () {
    'use strict';

    const BIODATA_API_URL = 'https://zlxxegebqyatlpiyvggh.supabase.co/functions/v1/biodata-api';
    let ADMIN_BIODATAS = [];
    let ADMIN_BIODATA_STATS = { total: 0, todayCount: 0, weekCount: 0, totalPhotos: 0 };
    let _biodataLoading = false;

    function getAdminSessionTok() {
        try {
            return sessionStorage.getItem('admin_session_token') || '';
        } catch (_) {
            return '';
        }
    }

    function esc(s) {
        return typeof escapeHtmlAdmin === 'function'
            ? escapeHtmlAdmin(s)
            : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
    }

    function safeImg(url) {
        return typeof sanitizeSafeImageUrlAdmin === 'function'
            ? sanitizeSafeImageUrlAdmin(url, 'images/default_avatar.png')
            : (String(url || '').startsWith('https://res.cloudinary.com/') ? url : 'images/default_avatar.png');
    }

    function langLabel(langIdx) {
        if (Number(langIdx) === 0) return 'EN';
        if (Number(langIdx) === 1) return 'HI';
        return 'GU';
    }

    function formatDateTime(iso) {
        if (!iso) return '—';
        try {
            const d = new Date(iso);
            return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
                ' · ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        } catch (_) {
            return String(iso);
        }
    }

    function updateDashboardBadge() {
        const badge = document.getElementById('dashBiodataCount');
        if (badge) {
            badge.textContent = String(ADMIN_BIODATA_STATS.total || 0);
            badge.style.display = 'inline-flex';
        }
    }

    function updateStatStrip() {
        const elTotal = document.getElementById('bdStatTotal');
        const elToday = document.getElementById('bdStatToday');
        const elWeek = document.getElementById('bdStatWeek');
        const elPhotos = document.getElementById('bdStatPhotos');
        if (elTotal) elTotal.textContent = String(ADMIN_BIODATA_STATS.total || 0);
        if (elToday) elToday.textContent = String(ADMIN_BIODATA_STATS.todayCount || 0);
        if (elWeek) elWeek.textContent = String(ADMIN_BIODATA_STATS.weekCount || 0);
        if (elPhotos) elPhotos.textContent = String(ADMIN_BIODATA_STATS.totalPhotos || 0);
        updateDashboardBadge();
    }

    async function fetchAdminBiodatas(silent = false) {
        const token = getAdminSessionTok();
        if (!token) return [];
        if (_biodataLoading) return ADMIN_BIODATAS;

        _biodataLoading = true;
        try {
            const res = await fetch(BIODATA_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'admin_list', adminToken: token })
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (!silent && typeof showToast === 'function') {
                    showToast(json.error || 'Could not load biodatas');
                }
                return ADMIN_BIODATAS;
            }
            ADMIN_BIODATAS = Array.isArray(json.items) ? json.items : [];
            ADMIN_BIODATA_STATS = {
                total: Number(json.total) || ADMIN_BIODATAS.length,
                todayCount: Number(json.todayCount) || 0,
                weekCount: Number(json.weekCount) || 0,
                totalPhotos: Number(json.totalPhotos) || 0
            };
            updateStatStrip();
            return ADMIN_BIODATAS;
        } catch (err) {
            console.warn('[Admin Biodatas] Fetch error:', err);
            if (!silent && typeof showToast === 'function') {
                showToast('Network error loading biodatas');
            }
            return ADMIN_BIODATAS;
        } finally {
            _biodataLoading = false;
        }
    }

    function renderBiodataList(query) {
        const wrap = document.getElementById('biodataAdminList');
        if (!wrap) return;

        const q = String(query !== undefined ? query : (document.getElementById('biodataSearchInput')?.value || '')).trim().toLowerCase();
        const list = q
            ? ADMIN_BIODATAS.filter(b =>
                [b.name, b.caste, b.native, b.job, b.mobile, b.person, b.address, b.id]
                    .some(v => String(v || '').toLowerCase().includes(q))
            )
            : ADMIN_BIODATAS.slice();

        if (!list.length) {
            wrap.innerHTML = `
                <div class="empty-state" style="padding:48px 18px;text-align:center;">
                    <div style="width:64px;height:64px;border-radius:50%;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:24px;">
                        <i class="fa-solid fa-file-lines"></i>
                    </div>
                    <h3 style="font-weight:800;font-size:16px;margin-bottom:4px;">${q ? 'No matching biodatas' : 'No published biodatas yet'}</h3>
                    <p class="p-muted" style="font-size:13px;">${q ? 'Try a different search keyword.' : 'Published marriage biodatas from /biodata-maker/ will appear here live.'}</p>
                </div>`;
            return;
        }

        wrap.innerHTML = list.map(b => {
            const safeId = esc(String(b.id || ''));
            const safeThumb = safeImg(b.thumb);
            const shareUrl = `biodata-maker/view.html?id=${encodeURIComponent(b.id)}`;
            return `
                <div class="row-item" style="align-items:center;gap:12px;cursor:pointer;" onclick="openBiodataDetail('${safeId}')">
                    <img class="ravatar" src="${safeThumb}" alt="${esc(b.name || 'Biodata')}" style="width:48px;height:60px;border-radius:10px;object-fit:cover;object-position:top;flex-shrink:0;" onerror="this.onerror=null;this.src='images/default_avatar.png';">
                    <div class="rbody" style="flex:1;min-width:0;">
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span class="rtitle" style="font-weight:800;font-size:14px;">${esc(b.name || 'Unnamed')}</span>
                            <span class="status-badge" style="background:var(--primary-light);color:var(--primary);font-size:10px;padding:2px 7px;font-weight:800;">${langLabel(b.lang)}</span>
                            <span style="font-size:11px;color:var(--text-muted);font-weight:700;"><i class="fa-solid fa-images"></i> ${Number(b.photoCount) || 0}</span>
                        </div>
                        <div class="rsub" style="font-size:12px;color:var(--text-muted);margin-top:2px;">
                            ${b.caste ? `<i class="fa-solid fa-users" style="font-size:10px;"></i> ${esc(b.caste)} · ` : ''}
                            ${b.native ? `<i class="fa-solid fa-location-dot" style="font-size:10px;"></i> ${esc(b.native)} · ` : ''}
                            ${b.mobile ? `<i class="fa-solid fa-phone" style="font-size:10px;"></i> ${esc(b.mobile)}` : ''}
                        </div>
                        <div style="font-size:11px;color:var(--text-faint);margin-top:2px;">
                            <i class="fa-regular fa-clock"></i> ${esc(formatDateTime(b.created_at))}
                        </div>
                    </div>
                    <div class="rmeta" style="flex-direction:row;gap:6px;align-items:center;flex-shrink:0;" onclick="event.stopPropagation();">
                        <a class="icon-btn" href="${shareUrl}" target="_blank" rel="noopener" title="Open Live Link" style="width:34px;height:34px;font-size:12px;color:var(--primary);text-decoration:none;display:inline-flex;align-items:center;justify-content:center;"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                        <button class="icon-btn" onclick="deleteAdminBiodata('${safeId}')" title="Delete Biodata &amp; Photos" style="width:34px;height:34px;font-size:12px;color:#DC2626;"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>`;
        }).join('');
    }

    async function renderBiodatas(query, forceFetch = true) {
        if (typeof buildTabbar === 'function') buildTabbar('tabbarBiodatas', 'biodatas');
        const wrap = document.getElementById('biodataAdminList');
        if (wrap && ADMIN_BIODATAS.length === 0 && forceFetch) {
            wrap.innerHTML = `<div style="padding:36px 16px;text-align:center;color:var(--text-muted);font-size:13px;"><i class="fa-solid fa-circle-notch fa-spin" style="margin-right:6px;color:var(--primary);"></i>Loading published biodatas...</div>`;
        }
        updateStatStrip();
        if (forceFetch) {
            await fetchAdminBiodatas(false);
        }
        renderBiodataList(query);
    }

    function openBiodataDetail(id) {
        const b = ADMIN_BIODATAS.find(x => String(x.id) === String(id));
        if (!b) return;
        const body = document.getElementById('biodataDetailBody');
        const openBtn = document.getElementById('biodataDetailOpenLink');
        const delBtn = document.getElementById('biodataDetailDeleteBtn');
        if (!body) return;

        const d = b.data || {};
        const photos = Object.values(b.photos || {}).filter(Boolean);
        const rows = [
            ['Name', d.name],
            ['Language', langLabel(b.lang)],
            ['DOB / Time', [d.dob, d.timeUnknown ? 'Unknown' : d.time].filter(Boolean).join(' · ')],
            ['Height / Weight', [d.height, d.weight ? d.weight + ' kg' : ''].filter(Boolean).join(' · ')],
            ['Caste', d.caste],
            ['Native Place', d.native],
            ['Occupation', d.job],
            ['Monthly Income', d.income],
            ['Education', d.edu],
            ['Father', [d.fn, d.fj].filter(Boolean).join(' — ')],
            ['Mother', [d.mn, d.mj].filter(Boolean).join(' — ')],
            ['Contact Person', d.person],
            ['Mobile', d.mobile],
            ['Current Address', d.address],
            ['Published On', formatDateTime(b.created_at)],
            ['Biodata ID', b.id]
        ].filter(([, v]) => Boolean(v));

        const galleryHtml = photos.length
            ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px;margin-bottom:14px;">
                ${photos.map(src => `<a href="${safeImg(src)}" target="_blank" rel="noopener"><img src="${safeImg(src)}" alt="Photo" style="width:100%;aspect-ratio:3/4;object-fit:cover;object-position:top;border-radius:10px;border:1px solid var(--border);"></a>`).join('')}
               </div>`
            : '';

        body.innerHTML = galleryHtml + rows.map(([k, v]) => `
            <div class="detail-row">
                <div class="dlabel">${esc(k)}</div>
                <div class="dval" style="word-break:break-word;">${esc(v)}</div>
            </div>`).join('');

        if (openBtn) openBtn.href = `biodata-maker/view.html?id=${encodeURIComponent(b.id)}`;
        if (delBtn) delBtn.onclick = () => deleteAdminBiodata(b.id, true);

        if (typeof openModal === 'function') openModal('modalBiodataDetail');
    }

    async function deleteAdminBiodata(id, closeDetail = false) {
        const b = ADMIN_BIODATAS.find(x => String(x.id) === String(id));
        const label = b && b.name ? `"${b.name}"` : 'this biodata';
        if (!confirm(`Permanently delete ${label} and all its Cloudinary photos? This cannot be undone.`)) {
            return;
        }
        const token = getAdminSessionTok();
        if (!token) {
            if (typeof showToast === 'function') showToast('Admin session expired — please login again.');
            return;
        }
        try {
            const res = await fetch(BIODATA_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'admin_delete', id, adminToken: token })
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (typeof showToast === 'function') showToast(json.error || 'Delete failed');
                return;
            }
            if (closeDetail && typeof closeModal === 'function') closeModal('modalBiodataDetail');
            if (typeof showToast === 'function') showToast(`Biodata deleted (${Number(json.deletedPhotos) || 0} photos wiped) ✅`);
            await renderBiodatas(undefined, true);
        } catch (err) {
            console.warn('[Admin Biodatas] Delete error:', err);
            if (typeof showToast === 'function') showToast('Network error deleting biodata');
        }
    }

    async function refreshBiodataDashboardCount() {
        await fetchAdminBiodatas(true);
    }

    window.renderBiodatas = renderBiodatas;
    window.filterAdminBiodatas = (q) => renderBiodataList(q);
    window.openBiodataDetail = openBiodataDetail;
    window.deleteAdminBiodata = deleteAdminBiodata;
    window.refreshBiodataDashboardCount = refreshBiodataDashboardCount;
})();
