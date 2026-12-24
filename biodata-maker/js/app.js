/* Main application controller: routing, rendering, and event delegation */
window.Bio = window.Bio || {};

window.Bio.app = {
  el: null,
  notice: null,

  confirmDialog(title, message, confirmLabel, onConfirm) {
    const { $, esc } = window.Bio.utils;
    const { i18n } = window.Bio;
    const dialog = $('#confirm');
    if (!dialog) return;

    dialog.innerHTML = `
      <h3>${esc(title)}</h3>
      <p>${esc(message)}</p>
      <div class="center">
        <button type="button" id="cfm-no">${esc(i18n.t('cancel'))}</button>
        <button type="button" id="cfm-yes" class="btn-danger-solid">${esc(confirmLabel)}</button>
      </div>
    `;
    dialog.showModal();

    $('#cfm-no', dialog).onclick = () => dialog.close();
    $('#cfm-yes', dialog).onclick = async () => {
      dialog.close();
      await onConfirm();
    };
  },

  stepToHash(step) {
    if (step <= -2) return '#home';
    if (step === -1) return '#lang';
    if (step < window.Bio.STEPS.length) return `#step-${step + 1}`;
    return '#preview';
  },

  hashToStep(hash) {
    if (!hash || hash === '#home' || hash === '#features' || hash === '#how-it-works' || hash === '#tips' || hash === '#faq') return -2;
    if (hash === '#lang') return -1;
    if (hash === '#preview') return window.Bio.STEPS.length;
    const match = /^#step-(\d+)$/.exec(hash);
    if (match) {
      const idx = parseInt(match[1], 10) - 1;
      if (idx >= 0 && idx < window.Bio.STEPS.length) return idx;
    }
    return -2;
  },

  syncHash() {
    if (window.Bio.store.shared) return;
    const target = this.stepToHash(window.Bio.store.step);
    if (location.hash !== target) {
      history.pushState(null, '', target);
    }
  },

  render(updateHash = false) {
    const { store, i18n, views, gallery, STEPS } = window.Bio;
    gallery.stopAutoRotate();
    i18n.applyDocLang();

    if (store.step <= -2) {
      this.el.innerHTML = views.landing.render();
    } else if (store.step === -1) {
      this.el.innerHTML = views.language.render();
    } else if (store.step < STEPS.length) {
      this.el.innerHTML = views.stepForm.render(store.step);
    } else {
      this.el.innerHTML = views.biodata.render(store.shared);
      gallery.init(store.getMainPhotos(), this.el);
    }

    if (updateHash) this.syncHash();
  },

  bindEvents() {
    const { store, i18n, utils, views, gallery, picker, api } = window.Bio;
    const { $ } = utils;

    /* Height dropdown focus/blur */
    this.el.addEventListener('focusin', e => {
      if (e.target.id === 'height') views.stepForm.renderHeightDropdown('');
    });

    this.el.addEventListener('focusout', e => {
      if (e.target.closest('#height,#dd')) {
        setTimeout(() => {
          const dd = $('#dd');
          if (dd && !document.activeElement?.closest('#height,#dd')) {
            dd.innerHTML = '';
          }
        }, 200);
      }
    });

    /* Click action delegation */
    document.addEventListener('click', async e => {
      // Close mobile dropdown header menu when clicking outside or picking a nav link
      const openHdr = document.querySelector('.site-header.menu-open');
      if (openHdr) {
        const clickedToggle = e.target.closest('[data-a="toggle-menu"]');
        const clickedNavLink = e.target.closest('.site-nav a');
        if (clickedNavLink || (!clickedToggle && !e.target.closest('.site-header'))) {
          openHdr.classList.remove('menu-open');
          const tBtn = openHdr.querySelector('.menu-toggle');
          if (tBtn) {
            tBtn.setAttribute('aria-expanded', 'false');
            tBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
          }
        }
      }

      const target = e.target.closest('[data-a]');
      if (!target) return;

      const { a, i, key, v, d, s, id } = target.dataset;

      if (a === 'toggle-menu') {
        const hdr = target.closest('.site-header');
        if (hdr) {
          const isOpen = hdr.classList.toggle('menu-open');
          target.setAttribute('aria-expanded', String(isOpen));
          target.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
        }
        return;
      }

      if (a === 'h') {
        store.data.height = v;
        store.save();
        const input = $('#height');
        const dd = $('#dd');
        if (input) input.value = v;
        if (dd) dd.innerHTML = '';
        return;
      }

      if (a === 'time-unknown') {
        const nextUnknown = !store.data.timeUnknown;
        store.data.timeUnknown = nextUnknown;
        if (nextUnknown) store.data.time = '';
        store.save();
        this.render(false);
        return;
      }

      if (a.startsWith('pick-')) {
        const fieldKey = a.slice(5);
        picker.open(fieldKey, () => {
          if (fieldKey === 'time' && store.data.time) {
            store.data.timeUnknown = false;
            store.save();
          }
          this.render(false);
        });
        return;
      }

      if (a === 'slide') {
        gallery.slide(+d);
        return;
      }

      if (a === 'view') {
        store.setLang(+i);
        store.shared = Boolean(s);
        this.render(false);
        return;
      }

      if (a === 'grid') {
        gallery.openAll();
        return;
      }

      if (a === 'zoom') {
        gallery.openOne(+i);
        return;
      }

      if (a === 'add-photo') {
        store.addExtraPhotoSlot();
        this.render(false);
        return;
      }

      if (a === 'del-photo') {
        store.removeExtraPhotoSlot(id);
        this.render(false);
        return;
      }

      if (a === 'copy') {
        await utils.copyText(store.link, $('#url'));
        target.textContent = i18n.t('done');
        return;
      }

      if (a === 'pub') {
        const msgEl = $('#msg');
        if (!api.isConfigured()) {
          if (msgEl) {
            msgEl.classList.add('err');
            msgEl.textContent = i18n.t('setup');
          }
          return;
        }
        target.disabled = true;
        this.notice = null;
        if (msgEl) {
          msgEl.classList.remove('err');
          msgEl.textContent = i18n.t('wait');
        }
        try {
          const result = await api.publish({
            lang: store.lang,
            data: store.data,
            photos: store.photos,
          });
          store.setPublished(result.id, result.url, result.ownerToken || '');
          this.render(false);
          $('#url')?.scrollIntoView();
        } catch {
          target.disabled = false;
          if (msgEl) {
            msgEl.classList.add('err');
            msgEl.textContent = i18n.t('fail');
          }
        }
        return;
      }

      if (a === 'unpub') {
        this.confirmDialog(
          i18n.t('unpubConfirmTitle'),
          i18n.t('unpubConfirmMsg'),
          i18n.t('unpublish'),
          async () => {
            const msgEl = $('#msg');
            if (!api.isConfigured()) {
              if (msgEl) {
                msgEl.classList.add('err');
                msgEl.textContent = i18n.t('setup');
              }
              return;
            }
            target.disabled = true;
            if (msgEl) {
              msgEl.classList.remove('err');
              msgEl.textContent = i18n.t('unpublishing');
            }
            try {
              await api.unpublish(store.publishedId, store.ownerToken);
              store.clearPublished();
              this.notice = { text: i18n.t('unpublished'), isError: false };
              this.render(false);
              $('#msg')?.scrollIntoView({ block: 'center' });
            } catch {
              target.disabled = false;
              if (msgEl) {
                msgEl.classList.add('err');
                msgEl.textContent = i18n.t('unpubFail');
              }
            }
          }
        );
        return;
      }

      if (a === 'delete') {
        this.confirmDialog(
          i18n.t('deleteConfirmTitle'),
          i18n.t('deleteConfirmMsg'),
          i18n.t('delete'),
          async () => {
            await store.clearAll();
            this.notice = null;
            store.step = -2;
            this.render(true);
            scrollTo(0, 0);
          }
        );
        return;
      }

      if (a === 'add') {
        store.addItem(key);
        this.render(false);
        return;
      }

      if (a === 'del') {
        store.removeItem(key, +i);
        this.render(false);
        return;
      }

      if (a === 'site-lang') {
        store.setLang(+i);
        this.render(false);
        return;
      }

      if (a === 'home') {
        e.preventDefault();
        store.step = -2;
        this.render(true);
        scrollTo(0, 0);
        return;
      }

      if (a === 'start') {
        store.step = -1;
        this.render(true);
        scrollTo(0, 0);
        return;
      }

      if (a === 'lang') {
        store.setLang(+i);
        store.step = 0;
        this.notice = null;
      } else if (a === 'back') {
        store.step = Math.max(-1, store.step - 1);
      } else if (a === 'edit') {
        store.step = 0;
        this.notice = null;
      } else if (a === 'next') {
        if (!views.stepForm.validate(store.step, this.el)) return;
        store.step++;
      }

      this.render(true);
      scrollTo(0, 0);
    });

    /* Text input binding */
    this.el.addEventListener('input', e => {
      const { f, l, i, k } = e.target.dataset;
      if (f) {
        store.data[f] = e.target.value;
      } else if (l) {
        store.list(l)[i][k] = e.target.value;
      } else {
        return;
      }
      store.save();
      if (f === 'height') views.stepForm.renderHeightDropdown(e.target.value);
    });

    /* Photo file upload & compression */
    this.el.addEventListener('change', async e => {
      const photoKey = e.target.dataset.p;
      const file = e.target.files?.[0];
      if (!photoKey || !file) return;

      try {
        const dataUrl = await utils.compressImage(file);
        store.setPhoto(photoKey, dataUrl);
        this.render(false);
      } catch {
        alert('JPG / PNG');
      }
    });

    /* Browser back/forward button support */
    window.addEventListener('popstate', () => {
      if (store.shared) return;
      store.step = this.hashToStep(location.hash);
      this.render(false);
      scrollTo(0, 0);
    });
  },

  async init() {
    const { store, api, i18n, particles, utils } = window.Bio;
    this.el = utils.$('#app');
    particles.init();
    this.bindEvents();

    const id = new URLSearchParams(location.search).get('id');
    if (id) {
      // Redirect legacy ?id= links strictly to the ad-free, noindex view.html page
      location.replace(`view.html?id=${encodeURIComponent(id)}`);
      return;
    }

    await store.loadPhotos();
    if (location.hash) {
      store.step = this.hashToStep(location.hash);
    }
    this.render(false);
  },
};

document.addEventListener('DOMContentLoaded', () => window.Bio.app.init());
