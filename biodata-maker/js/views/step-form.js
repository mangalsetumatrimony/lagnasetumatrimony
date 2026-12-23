/* Multi-step wizard form view (Steps 1–6) */
window.Bio = window.Bio || {};
window.Bio.views = window.Bio.views || {};

window.Bio.views.stepForm = {
  photoSlot(key, label, removable = false) {
    const { store, utils } = window.Bio;
    const { esc } = utils;
    const src = store.photos[key];
    const slotHtml = `
      <label class="ph" id="ph-${esc(key)}">
        ${src ? `<img src="${esc(src)}" alt="">` : `<span>＋<br>${label}</span>`}
        <input type="file" accept="image/*" data-p="${esc(key)}" aria-label="${label}">
      </label>
    `;

    if (!removable) return slotHtml;

    return `
      <div class="ph-wrap">
        <button type="button" class="ph-del" data-a="del-photo" data-id="${esc(key)}" aria-label="Remove">
          <i class="fa-solid fa-xmark"></i>
        </button>
        ${slotHtml}
      </div>
    `;
  },

  renderField([key, names, , optional]) {
    const { store, i18n, utils } = window.Bio;
    const { esc } = utils;
    const label = i18n.tr(names);
    const header = `<label for="${key}">${label}${optional ? ` (${i18n.t('opt')})` : ''}</label>`;

    if (key === 'dob') {
      return `${header}
        <button type="button" class="pick" id="dob" data-a="pick-dob">${esc(store.data.dob) || i18n.t('sel')}</button>`;
    }

    if (key === 'time') {
      const isUnknown = Boolean(store.data.timeUnknown);
      const displayText = isUnknown
        ? i18n.t('dontKnow')
        : (esc(store.data.time) || i18n.t('sel'));
      return `${header}
        <div class="time-row">
          <button type="button" class="pick${isUnknown ? ' muted' : ''}" id="time" data-a="pick-time">${displayText}</button>
          <button type="button" class="dont-know${isUnknown ? ' on' : ''}" data-a="time-unknown" aria-pressed="${isUnknown}">
            ${i18n.t('dontKnow')}
          </button>
        </div>
        <small>${isUnknown ? i18n.t('timeHidden') : i18n.t('time')}</small>`;
    }

    const placeholderText = i18n.hint(label);
    return `${header}
      <input id="${key}" data-f="${key}" value="${esc(store.data[key])}" placeholder="${esc(placeholderText)}" maxlength="200" data-req="${optional ? '' : 1}" autocomplete="off" ${key === 'mobile' ? 'type="tel"' : ''}>
      ${key === 'height' ? '<div class="dd" id="dd"></div>' : ''}`;
  },

  extraInput(listKey, index, prop, label, value) {
    const { i18n, utils } = window.Bio;
    const { esc } = utils;
    return `<label>${label}<input data-l="${listKey}" data-i="${index}" data-k="${prop}" value="${esc(value)}" placeholder="${esc(i18n.hint(label))}" maxlength="200"></label>`;
  },

  renderExtras(listKey, labelA, labelB, hasPhoto, addLabel) {
    const { store, i18n, utils } = window.Bio;
    const items = store.list(listKey).map((item, idx) => `
      <div class="item">
        ${hasPhoto ? this.photoSlot(item.id, i18n.t('photo')) : ''}
        ${this.extraInput(listKey, idx, 'a', labelA, item.a)}
        ${labelB ? this.extraInput(listKey, idx, 'b', labelB, item.b) : ''}
        ${utils.btn('del', i18n.t('clear'), false, `data-key="${listKey}" data-i="${idx}"`)}
      </div>
    `).join('');

    return `${items}<p class="item">${utils.btn('add', '＋ ' + addLabel, false, `data-key="${listKey}"`)}</p>`;
  },

  renderParentCard(photoKey, label, nameKey, jobKey) {
    const { store, i18n, utils } = window.Bio;
    const { esc } = utils;
    return `
      <div class="card">
        <h3>${label}</h3>
        ${this.photoSlot(photoKey, i18n.t('photo'))}
        ${[[nameKey, i18n.t('name')], [jobKey, i18n.t('about')]].map(([fieldKey, fieldLabel]) => `
          <label for="${fieldKey}">${fieldLabel}</label>
          <input id="${fieldKey}" data-f="${fieldKey}" value="${esc(store.data[fieldKey])}" placeholder="${esc(i18n.hint(fieldLabel))}" maxlength="200">
        `).join('')}
      </div>
    `;
  },

  renderStepBody(stepIndex) {
    const { STEPS, store, i18n } = window.Bio;
    const step = STEPS[stepIndex];

    switch (step.id) {
      case 'work':
        return step.fields.map(f => this.renderField(f)).join('') +
          this.renderExtras('work', i18n.t('head'), i18n.t('info'), false, i18n.t('more'));

      case 'education':
        return this.renderField(step.fields[0]) +
          this.renderExtras('edu', i18n.tr(step.title), '', false, i18n.t('more'));

      case 'family':
        return `<small>${i18n.t('photo')}: ${i18n.t('opt')}</small>` +
          this.renderParentCard('fp', i18n.t('fa'), 'fn', 'fj') +
          this.renderParentCard('mp', i18n.t('mo'), 'mn', 'mj') +
          ['sis', 'bro'].map(key => `
            <div class="card">
              <h3>${i18n.t(key)}</h3>
              ${this.renderExtras(key, i18n.t('name'), i18n.t('about'), true, `${i18n.t(key)} ${i18n.t('more')}`)}
            </div>
          `).join('');

      case 'photos': {
        const requiredSlots = [1, 2, 3, 4]
          .map(n => this.photoSlot('me' + n, `${i18n.t('photo')} ${n}`))
          .join('');
        const extraSlots = store.getExtraPhotoIds()
          .map((id, idx) => this.photoSlot(id, `${i18n.t('photo')} ${5 + idx}`, true))
          .join('');
        return `
          <div class="two">${requiredSlots}${extraSlots}</div>
          <button type="button" class="add-photo-btn" data-a="add-photo">
            <i class="fa-solid fa-plus"></i> ${i18n.t('more')}
          </button>
        `;
      }

      default:
        return step.fields.map(f => this.renderField(f)).join('');
    }
  },

  render(stepIndex) {
    const { STEPS, i18n, utils } = window.Bio;
    const total = STEPS.length;
    const step = STEPS[stepIndex];
    const progress = ((stepIndex + 1) * 100) / total;
    const nextLabel = stepIndex === total - 1 ? i18n.t('preview') : i18n.t('next');

    return `
      <main class="app">
        <b>${stepIndex + 1}/${total} ${i18n.tr(step.title)}</b>
        <div class="bar"><i style="width:${progress}%"></i></div>
        <div class="card">${this.renderStepBody(stepIndex)}</div>
      </main>
      <nav class="foot">
        ${utils.btn('back', '←')}
        <p id="msg" role="alert"></p>
        ${utils.btn('next', nextLabel, true)}
      </nav>
    `;
  },

  renderHeightDropdown(query) {
    const { CONFIG, utils } = window.Bio;
    const dd = utils.$('#dd');
    if (!dd) return;

    const digits = query.replace(/\D/g, '');
    const matched = CONFIG.HEIGHTS.filter(h => h.replace(/\D/g, '').startsWith(digits));
    const options = query && !CONFIG.HEIGHTS.includes(query) ? [query, ...matched] : matched;

    dd.innerHTML = options.map(h =>
      `<button type="button" data-a="h" data-v="${utils.esc(h)}">${utils.esc(h)}</button>`
    ).join('');
  },

  validate(stepIndex, appEl) {
    const { store, i18n, utils } = window.Bio;
    const { $ } = utils;
    const bad = [...appEl.querySelectorAll('[data-req="1"]')].filter(el => !el.value.trim());

    if (stepIndex === 0 && !store.data.dob) {
      const dobEl = $('#dob');
      if (dobEl) bad.push(dobEl);
    }

    if (stepIndex === 4) {
      [1, 2, 3, 4]
        .filter(n => !store.photos['me' + n])
        .forEach(n => {
          const slotEl = $('#ph-me' + n);
          if (slotEl) bad.push(slotEl);
        });
    }

    appEl.querySelectorAll('.bad').forEach(el => el.classList.remove('bad'));

    if (bad.length) {
      bad.forEach(el => el.classList.add('bad'));
      const msgEl = $('#msg');
      if (msgEl) msgEl.textContent = i18n.t('need');
      bad[0].scrollIntoView({ block: 'center' });
      return false;
    }

    return true;
  },
};
