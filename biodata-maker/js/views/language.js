/* Language selection screen for the biodata builder (#lang) */
window.Bio = window.Bio || {};
window.Bio.views = window.Bio.views || {};

window.Bio.views.language = {
  render() {
    const { CONFIG, i18n, utils } = window.Bio;
    return `
      <main class="app">
        <button type="button" class="lang-back" data-a="home">
          <i class="fa-solid fa-arrow-left"></i> ${i18n.t('backHome')}
        </button>
        <h1>${i18n.t('selectBioLang')}</h1>
        <p>${i18n.t('selectBioLangSub')}</p>
        <div class="card">
          ${CONFIG.LANG_NAMES.map((name, i) => `
            <p class="lb">${utils.btn('lang', name, true, `data-i="${i}" style="width:100%;font-size:21px"`)}</p>
          `).join('')}
        </div>
      </main>
    `;
  },
};
