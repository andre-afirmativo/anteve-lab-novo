/* Componentes visuais compartilhados das telas reconstruídas. */
(function () {
  const paths = {
    wallet:'<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H20v14H5.5A2.5 2.5 0 0 1 3 16.5z"/><path d="M3 8h17M15 12h5M17 12v.01"/>',
    cards:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    calendar:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 9h18M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01"/>',
    piggy:'<path d="M19 10.5a7 7 0 0 0-6.5-4.5H9a7 7 0 0 0-6 10.6L2 20l4-1.5A7 7 0 0 0 9 19h4a7 7 0 0 0 7-7v-1.5z"/><path d="M8 6V4h5l2 2M17 10h.01M10 14h3"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4"/>',
    coins:'<circle cx="8" cy="8" r="5"/><path d="M8 5v6M6 7h4M15 5a5 5 0 0 1 0 10M13 19a5 5 0 0 0 8-4"/>',
    calculator:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2"/>',
    percent:'<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="m19 5-14 14"/>',
    chart:'<path d="M4 20V4M4 20h17"/><path d="m7 15 4-4 3 2 6-7"/>',
    file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    note:'<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    cart:'<path d="M3 4h2l2.2 11h10.9l2-8H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    trash:'<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    minus:'<path d="M5 12h14"/>',
    edit:'<path d="m4 16-.8 4.8L8 20l11-11-4-4zM13.5 6.5l4 4"/>',
    arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron:'<path d="m9 18 6-6-6-6"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    download:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
    down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    flag:'<path d="M5 21V4M5 4c6-4 8 4 14 0v11c-6 4-8-4-14 0"/>',
    archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    unlock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-1.8"/>'
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function icon(name, options = {}) {
    const size = Number(options.size) || 20;
    const body = paths[name] || '<circle cx="12" cy="12" r="8"/>';
    return '<svg class="ui-icon ' + escape(options.className || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  function button(label, options = {}) {
    const variant = options.variant || 'primary';
    const action = options.action ? ' data-action="' + escape(options.action) + '"' : '';
    const disabled = options.disabled ? ' disabled' : '';
    const aria = options.ariaLabel ? ' aria-label="' + escape(options.ariaLabel) + '"' : '';
    const type = options.type || 'button';
    const glyph = options.icon ? icon(options.icon, {size: options.iconSize || 18}) : '';
    return '<button type="' + escape(type) + '" class="ui-button ui-button--' + escape(variant) + ' ' + escape(options.className || '') + '"' + action + disabled + aria + '>' + glyph + '<span>' + escape(label) + '</span></button>';
  }
  function money(value) {
    return new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'}).format(Number(value || 0));
  }
  function progress(value, total, tone = 'primary') {
    const pct = total > 0 ? Math.max(0, Math.min(100, Number(value) / Number(total) * 100)) : 0;
    return '<div class="ui-progress" data-tone="' + escape(tone) + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><span style="width:' + pct.toFixed(2) + '%"></span></div>';
  }
  function attributes(options = {}) {
    return Object.entries(options).filter(([key,value]) => value !== undefined && value !== null && value !== false && !['value','label','options'].includes(key)).map(([key,value]) => { const attr = key === 'ariaLabel' ? 'aria-label' : key; return value === true ? ' ' + escape(attr) : ' ' + escape(attr) + '="' + escape(value) + '"'; }).join('');
  }
  function select(label, name, options = [], selectedValue = '', attrs = {}) {
    const list = options.map(option => {
      const value = typeof option === 'object' ? option.value : option;
      const text = typeof option === 'object' ? option.label : option;
      return '<option value="' + escape(value) + '"' + (String(value) === String(selectedValue) ? ' selected' : '') + '>' + escape(text) + '</option>';
    }).join('');
    return '<label class="ui-field"><span>' + escape(label) + '</span><select name="' + escape(name) + '"' + attributes(attrs) + '>' + list + '</select></label>';
  }
  function textarea(label, name, options = {}) {
    const rows = Number(options.rows) || 4;
    return '<label class="ui-field"><span>' + escape(label) + '</span><textarea name="' + escape(name) + '" rows="' + rows + '"' + (options.placeholder ? ' placeholder="' + escape(options.placeholder) + '"' : '') + (options.required ? ' required' : '') + (options.maxLength ? ' maxlength="' + Number(options.maxLength) + '"' : '') + (options.ariaLabel ? ' aria-label="' + escape(options.ariaLabel) + '"' : '') + '>' + escape(options.value || '') + '</textarea></label>';
  }
  function checkbox(label, name, checked = false, options = {}) {
    return '<label class="ui-check-row"><span>' + escape(label) + '</span><input type="checkbox" name="' + escape(name) + '"' + (checked ? ' checked' : '') + (options.disabled ? ' disabled' : '') + (options.value ? ' value="' + escape(options.value) + '"' : '') + '></label>';
  }
  function range(label, name, options = {}) {
    return '<label class="ui-field ui-range-field"><span>' + escape(label) + '</span><input type="range" name="' + escape(name) + '" min="' + escape(options.min ?? 0) + '" max="' + escape(options.max ?? 100) + '" step="' + escape(options.step ?? 1) + '" value="' + escape(options.value ?? 0) + '"' + (options.disabled ? ' disabled' : '') + (options.ariaLabel ? ' aria-label="' + escape(options.ariaLabel) + '"' : '') + (options.dataAttribute ? ' ' + escape(options.dataAttribute) : '') + '></label>';
  }
  function field(label, name, options = {}) {
    const type = options.type || 'text';
    const value = options.value == null ? '' : ' value="' + escape(options.value) + '"';
    const placeholder = options.placeholder ? ' placeholder="' + escape(options.placeholder) + '"' : '';
    const required = options.required ? ' required' : '';
    const min = options.min != null ? ' min="' + escape(options.min) + '"' : '';
    const max = options.max != null ? ' max="' + escape(options.max) + '"' : '';
    const step = options.step != null ? ' step="' + escape(options.step) + '"' : '';
    return '<label class="ui-field"><span>' + escape(label) + '</span><input name="' + escape(name) + '" type="' + escape(type) + '"' + value + placeholder + required + min + max + step + (options.disabled ? ' disabled' : '') + (options.ariaLabel ? ' aria-label="' + escape(options.ariaLabel) + '"' : '') + (options.maxLength ? ' maxlength="' + Number(options.maxLength) + '"' : '') + (options.inputMode ? ' inputmode="' + escape(options.inputMode) + '"' : '') + '></label>';
  }
  window.AnteveUI = { icon, button, money, progress, field, select, textarea, checkbox, range, escape };
})();