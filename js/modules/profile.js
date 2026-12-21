/* ============================================================ MEMBER PROFILE & ACTIONS ============================================================ */
/* ============================================================ STEP 2 COMPLETION: VALIDATE & SUBMIT PROFILE ============================================================ */
async function submitProfileCompletion() {
    if (typeof validateRegStep2Details === 'function') {
        if (!validateRegStep2Details()) return;
    }

    const cityInput = document.getElementById('regCity');
    const talukaInput = document.getElementById('regTaluka');
    const districtInput = document.getElementById('regDistrict');

    const city = cityInput ? cityInput.value.trim() : '';
    const taluka = talukaInput ? talukaInput.value.trim() : '';
    const district = districtInput ? districtInput.value.trim() : '';

    if (!city) {
        highlightFieldError(cityInput, 'Please enter your Village / City (ગામ / શહેર લખો)');
        return;
    }
    if (!district) {
        highlightFieldError(districtInput, 'Please enter your District (જિલ્લો લખો)');
        return;
    }

    state.regData.city = city;
    state.regData.taluka = taluka;
    state.regData.district = district;
    state.profileComplete = true;

    // Accurately determine gender (Girl vs Boy) before creating profile
    const userGender = state.regData.gender || state.currentUser?.gender;
    if (!userGender || (userGender !== 'Boy' && userGender !== 'Girl')) {
        showToast('Gender is mandatory. Please select Boy or Girl.');
        go('scr-reg2');
        const grid = document.getElementById('genderCardGrid');
        const err = document.getElementById('genderErrorMsg');
        if (err) err.style.display = 'block';
        if (grid) {
            grid.style.outline = '2px solid var(--error)';
            grid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }
    const isGirl = userGender === 'Girl';

    // Synchronize ID and Email across users and profiles tables (Guaranteed 64-bit BIGINT numeric ID)
    let cleanProfileId = null;
    const rawId = (state.currentUser && state.currentUser.id) ? state.currentUser.id : (state.regData.userId || Date.now());
    if (typeof rawId === 'number' && Number.isFinite(rawId) && rawId > 0) {
        cleanProfileId = Math.floor(rawId);
    } else if (typeof rawId === 'string' && rawId.trim()) {
        const digits = rawId.replace(/\D/g, '');
        if (digits.length > 0) {
            cleanProfileId = parseInt(digits.slice(-15), 10);
        }
    }
    if (!cleanProfileId || isNaN(cleanProfileId)) {
        cleanProfileId = Date.now();
    }
    const userEmail = (state.currentUser && state.currentUser.email) ? state.currentUser.email : (state.regData.email || '');

    // Unregister this user from any stale purge caches and mark as freshly registered
    if (typeof unregisterPurgedUserId === 'function') {
        unregisterPurgedUserId(userEmail, cleanProfileId, rawId);
    }
    try {
        sessionStorage.removeItem('LS_PURGED_USER_CACHE');
        sessionStorage.setItem('mangalSetu_just_registered', 'true');
    } catch (_) {}

    // Photos list
    const photosList = (Array.isArray(state.regData.photos) && state.regData.photos.filter(Boolean).length > 0)
        ? state.regData.photos.filter(Boolean)
        : (state.regData.photo ? [state.regData.photo] : (state.currentUser?.photos || (state.currentUser?.img ? [state.currentUser.img] : [])));
    const mainImg = photosList[0] || (isGirl ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop');

    // Create newly registered profile in PROFILES with ONLY the kept fields
    const newProfile = {
        id: cleanProfileId,
        user_id: String(rawId || cleanProfileId),
        gender: isGirl ? 'girls' : 'boys',
        name: state.regData.name || state.currentUser?.name || '',
        age: parseInt(state.regData.age) || parseInt(state.currentUser?.age) || 24,
        dob: state.regData.dob || state.currentUser?.dob || '',
        marital: state.regData.marital || state.currentUser?.marital || 'Unmarried',
        physical: state.regData.physical || state.currentUser?.physical || 'Normal',
        community: state.regData.caste || state.currentUser?.caste || '',
        city: state.regData.city || state.currentUser?.city || '',
        village: state.regData.city || state.currentUser?.village || state.currentUser?.city || '',
        taluka: state.regData.taluka || state.currentUser?.taluka || '',
        district: state.regData.district || state.currentUser?.district || '',
        img: mainImg,
        photos: photosList.length > 0 ? photosList : [mainImg]
    };

    // All completed profiles are instantly active, approved and published live
    newProfile.accountStatus = 'active';
    newProfile.verifyStatus = 'approved';
    newProfile.paymentStatus = isGirl ? 'free' : 'unpaid';
    newProfile.visible = true;
    newProfile.registered = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    newProfile.agreedTerms = true;
    newProfile.agreedTermsAt = (state.currentUser && state.currentUser.agreedTermsAt) || new Date().toISOString();
    newProfile.email = userEmail ? userEmail.toLowerCase().trim() : ((state.regData.name || 'member').toLowerCase().replace(/\s+/g, '.') + '@gmail.com');

    // Persist newly registered member profile to Supabase PostgreSQL synchronously
    if (typeof supabaseUpsertProfile === 'function') {
        try {
            const upRes = await supabaseUpsertProfile(newProfile);
            if (upRes && upRes.id) {
                newProfile.id = upRes.id;
            }
            console.info('[Supabase] Profile registration synced live:', upRes);
            if (typeof supabaseBroadcastProfileUpsert === 'function') {
                supabaseBroadcastProfileUpsert(newProfile);
            }
        } catch (err) {
            console.warn('[Supabase] Profile registration sync notice:', err);
        }
    }

    // Keep PROFILES strictly updated
    window.PROFILES = window.PROFILES || [];
    const existPIdx = window.PROFILES.findIndex(p => p && (
        (newProfile.id && p.id == newProfile.id) ||
        (newProfile.email && p.email && p.email.toLowerCase().trim() === newProfile.email.toLowerCase().trim())
    ));
    if (existPIdx !== -1) {
        window.PROFILES[existPIdx] = { ...window.PROFILES[existPIdx], ...newProfile };
    } else {
        window.PROFILES.unshift(newProfile);
    }
    saveCommunityProfiles();

    // Sync current active user session with kept fields only
    state.currentUser = state.currentUser || {};
    state.currentUser.id = newProfile.id;
    state.currentUser.userId = String(newProfile.id);
    state.currentUser.profileId = newProfile.id;
    state.currentUser.profileComplete = true;
    state.currentUser.accountStatus = newProfile.accountStatus;
    state.currentUser.verifyStatus = newProfile.verifyStatus;
    state.currentUser.visible = newProfile.visible;
    state.currentUser.email = newProfile.email;
    state.currentUser.name = newProfile.name;
    state.currentUser.gender = isGirl ? 'Girl' : 'Boy';
    state.currentUser.caste = newProfile.community;
    state.currentUser.community = newProfile.community;
    state.currentUser.dob = newProfile.dob;
    state.currentUser.age = newProfile.age;
    state.currentUser.marital = newProfile.marital;
    state.currentUser.physical = newProfile.physical;
    state.currentUser.city = newProfile.city;
    state.currentUser.village = newProfile.village;
    state.currentUser.taluka = newProfile.taluka;
    state.currentUser.district = newProfile.district;
    state.currentUser.img = newProfile.img;
    state.currentUser.photo = newProfile.img;
    state.currentUser.photos = newProfile.photos;
    state.currentUser.avatar_url = newProfile.img;
    state.currentUser.paymentStatus = isGirl ? 'Free' : (state.currentUser.paymentStatus || 'Unpaid');
    state.membershipPaid = isGirl || (state.currentUser.paymentStatus === 'Active' || state.currentUser.paymentStatus === 'paid');
    state.profileComplete = true;
    state.filters.caste = 'All';

    // Anti-Tamper: Seal cryptographic gender & payment signature immediately
    if (typeof computeSecureToken === 'function') {
        state.currentUser.genderToken = computeSecureToken('gender', state.currentUser.id, state.currentUser.email, state.currentUser.gender);
        if (state.currentUser.paymentStatus === 'Active' && state.currentUser.planExpiry) {
            state.currentUser.paymentToken = computeSecureToken('payment', state.currentUser.id, state.currentUser.email, state.currentUser.planExpiry);
        }
    }

    // Update users table in Supabase so profile_complete = true is recorded live
    if (typeof supabaseUpsertUser === 'function') {
        try {
            await supabaseUpsertUser({
                id: String(newProfile.id),
                email: newProfile.email,
                name: newProfile.name,
                gender: isGirl ? 'Girl' : 'Boy',
                caste: newProfile.community,
                profileComplete: true,
                status: 'Active',
                paymentStatus: isGirl ? 'Free' : (state.currentUser.paymentStatus || 'Unpaid')
            });
        } catch (err) {
            console.warn('[Supabase] User profile completion sync notice:', err);
        }
    }

    // Persist completed profile status and kept fields to stored accounts
    try {
        if (typeof getStoredAccounts === 'function' && typeof saveStoredAccounts === 'function') {
            const accounts = getStoredAccounts();
            const normEmail = (newProfile.email || state.currentUser?.email || state.regData?.email || '').toLowerCase().trim();
            const uIdx = accounts.findIndex(u => (normEmail && u.email && u.email.toLowerCase().trim() === normEmail) || (state.currentUser?.id && u.id === state.currentUser.id));
            if (uIdx !== -1) {
                accounts[uIdx].name = newProfile.name;
                accounts[uIdx].gender = isGirl ? 'Girl' : 'Boy';
                accounts[uIdx].caste = newProfile.community;
                accounts[uIdx].community = newProfile.community;
                accounts[uIdx].dob = newProfile.dob;
                accounts[uIdx].age = newProfile.age;
                accounts[uIdx].marital = newProfile.marital;
                accounts[uIdx].physical = newProfile.physical;
                accounts[uIdx].city = newProfile.city;
                accounts[uIdx].village = newProfile.village;
                accounts[uIdx].taluka = newProfile.taluka;
                accounts[uIdx].district = newProfile.district;
                accounts[uIdx].img = newProfile.img;
                accounts[uIdx].photo = newProfile.img;
                accounts[uIdx].photos = newProfile.photos;
                accounts[uIdx].profileId = newProfile.id;
                accounts[uIdx].profileComplete = true;
                accounts[uIdx].genderToken = state.currentUser.genderToken;
                if (state.currentUser.paymentToken) accounts[uIdx].paymentToken = state.currentUser.paymentToken;
                if (isGirl) accounts[uIdx].paymentStatus = 'Free';
                saveStoredAccounts(accounts);
            }
        }
    } catch(e) {
        console.error('Failed to sync profileComplete to accounts store:', e);
    }

    saveCommunityProfiles();
    try {
        localStorage.setItem('mangalSetu_profileComplete', 'true');
        localStorage.setItem('mangalSetu_membershipPaid', JSON.stringify(isGirl));
        localStorage.setItem('mangalSetu_activeScreen', 'scr-home');
        sessionStorage.setItem('mangalSetu_profileComplete', 'true');
        sessionStorage.setItem('mangalSetu_just_registered', 'true');
    } catch (_) {}
    if (typeof clearRegDraft === 'function') {
        clearRegDraft(newProfile.email);
    }
    saveSessionState();
    renderFilterCasteOptions();
    updateHeaderUserDisplay();

    state.profileComplete = true;
    if (state.currentUser) {
        state.currentUser.profileComplete = true;
        if (!state.currentUser.name || state.currentUser.name === 'Member') {
            state.currentUser.name = newProfile.name;
        }
        if (!state.currentUser.gender) {
            state.currentUser.gender = isGirl ? 'Girl' : 'Boy';
        }
        if (!state.currentUser.caste) {
            state.currentUser.caste = newProfile.community;
        }
    }

    // Dismiss all registration/completion modals cleanly
    if (typeof closeModal === 'function') {
        closeModal('modalCompleteProfile');
        closeModal('modalBoyComplete');
        closeModal('modalPaywall');
    }

    if (state.regData) {
        state.regData.currentStep = 'scr-home';
    }

    const enterFn = (typeof enterHome === 'function') ? enterHome : ((typeof window !== 'undefined' && typeof window.enterHome === 'function') ? window.enterHome : null);
    const goFn = (typeof go === 'function') ? go : ((typeof window !== 'undefined' && typeof window.go === 'function') ? window.go : null);

    state.history = ['scr-home'];
    localStorage.setItem('mangalSetu_activeScreen', 'scr-home');

    if (isGirl) {
        if (enterFn) {
            enterFn();
        } else if (goFn) {
            goFn('scr-home', true);
        }
        if (typeof openModal === 'function') {
            openModal('modalGirlComplete');
        }
    } else {
        // Boy explores Home cleanly without any blocking paywall modal upon profile completion
        if (enterFn) {
            enterFn();
        } else if (goFn) {
            goFn('scr-home', true);
        }
        if (goFn) {
            goFn('scr-home', true);
        }
        if (typeof showToast === 'function') {
            showToast('તમારી પ્રોફાઇલ સફળતાપૂર્વક પૂર્ણ થઈ ગઈ છે! 🎉 (Profile Completed)');
        }
    }
}

var selectedUpiApp = 'Google Pay';

function selectUpiApp(appName, el) {
    selectedUpiApp = appName;
    window.selectedUpiApp = appName;
    document.querySelectorAll('.upi-option').forEach(opt => {
        opt.style.borderColor = 'var(--border)';
        opt.style.background = '#fff';
        const ic = opt.querySelector('.upi-check');
        if (ic) {
            ic.className = 'fa-regular fa-circle upi-check';
            ic.style.color = 'var(--text-faint)';
        }
    });
    if (el) {
        el.style.borderColor = 'var(--primary)';
        el.style.background = 'var(--primary-light)';
        const ic = el.querySelector('.upi-check');
        if (ic) {
            ic.className = 'fa-solid fa-circle-check upi-check';
            ic.style.color = 'var(--primary)';
        }
    }
}
window.selectUpiApp = selectUpiApp;

function openPaymentModal() {
    closeModal('modalBoyComplete');
    closeModal('modalMembership');
    closeModal('modalCompleteProfile');
    if (typeof showToast === 'function') {
        showToast('Mangal Setu is 100% Lifetime Free for both girls and boys!');
    }
}
window.openPaymentModal = openPaymentModal;
function openPaymentCheckout() { openPaymentModal(); }
window.openPaymentCheckout = openPaymentCheckout;

/* ============================================================ MEMBERSHIP SCREEN UPDATE ============================================================ */
function updateMembershipScreen() {
    const memWrap = document.querySelector('#scr-membership .membership-wrap');
    if (!memWrap) return;
    const fallbackLimit = (typeof getDailyInterestLimit === 'function')
        ? getDailyInterestLimit()
        : ((typeof state !== 'undefined' && state.currentUser && typeof isGirlGender === 'function' && isGirlGender(state.currentUser.gender)) ? 3 : 2);
    const dailyUsage = (typeof getDailyInterestUsage === 'function')
        ? getDailyInterestUsage()
        : { count: 0, limit: fallbackLimit, remaining: fallbackLimit, limitReached: false };
    const dailyLimit = dailyUsage.limit || fallbackLimit;

    memWrap.innerHTML = `
        <div class="card" style="background:linear-gradient(135deg, #059669, #7B2CBF);box-shadow:0 6px 20px rgba(123,44,191,0.22);color:#fff;border-radius:16px;padding:20px;margin-bottom:16px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                <span style="font-size:11.5px;font-weight:800;background:rgba(255,255,255,0.22);color:#fff;padding:4px 10px;border-radius:20px;display:inline-flex;align-items:center;gap:6px;">
                    <i class="fa-solid fa-gift" style="color:#FDE68A;"></i> 100% LIFETIME FREE • આજીવન મફત
                </span>
                <i class="fa-solid fa-shield-heart" style="font-size:32px;color:rgba(255,255,255,0.9);"></i>
            </div>
            <div style="font-size:20px;font-weight:800;color:#fff;line-height:1.2;">Free Community Access</div>
            <div style="font-size:14px;font-weight:700;color:rgba(255,255,255,0.92);margin-top:2px;">(દીકરીઓ અને દીકરાઓ બંને માટે ૧૦૦% આજીવન મફત)</div>
            <div style="font-size:12.5px;color:#fff;opacity:0.95;margin-top:8px;line-height:1.45;">
                Mangal Setu is 100% free forever for both girls and boys, supported by minimal, non-intrusive community advertisements.
            </div>
            <div style="background:rgba(255,255,255,0.16);padding:10px 14px;border-radius:10px;margin-top:14px;font-size:12px;border:1px solid rgba(255,255,255,0.22);display:flex;align-items:center;gap:8px;">
                <i class="fa-solid fa-circle-check" style="color:#FDE68A;"></i>
                <span><b>Active Forever (આજીવન સક્રિય)</b> • Daily Interests Left: ${dailyUsage.remaining ?? dailyLimit}/${dailyLimit}</span>
            </div>
        </div>

        <div class="section-label" style="display:flex;align-items:center;gap:6px;color:#15803D;font-size:13px;font-weight:800;margin:18px 0 10px;">
            <i class="fa-solid fa-circle-check"></i> Unlocked Benefits / તમારી અનલૉક સુવિધાઓ
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:22px;">
            <div style="background:#fff;border:1.2px solid #DCFCE7;border-left:4px solid #16A34A;border-radius:10px;padding:12px 14px;">
                <div style="font-weight:700;font-size:13.5px;color:#14532D;"><i class="fa-solid fa-eye" style="color:#16A34A;margin-right:6px;"></i> Unlimited Profile Views</div>
                <div style="font-size:12px;color:#374151;margin-top:4px;line-height:1.4;">Browse all verified community profiles with photos without any membership charges.</div>
            </div>
            <div style="background:#fff;border:1.2px solid #DCFCE7;border-left:4px solid #16A34A;border-radius:10px;padding:12px 14px;">
                <div style="font-weight:700;font-size:13.5px;color:#14532D;"><i class="fa-solid fa-heart-circle-check" style="color:#16A34A;margin-right:6px;"></i> ${dailyLimit} Daily Interest Requests</div>
                <div style="font-size:12px;color:#374151;margin-top:4px;line-height:1.4;">Send up to ${dailyLimit} genuine interest requests every 24 hours — completely free.</div>
            </div>
            <div style="background:#fff;border:1.2px solid #DCFCE7;border-left:4px solid #16A34A;border-radius:10px;padding:12px 14px;">
                <div style="font-weight:700;font-size:13.5px;color:#14532D;"><i class="fa-solid fa-comments" style="color:#16A34A;margin-right:6px;"></i> Safe 1-on-1 In-App Chat</div>
                <div style="font-size:12px;color:#374151;margin-top:4px;line-height:1.4;">As soon as an interest is accepted, chat safely inside the app. No phone numbers or full addresses are ever exposed.</div>
            </div>
        </div>

        <button type="button" class="btn btn-primary" onclick="go('scr-browse')" style="width:100%;padding:14px;font-size:15px;font-weight:800;border-radius:12px;margin-bottom:10px;">
            <i class="fa-solid fa-magnifying-glass"></i> Browse Profiles (પ્રોફાઇલ્સ જુઓ)
        </button>
    `;
}
window.updateMembershipScreen = updateMembershipScreen;

/* ============================================================ PHOTO CAROUSEL MODAL (2-3 PHOTOS) ============================================================ */
let currentCarouselPhotos = [];
let currentCarouselIdx = 0;

function openPhotoCarousel(profileId, event, initialIdx = 0) {
    if (event) event.stopPropagation();
    const p = (typeof findProfile === 'function') ? findProfile(profileId) : (window.PROFILES || []).find(x => x.id === profileId || String(x.id) === String(profileId));
    if (!p) return;
    const isProfileGirl = typeof isGirlGender === 'function' ? isGirlGender(p.gender) : (p.gender === 'girls' || p.gender === 'Girl');
    const fallbackImg = isProfileGirl ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';

    // Prioritize actual main image in the profile so the slider opens the EXACT current photo
    let photos = [];
    const isSelf = (typeof isSelfProfile === 'function') ? isSelfProfile(p) : false;
    const sourceObj = (isSelf && state.currentUser) ? state.currentUser : p;

    if (Array.isArray(sourceObj.photos) && sourceObj.photos.length > 0) {
        photos = sourceObj.photos.filter(Boolean);
    }
    const currentHeroImg = sourceObj.img || sourceObj.photo || p.img || p.photo;
    if (currentHeroImg) {
        if (!photos.includes(currentHeroImg)) {
            photos.unshift(currentHeroImg);
        } else {
            const heroIdx = photos.indexOf(currentHeroImg);
            if (heroIdx > 0 && initialIdx === 0) {
                photos.splice(heroIdx, 1);
                photos.unshift(currentHeroImg);
            }
        }
    }
    if (!photos || photos.length === 0) {
        photos = [fallbackImg];
    }

    currentCarouselPhotos = photos;
    currentCarouselIdx = (typeof initialIdx === 'number' && initialIdx >= 0 && initialIdx < photos.length) ? initialIdx : 0;

    const imgEl = document.getElementById('carouselImg') || document.getElementById('photoCarouselImg');
    const countEl = document.getElementById('carouselCounter') || document.getElementById('photoCarouselCount');
    const dotsWrap = document.getElementById('carouselDots') || document.getElementById('photoCarouselDots');

    if (imgEl) {
        const targetPhoto = photos[currentCarouselIdx] || photos[0];
        const optimizedCarouselImg = (typeof getCarouselImageUrl === 'function') ? getCarouselImageUrl(targetPhoto) : targetPhoto;
        imgEl.onerror = null;
        imgEl.src = optimizedCarouselImg;
        imgEl.onerror = function() {
            this.onerror = null;
            this.src = targetPhoto || fallbackImg;
        };
    }
    if (countEl) countEl.textContent = `${currentCarouselIdx + 1} / ${photos.length}`;
    if (dotsWrap) {
        dotsWrap.innerHTML = photos.map((_, i) => `<span class="carousel-dot ${i === currentCarouselIdx ? 'active' : ''}" onclick="selectCarouselPhoto(${i})"></span>`).join('');
    }

    const prevBtn = document.querySelector('.carousel-btn.prev') || document.getElementById('photoCarouselPrev');
    const nextBtn = document.querySelector('.carousel-btn.next') || document.getElementById('photoCarouselNext');
    if (prevBtn) prevBtn.style.display = photos.length > 1 ? 'flex' : 'none';
    if (nextBtn) nextBtn.style.display = photos.length > 1 ? 'flex' : 'none';

    openModal('modalPhotoCarousel');
}

function nextCarouselPhoto(e) {
    if (e) e.stopPropagation();
    if (!currentCarouselPhotos.length) return;
    currentCarouselIdx = (currentCarouselIdx + 1) % currentCarouselPhotos.length;
    updateCarouselView();
}

function prevCarouselPhoto(e) {
    if (e) e.stopPropagation();
    if (!currentCarouselPhotos.length) return;
    currentCarouselIdx = (currentCarouselIdx - 1 + currentCarouselPhotos.length) % currentCarouselPhotos.length;
    updateCarouselView();
}

function updateCarouselView() {
    const imgEl = document.getElementById('carouselImg') || document.getElementById('photoCarouselImg');
    const countEl = document.getElementById('carouselCounter') || document.getElementById('photoCarouselCount');
    const dotsWrap = document.getElementById('carouselDots') || document.getElementById('photoCarouselDots');

    if (imgEl && currentCarouselPhotos[currentCarouselIdx]) {
        const rawPhoto = currentCarouselPhotos[currentCarouselIdx];
        const optimizedCarouselImg = (typeof getCarouselImageUrl === 'function') ? getCarouselImageUrl(rawPhoto) : rawPhoto;
        imgEl.src = optimizedCarouselImg;
    }
    if (countEl) countEl.textContent = `${currentCarouselIdx + 1} / ${currentCarouselPhotos.length}`;
    if (dotsWrap) {
        const dots = dotsWrap.querySelectorAll('.carousel-dot, .pdot');
        dots.forEach((d, i) => d.classList.toggle('active', i === currentCarouselIdx));
    }
}

function selectCarouselPhoto(idx) {
    if (idx >= 0 && idx < currentCarouselPhotos.length) {
        currentCarouselIdx = idx;
        updateCarouselView();
    }
}

function closePhotoCarousel() {
    const el = document.getElementById('modalPhotoCarousel');
    if (el) el.classList.remove('open');
    document.body.style.overflow = '';
}

function closeCarouselOnBackdrop(e) {
    if (e.target.id === 'modalPhotoCarousel') {
        closePhotoCarousel();
    }
}

window.addEventListener('keydown', (e) => {
    const carousel = document.getElementById('modalPhotoCarousel');
    if (carousel && carousel.classList.contains('open')) {
        if (e.key === 'ArrowLeft') prevCarouselPhoto();
        else if (e.key === 'ArrowRight') nextCarouselPhoto();
        else if (e.key === 'Escape') closePhotoCarousel();
    }
});


/* ============================================================ FULL PROFILE ACTIONS ============================================================ */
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

    const secTitle = document.getElementById('profileActionsSectionTitle');
    const secDesc = document.getElementById('profileActionsSectionDesc');

    // 100% Free Ad-Supported Access for all verified members (no payment gate)

    if (status === 'accepted') {
        if (secTitle) secTitle.innerHTML = '<i class="fa-solid fa-shield-heart" style="color:var(--primary);margin-right:6px;"></i> Connected Match (જોડાયેલ સંબંધ)';
        if (secDesc) secDesc.textContent = 'Interest accepted! Start safe text chat below to ask about education, work, and family.';
        btn.classList.add('btn-accepted');
        btn.innerHTML = '<i class="fa-solid fa-comment-dots"></i> Message (Text Only)';
        btn.className = 'btn btn-primary btn-grow';
        btn.onclick = () => openChatFor(profileId);
        return;
    }
    if (status === 'pending') {
        if (secTitle) secTitle.textContent = 'Interested?';
        if (secDesc) secDesc.textContent = 'Send an interest request — if accepted, safe 1-on-1 text chat unlocks directly.';
        btn.classList.add('btn-sent');
        btn.innerHTML = '<i class="fa-solid fa-clock"></i> Request sent';
        btn.className = 'btn btn-outline btn-grow';
        btn.onclick = () => showToast('Interest request already sent. Waiting for acceptance.');
        btn.disabled = true;
        return;
    }
    if (status === 'declined') {
        if (secTitle) secTitle.textContent = 'Interested?';
        if (secDesc) secDesc.textContent = 'Send an interest request — if accepted, safe 1-on-1 text chat unlocks directly.';
        btn.innerHTML = '<i class="fa-solid fa-ban"></i> Request declined';
        btn.className = 'btn btn-outline btn-grow';
        btn.onclick = () => showToast('This request was declined.');
        btn.disabled = true;
        return;
    }
    if (status === 'disconnected') {
        if (discWrap) discWrap.style.display = 'none';
        if (secTitle) secTitle.textContent = 'Interested?';
        if (secDesc) secDesc.textContent = 'Send an interest request — if accepted, safe 1-on-1 text chat unlocks directly.';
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

function sendInterest(id) {
    if (typeof isSelfProfile === 'function' && isSelfProfile(id)) {
        if (typeof showToast === 'function') showToast('You cannot send interest to your own profile');
        return;
    }
    if (typeof getDailyInterestUsage === 'function') {
        const usage = getDailyInterestUsage();
        if (usage && usage.isLimitReached) {
            if (typeof showToast === 'function') {
                const lim = usage.limit || ((typeof getDailyInterestLimit === 'function') ? getDailyInterestLimit() : 2);
                const msg = (typeof getDailyInterestLimitMessage === 'function')
                    ? getDailyInterestLimitMessage(usage)
                    : `Daily limit reached! Your daily credit of ${lim} interest requests is finished for today. You can send ${lim} more interest requests in ${usage.resetTimeText || '24 hours'}.`;
                showToast(msg, 3500);
            }
            return;
        }
    }
    if (typeof openInterestModal === 'function') {
        openInterestModal(id);
    }
}
window.sendInterest = sendInterest;

function isProfileDetailsUnlocked(p) {
    if (!p) return false;
    const isSelf = (typeof isSelfProfile === 'function') ? isSelfProfile(p) : false;
    if (isSelf) return true;

    const isAdmin = (typeof isSessionValidSync === 'function' && isSessionValidSync()) || 
                    (typeof window !== 'undefined' && window.location && window.location.pathname && (window.location.pathname.includes('admin') || window.location.pathname.includes('mangalsetu1180')));
    if (isAdmin) return true;

    // Fast cache check (100% Free Ad-Supported for all verified members)
    if (typeof window !== 'undefined' && window.AUTHORIZED_CONTACT_CACHE && window.AUTHORIZED_CONTACT_CACHE.has(Number(p.id))) {
        const cached = window.AUTHORIZED_CONTACT_CACHE.get(Number(p.id));
        if (cached && cached.authorized) return true;
    }

    let status = null;
    if (typeof interestStatusFor === 'function') {
        status = interestStatusFor(p.id) || 
                 (p.userId && interestStatusFor(p.userId)) || 
                 (p.user_id && interestStatusFor(p.user_id)) || 
                 (p.email && !p.email.includes('•') && interestStatusFor(p.email));
    }
    if (!status && typeof getEffectiveInterestStatus === 'function') {
        status = getEffectiveInterestStatus(p.id) || 
                 (p.userId && getEffectiveInterestStatus(p.userId)) || 
                 (p.user_id && getEffectiveInterestStatus(p.user_id));
    }

    return status === 'accepted';
}
window.isProfileDetailsUnlocked = isProfileDetailsUnlocked;

function renderLocationSection(p) {
    if (!p) return '';
    const isSelf = (typeof isSelfProfile === 'function') ? isSelfProfile(p) : false;

    return `
    <div id="profileLocationWrap">
        <div class="section-label" style="display:flex;align-items:center;justify-content:space-between;">
            <span><i class="fa-solid fa-map-location-dot" style="color:var(--primary);margin-right:6px;"></i> Address (સરનામું)</span>
            ${isSelf ? `<span class="privacy-unlocked-badge" style="background:#EEF2FF;color:#4F46E5;border-color:#C7D2FE;"><i class="fa-solid fa-user-check"></i> Your Profile</span>` : ''}
        </div>
        <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-location-dot"></i> Village / City (ગામ / શહેર)</div><div class="dval">${escapeHtml(p.village || p.city || '—')}</div></div>
        ${p.taluka ? `<div class="detail-row"><div class="dlabel"><i class="fa-solid fa-map"></i> Taluka (તાલુકો)</div><div class="dval">${escapeHtml(p.taluka)}</div></div>` : ''}
        <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-map-location-dot"></i> District (જિલ્લો)</div><div class="dval">${escapeHtml(p.district || '—')}</div></div>
        <div style="background:#F0FDF4;border:1.5px solid #86EFAC;border-radius:14px;padding:12px 14px;margin:14px 0 8px 0;">
            <div style="font-size:12.5px;font-weight:800;color:#166534;display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <i class="fa-solid fa-shield-heart" style="color:#16A34A;"></i> 100% Privacy Protection (સંપૂર્ણ સુરક્ષા)
            </div>
            <div style="font-size:12px;color:#15803D;line-height:1.5;">
                સભ્યોની સુરક્ષા ખાતર મોબાઇલ નંબર, ઘરનું પૂરું સરનામું, શિક્ષણ, વ્યવસાય, આવક અને પરિવારની વિગતો અહીં રાખવામાં આવી નથી. રિક્વેસ્ટ સ્વીકારાયા બાદ તમે સુરક્ષિત ચેટમાં એકબીજાને પૂછી શકો છો.<br>
                <span style="font-size:11px;opacity:0.9;">For member safety, phone numbers, full address, education, job &amp; family details are kept private — ask politely in safe chat once your interest is accepted.</span>
            </div>
        </div>
    </div>`;
}
window.renderLocationSection = renderLocationSection;

function openProfile(id) {
    if (!state.currentUser || !state.currentUser.email) {
        showToast('Please log in or register to view profiles');
        if (typeof go === 'function') go('scr-welcome', true);
        return;
    }
    if (!state.profileComplete) { openModal('modalCompleteProfile'); return; }

    const p = (typeof findProfile === 'function') ? findProfile(id) : (PROFILES || []).find(x => x.id === id || String(x.id) === String(id) || Number(x.id) === Number(id));
    if (!p) {
        showToast('Profile not found');
        return;
    }

    const isSelf = (typeof isSelfProfile === 'function') ? isSelfProfile(p) : false;

    if (!isSelf && (p.visible === false || p.visible === 'false')) {
        showToast('This profile is currently hidden from search.');
        return;
    }

    const isProfileGirl = typeof isGirlGender === 'function' ? isGirlGender(p.gender) : (p.gender === 'girls' || p.gender === 'Girl');
    const isProfileBoy = typeof isBoyGender === 'function' ? isBoyGender(p.gender) : (p.gender === 'boys' || p.gender === 'Boy');

    const isUserBoy = state.currentUser && (typeof isBoyGender === 'function' ? isBoyGender(state.currentUser.gender) : (state.currentUser.gender === 'Boy' || state.currentUser.gender === 'boy'));
    const isUserGirl = state.currentUser && (typeof isGirlGender === 'function' ? isGirlGender(state.currentUser.gender) : (state.currentUser.gender === 'Girl' || state.currentUser.gender === 'girl'));

    if (!isSelf) {
        if (isUserBoy && isProfileBoy) {
            showToast('You can only view profiles of eligible brides (girls).');
            if (typeof go === 'function') go('scr-home');
            return;
        }
        if (isUserGirl && isProfileGirl) {
            showToast('You can only view profiles of eligible grooms (boys).');
            if (typeof go === 'function') go('scr-home');
            return;
        }
    }

    state.activeProfileId = p.id;
    window.currentViewingProfileId = p.id;
    saveSessionState();
    const isFav = state.favorites.has(p.id);
    const photos = (p.photos && p.photos.length > 0) ? p.photos.filter(Boolean) : [p.img || p.photo].filter(Boolean);
    const fallbackImg = isProfileGirl ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop';
    const mainImg = photos[0] || p.img || p.photo || fallbackImg;
    const hasMultiple = photos.length > 1;

    const el = document.getElementById('profileContent');
    if (!el) return;

    const heroLocHtml = `<i class="fa-solid fa-location-dot"></i> ${escapeHtml(p.village || p.city || '')}${p.district ? ', ' + escapeHtml(p.district) : ''}`;
    const rawHeroImg = (typeof getHeroImageUrl === 'function') ? getHeroImageUrl(mainImg) : mainImg;
    const heroImg = (typeof sanitizeSafeImageUrl === 'function') ? sanitizeSafeImageUrl(rawHeroImg, fallbackImg) : fallbackImg;
    const safePidAttr = escapeHtml(String(p.id));
    const safeAge = escapeHtml(String(p.age || ''));

    el.innerHTML = `
        <div class="full-hero" style="cursor:pointer;" data-pid="${safePidAttr}" onclick="openPhotoCarousel((v=>/^\d+$/.test(v)?Number(v):v)(this.dataset.pid), event)">
            <img src="${heroImg}" alt="${escapeHtml(p.name || 'Profile')}" fetchpriority="high" decoding="async" onerror="this.onerror=null;this.src='${fallbackImg}';">
            <div class="grad"></div>
            <div class="fh-top">
                <button class="icon-btn" onclick="event.stopPropagation();goBack()"><i class="fa-solid fa-arrow-left"></i></button>
                <button class="icon-btn" id="fullFavBtn" data-pid="${safePidAttr}" onclick="event.stopPropagation();toggleFullFav((v=>/^\d+$/.test(v)?Number(v):v)(this.dataset.pid))" style="color:${isFav ? '#D64545' : 'var(--primary)'};"><i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i></button>
            </div>
            <div class="fh-bottom">
                <div class="fname">${escapeHtml(p.name || '')}, ${safeAge}</div>
                <div class="floc" id="profileHeroLoc">${heroLocHtml}</div>
                <div style="display:flex;gap:8px;align-items:center;margin-top:4px;">
                    <div class="verified-tag"><i class="fa-solid fa-shield-check"></i> Verified profile</div>
                    ${hasMultiple ? `<span class="pcount-chip" style="position:static;cursor:pointer;" data-pid="${safePidAttr}" onclick="event.stopPropagation();openPhotoCarousel((v=>/^\d+$/.test(v)?Number(v):v)(this.dataset.pid), event)"><i class="fa-solid fa-camera"></i> ${photos.length} Photos</span>` : ''}
                </div>
            </div>
        </div>
        <div class="screen-pad no-tab">
            <div class="section-label" style="margin-top:6px;">Personal details (વ્યક્તિગત વિગતો)</div>
            <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-users"></i> Community (જ્ઞાતિ)</div><div class="dval">${escapeHtml(p.community || p.caste || '—')}</div></div>
            <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-cake-candles"></i> Age (ઉંમર)</div><div class="dval">${safeAge} Years</div></div>
            ${p.dob ? `<div class="detail-row"><div class="dlabel"><i class="fa-solid fa-calendar-days"></i> Date of Birth (જન્મ તારીખ)</div><div class="dval">${escapeHtml(p.dob)}</div></div>` : ''}
            <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-person"></i> Physical status (શારીરિક સ્થિતિ)</div><div class="dval">${escapeHtml(p.physical || 'Normal')}</div></div>
            <div class="detail-row"><div class="dlabel"><i class="fa-solid fa-ring"></i> Marital status (વૈવાહિક સ્થિતિ)</div><div class="dval">${escapeHtml(p.marital || 'Unmarried')}</div></div>

            ${renderLocationSection(p)}

            ${isSelf ? `
                <div class="section-label">Your Profile</div>
                <p class="p-muted" style="margin-top:-8px;margin-bottom:12px;">This is how eligible community members see your matrimony profile.</p>
                <button class="btn btn-primary" onclick="go('scr-editprofile')"><i class="fa-solid fa-user-pen"></i> Edit My Profile</button>
            ` : `
                <div class="section-label" id="profileActionsSectionTitle">Interested?</div>
                <p class="p-muted" id="profileActionsSectionDesc" style="margin-top:-8px;margin-bottom:12px;">Send an interest request — if accepted, safe 1-on-1 text chat unlocks directly.</p>
                <button class="btn btn-gold" id="fullInterestBtn" data-pid="${safePidAttr}"><i class="fa-solid fa-heart-circle-check"></i> I'm interested</button>
                <div id="profileDisconnectActionWrap" style="display:${((typeof interestStatusFor === 'function' ? interestStatusFor(p.id) : null) === 'accepted') ? 'block' : 'none'};">
                    <button class="btn btn-outline" type="button" style="width:100%;margin-top:10px;border-color:rgba(239,68,68,0.3);color:var(--error,#ef4444);font-size:13px;font-weight:700;" data-pid="${safePidAttr}" onclick="promptDisconnectConnection((v=>/^\d+$/.test(v)?Number(v):v)(this.dataset.pid))">
                        <i class="fa-solid fa-user-slash"></i> Disconnect Match (સંબંધ સમાપ્ત કરો)
                    </button>
                </div>
            `}

            ${!isSelf ? `<button class="btn btn-ghost" style="margin-top:22px;color:var(--error);" data-pid="${safePidAttr}" onclick="openQuickReport((v=>/^\d+$/.test(v)?Number(v):v)(this.dataset.pid))"><i class="fa-solid fa-flag"></i> Report this profile</button>` : ''}
        </div>`;

    go('scr-profile');
    if (!isSelf) {
        const interestBtn = document.getElementById('fullInterestBtn');
        setInterestBtnState(interestBtn, p.id);
    }
}

function toggleFullFav(id) {
    const btn = document.getElementById('fullFavBtn');
    if (state.favorites.has(id)) {
        state.favorites.delete(id);
        if (btn) {
            btn.style.color = 'var(--primary)';
            const icon = btn.querySelector('i');
            if (icon) icon.className = 'fa-regular fa-heart';
        }
        showToast('Removed from favorites');
    } else {
        state.favorites.add(id);
        if (btn) {
            btn.style.color = '#D64545';
            const icon = btn.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-heart';
        }
        showToast('Added to favorites ❤️');
    }
    const favCountHome = document.getElementById('favCountHome');
    if (favCountHome) {
        favCountHome.textContent = state.favorites.size;
    }
    saveSessionState();
    if (typeof syncFavoritesToDatabase === 'function') {
        syncFavoritesToDatabase();
    }
}
function openContact() {
    if (typeof go === 'function') go('scr-help');
}

/* ============================================================ REPORT ============================================================ */
function pickReport(el) {
    document.querySelectorAll('#reportOpts .report-opt').forEach(r => r.classList.remove('active'));
    el.classList.add('active');
    state.reportPicked = true;
}
async function submitReport() {
    if (!state.reportPicked) { showToast('Please select a reason'); return; }
    const activeOpt = document.querySelector('#reportOpts .report-opt.active span');
    const reason = activeOpt ? activeOpt.textContent.trim() : 'Inappropriate content';
    const detailsEl = document.getElementById('reportScreenDetails');
    const details = detailsEl ? detailsEl.value.trim() : '';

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
        details: details || 'Submitted via in-app report screen.',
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

    if (detailsEl) detailsEl.value = '';
    document.querySelectorAll('#reportOpts .report-opt').forEach(r => r.classList.remove('active'));
    state.reportPicked = false;

    showToast('Report submitted to admin team — thank you');
    setTimeout(() => goBack(), 500);
}


/* ============================================================ DELETE ACCOUNT ============================================================ */
function openDeleteAccountModal() {
    const emailInput = document.getElementById('deleteAccountEmail');
    if (emailInput) {
        const userEmail = (state.currentUser && state.currentUser.email) ||
            (state.regData && state.regData.email) || '';
        emailInput.value = userEmail;
    }
    const confirmInput = document.getElementById('deleteAccountConfirmInput');
    if (confirmInput) {
        confirmInput.value = '';
    }
    const btn = document.getElementById('btnConfirmDeleteAccount');
    if (btn) {
        btn.disabled = true;
        btn.style.opacity = '0.45';
        btn.style.cursor = 'not-allowed';
    }
    openModal('modalDeleteAccount');
}
window.openDeleteAccountModal = openDeleteAccountModal;

function handleDeleteAccountInput(el) {
    const btn = document.getElementById('btnConfirmDeleteAccount');
    const val = (el ? el.value : '').trim().toUpperCase();
    if (val === 'DELETE') {
        if (btn) {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
        }
    } else {
        if (btn) {
            btn.disabled = true;
            btn.style.opacity = '0.45';
            btn.style.cursor = 'not-allowed';
        }
    }
}
window.handleDeleteAccountInput = handleDeleteAccountInput;

async function confirmDeleteAccount() {
    const confirmInput = document.getElementById('deleteAccountConfirmInput');
    const val = confirmInput ? confirmInput.value.trim().toUpperCase() : '';
    if (val !== 'DELETE') {
        showToast('Please type DELETE in capital letters to confirm');
        if (confirmInput) confirmInput.focus();
        return;
    }

    const currentUser = state.currentUser;
    if (!currentUser || !currentUser.email) {
        closeModal('modalDeleteAccount');
        go('scr-welcome', true);
        return;
    }

    closeModal('modalDeleteAccount');
    if (confirmInput) confirmInput.value = '';
    showGlobalLoader('Deleting account permanently from Supabase & Cloudinary...');

    let emailToDelete = currentUser.rawEmail || currentUser.email || state.regData?.email || '';
    if (emailToDelete.includes('•')) {
        if (currentUser.rawEmail && !currentUser.rawEmail.includes('•')) {
            emailToDelete = currentUser.rawEmail;
        } else if (state.regData?.email && !state.regData.email.includes('•')) {
            emailToDelete = state.regData.email;
        }
    }
    const idToDelete = currentUser.id || '';
    const userIdToDelete = currentUser.userId || state.regData?.userId || state.regData?.id || '';

    // 1. Delete permanently from Supabase & Cloudinary CDN
    if (typeof supabaseDeleteUserCompletely === 'function') {
        try {
            await supabaseDeleteUserCompletely(currentUser, emailToDelete, userIdToDelete || idToDelete, { isSelfDelete: true });
        } catch(e) {
            console.warn('[Delete] Supabase delete note:', e);
        }
    }

    // 2. Completely purge all local storage caches, chats, and active state
    if (typeof purgeUserAccountLocally === 'function') {
        purgeUserAccountLocally(emailToDelete, idToDelete || userIdToDelete);
    }
    if (typeof updateHomeStats === 'function') {
        updateHomeStats();
    }
    state.currentUser = null;
    state.profileComplete = false;
    state.membershipPaid = false;
    state.regData = {};
    if (state.favorites) state.favorites.clear();
    sessionStorage.clear();
    localStorage.removeItem('LS_ACTIVE_USER');
    localStorage.removeItem('mangalSetu_last_auth_provider');
    localStorage.removeItem('mangalSetu_lastAuthProvider');
    if (typeof clearLastAuthProvider === 'function') {
        clearLastAuthProvider();
    }

    if (typeof resetRegistrationStateAndInputs === 'function') {
        resetRegistrationStateAndInputs();
    }
    if (typeof closeAllModals === 'function') {
        closeAllModals();
    }

    if (typeof hideGlobalLoader === 'function') hideGlobalLoader();
    showToast('Your account, photos, and messages have been permanently deleted.');
    go('scr-welcome', true);
    if (typeof renderSmartWelcomeScreen === 'function') {
        renderSmartWelcomeScreen();
    }
}
window.confirmDeleteAccount = confirmDeleteAccount;

function openPaymentHistoryModal() {
    if (typeof showToast === 'function') {
        showToast('Mangal Setu is 100% Lifetime Free — no payments required.');
    }
}

if (typeof updateMembershipScreen !== 'undefined') window.updateMembershipScreen = updateMembershipScreen;
if (typeof submitProfileCompletion !== 'undefined') window.submitProfileCompletion = submitProfileCompletion;
if (typeof openPaymentHistoryModal !== 'undefined') window.openPaymentHistoryModal = openPaymentHistoryModal;
if (typeof openPhotoCarousel !== 'undefined') window.openPhotoCarousel = openPhotoCarousel;
if (typeof closePhotoCarousel !== 'undefined') window.closePhotoCarousel = closePhotoCarousel;
if (typeof nextCarouselPhoto !== 'undefined') window.nextCarouselPhoto = nextCarouselPhoto;
if (typeof prevCarouselPhoto !== 'undefined') window.prevCarouselPhoto = prevCarouselPhoto;
if (typeof selectCarouselPhoto !== 'undefined') window.selectCarouselPhoto = selectCarouselPhoto;
if (typeof setInterestBtnState !== 'undefined') window.setInterestBtnState = setInterestBtnState;
if (typeof sendInterest !== 'undefined') window.sendInterest = sendInterest;

if (typeof isProfileDetailsUnlocked !== 'undefined') window.isProfileDetailsUnlocked = isProfileDetailsUnlocked;
if (typeof renderLocationSection !== 'undefined') window.renderLocationSection = renderLocationSection;

function refreshProfileContactState(profileId) {
    const pid = Number(profileId);
    if (state.activeProfileId && Number(state.activeProfileId) === pid) {
        const p = (typeof findProfile === 'function') ? findProfile(pid) : null;
        if (p) {
            const locWrap = document.getElementById('profileLocationWrap');
            if (locWrap && typeof renderLocationSection === 'function') {
                locWrap.outerHTML = renderLocationSection(p);
            }
            const heroLoc = document.getElementById('profileHeroLoc');
            if (heroLoc) {
                heroLoc.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${escapeHtml(p.village || p.city || '')}${p.district ? ', ' + escapeHtml(p.district) : ''}`;
            }
            const isConnAccepted = (typeof interestStatusFor === 'function') ? (interestStatusFor(p.id) === 'accepted') : false;
            const discWrap = document.getElementById('profileDisconnectActionWrap');
            if (discWrap) {
                discWrap.style.display = isConnAccepted ? 'block' : 'none';
            }
            const fullBtn = document.getElementById('fullInterestBtn');
            if (fullBtn && typeof setInterestBtnState === 'function') {
                setInterestBtnState(fullBtn, p.id);
            }
        }
    }
}
window.refreshProfileContactState = refreshProfileContactState;

