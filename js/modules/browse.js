/* ============================================================ BROWSE & COMMUNITY FEED ============================================================ */
/* ============================================================ STEP 1: CASTE SELECTION ============================================================ */
function filterRegCaste(query) {
    const input = document.getElementById('regCasteInput');
    if (input) clearFieldError(input);
    const dd = document.getElementById('regCasteDropdown');
    if (!dd) return;
    const rawQ = (query || '').trim();
    const q = rawQ.toLowerCase();

    const activeList = getActiveCastes();
    const nonOtherList = activeList.filter(c => !(c.isOther || String(c.name).toLowerCase().startsWith('other (')));

    // Always pin "Other (Type Your Caste)" at the very TOP so any user across India can add their caste effortlessly
    const safeRawQAttr = escapeHtml(rawQ);
    const otherTopHtml = `
        <div class="caste-option" data-rawq="${safeRawQAttr}" onclick="openOtherRegCaste(this.dataset.rawq)" style="background:rgba(123,44,191,0.06);border-bottom:1.5px solid rgba(123,44,191,0.18);">
            <div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;">
                <span class="caste-opt-badge" style="background:var(--primary);color:#fff;"><i class="fa-solid fa-pen-to-square" style="font-size:9.5px;"></i> Custom / Not Listed</span>
                <div style="font-weight:800;font-size:13.5px;color:var(--primary);">
                    Other (Type Your Caste) <span style="font-size:12px;color:var(--muted);font-weight:600;">(અન્ય જાતિ જાતે લખો)</span>
                </div>
            </div>
            <i class="fa-solid fa-plus-circle" style="color:var(--primary);font-size:16px;"></i>
        </div>`;

    const matches = q === ''
        ? nonOtherList.slice(0, 45)
        : nonOtherList.filter(c =>
            c.name.toLowerCase().includes(q) ||
            (c.guj && c.guj.toLowerCase().includes(q)) ||
            (c.group && c.group.toLowerCase().includes(q)) ||
            (c.keywords && c.keywords.toLowerCase().includes(q))
        );

    if (matches.length === 0) {
        const safeTyped = escapeHtml(rawQ);
        dd.innerHTML = otherTopHtml + `
            <div class="caste-empty-helpline" style="padding:18px 14px;">
                <i class="fa-solid fa-sparkles" style="font-size:24px;color:var(--primary);margin-bottom:8px;"></i>
                <div style="font-weight:700;font-size:13.5px;color:var(--text);margin-bottom:4px;">"${safeTyped}" not in list? Add it directly!</div>
                <div style="font-size:12px;color:var(--muted);line-height:1.45;margin-bottom:12px;">
                    We welcome all Hindu communities across India. Click below to use your caste right away:
                </div>
                <button type="button" class="btn btn-primary" style="width:100%;padding:10px 14px;font-size:13px;" data-caste="${safeTyped}" onclick="selectRegCaste(this.dataset.caste, 'Custom Community')">
                    <i class="fa-solid fa-check-circle"></i> Use "${safeTyped}" as My Caste
                </button>
            </div>`;
    } else {
        const headerText = q === ''
            ? `<div class="caste-dropdown-header"><span>All-India Hindu Communities</span><span>${nonOtherList.length}+ Total</span></div>`
            : `<div class="caste-dropdown-header"><span>Matching Communities</span><span>${matches.length} Found</span></div>`;

        dd.innerHTML = headerText + otherTopHtml + matches.map(c => {
            const safeName = escapeHtml(c.name || '');
            const safeGuj = escapeHtml(c.guj || '');
            const safeGroup = escapeHtml(c.group || '');
            return `
                <div class="caste-option" data-caste="${safeName}" data-guj="${safeGuj}" onclick="selectRegCaste(this.dataset.caste, this.dataset.guj)">
                    <div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;">
                        <span class="caste-opt-badge"><i class="fa-solid fa-layer-group" style="font-size:9.5px;"></i> ${safeGroup}</span>
                        <div style="font-weight:700;font-size:13.5px;color:var(--text);">
                            ${safeName} ${safeGuj ? `<span style="font-size:12.5px;color:var(--muted);font-weight:500;">(${safeGuj})</span>` : ''}
                        </div>
                    </div>
                    <i class="fa-solid fa-circle-check" style="color:var(--primary);font-size:13.5px;opacity:0.35;"></i>
                </div>`;
        }).join('');
    }
    dd.classList.add('open');
}

function openOtherRegCaste(prefillVal) {
    const dd = document.getElementById('regCasteDropdown');
    const otherWrap = document.getElementById('regOtherCasteWrap');
    const otherInput = document.getElementById('regOtherCasteInput');
    if (dd) dd.classList.remove('open');
    if (otherWrap) otherWrap.style.display = 'block';
    if (otherInput) {
        if (prefillVal && !String(prefillVal).toLowerCase().startsWith('other')) {
            otherInput.value = prefillVal;
            state.regData.caste = prefillVal.trim();
        }
        otherInput.focus();
    }
}
window.openOtherRegCaste = openOtherRegCaste;

function onOtherCasteInput(val) {
    const clean = (val || '').trim();
    const otherInput = document.getElementById('regOtherCasteInput');
    if (otherInput) clearFieldError(otherInput);
    if (clean.length >= 2) {
        state.regData.caste = clean;
    }
}
window.onOtherCasteInput = onOtherCasteInput;

function confirmOtherRegCaste() {
    const otherInput = document.getElementById('regOtherCasteInput');
    const val = otherInput ? otherInput.value.trim() : '';
    if (!val || val.length < 2) {
        if (otherInput) highlightFieldError(otherInput, 'Please enter your caste / community name');
        return;
    }
    const otherWrap = document.getElementById('regOtherCasteWrap');
    if (otherWrap) otherWrap.style.display = 'none';
    selectRegCaste(val, 'Custom Community');
}
window.confirmOtherRegCaste = confirmOtherRegCaste;

function selectRegCaste(casteName, gujName) {
    if (String(casteName).toLowerCase().startsWith('other (')) {
        openOtherRegCaste('');
        return;
    }
    state.regData.caste = casteName;
    if (typeof saveRegDraft === 'function') {
        saveRegDraft('scr-reg2');
    }
    const input = document.getElementById('regCasteInput');
    const chip = document.getElementById('regCasteChip');
    const chipTxt = document.getElementById('regCasteChipText');
    const searchWrap = document.getElementById('regCasteSearchWrap');
    const otherWrap = document.getElementById('regOtherCasteWrap');
    const dd = document.getElementById('regCasteDropdown');

    if (otherWrap) otherWrap.style.display = 'none';
    if (input) {
        input.value = casteName;
        clearFieldError(input);
    }
    if (chip && chipTxt) {
        const safeCaste = escapeHtml(casteName || '');
        const safeGuj = escapeHtml(gujName || '');
        const displayGuj = safeGuj ? ` <span style="font-size:12.5px;opacity:0.85;font-weight:500;">(${safeGuj})</span>` : '';
        chipTxt.innerHTML = `<i class="fa-solid fa-users" style="margin-right:8px;color:var(--primary);"></i><b>${safeCaste}</b>${displayGuj}`;
        chip.style.display = 'flex';
        chip.classList.add('active');
    }
    if (searchWrap) searchWrap.style.display = 'block';
    if (dd) dd.classList.remove('open');
    showToast(`Selected Community: ${casteName}`);
}

function removeRegCaste() {
    state.regData.caste = '';
    const chip = document.getElementById('regCasteChip');
    const searchWrap = document.getElementById('regCasteSearchWrap');
    const otherWrap = document.getElementById('regOtherCasteWrap');
    const otherInput = document.getElementById('regOtherCasteInput');
    const input = document.getElementById('regCasteInput');
    if (chip) {
        chip.classList.remove('active');
        chip.style.display = 'none';
    }
    if (otherWrap) otherWrap.style.display = 'none';
    if (otherInput) otherInput.value = '';
    if (searchWrap) searchWrap.style.display = 'block';
    if (input) {
        input.value = '';
        clearFieldError(input);
        input.focus();
        filterRegCaste('');
    }
    if (typeof saveRegDraft === 'function') {
        saveRegDraft('scr-reg-caste');
    }
    showToast('Community cleared. Search and select another.');
}

function goToRegStep2() {
    // Also capture typed custom caste if user filled regOtherCasteInput directly
    const otherWrap = document.getElementById('regOtherCasteWrap');
    const otherInput = document.getElementById('regOtherCasteInput');
    if (otherWrap && otherWrap.style.display !== 'none' && otherInput && otherInput.value.trim().length >= 2) {
        state.regData.caste = otherInput.value.trim();
    }
    if (!state.regData.caste) {
        const input = document.getElementById('regCasteInput');
        highlightFieldError(input, 'Please search and select your caste/community (or choose Other) to continue');
        return;
    }
    if (typeof closeModal === 'function') {
        closeModal('modalCompleteProfile');
    }
    if (typeof saveRegDraft === 'function') {
        saveRegDraft('scr-reg2');
    }
    go('scr-reg2');
}


