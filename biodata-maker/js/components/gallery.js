/* Photo gallery carousel, hero crossfade (.ring-in), and #all / #one modals (matched to reference demo UI) */
window.Bio = window.Bio || {};

window.Bio.gallery = {
  heroTimer: null,
  slideTimer: null,
  resizeHandler: null,
  currentIndex: 0,
  lightboxIndex: 0,
  pics: [],

  stopAutoRotate() {
    clearInterval(this.heroTimer);
    clearInterval(this.slideTimer);
    this.heroTimer = null;
    this.slideTimer = null;
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
  },

  init(pics, rootEl) {
    this.stopAutoRotate();
    this.pics = (pics || []).filter(Boolean);
    this.currentIndex = 0;
    this.lightboxIndex = 0;

    const { i18n, utils } = window.Bio;
    const { $ } = utils;

    const allTitle = $('#all-title');
    if (allTitle) allTitle.textContent = i18n.t('all');

    const gridEl = $('#grid');
    if (gridEl) gridEl.innerHTML = '';

    const track = $('#track', rootEl);
    const numEl = $('#num', rootEl);
    const navEl = $('.nav', rootEl);
    const total = this.pics.length;

    if (!total) {
      if (numEl) numEl.textContent = '0 / 0';
      return;
    }

    /* Carousel track setup */
    if (track) {
      const figs = [...track.children];
      let prog = false;
      let pt = null;

      const setActive = idx => {
        this.currentIndex = (idx + figs.length) % figs.length;
        figs.forEach((f, x) => f.classList.toggle('on', x === this.currentIndex));
        if (numEl) numEl.textContent = `${this.currentIndex + 1} / ${figs.length}`;
      };

      const scrollToSlide = (idx, smooth = true) => {
        setActive(idx);
        prog = smooth;
        clearTimeout(pt);
        if (smooth) pt = setTimeout(() => { prog = false; }, 600);
        const target = figs[this.currentIndex];
        if (target) {
          track.scrollTo({
            left: target.offsetLeft,
            behavior: smooth ? 'smooth' : 'auto',
          });
        }
      };

      this._scrollToSlide = scrollToSlide;
      scrollToSlide(0, false);

      figs.forEach((fig, idx) => {
        fig.onclick = () => (fig.classList.contains('on') ? this.openOne(idx) : scrollToSlide(idx));
        if (gridEl && fig.firstChild) {
          const thumb = fig.firstChild.cloneNode(true);
          thumb.loading = 'lazy';
          thumb.tabIndex = 0;
          thumb.onclick = () => this.openOne(idx);
          thumb.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.openOne(idx); } };
          gridEl.append(thumb);
        }
      });

      track.addEventListener('scroll', () => {
        if (prog) return;
        let best = this.currentIndex;
        let dist = 1e9;
        figs.forEach((f, x) => {
          const d = Math.abs(f.offsetLeft - track.scrollLeft);
          if (d < dist) { dist = d; best = x; }
        });
        if (best !== this.currentIndex) setActive(best);
      }, { passive: true });

      track.addEventListener('scrollend', () => { prog = false; });

      this.resizeHandler = () => scrollToSlide(this.currentIndex, false);
      window.addEventListener('resize', this.resizeHandler, { passive: true });

      if (!matchMedia('(prefers-reduced-motion:reduce)').matches && figs.length > 1) {
        this.slideTimer = setInterval(() => {
          const rect = track.getBoundingClientRect();
          if (!document.querySelector('dialog[open]') && rect.top < window.innerHeight && rect.bottom > 0) {
            scrollToSlide(this.currentIndex + 1);
          }
        }, 4000);

        const stopAutoSlide = () => {
          clearInterval(this.slideTimer);
          this.slideTimer = null;
        };
        track.onpointerdown = stopAutoSlide;
        if (navEl) navEl.onpointerdown = stopAutoSlide;
      }
    }

    /* Wire lightbox modal buttons */
    const bp = $('#bp');
    const bn = $('#bn');
    if (bp) bp.onclick = () => this.openOne(this.lightboxIndex - 1);
    if (bn) bn.onclick = () => this.openOne(this.lightboxIndex + 1);

    /* Smooth dual-image hero ring crossfade */
    const ringImgs = rootEl.querySelectorAll('.ring-in img');
    if (ringImgs.length === 2 && total > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      let [front, back] = ringImgs;
      let hi = 0;
      let busy = false;
      back.src = this.pics[1];

      this.heroTimer = setInterval(() => {
        if (busy || document.hidden || document.querySelector('dialog[open]')) return;
        busy = true;
        hi = (hi + 1) % total;
        const nextSrc = this.pics[hi];

        const fadeIn = () => {
          front.style.zIndex = 1;
          back.style.zIndex = 2;
          back.style.transition = 'opacity .9s ease-in-out';
          requestAnimationFrame(() => back.classList.add('on'));
          setTimeout(() => {
            front.style.transition = 'none';
            front.classList.remove('on');
            front.offsetHeight; /* force reflow */
            [front, back] = [back, front];
            back.src = this.pics[(hi + 1) % total];
            busy = false;
          }, 920);
        };

        if (back.getAttribute('src') !== nextSrc) back.src = nextSrc;
        if (back.complete && back.naturalWidth) {
          fadeIn();
        } else {
          back.onload = () => { back.onload = back.onerror = null; fadeIn(); };
          back.onerror = () => { back.onload = back.onerror = null; busy = false; };
        }
      }, 2400);
    }
  },

  slide(delta) {
    if (typeof this._scrollToSlide === 'function') {
      this._scrollToSlide(this.currentIndex + delta);
    }
  },

  openAll() {
    const allDialog = window.Bio.utils.$('#all');
    if (allDialog && this.pics.length && !allDialog.open) {
      allDialog.showModal();
    }
  },

  openOne(index = 0) {
    const { $ } = window.Bio.utils;
    const total = this.pics.length;
    if (!total) return;

    const oneDialog = $('#one');
    const bigImg = $('#big');
    const cntEl = $('#cnt');
    if (!oneDialog || !bigImg) return;

    this.lightboxIndex = (index + total) % total;
    bigImg.src = this.pics[this.lightboxIndex];
    if (cntEl) cntEl.textContent = `${this.lightboxIndex + 1} / ${total}`;
    if (!oneDialog.open) oneDialog.showModal();
  },
};
