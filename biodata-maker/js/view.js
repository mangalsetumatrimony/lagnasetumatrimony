/* Dedicated ad-free shared biodata viewer controller (view.html?id=...)
 * Strictly separated from index.html so Google AdSense NEVER loads on private shared biodata links.
 */
window.Bio = window.Bio || {};

window.Bio.sharedView = {
  el: null,

  render() {
    const { store, i18n, views, gallery } = window.Bio;
    gallery.stopAutoRotate();
    i18n.applyDocLang();
    this.el.innerHTML = views.biodata.render(true);
    gallery.init(store.getMainPhotos(), this.el);
  },

  renderError(message) {
    const { esc } = window.Bio.utils;
    this.el.innerHTML = `
      <main class="view-main" style="padding:72px 16px;text-align:center;max-width:540px;margin:auto;">
        <div class="card" style="padding:32px 22px;">
          <div style="width:58px;height:58px;border-radius:18px;margin:0 auto 14px;display:grid;place-items:center;background:var(--primary-soft);color:var(--primary);font-size:24px;">
            <i class="fa-solid fa-file-circle-question"></i>
          </div>
          <h1 style="font-size:24px;color:var(--primary-dark);margin-bottom:8px;">${esc(message)}</h1>
          <p style="color:var(--muted);font-size:15px;margin-bottom:20px;">This biodata link may have been unpublished, deleted, or is invalid.</p>
          <a class="btn main-btn" href="index.html"><i class="fa-solid fa-wand-magic-sparkles"></i> Create Free Biodata</a>
        </div>
      </main>
    `;
  },

  bindEvents() {
    const { store, gallery } = window.Bio;

    document.addEventListener('click', e => {
      const target = e.target.closest('[data-a]');
      if (!target) return;
      const { a, i, d } = target.dataset;

      if (a === 'slide') {
        gallery.slide(+d);
      } else if (a === 'view') {
        store.setLang(+i);
        store.shared = true;
        this.render();
      } else if (a === 'grid') {
        gallery.openAll();
      } else if (a === 'zoom') {
        gallery.openOne(+i);
      }
    });
  },

  async init() {
    const { store, api, i18n, particles, utils } = window.Bio;
    this.el = utils.$('#app');
    particles.init();
    this.bindEvents();

    const id = new URLSearchParams(location.search).get('id');
    if (!id) {
      this.renderError(i18n.t('notFound'));
      return;
    }

    if (!api.isConfigured()) {
      this.renderError(i18n.t('setup'));
      return;
    }

    try {
      const remote = await api.fetchById(id);
      store.lang = remote.lang;
      store.data = remote.data;
      store.photos = remote.photos;
      store.shared = true;
      document.title = `${store.data.name || 'Marriage'} – Biodata | Mangal Setu`;
      this.render();
    } catch {
      this.renderError(i18n.t('notFound'));
    }
  },
};

document.addEventListener('DOMContentLoaded', () => window.Bio.sharedView.init());