function getCurrentUserProfile() {
    if (!state.currentUser) return null;
    const curId = state.currentUser.id || state.currentUser.userId || state.currentUser.profileId;
    const curEmail = (state.currentUser.email || '').toLowerCase().trim();
    const curName = (state.currentUser.name || '').toLowerCase().trim();

    // 1. Search in memory PROFILES array
    let myProfile = (window.PROFILES || []).find(p => {
        if (!p) return false;
        if (curId && (String(p.id) === String(curId) || String(p.userId) === String(curId) || String(p.user_id) === String(curId))) return true;
        if (curEmail && p.email && !p.email.includes('•') && p.email.toLowerCase().trim() === curEmail) return true;
        if (curName && p.name && p.name.toLowerCase().trim() === curName) return true;
        return false;
    });

    // 2. Cross-reference stored accounts for any missing profile details
    let storedAcc = null;
    if (typeof getStoredAccounts === 'function') {
        try {
            const accs = getStoredAccounts();
            storedAcc = accs.find(a => a && (
                (curEmail && a.email && a.email.toLowerCase().trim() === curEmail) ||
                (curId && (String(a.id) === String(curId) || String(a.profileId) === String(curId) || String(a.userId) === String(curId)))
            ));
        } catch (_) {}
    }

    if (myProfile) {
        const src = storedAcc || state.currentUser || {};
        if (!myProfile.dob && src.dob) myProfile.dob = src.dob;
        if (!myProfile.age && src.age) myProfile.age = src.age;
        if (!myProfile.marital && src.marital) myProfile.marital = src.marital;
        if (!myProfile.physical && src.physical) myProfile.physical = src.physical;
        if (!myProfile.village && (src.village || src.city)) myProfile.village = src.village || src.city;
        if (!myProfile.city && (src.city || src.village)) myProfile.city = src.city || src.village;
        if (!myProfile.taluka && src.taluka) myProfile.taluka = src.taluka;
        if (!myProfile.district && src.district) myProfile.district = src.district;
        if ((!myProfile.photos || !myProfile.photos.length) && (Array.isArray(src.photos) && src.photos.length > 0)) myProfile.photos = src.photos;
    } else {
        const isGirl = (state.currentUser.gender || state.regData?.gender || storedAcc?.gender) === 'Girl' || (state.currentUser.gender || state.regData?.gender || storedAcc?.gender) === 'girls';
        const fallbackPhotos = (state.currentUser.photos && state.currentUser.photos.length) 
            ? state.currentUser.photos 
            : (storedAcc?.photos || (state.regData?.photos || []));
        const fallbackImg = state.currentUser.img || storedAcc?.img || state.regData?.photo || fallbackPhotos[0] || (isGirl ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop');

        myProfile = {
            id: curId || storedAcc?.profileId || storedAcc?.id || Date.now(),
            user_id: String(curId || storedAcc?.id || ''),
            name: state.currentUser.name || storedAcc?.name || state.regData?.name || '',
            gender: isGirl ? 'girls' : 'boys',
            community: state.currentUser.caste || storedAcc?.caste || state.regData?.caste || '',
            dob: state.currentUser.dob || storedAcc?.dob || state.regData?.dob || '',
            age: state.currentUser.age || storedAcc?.age || state.regData?.age || 24,
            marital: state.currentUser.marital || storedAcc?.marital || state.regData?.marital || 'Unmarried',
            physical: state.currentUser.physical || storedAcc?.physical || state.regData?.physical || 'Normal',
            village: state.currentUser.village || state.currentUser.city || storedAcc?.village || storedAcc?.city || state.regData?.city || '',
            city: state.currentUser.city || state.currentUser.village || storedAcc?.city || storedAcc?.village || state.regData?.city || '',
            taluka: state.currentUser.taluka || storedAcc?.taluka || state.regData?.taluka || '',
            district: state.currentUser.district || storedAcc?.district || state.regData?.district || '',
            email: state.currentUser.email || storedAcc?.email || '',
            img: fallbackImg,
            photos: fallbackPhotos.length > 0 ? fallbackPhotos : [fallbackImg],
            visible: (state.currentUser.visible !== false && state.currentUser.visible !== 'false'),
            accountStatus: state.currentUser.status === 'Suspended' ? 'suspended' : 'active',
            paymentStatus: state.currentUser.paymentStatus || 'unpaid'
        };
        window.PROFILES = window.PROFILES || [];
        window.PROFILES.unshift(myProfile);
        if (typeof saveCommunityProfiles === 'function') saveCommunityProfiles();
    }
    return myProfile;
}

async function populateEditProfile() {
    if (!state.currentUser || !state.currentUser.email) {
        if (typeof go === 'function') go('scr-welcome', true);
        return;
    }

    let myProfile = null;
    const client = (typeof getSupabaseClient === 'function') ? getSupabaseClient() : null;
    if (client && state.currentUser.email) {
        try {
            const myEmail = state.currentUser.email.trim().toLowerCase();
            const myId = state.currentUser.id || state.currentUser.profileId;
            const myIdStr = myId ? String(myId).trim() : '';
            const uidFilter = myIdStr
                ? (/^\d+$/.test(myIdStr) ? `,id.eq.${myIdStr},user_id.eq.${myIdStr}` : `,user_id.eq.${myIdStr}`)
                : '';
            const { data: dbRows, error: dbErr } = await client
                .from('profiles')
                .select('*')
                .or(`email.ilike.${myEmail}${uidFilter}`)
                .order('created_at', { ascending: false })
                .limit(1);
            if (!dbErr && Array.isArray(dbRows) && dbRows.length > 0) {
                myProfile = (typeof mapProfileFromSupabase === 'function')
                    ? mapProfileFromSupabase(dbRows[0], true)
                    : dbRows[0];
                if (myProfile && Array.isArray(window.PROFILES)) {
                    const pIdx = window.PROFILES.findIndex(p => p && (
                        (p.id && (String(p.id) === String(myProfile.id) || Number(p.id) === Number(myProfile.id))) ||
                        (p.email && myProfile.email && p.email.toLowerCase().trim() === myProfile.email.toLowerCase().trim())
                    ));
                    if (pIdx !== -1) window.PROFILES[pIdx] = { ...window.PROFILES[pIdx], ...myProfile };
                }
            }
        } catch (fetchErr) {
            console.warn('[EditProfile] Live Supabase fetch fallback:', fetchErr);
        }
    }

    if (!myProfile) {
        myProfile = getCurrentUserProfile();
    }
    if (!myProfile) return;

    if (state.currentUser && myProfile) {
        if (myProfile.name) state.currentUser.name = myProfile.name;
        if (myProfile.gender) state.currentUser.gender = (myProfile.gender === 'girls' || myProfile.gender === 'Girl') ? 'Girl' : 'Boy';
        if (myProfile.community || myProfile.caste) {
            state.currentUser.caste = myProfile.community || myProfile.caste;
            state.currentUser.community = myProfile.community || myProfile.caste;
        }
        if (myProfile.img || myProfile.photo) {
            state.currentUser.img = myProfile.img || myProfile.photo;
            state.currentUser.photo = myProfile.img || myProfile.photo;
        }
        if (Array.isArray(myProfile.photos) && myProfile.photos.length > 0) {
            state.currentUser.photos = myProfile.photos;
        }
        if (myProfile.dob) state.currentUser.dob = myProfile.dob;
        if (myProfile.age) state.currentUser.age = myProfile.age;
        if (myProfile.marital) state.currentUser.marital = myProfile.marital;
        if (myProfile.physical) state.currentUser.physical = myProfile.physical;
        if (myProfile.village || myProfile.city) {
            state.currentUser.village = myProfile.village || myProfile.city;
            state.currentUser.city = myProfile.village || myProfile.city;
        }
        if (myProfile.taluka) state.currentUser.taluka = myProfile.taluka;
        if (myProfile.district) state.currentUser.district = myProfile.district;

        if (typeof saveSessionState === 'function') saveSessionState();
        if (typeof updateHeaderUserDisplay === 'function') updateHeaderUserDisplay();
    }

    // Photos (3 Slots)
    const photos = (myProfile.photos && myProfile.photos.length > 0) ? myProfile.photos : (myProfile.img ? [myProfile.img] : []);
    for (let slot = 1; slot <= 3; slot++) {
        const imgEl = document.getElementById(`editSlotImg${slot}`);
        const emptyEl = document.getElementById(`editSlotEmpty${slot}`);
        const pUrl = photos[slot - 1];
        if (pUrl && imgEl) {
            imgEl.src = pUrl;
            imgEl.style.display = 'block';
            if (emptyEl) emptyEl.style.display = 'none';
        } else {
            if (imgEl) {
                imgEl.src = '';
                imgEl.style.display = 'none';
            }
            if (emptyEl) emptyEl.style.display = (slot === 1 ? 'none' : 'flex');
        }
    }

    // Personal details
    const fullNameEl = document.getElementById('editFullName');
    if (fullNameEl) fullNameEl.value = myProfile.name || state.currentUser?.name || '';

    const dobEl = document.getElementById('editDobInput');
    if (dobEl) dobEl.value = myProfile.dob || state.currentUser?.dob || '';

    const maritalSpan = document.querySelector('#ddMaritalEdit .dd-trigger span');
    if (maritalSpan) maritalSpan.textContent = myProfile.marital || state.currentUser?.marital || 'Unmarried';

    const physicalSpan = document.querySelector('#ddPhysicalEdit .dd-trigger span');
    if (physicalSpan) physicalSpan.textContent = myProfile.physical || state.currentUser?.physical || 'Normal';

    // Address
    const cityEl = document.getElementById('editCity');
    if (cityEl) cityEl.value = myProfile.village || myProfile.city || state.currentUser?.village || state.currentUser?.city || state.regData?.city || '';

    const talukaEl = document.getElementById('editTaluka');
    if (talukaEl) talukaEl.value = myProfile.taluka || state.currentUser?.taluka || state.regData?.taluka || '';

    const distEl = document.getElementById('editDistrict');
    if (distEl) distEl.value = myProfile.district || state.currentUser?.district || state.regData?.district || '';

    // Visibility toggle
    const visibleToggle = document.getElementById('editVisibleToggle');
    if (visibleToggle) {
        const isVis = (myProfile.visible !== false && myProfile.visible !== 'false') &&
                      (!state.currentUser || (state.currentUser.visible !== false && state.currentUser.visible !== 'false'));
        if (isVis) {
            visibleToggle.classList.add('on');
        } else {
            visibleToggle.classList.remove('on');
        }
    }
}

async function saveEditProfile() {
    const myProfile = getCurrentUserProfile();

    const fullNameEl = document.getElementById('editFullName');
    const cityEl = document.getElementById('editCity');
    const distEl = document.getElementById('editDistrict');

    const fullName = fullNameEl ? fullNameEl.value.trim() : '';
    if (!fullName || fullName.length < 2) {
        highlightFieldError(fullNameEl, 'Full name is required (પૂરું નામ લખો)');
        showToast('Please enter your full name');
        return;
    }

    const city = cityEl ? cityEl.value.trim() : '';
    if (!city) {
        highlightFieldError(cityEl, 'Village / City is required (ગામ / શહેર લખો)');
        showToast('Please enter your Village / City');
        return;
    }

    const distVal = distEl ? distEl.value.trim() : '';
    if (!distVal) {
        highlightFieldError(distEl, 'District is required (જિલ્લો લખો)');
        showToast('Please enter your District');
        return;
    }

    // Read photo slots
    const photos = [];
    for (let slot = 1; slot <= 3; slot++) {
        const imgEl = document.getElementById(`editSlotImg${slot}`);
        if (imgEl && imgEl.style.display !== 'none' && imgEl.src && !imgEl.src.endsWith('/')) {
            let pSrc = imgEl.src;
            if (pSrc.startsWith('data:image/') && typeof uploadToCloudinary === 'function') {
                try {
                    if (typeof showGlobalLoader === 'function') showGlobalLoader(`Optimizing photo ${slot}...`);
                    const cRes = await uploadToCloudinary(pSrc, 'profiles');
                    if (cRes && cRes.secureUrl) {
                        pSrc = (typeof getOptimizedImageUrl === 'function')
                            ? getOptimizedImageUrl(cRes.secureUrl, { width: 800, height: 800, crop: 'fill', gravity: 'face' })
                            : cRes.secureUrl;
                        imgEl.src = pSrc;
                    }
                } catch (uErr) {
                    console.warn('[EditProfile] Cloudinary upload notice:', uErr);
                }
            }
            photos.push(pSrc);
        }
    }

    // Read Date of Birth & calculate age
    const dobVal = document.getElementById('editDobInput')?.value.trim() || '';
    let calculatedAge = myProfile ? myProfile.age : 24;
    if (dobVal) {
        const parts = dobVal.split('/').map(s => parseInt(s.trim(), 10));
        if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
            calculatedAge = calculateAge(parts[2], parts[1] - 1, parts[0]);
        }
    }

    const maritalRaw = document.querySelector('#ddMaritalEdit .dd-trigger span')?.textContent.trim() || 'Unmarried';
    const maritalVal = maritalRaw.split('(')[0].trim() || 'Unmarried';
    const physicalRaw = document.querySelector('#ddPhysicalEdit .dd-trigger span')?.textContent.trim() || 'Normal';
    const physicalVal = physicalRaw.split('(')[0].trim() || 'Normal';
    const talukaVal = document.getElementById('editTaluka')?.value.trim() || '';

    const visibleToggle = document.getElementById('editVisibleToggle');
    const isVisible = visibleToggle ? visibleToggle.classList.contains('on') : true;

    if (myProfile) {
        myProfile.visible = isVisible;
        myProfile.name = fullName;
        myProfile.dob = dobVal;
        myProfile.age = calculatedAge;
        myProfile.marital = maritalVal;
        myProfile.physical = physicalVal;
        myProfile.village = city;
        myProfile.city = city;
        myProfile.taluka = talukaVal;
        myProfile.district = distVal;

        if (photos.length > 0) {
            myProfile.photos = photos;
            myProfile.img = photos[0];
        }
        myProfile.raw_data = {
            id: myProfile.id,
            user_id: myProfile.user_id,
            name: myProfile.name,
            gender: myProfile.gender,
            community: myProfile.community,
            dob: myProfile.dob,
            age: myProfile.age,
            marital: myProfile.marital,
            physical: myProfile.physical,
            village: myProfile.village,
            city: myProfile.city,
            taluka: myProfile.taluka,
            district: myProfile.district,
            img: myProfile.img,
            photos: myProfile.photos,
            email: myProfile.email,
            visible: myProfile.visible
        };
    }

    if (state.currentUser) {
        state.currentUser.visible = isVisible;
        state.currentUser.name = fullName;
        state.currentUser.dob = dobVal;
        state.currentUser.age = calculatedAge;
        state.currentUser.marital = maritalVal;
        state.currentUser.physical = physicalVal;
        state.currentUser.village = city;
        state.currentUser.city = city;
        state.currentUser.taluka = talukaVal;
        state.currentUser.district = distVal;
        if (photos.length > 0) {
            state.currentUser.photos = photos;
            state.currentUser.img = photos[0];
            state.currentUser.photo = photos[0];
        }
    }

    if (state.regData) {
        state.regData.visible = isVisible;
        state.regData.name = fullName;
        state.regData.city = city;
        state.regData.taluka = talukaVal;
        state.regData.district = distVal;
    }

    try {
        if (typeof getStoredAccounts === 'function' && typeof saveStoredAccounts === 'function') {
            const accounts = getStoredAccounts();
            const uIdx = accounts.findIndex(u => (u.email && state.currentUser?.email && u.email.toLowerCase() === state.currentUser.email.toLowerCase()) || (state.currentUser && u.id === state.currentUser.id));
            if (uIdx !== -1) {
                accounts[uIdx].visible = isVisible;
                accounts[uIdx].name = fullName;
                accounts[uIdx].dob = dobVal;
                accounts[uIdx].age = calculatedAge;
                accounts[uIdx].marital = maritalVal;
                accounts[uIdx].physical = physicalVal;
                accounts[uIdx].city = city;
                accounts[uIdx].village = city;
                accounts[uIdx].taluka = talukaVal;
                accounts[uIdx].district = distVal;
                if (photos.length > 0) {
                    accounts[uIdx].photos = photos;
                    accounts[uIdx].img = photos[0];
                    accounts[uIdx].photo = photos[0];
                }
                saveStoredAccounts(accounts);
            }
        }
    } catch(e) { console.warn(e); }

    if (Array.isArray(window.PROFILES) && myProfile) {
        const pIdx = window.PROFILES.findIndex(p => p && (
            (p.id && (String(p.id) === String(myProfile.id) || Number(p.id) === Number(myProfile.id))) ||
            (p.userId && (String(p.userId) === String(myProfile.id) || String(p.user_id) === String(myProfile.id))) ||
            (p.email && myProfile.email && p.email.toLowerCase().trim() === myProfile.email.toLowerCase().trim())
        ));
        if (pIdx !== -1) {
            window.PROFILES[pIdx] = { ...window.PROFILES[pIdx], ...myProfile, visible: isVisible };
        } else {
            window.PROFILES.push({ ...myProfile, visible: isVisible });
        }
    }

    if (typeof showGlobalLoader === 'function') {
        showGlobalLoader('Saving profile updates to cloud...');
    }

    try {
        if (typeof supabaseUpsertProfile === 'function' && myProfile) {
            const saveRes = await supabaseUpsertProfile(myProfile);
            if (!saveRes || saveRes.success === false) {
                if (typeof hideGlobalLoader === 'function') hideGlobalLoader();
                const errMsg = saveRes?.error?.message || saveRes?.error || 'Database save failed. Please check your connection.';
                showToast('Could not save profile: ' + errMsg);
                console.error('[EditProfile] Save failed:', saveRes?.error);
                return;
            }
        }

        const bgPromises = [];
        if (typeof supabaseUpdateProfileStatus === 'function' && myProfile && myProfile.id) {
            bgPromises.push(
                supabaseUpdateProfileStatus(myProfile.id, {
                    visible: isVisible,
                    email: myProfile.email || (state.currentUser && state.currentUser.email)
                }).catch(err => console.warn('[Supabase] Visibility sync notice:', err))
            );
        }
        if (typeof supabaseUpsertUser === 'function' && state.currentUser) {
            bgPromises.push(supabaseUpsertUser({
                id: String(state.currentUser.id || state.currentUser.userId || myProfile?.id),
                email: state.currentUser.email || myProfile?.email,
                name: fullName,
                gender: state.currentUser.gender,
                caste: myProfile?.community || state.currentUser.caste,
                status: state.currentUser.status || 'Active',
                profileComplete: true,
                paymentStatus: state.currentUser.paymentStatus || 'Unpaid'
            }).catch(err => console.warn('[Supabase] User edit sync notice:', err)));
        }
        await Promise.allSettled(bgPromises);
    } catch (saveErr) {
        if (typeof hideGlobalLoader === 'function') hideGlobalLoader();
        showToast('Error saving profile: ' + (saveErr?.message || 'Please try again'));
        console.error('[EditProfile] Save exception:', saveErr);
        return;
    }

    if (typeof hideGlobalLoader === 'function') hideGlobalLoader();
    saveCommunityProfiles();
    saveSessionState();
    updateHeaderUserDisplay();
    if (typeof supabaseBroadcastProfileUpsert === 'function' && myProfile) {
        supabaseBroadcastProfileUpsert(myProfile);
    }
    if (typeof renderHome === 'function' && document.getElementById('homeGirlsList')) renderHome();
    if (typeof renderBrowse === 'function' && document.getElementById('browseList')) renderBrowse();
    showToast(isVisible ? 'Profile updated successfully! ✨' : 'Profile updated! Your profile is now hidden from search.');
    go('scr-home');
}


