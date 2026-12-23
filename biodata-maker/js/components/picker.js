/* Date & time wheel picker modal (#sheet) */
window.Bio = window.Bio || {};

window.Bio.picker = {
  open(key, onSave) {
    const { store, i18n, utils, STEPS } = window.Bio;
    const { $, range, pad } = utils;
    const sheet = $('#sheet');
    if (!sheet) return;

    const months = Array.from({ length: 12 }, (_, i) =>
      new Date(2000, i, 1).toLocaleString(i18n.langCode(), { month: 'short' })
    );
    const match = (store.data[key] || '').match(/\d+|AM|PM/g);

    const cols = key === 'dob'
      ? [range(1, 31).map(pad), months, range(1950, 2008)]
      : [range(1, 12).map(pad), range(0, 59).map(pad), ['AM', 'PM']];

    const start = key === 'dob'
      ? (match ? [Math.max(0, +match[0] - 1), Math.max(0, +match[1] - 1), Math.max(0, +match[2] - 1950)] : [0, 0, 50])
      : (match ? [Math.max(0, +match[0] - 1), Math.max(0, +match[1]), match[2] === 'PM' ? 1 : 0] : [9, 0, 0]);

    const label = i18n.tr(STEPS[0].fields[key === 'dob' ? 1 : 2][1]);

    sheet.innerHTML = `
      <p class="lb">${label}</p>
      <div id="read"></div>
      <div class="wheels">
        ${cols.map(col => `
          <div class="wh">
            ${col.map((val, idx) => `<button type="button" data-w="${idx}">${val}</button>`).join('')}
          </div>
        `).join('')}
      </div>
      <div class="center">
        <button type="button" id="no">${i18n.t('clear')}</button>
        <button type="button" id="yes" class="main">${i18n.t('ok')}</button>
      </div>
    `;

    sheet.showModal();

    const wheels = [...sheet.querySelectorAll('.wh')];
    const getIndexes = () => wheels.map((el, i) =>
      Math.max(0, Math.min(cols[i].length - 1, Math.round(el.scrollTop / 44)))
    );

    const getValue = () => {
      const [a, b, c] = getIndexes();
      if (key === 'time') return `${cols[0][a]}:${cols[1][b]} ${cols[2][c]}`;
      const year = cols[2][c];
      const maxDay = new Date(year, b + 1, 0).getDate();
      return `${pad(Math.min(a + 1, maxDay))}/${pad(b + 1)}/${year}`;
    };

    const readEl = $('#read', sheet);
    const updateReadout = () => { readEl.textContent = getValue(); };

    wheels.forEach((el, i) => {
      el.scrollTop = start[i] * 44;
      el.onscroll = updateReadout;
      el.onclick = e => {
        if (e.target.dataset.w !== undefined) {
          el.scrollTop = +e.target.dataset.w * 44;
        }
      };
    });

    updateReadout();

    const close = val => {
      store.data[key] = val;
      store.save();
      sheet.close();
      if (typeof onSave === 'function') onSave();
    };

    $('#yes', sheet).onclick = () => close(getValue());
    $('#no', sheet).onclick = () => close('');
  },
};
