/* Biodata preview & public shared view (matched to reference demo UI) */
window.Bio = window.Bio || {};
window.Bio.views = window.Bio.views || {};

window.Bio.views.biodata = {
  heading(label, icon) {
    return `<h2><i class="fa-solid fa-${icon}"></i><span>${label}</span></h2>`;
  },

  detailList(rows) {
    const { esc } = window.Bio.utils;
    const items = rows.filter(r => r[1]).map(([label, value, icon, fieldKey]) => {
      const text = String(value);
      const classes = [];
      if (text.length > 45) classes.push('wide');
      if (fieldKey === 'address') classes.push('addr');
      const clsAttr = classes.length ? ` class="${classes.join(' ')}"` : '';
      const displayValue = fieldKey === 'mobile'
        ? `<a href="tel:${esc(text)}">${esc(text)}</a>`
        : esc(text);

      return `
        <div${clsAttr}>
          <i class="fa-solid fa-${icon}"></i>
          <dt>${esc(label)}</dt>
          <dd>${displayValue}</dd>
        </div>
      `;
    }).join('');
    return items ? `<dl>${items}</dl>` : '';
  },

  stepRows(stepIndex) {
    const { STEPS, store, i18n } = window.Bio;
    return STEPS[stepIndex].fields
      .filter(f => !(f[0] === 'time' && store.data.timeUnknown))
      .map(f => [i18n.tr(f[1]), store.data[f[0]], f[2], f[0]]);
  },

  familyCard(imgSrc, name, role, occupation) {
    const { i18n, utils } = window.Bio;
    const { esc } = utils;
    if (!name && !imgSrc) return '';
    return `
      <article>
        ${imgSrc ? `<figure><img src="${esc(imgSrc)}" alt="${esc(name)}" loading="lazy" decoding="async"></figure>` : ''}
        <b>${esc(name)}</b>
        <small>${role}</small>
        ${occupation ? `<p><em>${i18n.t('about')}</em><span>${esc(occupation)}</span></p>` : ''}
      </article>
    `;
  },

  render(shared = false) {
    const { CONFIG, STEPS, store, i18n, utils } = window.Bio;
    const { esc, btn } = utils;
    const pics = store.getMainPhotos();
    const { data, photos, link, lang } = store;

    const langSwitcher = CONFIG.LANG_NAMES.map((name, i) =>
      `<button type="button" data-a="view" data-i="${i}" data-s="${shared ? 1 : ''}" class="${i === lang ? 'on' : ''}">${name}</button>`
    ).join('');

    const chips = [
      [data.height, 'ruler-vertical'],
      [data.caste, 'users'],
      [data.native, 'location-dot'],
    ]
      .filter(([val]) => Boolean(val))
      .map(([val, icon]) => `<span><i class="fa-solid fa-${icon}"></i>${esc(val)}</span>`)
      .join('');

    const galleryFigs = pics.map((src, i) =>
      `<figure><img src="${esc(src)}" alt="Photo ${i + 1}" loading="lazy" decoding="async"></figure>`
    ).join('');

    const isPublished = Boolean(link);
    const notice = window.Bio.app?.notice || null;

    const publishBox = shared ? '' : `
      <div class="card pub-card">
        <p>${i18n.t('agree')}</p>
        <div class="center">
          ${btn('edit', `<i class="fa-solid fa-pen"></i> ${i18n.t('edit')}`)}
          ${isPublished
            ? `<button type="button" data-a="unpub" class="btn-danger"><i class="fa-solid fa-eye-slash"></i> ${i18n.t('unpublish')}</button>`
            : btn('pub', `<i class="fa-solid fa-share-nodes"></i> ${i18n.t('publish')}`, true)}
        </div>
        <p id="msg" role="alert" class="pub-msg${notice?.isError ? ' err' : ''}">${notice ? esc(notice.text) : ''}</p>
        ${isPublished ? `
          <p class="pub-link-row">${i18n.t('live')}</p>
          <div class="center">
            <input readonly id="url" value="${esc(link)}" style="flex:1">
            ${btn('copy', `<i class="fa-regular fa-copy"></i> ${i18n.t('copy')}`, true)}
          </div>
        ` : `
          <div class="pub-danger-row">
            <button type="button" data-a="delete" class="btn-danger">
              <i class="fa-solid fa-trash"></i> ${i18n.t('delete')}
            </button>
          </div>
        `}
      </div>
    `;

    return `
      <header class="view-header">
        <b>${i18n.t('title')}</b>
        <span class="seg">${langSwitcher}</span>
      </header>

      <section class="hero">
        <div class="ring">
          <div class="ring-in">
            ${pics.length
              ? `<img src="${esc(pics[0])}" alt="${esc(data.name)}" class="on" style="z-index:1" decoding="async">
                 <img alt="${esc(data.name)}" style="z-index:2" decoding="async">`
              : ''}
          </div>
        </div>
        <div class="who">
          <h1>${esc(data.name)}</h1>
          <p>${esc(data.job)}</p>
          ${chips ? `<div class="chips">${chips}</div>` : ''}
          ${data.mobile ? `<a class="btn main-btn" href="tel:${esc(data.mobile)}"><i class="fa-solid fa-phone"></i> ${i18n.t('call')}</a>` : ''}
        </div>
      </section>

      <main class="view-main">
        ${this.heading(i18n.tr(STEPS[0].title), STEPS[0].icon)}
        ${this.detailList(this.stepRows(0))}

        ${this.heading(i18n.tr(STEPS[1].title), STEPS[1].icon)}
        ${this.detailList([
          ...this.stepRows(1),
          ...store.list('work').map(o => [o.a || i18n.t('info'), o.b, 'circle-info', 'work-extra']),
        ])}

        ${this.heading(i18n.tr(STEPS[2].title), STEPS[2].icon)}
        ${this.detailList([
          ...this.stepRows(2),
          ...store.list('edu').map(o => [i18n.tr(STEPS[2].title), o.a, 'school', 'edu-extra']),
        ])}

        ${this.heading(i18n.tr(STEPS[3].title), STEPS[3].icon)}
        <div class="fam">
          ${this.familyCard(photos.fp, data.fn, i18n.t('fa'), data.fj)}
          ${this.familyCard(photos.mp, data.mn, i18n.t('mo'), data.mj)}
          ${['sis', 'bro'].map(k =>
            store.list(k).map(o => this.familyCard(photos[o.id], o.a, i18n.t(k), o.b)).join('')
          ).join('')}
        </div>

        ${this.heading(i18n.t('gal'), 'images')}
        <div id="track">${galleryFigs}</div>
        <div class="nav">
          <button type="button" data-a="slide" data-d="-1" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button>
          <b id="num"></b>
          <button type="button" data-a="slide" data-d="1" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div class="gallery-more">
          <button type="button" class="main-btn" data-a="grid">
            <i class="fa-solid fa-table-cells"></i> ${i18n.t('morePics')}
          </button>
        </div>

        ${this.heading(i18n.tr(STEPS[5].title), STEPS[5].icon)}
        ${this.detailList(this.stepRows(5))}

        ${publishBox}
      </main>
    `;
  },
};