/* ============================================================ HOME & BROWSE FEED ============================================================ */

/**
 * Synchronize all UI elements (Browse screen tabs, Home hero tiles, menu, filters)
 * based strictly on the current user's gender for matrimonial privacy.
 */
function syncGenderUI() {
    const userGender = (state.currentUser && state.currentUser.gender) ||
        (state.regData && state.regData.gender) || '';
    const isBoy = typeof isBoyGender === 'function' ? isBoyGender(userGender) : (userGender === 'Boy' || userGender === 'boy');
    const isGirl = typeof isGirlGender === 'function' ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');

    // 1. Browse screen toggle & titles
    const browseTitle = document.getElementById('browseScreenTitle');
    const browseToggle = document.getElementById('browseSegToggle');
    const btnGirls = document.getElementById('segGirls');
    const btnBoys = document.getElementById('segBoys');

    if (isBoy) {
        state.tab = 'girls';
        state.filters.gender = 'girls';
        if (browseTitle) browseTitle.textContent = 'Browse Brides';
        if (browseToggle) browseToggle.style.display = 'none'; // Uncluttered: only opposite gender
        if (btnGirls && btnBoys) {
            btnGirls.classList.add('active');
            btnBoys.classList.remove('active');
        }
    } else if (isGirl) {
        state.tab = 'boys';
        state.filters.gender = 'boys';
        if (browseTitle) browseTitle.textContent = 'Browse Grooms';
        if (browseToggle) browseToggle.style.display = 'none'; // Uncluttered: only opposite gender
        if (btnGirls && btnBoys) {
            btnBoys.classList.add('active');
            btnGirls.classList.remove('active');
        }
    } else {
        if (browseTitle) browseTitle.textContent = 'Browse profiles';
        if (browseToggle) browseToggle.style.display = 'flex';
    }

    // 2. Home screen hero tiles
    const heroTileGirls = document.getElementById('heroTileGirls');
    const heroTileBoys = document.getElementById('heroTileBoys');
    const heroTitleGirls = document.getElementById('heroTitleGirls');
    const heroTitleBoys = document.getElementById('heroTitleBoys');
    const homeGirlsCount = document.getElementById('homeGirlsCount');
    const homeBoysCount = document.getElementById('homeBoysCount');

    // Calculate live counts
    const allList = (typeof window !== 'undefined' && Array.isArray(window.PROFILES)) ? window.PROFILES : [];
    const activeList = allList.filter(p => p && 
        p.accountStatus !== 'suspended' && 
        p.accountStatus !== 'deleted' && 
        p.account_status !== 'deleted' && 
        p.name !== '[Deleted Account]' && 
        p.visible !== false && 
        p.visible !== 'false' && 
        (typeof isUserPurged !== 'function' || !isUserPurged(p))
    );
    const checkBoy = typeof isBoyGender === 'function' ? isBoyGender : g => (g === 'boys' || g === 'Boy' || g === 'boy');
    const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');

    const totalGirls = activeList.filter(p => checkGirl(p.gender)).length;
    const totalBoys = activeList.filter(p => checkBoy(p.gender)).length;

    const userCaste = getUserCaste();
    const myCasteGirls = activeList.filter(p => checkGirl(p.gender) && userCaste && p.community && p.community.toLowerCase() === userCaste.toLowerCase()).length;
    const myCasteBoys = activeList.filter(p => checkBoy(p.gender) && userCaste && p.community && p.community.toLowerCase() === userCaste.toLowerCase()).length;

    if (isBoy) {
        // Boy: Tile 1 is All Brides, Tile 2 is My Community Brides!
        if (heroTitleGirls) heroTitleGirls.textContent = 'All Brides';
        if (homeGirlsCount) homeGirlsCount.textContent = 'Explore verified matches';

        if (heroTileBoys) {
            heroTileBoys.className = 'hero-tile girls';
            if (heroTitleBoys) heroTitleBoys.textContent = userCaste ? `${userCaste}` : 'My Community';
            if (homeBoysCount) homeBoysCount.textContent = userCaste ? `Matches in ${userCaste}` : 'Matches in your community';
        }
    } else if (isGirl) {
        // Girl: Tile 1 is All Grooms, Tile 2 is My Community Grooms!
        if (heroTileGirls) {
            heroTileGirls.className = 'hero-tile boys';
            if (heroTitleGirls) heroTitleGirls.textContent = 'All Grooms';
            if (homeGirlsCount) homeGirlsCount.textContent = 'Explore verified matches';
        }
        if (heroTileBoys) {
            heroTileBoys.className = 'hero-tile boys';
            if (heroTitleBoys) heroTitleBoys.textContent = userCaste ? `${userCaste}` : 'My Community';
            if (homeBoysCount) homeBoysCount.textContent = userCaste ? `Matches in ${userCaste}` : 'Matches in your community';
        }
    } else {
        if (heroTileGirls) heroTileGirls.className = 'hero-tile girls';
        if (heroTileBoys) heroTileBoys.className = 'hero-tile boys';
        if (heroTitleGirls) heroTitleGirls.textContent = 'All Brides';
        if (heroTitleBoys) heroTitleBoys.textContent = 'Community';
        if (homeGirlsCount) homeGirlsCount.textContent = 'Explore verified matches';
        if (homeBoysCount) homeBoysCount.textContent = 'Matches in your community';
    }

    // 3. Side menu items
    const menuGirls = document.getElementById('menuItemGirls');
    const menuBoys = document.getElementById('menuItemBoys');
    const menuTxtGirls = document.getElementById('menuTextGirls');
    const menuTxtBoys = document.getElementById('menuTextBoys');

    if (isBoy) {
        if (menuGirls) {
            menuGirls.style.display = 'flex';
            if (menuTxtGirls) menuTxtGirls.textContent = 'Browse Brides (Girls)';
        }
        if (menuBoys) menuBoys.style.display = 'none'; // Completely hidden for boys!
    } else if (isGirl) {
        if (menuBoys) {
            menuBoys.style.display = 'flex';
            if (menuTxtBoys) menuTxtBoys.textContent = 'Browse Grooms (Boys)';
        }
        if (menuGirls) menuGirls.style.display = 'none'; // Completely hidden for girls!
    } else {
        if (menuGirls) {
            menuGirls.style.display = 'flex';
            if (menuTxtGirls) menuTxtGirls.textContent = 'Girls';
        }
        if (menuBoys) {
            menuBoys.style.display = 'flex';
            if (menuTxtBoys) menuTxtBoys.textContent = 'Boys';
        }
    }

    // 4. Filter Modal Looking For section
    const fltToggle = document.getElementById('fltGenderToggle');
    const fltLocked = document.getElementById('fltGenderLockedBadge');
    const fltLockedText = document.getElementById('fltGenderLockedText');

    if (isBoy) {
        state.filters.gender = 'girls';
        if (fltToggle) fltToggle.style.display = 'none';
        if (fltLocked) {
            fltLocked.style.display = 'inline-flex';
            if (fltLockedText) fltLockedText.textContent = 'Showing Eligible Brides (Girls) Only';
        }
    } else if (isGirl) {
        state.filters.gender = 'boys';
        if (fltToggle) fltToggle.style.display = 'none';
        if (fltLocked) {
            fltLocked.style.display = 'inline-flex';
            if (fltLockedText) fltLockedText.textContent = 'Showing Eligible Grooms (Boys) Only';
        }
    } else {
        if (fltToggle) fltToggle.style.display = 'flex';
        if (fltLocked) fltLocked.style.display = 'none';
    }
}
window.syncGenderUI = syncGenderUI;

function handleHeroTileClick(type) {
    const userGender = (state.currentUser && state.currentUser.gender) ||
        (state.regData && state.regData.gender) || '';
    const isBoy = typeof isBoyGender === 'function' ? isBoyGender(userGender) : (userGender === 'Boy' || userGender === 'boy');
    const isGirl = typeof isGirlGender === 'function' ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');

    if (isBoy) {
        if (state.filters) state.filters.caste = (type === 'boys') ? 'MY_COMMUNITY' : 'All';
        setTab('girls');
        go('scr-browse');
    } else if (isGirl) {
        if (state.filters) state.filters.caste = (type === 'boys') ? 'MY_COMMUNITY' : 'All';
        setTab('boys');
        go('scr-browse');
    } else {
        if (state.filters) state.filters.caste = 'All';
        setTab(type);
        go('scr-browse');
    }
}
window.handleHeroTileClick = handleHeroTileClick;

function setTab(t) {
    const userGender = (state.currentUser && state.currentUser.gender) ||
        (state.regData && state.regData.gender) || '';
    const isBoy = typeof isBoyGender === 'function' ? isBoyGender(userGender) : (userGender === 'Boy' || userGender === 'boy');
    const isGirl = typeof isGirlGender === 'function' ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');

    // Strict gender constraint
    if (isBoy) t = 'girls';
    else if (isGirl) t = 'boys';

    state.tab = t;
    const gS = document.getElementById('segGirls'), bS = document.getElementById('segBoys');
    if (gS && bS) {
        gS.classList.toggle('active', t === 'girls');
        bS.classList.toggle('active', t === 'boys');
    }
    renderBrowse();
}

function updateHomeStats() {
    syncGenderUI();
    const list = (typeof window !== 'undefined' && Array.isArray(window.PROFILES)) ? window.PROFILES : [];



    // Count active, non-suspended, non-deleted, visible profiles
    const activeProfiles = list.filter(p => p && 
        p.accountStatus !== 'suspended' && 
        p.accountStatus !== 'deleted' && 
        p.account_status !== 'deleted' && 
        p.name !== '[Deleted Account]' && 
        p.visible !== false && 
        p.visible !== 'false' && 
        (typeof isUserPurged !== 'function' || !isUserPurged(p))
    );
    
    let girlsCount = 0;
    let boysCount = 0;
    activeProfiles.forEach(p => {
        const isG = typeof isGirlGender === 'function' ? isGirlGender(p.gender) : (p.gender === 'girls' || p.gender === 'Girl' || p.gender === 'girl');
        if (isG) {
            girlsCount++;
        } else {
            boysCount++;
        }
    });

    const gc = document.getElementById('homeGirlsCount');
    if (gc && !gc.textContent) gc.textContent = 'Explore verified matches';
    const bc = document.getElementById('homeBoysCount');
    if (bc && !bc.textContent) bc.textContent = 'Matches in your community';

    const favEl = document.getElementById('favCountHome');
    if (favEl) {
        favEl.textContent = (typeof getValidFavoriteCount === 'function') ? getValidFavoriteCount() : (state.favorites ? state.favorites.size : 0);
    }

    const planEl = document.getElementById('homePlanStatus');
    if (planEl) {
        planEl.textContent = 'Free';
    }
}
window.updateHomeStats = updateHomeStats;

// Skeleton compatibility stubs (no-op)
function getSkeletonCardHtml() { return ''; }
function renderHomeSkeletons() {}
function renderBrowseSkeletons() {}
function renderInboxSkeletons() {}
window.getSkeletonCardHtml = getSkeletonCardHtml;
window.renderHomeSkeletons = renderHomeSkeletons;
window.renderBrowseSkeletons = renderBrowseSkeletons;
window.renderInboxSkeletons = renderInboxSkeletons;

function renderHome() {
    // 0. Refresh header greeting and avatar live
    if (typeof updateHeaderUserDisplay === 'function') {
        updateHeaderUserDisplay();
    }
    // Update dynamic counts (Boys, Girls, Total Members) live from window.PROFILES
    updateHomeStats();

    const wrap = document.getElementById('homeGirlsList') || document.getElementById('homeFeedWrap');
    if (!wrap) return;

    const userGender = (state.currentUser && state.currentUser.gender) ||
        (state.regData && state.regData.gender) || 'Boy';
    const isGirl = (typeof isGirlGender === 'function') ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');
    const targetGender = isGirl ? 'boys' : 'girls';
    const userCaste = getUserCaste();

    const titleEl = document.getElementById('homeFeedSectionTitle') || document.getElementById('homeSectionTitle') || wrap.previousElementSibling?.querySelector?.('.h-display') || document.querySelector('#scr-home .h-display.h-md');
    if (titleEl) {
        titleEl.textContent = targetGender === 'girls' ? 'Brides near you' : 'Grooms near you';
    }
    const seeAllEl = document.getElementById('homeSeeAllLink') || document.getElementById('homeSeeAllBtn') || wrap.previousElementSibling?.querySelector?.('.link-txt');
    if (seeAllEl) {
        seeAllEl.setAttribute('onclick', `setTab('${targetGender}');go('scr-browse');`);
    }



    wrap.innerHTML = '';

    // Feed rule: Default view shows ALL verified opposite gender profiles (newest first) without filtering out by caste
    const checkBoy = typeof isBoyGender === 'function' ? isBoyGender : g => (g === 'boys' || g === 'Boy' || g === 'boy');
    const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');

    const feedProfiles = (window.PROFILES || []).filter(p => {
        if (!p || p.accountStatus === 'suspended' || p.accountStatus === 'deleted' || p.account_status === 'deleted' || p.name === '[Deleted Account]' || p.visible === false || p.visible === 'false') return false;
        if (typeof isUserPurged === 'function' && isUserPurged(p)) return false;
        if (typeof isSelfProfile === 'function' && isSelfProfile(p)) return false;
        if (state.currentUser) {
            const myId = Number(state.currentUser.id || 0);
            const myProfId = Number(state.currentUser.profileId || 0);
            const myEmail = (state.currentUser.email || '').trim().toLowerCase();
            if (p.id && (Number(p.id) === myId || Number(p.id) === myProfId)) return false;
            if (myEmail && p.email && p.email.trim().toLowerCase() === myEmail) return false;
        }

        // STRICT GENDER ISOLATION:
        // Logged-in Boy only sees Girls. Logged-in Girl only sees Boys.
        if (isGirl) {
            return checkBoy(p.gender);
        } else {
            return checkGirl(p.gender);
        }
    });
    feedProfiles.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
    if (feedProfiles.length === 0) {
        wrap.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:36px 16px;background:var(--card-bg, #fff);border-radius:18px;border:1px dashed var(--border,#eee);margin:12px 0;">
                <div style="width:54px;height:54px;border-radius:50%;background:var(--primary-light, #f6f0ff);color:var(--primary,#7B2CBF);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:22px;">
                    <i class="fa-solid fa-users"></i>
                </div>
                <div style="font-weight:700;font-size:15px;color:var(--text,#222);margin-bottom:6px;">No Profiles Available Yet</div>
                <p style="font-size:12px;color:var(--text-muted,#777);margin:0 auto 14px;max-width:280px;line-height:1.5;">
                    New members from your community are currently registering. Verified profiles will appear here soon.
                </p>
                <button class="btn btn-sm btn-outline" onclick="openShareModal()" style="margin:0 auto;display:inline-flex;align-items:center;gap:6px;">
                    <i class="fa-brands fa-whatsapp" style="color:#25D366;font-size:14px;"></i> Invite Friends
                </button>
            </div>
        `;
    } else {
        const displayFeed = feedProfiles.slice(0, 16);
        displayFeed.forEach(p => wrap.appendChild(profileCard(p)));
        if (feedProfiles.length > 16) {
            const moreWrap = document.createElement('div');
            moreWrap.style.cssText = 'grid-column: 1 / -1; text-align: center; margin: 16px 0 8px;';
            moreWrap.innerHTML = `
                <button class="btn btn-outline" style="margin: 0 auto; display: inline-flex; align-items: center; gap: 8px; font-weight: 700; max-width: 320px;" onclick="setTab('${targetGender}');go('scr-browse');">
                    <i class="fa-solid fa-users-viewfinder"></i> Explore All ${feedProfiles.length} Profiles <i class="fa-solid fa-arrow-right"></i>
                </button>
            `;
            wrap.appendChild(moreWrap);
        }
    }
    buildTabbar('tabbarHome', 'home');
    const favCountEl = document.getElementById('favCountHome');
    if (favCountEl) favCountEl.textContent = (typeof getValidFavoriteCount === 'function') ? getValidFavoriteCount() : state.favorites.size;
    const banner = document.getElementById('profileIncompleteBanner');
    if (banner) {
        banner.style.display = (state.currentUser && !state.profileComplete) ? 'block' : 'none';
    }
}

/* ============ BROWSE FILTERS ============ */
function getUserCaste() {
    return (state.currentUser && state.currentUser.caste) ||
        (state.regData && state.regData.caste) ||
        '';
}

function getEffectiveFilterCaste() {
    if (!state.filters || !state.filters.caste || state.filters.caste === 'All') {
        return 'All';
    }
    if (state.filters.caste === 'MY_COMMUNITY') {
        return getUserCaste() || 'All';
    }
    return state.filters.caste; // specific custom caste name chosen by user
}

function openFilterModal() {
    // Close any open dropdowns first so modal opens cleanly
    document.querySelectorAll('.dd.open').forEach(d => d.classList.remove('open'));

    const searchInp = document.getElementById('fltCustomSearchInput');
    if (searchInp) searchInp.value = '';
    const cityInp = document.getElementById('fltCitySearchInput');
    if (cityInp) cityInp.value = '';

    renderFilterCasteOptions('');
    renderFilterCityOptions('');
    updateAgeSliderView();
    openModal('modalFilter');
}

/* ---------- 1. COMMUNITY / CASTE FILTER ---------- */
function renderFilterCasteOptions(searchQuery = '') {
    const userCaste = getUserCaste();
    const currentCaste = state.filters ? state.filters.caste : 'All';

    // 1. Update dropdown trigger label
    const textEl = document.getElementById('fltCasteText');
    if (textEl) {
        if (currentCaste === 'MY_COMMUNITY') {
            textEl.textContent = `My Community (${userCaste})`;
        } else if (currentCaste === 'All') {
            textEl.textContent = 'All Communities';
        } else {
            textEl.textContent = currentCaste;
        }
    }

    // 2. Preset "My Community" item
    const myCommItem = document.getElementById('fltItemMyCommunity');
    const myCommSub = document.getElementById('fltMyCommunitySub');
    if (myCommSub) {
        myCommSub.textContent = `${userCaste} (Only My Caste)`;
    }
    if (myCommItem) {
        const isMyCommActive = currentCaste === 'MY_COMMUNITY' || (currentCaste !== 'All' && currentCaste === userCaste);
        myCommItem.classList.toggle('active', isMyCommActive);
        const checkIcon = myCommItem.querySelector('.flt-check-icon');
        if (checkIcon) checkIcon.style.display = isMyCommActive ? 'block' : 'none';
    }

    // 3. Preset "All Communities" item
    const allCommItem = document.getElementById('fltItemAllCommunities');
    if (allCommItem) {
        const isAllActive = currentCaste === 'All';
        allCommItem.classList.toggle('active', isAllActive);
        const checkIcon = allCommItem.querySelector('.flt-check-icon');
        if (checkIcon) checkIcon.style.display = isAllActive ? 'block' : 'none';
    }

    // 4. Custom Caste Search List
    const listContainer = document.getElementById('fltCustomCasteList');
    if (!listContainer) return;

    const activeList = getActiveCastes().filter(c => !(c.isOther || String(c.name).toLowerCase().startsWith('other (')));
    const q = (searchQuery || '').trim().toLowerCase();
    const matches = q === ''
        ? activeList
        : activeList.filter(c =>
            c.name.toLowerCase().includes(q) ||
            (c.guj && c.guj.toLowerCase().includes(q)) ||
            (c.group && c.group.toLowerCase().includes(q)) ||
            (c.keywords && c.keywords.toLowerCase().includes(q))
        );

    if (matches.length === 0) {
        listContainer.innerHTML = `
            <div style="padding:14px 10px;text-align:center;background:#FAFAFC;border-radius:10px;margin-top:4px;">
                <i class="fa-solid fa-headset" style="font-size:20px;color:var(--primary);margin-bottom:6px;"></i>
                <div style="font-weight:700;font-size:12px;color:var(--text);margin-bottom:2px;">No matching caste found</div>
                <div style="font-size:11px;color:var(--muted);margin-bottom:8px;">Contact helpline if your caste is not listed:</div>
                <a href="tel:+919726362863" class="caste-helpline-link" style="padding:6px 12px;font-size:11px;">
                    <i class="fa-solid fa-phone"></i> +91 97263 62863
                </a>
            </div>`;
    } else {
        listContainer.innerHTML = matches.map(c => {
            const isSelected = currentCaste === c.name;
            const safeName = escapeHtml(c.name || '');
            const safeGuj = escapeHtml(c.guj || '');
            const safeGroup = escapeHtml(c.group || '');
            return `
                <div class="flt-caste-sub-item ${isSelected ? 'active' : ''}" data-caste="${safeName}" onclick="pickFilterCaste(this.dataset.caste)">
                    <div style="display:flex;flex-direction:column;gap:2px;">
                        <div style="font-size:12px;font-weight:600;color:var(--text);">${safeName} ${safeGuj ? `<span style="font-size:11px;color:var(--muted);font-weight:500;">(${safeGuj})</span>` : ''}</div>
                        <div style="font-size:10px;color:var(--muted);"><i class="fa-solid fa-layer-group" style="font-size:8.5px;"></i> ${safeGroup}</div>
                    </div>
                    ${isSelected ? '<i class="fa-solid fa-circle-check" style="color:var(--primary);font-size:13px;"></i>' : '<i class="fa-solid fa-chevron-right" style="color:var(--border);font-size:10px;"></i>'}
                </div>`;
        }).join('');
    }
}

function filterCustomCasteList(val) {
    renderFilterCasteOptions(val);
}

function pickFilterCaste(caste) {
    state.filters.caste = caste;
    renderFilterCasteOptions();
    const dd = document.getElementById('ddFilterCaste');
    if (dd) dd.classList.remove('open');
    if (caste === 'MY_COMMUNITY') {
        showToast(`Selected: My Community (${getUserCaste()})`);
    } else if (caste === 'All') {
        showToast('Selected: All Communities');
    } else {
        showToast(`Selected Community: ${caste}`);
    }
}

function quickShowAllCastes() {
    state.filters.caste = 'All';
    renderFilterCasteOptions();
    renderBrowse();
    showToast('Showing all Gujarat communities');
}

function quickShowMyCommunity() {
    state.filters.caste = 'MY_COMMUNITY';
    renderFilterCasteOptions();
    renderBrowse();
    showToast(`Showing your community: ${getUserCaste()}`);
}

/* ---------- 2. AGE RANGE FILTER (DUAL SLIDER + PRESETS) ---------- */
function handleAgeSliderInput(which) {
    const minSlider = document.getElementById('fltAgeMinSlider');
    const maxSlider = document.getElementById('fltAgeMaxSlider');
    if (!minSlider || !maxSlider) return;

    let minVal = parseInt(minSlider.value, 10);
    let maxVal = parseInt(maxSlider.value, 10);

    if (which === 'min') {
        if (minVal > maxVal - 1) {
            minVal = Math.max(18, maxVal - 1);
            minSlider.value = minVal;
        }
    } else if (which === 'max') {
        if (maxVal < minVal + 1) {
            maxVal = Math.min(50, minVal + 1);
            maxSlider.value = maxVal;
        }
    }

    state.filters.ageMin = minVal;
    state.filters.ageMax = maxVal;
    updateAgeSliderView();
    highlightMatchingAgePreset(minVal, maxVal);
}

function updateAgeSliderView() {
    const minSlider = document.getElementById('fltAgeMinSlider');
    const maxSlider = document.getElementById('fltAgeMaxSlider');
    const trackActive = document.getElementById('fltAgeTrackActive');
    const minDisplay = document.getElementById('fltAgeMinDisplay');
    const maxDisplay = document.getElementById('fltAgeMaxDisplay');
    const liveText = document.getElementById('fltAgeLiveText');

    const minVal = state.filters.ageMin !== undefined ? state.filters.ageMin : 18;
    const maxVal = state.filters.ageMax !== undefined ? state.filters.ageMax : 50;

    if (minSlider) minSlider.value = minVal;
    if (maxSlider) maxSlider.value = maxVal;

    if (minDisplay) minDisplay.textContent = `${minVal} Yrs`;
    if (maxDisplay) maxDisplay.textContent = `${maxVal} Yrs`;

    if (trackActive) {
        const leftPercent = Math.max(0, Math.min(100, ((minVal - 18) / (50 - 18)) * 100));
        const rightPercent = Math.max(0, Math.min(100, 100 - (((maxVal - 18) / (50 - 18)) * 100)));
        trackActive.style.left = `${leftPercent}%`;
        trackActive.style.right = `${rightPercent}%`;
    }

    if (liveText) {
        if (minVal <= 18 && maxVal >= 50) {
            liveText.textContent = '18 – 50 Years (All Ages)';
        } else {
            liveText.textContent = `${minVal} – ${maxVal} Years`;
        }
    }
}

function setFilterAgePreset(min, max) {
    if (min === 'all') {
        state.filters.ageMin = 18;
        state.filters.ageMax = 50;
    } else {
        state.filters.ageMin = parseInt(min, 10);
        state.filters.ageMax = parseInt(max, 10);
    }
    updateAgeSliderView();
    highlightMatchingAgePreset(state.filters.ageMin, state.filters.ageMax);
}

function highlightMatchingAgePreset(min, max) {
    document.querySelectorAll('.filter-age-chip').forEach(c => c.classList.remove('active'));
    if (min <= 18 && max >= 50) {
        document.getElementById('chipAgeAll')?.classList.add('active');
    } else if (min === 21 && max === 25) {
        document.getElementById('chipAge2125')?.classList.add('active');
    } else if (min === 24 && max === 28) {
        document.getElementById('chipAge2428')?.classList.add('active');
    } else if (min === 26 && max === 30) {
        document.getElementById('chipAge2630')?.classList.add('active');
    } else if (min === 28 && max === 35) {
        document.getElementById('chipAge2835')?.classList.add('active');
    }
}

/* ---------- 3. DYNAMIC & SEARCHABLE CITY / LOCATION FILTER ---------- */
function getAllAvailableCities() {
    const citySet = new Set();
    const defaultMajorCities = [
        'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar',
        'Junagadh', 'Gandhinagar', 'Anand', 'Morbi', 'Navsari', 'Bharuch',
        'Mehsana', 'Bhuj', 'Porbandar', 'Valsad', 'Vapi', 'Surendranagar',
        'Amreli', 'Patan', 'Palanpur', 'Godhra', 'Himatnagar', 'Veraval',
        'Botad', 'Dahod', 'Gondal', 'Jetpur', 'Bardoli', 'Keshod', 'Dhoraji',
        'Una', 'Visnagar', 'Unjha', 'Kadi', 'Kalol'
    ];
    defaultMajorCities.forEach(c => citySet.add(c.trim()));

    // Automatically harvest cities, villages, and districts from all registered profiles
    PROFILES.forEach(p => {
        if (p.city && p.city.trim()) citySet.add(p.city.trim());
        if (p.village && p.village.trim() && p.village !== '—') citySet.add(p.village.trim());
        if (p.district && p.district.trim() && p.district !== '—') citySet.add(p.district.trim());
    });

    return Array.from(citySet).sort((a, b) => a.localeCompare(b));
}

function getProfileCountForCity(cityName) {
    const q = cityName.toLowerCase();
    return PROFILES.filter(p => {
        const c = (p.city || '').toLowerCase();
        const v = (p.village || '').toLowerCase();
        const d = (p.district || '').toLowerCase();
        return c === q || v === q || d === q || c.includes(q) || v.includes(q);
    }).length;
}

function renderFilterCityOptions(searchQuery = '') {
    const currentCity = state.filters ? state.filters.city : 'All';

    // 1. Update dropdown trigger label
    const textEl = document.getElementById('fltCityText');
    if (textEl) {
        textEl.textContent = currentCity === 'All' ? 'All Cities' : currentCity;
    }

    // 2. Preset "All Cities" item
    const allItem = document.getElementById('fltItemAllCities');
    if (allItem) {
        const isAllActive = currentCity === 'All';
        allItem.classList.toggle('active', isAllActive);
        const checkIcon = allItem.querySelector('.flt-city-check-icon');
        if (checkIcon) checkIcon.style.display = isAllActive ? 'block' : 'none';
    }

    // 3. Populate scrollable list
    const listContainer = document.getElementById('fltCityScrollList');
    if (!listContainer) return;

    const q = (searchQuery || '').trim().toLowerCase();
    const allCities = getAllAvailableCities();
    const matches = q === ''
        ? allCities
        : allCities.filter(c => c.toLowerCase().includes(q));

    if (matches.length === 0 && q !== '') {
        const safeQ = escapeHtml(searchQuery || '');
        listContainer.innerHTML = `
            <div class="flt-city-sub-item" data-city="${safeQ}" onclick="pickFilterCity(this.dataset.city)">
                <div style="display:flex;align-items:center;gap:8px;">
                    <i class="fa-solid fa-location-dot" style="color:var(--primary);font-size:12px;"></i>
                    <div style="font-size:12.5px;font-weight:700;color:var(--text);">Filter by "${safeQ}"</div>
                </div>
                <i class="fa-solid fa-arrow-right" style="color:var(--primary);font-size:11px;"></i>
            </div>`;
    } else {
        listContainer.innerHTML = matches.map(c => {
            const isSelected = currentCity.toLowerCase() === c.toLowerCase();
            const safeName = escapeHtml(c || '');
            const count = getProfileCountForCity(c);
            const countBadge = count > 0
                ? `<span style="font-size:10px;font-weight:700;background:rgba(123,44,191,0.1);color:var(--primary);padding:2px 7px;border-radius:10px;">${count} ${count === 1 ? 'profile' : 'profiles'}</span>`
                : '';

            return `
                <div class="flt-city-sub-item ${isSelected ? 'active' : ''}" data-city="${safeName}" onclick="pickFilterCity(this.dataset.city)">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <i class="fa-solid fa-location-dot" style="color:${isSelected ? 'var(--primary)' : 'var(--muted)'};font-size:12px;"></i>
                        <span style="font-size:12.5px;font-weight:${isSelected ? '700' : '500'};color:var(--text);">${safeName}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                        ${countBadge}
                        ${isSelected ? '<i class="fa-solid fa-circle-check" style="color:var(--primary);font-size:12.5px;"></i>' : ''}
                    </div>
                </div>`;
        }).join('');
    }
}

function filterCityDropdownList(val) {
    renderFilterCityOptions(val);
}

function pickFilterCity(city) {
    state.filters.city = city;
    renderFilterCityOptions();
    const dd = document.getElementById('ddFilterCity');
    if (dd) dd.classList.remove('open');
    showToast(city === 'All' ? 'Location: All Cities' : `Location: ${city}`);
}

/* ---------- 4. GENDER & MARITAL FILTERS ---------- */
function setFilterGender(g) {
    const userGender = (state.currentUser && state.currentUser.gender) ||
        (state.regData && state.regData.gender) || '';
    const isBoy = typeof isBoyGender === 'function' ? isBoyGender(userGender) : (userGender === 'Boy' || userGender === 'boy');
    const isGirl = typeof isGirlGender === 'function' ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');

    if (isBoy) g = 'girls';
    else if (isGirl) g = 'boys';

    state.filters.gender = g;
    document.querySelectorAll('#fltGenderAll, #fltGenderGirls, #fltGenderBoys').forEach(b => b.classList.remove('active'));
    const activeBtn = g === 'girls' ? document.getElementById('fltGenderGirls') : (g === 'boys' ? document.getElementById('fltGenderBoys') : document.getElementById('fltGenderAll'));
    if (activeBtn) activeBtn.classList.add('active');
}

function pickFilterMarital(m, li) {
    state.filters.marital = m;
    const textEl = document.getElementById('fltMaritalText');
    if (textEl) textEl.textContent = m === 'All' ? 'All Statuses' : m;
    document.querySelectorAll('#ddFilterMarital li').forEach(x => x.classList.remove('active'));
    if (li) li.classList.add('active');
    const dd = document.getElementById('ddFilterMarital');
    if (dd) dd.classList.remove('open');
}

/* ---------- 5. RESET & APPLY FILTERS ---------- */
function resetFilters() {
    const userGender = (state.currentUser && state.currentUser.gender) ||
        (state.regData && state.regData.gender) || '';
    const isBoy = typeof isBoyGender === 'function' ? isBoyGender(userGender) : (userGender === 'Boy' || userGender === 'boy');
    const isGirl = typeof isGirlGender === 'function' ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');
    const defaultGender = isBoy ? 'girls' : (isGirl ? 'boys' : 'all');

    state.filters = {
        gender: defaultGender,
        caste: 'All', // Default view shows all profiles
        ageMin: 18,
        ageMax: 50,
        city: 'All',
        marital: 'All'
    };
    setFilterGender(defaultGender);
    setFilterAgePreset('all');
    pickFilterCity('All');
    pickFilterMarital('All');
    renderFilterCasteOptions();
    renderFilterCityOptions();
    applyFilters();
    showToast('Filters reset to show all community matches');
}

function applyFilters() {
    closeModal('modalFilter');
    const searchInput = document.getElementById('browseSearchInput');
    const searchVal = searchInput ? searchInput.value : '';
    renderBrowse(searchVal);
    showToast('Filters applied successfully');
}

/* ---------- 6. BROWSE FEED RENDERING ---------- */
function renderBrowse(query) {
    const wrap = document.getElementById('browseList');
    if (!wrap) return;



    wrap.innerHTML = '';

    const userCaste = getUserCaste();
    const effectiveCaste = getEffectiveFilterCaste();

    const minAge = state.filters.ageMin !== undefined ? state.filters.ageMin : 18;
    const maxAge = state.filters.ageMax !== undefined ? state.filters.ageMax : 50;

    let list = PROFILES.filter(p => {
        // 0. Exclude self profile
        if (typeof isSelfProfile === 'function' && isSelfProfile(p)) return false;
        if (state.currentUser) {
            const myId = Number(state.currentUser.id || 0);
            const myProfId = Number(state.currentUser.profileId || 0);
            const myEmail = (state.currentUser.email || '').trim().toLowerCase();
            if (p.id && (Number(p.id) === myId || Number(p.id) === myProfId)) return false;
            if (myEmail && p.email && p.email.trim().toLowerCase() === myEmail) return false;
        }

        // 0. Account Status & Visibility (Admin Moderation & Deletion)
        if (p.accountStatus === 'suspended' || p.accountStatus === 'deleted' || p.account_status === 'deleted' || p.name === '[Deleted Account]') return false;
        if (p.visible === false || p.visible === 'false') return false;
        if (typeof isUserPurged === 'function' && isUserPurged(p)) return false;

        // 1. Strict Matrimonial Gender Isolation Rule:
        // A logged-in boy can ONLY see girls. Never show any boy profiles to a boy.
        // A logged-in girl can ONLY see boys. Never show any girl profiles to a girl.
        const userGender = (state.currentUser && state.currentUser.gender) ||
            (state.regData && state.regData.gender) || '';
        const isUserBoy = typeof isBoyGender === 'function' ? isBoyGender(userGender) : (userGender === 'Boy' || userGender === 'boy');
        const isUserGirl = typeof isGirlGender === 'function' ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');

        const checkBoy = typeof isBoyGender === 'function' ? isBoyGender : g => (g === 'boys' || g === 'Boy' || g === 'boy');
        const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');

        if (isUserBoy) {
            // Boy MUST ONLY see girls
            if (!checkGirl(p.gender)) return false;
        } else if (isUserGirl) {
            // Girl MUST ONLY see boys
            if (!checkBoy(p.gender)) return false;
        } else {
            // Unregistered / Guest visitor browsing
            if (state.filters.gender !== 'all') {
                if (state.filters.gender === 'boys' && !checkBoy(p.gender)) return false;
                if (state.filters.gender === 'girls' && !checkGirl(p.gender)) return false;
            } else {
                if (state.tab === 'boys' && !checkBoy(p.gender)) return false;
                if (state.tab === 'girls' && !checkGirl(p.gender)) return false;
            }
        }

        // 2. Community filter
        if (effectiveCaste !== 'All') {
            if (p.community.trim().toLowerCase() !== effectiveCaste.trim().toLowerCase()) return false;
        }

        // 3. Age Range filter
        if (p.age < minAge || p.age > maxAge) return false;

        // 4. City / Location filter
        if (state.filters.city !== 'All') {
            const cQ = state.filters.city.trim().toLowerCase();
            const pCity = (p.city || '').trim().toLowerCase();
            const pVillage = (p.village || '').trim().toLowerCase();
            const pDistrict = (p.district || '').trim().toLowerCase();
            const matchCity = pCity === cQ || pVillage === cQ || pDistrict === cQ ||
                              pCity.includes(cQ) || pVillage.includes(cQ) || pDistrict.includes(cQ) ||
                              cQ.includes(pCity);
            if (!matchCity) return false;
        }

        // 5. Marital status filter
        if (state.filters.marital !== 'All' && p.marital !== state.filters.marital) return false;

        return true;
    });

    if (query) {
        const q = query.toLowerCase();
        list = list.filter(p =>
            (p.name || '').toLowerCase().includes(q) ||
            (p.city || p.village || '').toLowerCase().includes(q) ||
            (p.district || '').toLowerCase().includes(q) ||
            (p.community || p.caste || '').toLowerCase().includes(q)
        );
    }

    if (list.length === 0) {
        wrap.innerHTML = `<div class="empty-state">
            <i class="fa-solid fa-user-slash"></i>
            <h3>No profiles found</h3>
            <p style="max-width:320px;margin:6px auto 0;">No profiles match the selected filters. You can view all communities or reset your filters.</p>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" onclick="quickShowAllCastes()"><i class="fa-solid fa-globe"></i> View All Communities</button>
                <button class="btn btn-outline btn-sm" onclick="resetFilters()"><i class="fa-solid fa-rotate-left"></i> Reset filters</button>
            </div>
        </div>`;
    } else {
        const BROWSE_PAGE_SIZE = 16;
        let renderedCount = 0;

        function appendBrowseBatch() {
            const batch = list.slice(renderedCount, renderedCount + BROWSE_PAGE_SIZE);
            batch.forEach(p => wrap.appendChild(profileCard(p)));
            renderedCount += batch.length;

            const existingBtn = document.getElementById('browseLoadMoreWrap');
            if (existingBtn) existingBtn.remove();

            if (renderedCount < list.length) {
                const remaining = list.length - renderedCount;
                const loadMoreBox = document.createElement('div');
                loadMoreBox.id = 'browseLoadMoreWrap';
                loadMoreBox.style.cssText = 'grid-column: 1 / -1; text-align: center; margin: 18px 0 32px;';
                loadMoreBox.innerHTML = `
                    <button class="btn btn-outline" style="margin: 0 auto; display: inline-flex; align-items: center; gap: 8px; font-weight: 700; max-width: 320px;" onclick="window._loadMoreBrowseBatch()">
                        <i class="fa-solid fa-angles-down"></i> Load More Profiles (${remaining} more)
                    </button>
                `;
                wrap.appendChild(loadMoreBox);

                // Auto-load next batch on scroll via IntersectionObserver
                if ('IntersectionObserver' in window) {
                    const observer = new IntersectionObserver((entries) => {
                        if (entries[0].isIntersecting) {
                            observer.disconnect();
                            appendBrowseBatch();
                        }
                    }, { rootMargin: '250px' });
                    observer.observe(loadMoreBox);
                }
            }
        }
        window._loadMoreBrowseBatch = appendBrowseBatch;
        appendBrowseBatch();
    }
    buildTabbar('tabbarBrowse', 'browse');
}

function profileCard(p) {
    const card = document.createElement('div');
    card.className = 'profile-card';
    const isFav = isProfileFavorited(p.id);
    const isGirl = typeof isGirlGender === 'function' ? isGirlGender(p.gender) : (p.gender === 'girls' || p.gender === 'Girl');
    const fallbackImg = isGirl ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
    const photos = (p.photos && p.photos.length > 0) ? p.photos.filter(Boolean) : [p.img || p.photo].filter(Boolean);
    const mainImg = photos[0] || p.img || p.photo || fallbackImg;
    const hasMultiple = photos.length > 1;

    // Optimized Cloudinary CDN URL matching 1:1 squircle card frame (no extra zoom/crop)
    const rawOptimized = (typeof getOptimizedImageUrl === 'function')
        ? getOptimizedImageUrl(mainImg, { width: 360, height: 360, crop: 'fill', gravity: 'auto', quality: 'auto', format: 'auto' })
        : mainImg;
    const optimizedImg = (typeof sanitizeSafeImageUrl === 'function') ? sanitizeSafeImageUrl(rawOptimized, fallbackImg) : fallbackImg;
    const safePidAttr = escapeHtml(String(p.id));
    const safeAge = escapeHtml(String(p.age || ''));

    card.innerHTML = `
            <div class="pimg-wrap">
              <img src="${optimizedImg}" loading="lazy" decoding="async" alt="${escapeHtml(p.name || '')}" onerror="this.onerror=null;this.src='${fallbackImg}';">
              <div class="verified-chip"><i class="fa-solid fa-shield-check"></i> Verified</div>
              ${hasMultiple ? `<span class="pcount-chip" title="Click to view all photos" style="cursor:pointer;" data-pid="${safePidAttr}" onclick="event.stopPropagation();openPhotoCarousel((v=>/^\d+$/.test(v)?Number(v):v)(this.dataset.pid), event)"><i class="fa-solid fa-camera"></i> ${photos.length}</span>` : ''}
            </div>
            <div class="pbody">
              <div class="pbody-head">
                <div class="pbody-title-wrap">
                  <div class="pname">${escapeHtml(p.name || '')}, ${safeAge}</div>
                  <div class="ploc"><i class="fa-solid fa-location-dot"></i> <span>${escapeHtml(p.city || p.village || '')}${p.district ? ', ' + escapeHtml(p.district) : ''}</span></div>
                </div>
                <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-pid="${safePidAttr}" onclick="event.stopPropagation();toggleFav(this.dataset.pid,this)" aria-label="${isFav ? 'Remove from favorites' : 'Save to favorites'}" aria-pressed="${isFav ? 'true' : 'false'}"><i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i></button>
              </div>
              <div class="pmeta-grid">
                <div class="m"><i class="fa-solid fa-users"></i> <span>${escapeHtml(p.community || p.caste || 'Hindu')}</span></div>
                <div class="m"><i class="fa-solid fa-ring"></i> <span>${escapeHtml(p.marital || 'Unmarried')}</span></div>
                <div class="m"><i class="fa-solid fa-person"></i> <span>${escapeHtml(p.physical || 'Normal')}</span></div>
                <div class="m"><i class="fa-solid fa-map-location-dot"></i> <span>${escapeHtml(p.district || p.city || 'India')}</span></div>
              </div>
              <button class="vbtn" type="button">View full profile <i class="fa-solid fa-arrow-right"></i></button>
            </div>`;
    card.addEventListener('click', (e) => {
        if (e.target.closest('.fav-btn, .pcount-chip')) return;
        openProfile(p.id);
    });
    return card;
}

/* ============================================================ FAVORITES (CANONICAL ID + RACE-SAFE SYNC) ============================================================ */
let _favMutationSeq = 0;
let _favSyncInFlight = false;
let _favSyncDirty = false;

function normalizeFavId(id) {
    if (id === null || id === undefined) return '';
    return String(id).trim();
}
window.normalizeFavId = normalizeFavId;

function ensureNormalizedFavoritesSet() {
    const out = new Set();
    const raw = (typeof state !== 'undefined' && state.favorites) ? state.favorites : [];
    const iter = (raw instanceof Set || Array.isArray(raw)) ? Array.from(raw) : [];
    iter.forEach(item => {
        const k = normalizeFavId(item);
        if (k) out.add(k);
    });
    if (typeof state !== 'undefined') state.favorites = out;
    return out;
}
window.ensureNormalizedFavoritesSet = ensureNormalizedFavoritesSet;

function isProfileFavorited(id) {
    const norm = normalizeFavId(id);
    if (!norm) return false;
    return ensureNormalizedFavoritesSet().has(norm);
}
window.isProfileFavorited = isProfileFavorited;

function getFavoriteProfilesList() {
    const favSet = ensureNormalizedFavoritesSet();
    if (!Array.isArray(PROFILES) || PROFILES.length === 0) return [];
    const userGender = (state.currentUser && state.currentUser.gender) ||
        (state.regData && state.regData.gender) || '';
    const isUserBoy = typeof isBoyGender === 'function' ? isBoyGender(userGender) : (userGender === 'Boy' || userGender === 'boy');
    const isUserGirl = typeof isGirlGender === 'function' ? isGirlGender(userGender) : (userGender === 'Girl' || userGender === 'girl');
    const checkBoy = typeof isBoyGender === 'function' ? isBoyGender : g => (g === 'boys' || g === 'Boy' || g === 'boy');
    const checkGirl = typeof isGirlGender === 'function' ? isGirlGender : g => (g === 'girls' || g === 'Girl' || g === 'girl');

    return PROFILES.filter(p => {
        if (!p || p.accountStatus === 'deleted' || p.account_status === 'deleted' || p.name === '[Deleted Account]' || p.visible === false || p.visible === 'false') return false;
        if (typeof isUserPurged === 'function' && isUserPurged(p)) return false;
        if (!favSet.has(normalizeFavId(p.id))) return false;
        if (isUserBoy && !checkGirl(p.gender)) return false;
        if (isUserGirl && !checkBoy(p.gender)) return false;
        return true;
    });
}

function getValidFavoriteCount() {
    const favSet = ensureNormalizedFavoritesSet();
    if (!Array.isArray(PROFILES) || PROFILES.length === 0) return favSet.size;
    return getFavoriteProfilesList().length;
}
window.getValidFavoriteCount = getValidFavoriteCount;

function syncAllFavUI(specificId = null) {
    const favSet = ensureNormalizedFavoritesSet();
    const specNorm = specificId !== null ? normalizeFavId(specificId) : '';

    // 1. Update every card heart button across Home, Browse, Favorites
    document.querySelectorAll('.fav-btn[data-pid]').forEach(btn => {
        const bid = normalizeFavId(btn.getAttribute('data-pid'));
        if (specNorm && bid !== specNorm) return;
        const active = favSet.has(bid);
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.setAttribute('aria-label', active ? 'Remove from favorites' : 'Save to favorites');
        const icon = btn.querySelector('i');
        if (icon) icon.className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    });

    // 2. Update full profile heart button if visible
    const fullBtn = document.getElementById('fullFavBtn');
    if (fullBtn) {
        const fid = normalizeFavId(fullBtn.getAttribute('data-pid') || state.activeProfileId);
        if (!specNorm || fid === specNorm) {
            const active = favSet.has(fid);
            fullBtn.style.color = active ? '#D64545' : 'var(--primary)';
            fullBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
            const icon = fullBtn.querySelector('i');
            if (icon) icon.className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
        }
    }

    // 3. Update Home favorites counter
    const favCountEl = document.getElementById('favCountHome');
    if (favCountEl) {
        favCountEl.textContent = getValidFavoriteCount();
    }

    // 4. Immediately re-render Favorites screen list if active
    const favScreenActive = Boolean(document.querySelector('#scr-favorites.active'));
    if (favScreenActive && document.getElementById('favContent') && typeof renderFavorites === 'function') {
        renderFavorites();
    }
}
window.syncAllFavUI = syncAllFavUI;

function toggleFav(id, btn) {
    if (!state.currentUser || !state.currentUser.email) {
        showToast('Please log in or register to save favorites');
        if (typeof go === 'function') go('scr-welcome', true);
        return;
    }
    if (!state.profileComplete) { openModal('modalCompleteProfile'); return; }

    const normId = normalizeFavId(id);
    if (!normId) return;

    const favSet = ensureNormalizedFavoritesSet();
    _favMutationSeq++;

    let nowFav = false;
    if (favSet.has(normId)) {
        favSet.delete(normId);
        nowFav = false;
        showToast('Removed from favorites');
    } else {
        favSet.add(normId);
        nowFav = true;
        showToast('Added to favorites ❤️');
    }

    // Immediate visual sync on tapped button + across all screens
    if (btn) {
        btn.classList.toggle('active', nowFav);
        const icon = btn.querySelector('i');
        if (icon) icon.className = nowFav ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    }
    syncAllFavUI(normId);
    saveSessionState();
    syncFavoritesToDatabase();
}

async function syncFavoritesToDatabase() {
    if (!state.currentUser || (!state.currentUser.email && !state.currentUser.id)) return;
    if (_favSyncInFlight) {
        _favSyncDirty = true;
        return;
    }
    _favSyncInFlight = true;
    try {
        do {
            _favSyncDirty = false;
            const email = (state.currentUser.email || '').toLowerCase().trim();
            const uid = state.currentUser.id || state.currentUser.userId || '';
            const favArray = Array.from(ensureNormalizedFavoritesSet());
            try {
                if (email) {
                    localStorage.setItem('LS_USER_FAVORITES_' + email, JSON.stringify(favArray));
                }
            } catch (_) {}
            if (typeof supabaseSaveUserFavorites === 'function') {
                await supabaseSaveUserFavorites(uid, email, favArray);
            }
        } while (_favSyncDirty);
    } catch (e) {
        console.warn('[Supabase] Fav save note:', e);
    } finally {
        _favSyncInFlight = false;
    }
}
window.syncFavoritesToDatabase = syncFavoritesToDatabase;

async function restoreUserFavorites(email, uid) {
    if (!email && !uid) return;
    const normEmail = email ? String(email).toLowerCase().trim() : '';
    const seqAtStart = _favMutationSeq;

    // 1. Fast local restore (if state.favorites is empty after fresh login)
    if (normEmail && ensureNormalizedFavoritesSet().size === 0) {
        try {
            const localRaw = localStorage.getItem('LS_USER_FAVORITES_' + normEmail);
            if (localRaw) {
                const parsed = JSON.parse(localRaw);
                if (Array.isArray(parsed)) {
                    const favSet = ensureNormalizedFavoritesSet();
                    parsed.forEach(item => {
                        const k = normalizeFavId(item);
                        if (k) favSet.add(k);
                    });
                    syncAllFavUI();
                }
            }
        } catch (_) {}
    }

    // 2. Authoritative cloud restore from Supabase (handles both additions AND removals!)
    if (typeof supabaseFetchUserFavorites === 'function') {
        try {
            const res = await supabaseFetchUserFavorites(uid, normEmail);
            if (_favMutationSeq !== seqAtStart) {
                // User tapped a heart while cloud fetch was in-flight; keep newer local state & push it.
                return;
            }
            if (res && res.success && res.found && Array.isArray(res.favorites)) {
                const fresh = new Set();
                res.favorites.forEach(item => {
                    const k = normalizeFavId(item);
                    if (k) fresh.add(k);
                });
                state.favorites = fresh;
                try {
                    if (normEmail) localStorage.setItem('LS_USER_FAVORITES_' + normEmail, JSON.stringify(Array.from(fresh)));
                } catch (_) {}
                saveSessionState();
                syncAllFavUI();
                if (typeof updateHomeStats === 'function') updateHomeStats();
            }
        } catch (e) {
            console.warn('[Favorites] Cloud restore note:', e);
        }
    }
}
window.restoreUserFavorites = restoreUserFavorites;

function buildTabbar(elId, active) {
    const el = document.getElementById(elId);
    if (!el) return;
    const isGirl = state.currentUser && (typeof isGirlGender === 'function' ? isGirlGender(state.currentUser.gender) : (state.currentUser.gender === 'Girl' || state.currentUser.gender === 'girl'));
    const targetTab = isGirl ? 'boys' : 'girls';
    const totalInboxBadge = typeof getInboxBadgeCount === 'function' ? getInboxBadgeCount() : 0;
    const badgeHtml = totalInboxBadge > 0 ? `<span class="tab-badge">${totalInboxBadge}</span>` : '';
    el.innerHTML = `
            <button class="tab ${active === 'home' ? 'active' : ''}" onclick="go('scr-home')"><i class="fa-solid fa-house"></i>Home</button>
            <button class="tab ${active === 'browse' ? 'active' : ''}" onclick="setTab('${targetTab}');go('scr-browse')"><i class="fa-solid fa-magnifying-glass"></i>Browse</button>
            <div class="tab fab" onclick="openMenu()"><div class="fabcircle"><i class="fa-solid fa-bars"></i></div></div>
            <button class="tab ${active === 'inbox' ? 'active' : ''}" onclick="setInboxTab('requests');go('scr-inbox')"><i class="fa-solid fa-heart-circle-check"></i>Inbox${badgeHtml}</button>
            <button class="tab" onclick="go('scr-editprofile')"><i class="fa-solid fa-user"></i>Profile</button>`;
}

function renderFavorites() {
    const wrap = document.getElementById('favContent');
    if (!wrap) return;
    buildTabbar('tabbarFav', 'fav');

    const list = getFavoriteProfilesList();
    if (list.length === 0) {
        wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-heart-crack"></i><h3>No favorites yet</h3><p>Tap the heart icon on any profile to save it here.</p><button class="btn btn-primary btn-sm" style="width:auto;padding-left:22px;padding-right:22px;margin:26px auto 0px auto;" onclick="go('scr-browse')">Browse profiles</button></div>`;
    } else {
        wrap.innerHTML = '';
        list.forEach(p => wrap.appendChild(profileCard(p)));
    }
    const favCountEl = document.getElementById('favCountHome');
    if (favCountEl) favCountEl.textContent = list.length;
}

function openShareModal() {
    const shareText = "Find your ideal life partner from our community on Mangal Setu matrimonial app!";
    const shareUrl = window.location.origin + window.location.pathname;
    if (navigator.share) {
        navigator.share({
            title: 'Mangal Setu - Community Matrimonial',
            text: shareText,
            url: shareUrl
        }).catch(() => {});
    } else {
        const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
        window.open(waUrl, '_blank');
    }
}

// Global Window Exports
if (typeof renderHome !== 'undefined') window.renderHome = renderHome;
if (typeof renderBrowse !== 'undefined') window.renderBrowse = renderBrowse;
if (typeof renderFavorites !== 'undefined') window.renderFavorites = renderFavorites;
if (typeof setTab !== 'undefined') window.setTab = setTab;
if (typeof toggleFav !== 'undefined') window.toggleFav = toggleFav;
if (typeof renderFilterCasteOptions !== 'undefined') window.renderFilterCasteOptions = renderFilterCasteOptions;
if (typeof renderFilterCityOptions !== 'undefined') window.renderFilterCityOptions = renderFilterCityOptions;
if (typeof updateAgeSliderView !== 'undefined') window.updateAgeSliderView = updateAgeSliderView;
if (typeof openShareModal !== 'undefined') window.openShareModal = openShareModal;
if (typeof populateEditProfile !== 'undefined') window.populateEditProfile = populateEditProfile;
if (typeof getCurrentUserProfile !== 'undefined') window.getCurrentUserProfile = getCurrentUserProfile;
if (typeof saveEditProfile !== 'undefined') window.saveEditProfile = saveEditProfile;

