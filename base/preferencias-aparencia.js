/* Preferências visuais locais do ANTEVÊ LAB NOVO.
   Mantém o estado isolado do aplicativo de referência e aplica o tema antes do Shell. */
(function () {
  const KEYS = {
    theme: 'anteve-lab-theme',
    accent: 'anteve-lab-accent',
    motion: 'anteve-lab-motion',
    visual: 'anteve-lab-visual-prefs-v1'
  };
  const THEMES = ['original', 'light', 'dark', 'system'];
  const ACCENTS = ['default', 'blue', 'green', 'purple'];
  const ICONS = ['standard', 'soft', 'bold'];
  const INDICATORS = ['standard', 'compact', 'comfortable'];
  const root = document.documentElement;
  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  function readItem(key) {
    try { return window.localStorage.getItem(key); }
    catch { return null; }
  }

  function writeItem(key, value) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function readVisual() {
    let raw = {};
    try {
      const parsed = JSON.parse(readItem(KEYS.visual) || '{}');
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) raw = parsed;
    } catch { /* Usa os padrões se o conteúdo local estiver inválido. */ }

    return {
      icons: ICONS.includes(raw.icons) ? raw.icons : 'standard',
      indicators: INDICATORS.includes(raw.indicators) ? raw.indicators : 'standard',
      customIcons: raw.symbols === false ? 'hide' : 'show'
    };
  }

  function read() {
    const savedTheme = readItem(KEYS.theme);
    const savedAccent = readItem(KEYS.accent);
    const preference = THEMES.includes(savedTheme) ? savedTheme : 'original';
    const accent = ACCENTS.includes(savedAccent) ? savedAccent : 'default';
    const motionOn = readItem(KEYS.motion) !== 'off';
    const resolvedTheme = preference === 'system'
      ? (media && media.matches ? 'dark' : 'light')
      : preference;

    return { preference, resolvedTheme, accent, motionOn, visual: readVisual() };
  }

  function apply(notify) {
    const state = read();
    root.dataset.theme = state.resolvedTheme;

    if (state.accent === 'default') delete root.dataset.accent;
    else root.dataset.accent = state.accent;

    if (state.motionOn) delete root.dataset.motion;
    else root.dataset.motion = 'off';

    if (state.visual.icons === 'standard') delete root.dataset.v12Icons;
    else root.dataset.v12Icons = state.visual.icons;

    if (state.visual.indicators === 'standard') delete root.dataset.v12Indicators;
    else root.dataset.v12Indicators = state.visual.indicators;

    if (state.visual.customIcons === 'show') delete root.dataset.v12Symbols;
    else root.dataset.v12Symbols = 'hide';

    const colors = {
      original: '#222427',
      dark: '#0e0f13',
      light: '#f4f4f6'
    };
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', colors[state.resolvedTheme] || colors.original);

    if (notify) window.dispatchEvent(new Event('anteve-lab-appearance-changed'));
    return state;
  }

  function setTheme(value) {
    if (!THEMES.includes(value)) return read();
    writeItem(KEYS.theme, value);
    return apply(true);
  }

  function setAccent(value) {
    if (!ACCENTS.includes(value)) return read();
    writeItem(KEYS.accent, value === 'default' ? null : value);
    return apply(true);
  }

  function setMotion(enabled) {
    writeItem(KEYS.motion, enabled ? 'on' : 'off');
    return apply(true);
  }

  function setVisual(partial) {
    const current = readVisual();
    const next = {
      icons: ICONS.includes(partial.icons) ? partial.icons : current.icons,
      indicators: INDICATORS.includes(partial.indicators) ? partial.indicators : current.indicators,
      customIcons: partial.customIcons === 'hide' || partial.customIcons === 'show'
        ? partial.customIcons
        : current.customIcons
    };
    writeItem(KEYS.visual, JSON.stringify({
      icons: next.icons,
      indicators: next.indicators,
      symbols: next.customIcons !== 'hide'
    }));
    return apply(true);
  }

  function restoreDefaults() {
    writeItem(KEYS.theme, 'original');
    writeItem(KEYS.accent, null);
    writeItem(KEYS.motion, 'on');
    writeItem(KEYS.visual, JSON.stringify({
      icons: 'standard',
      indicators: 'standard',
      symbols: true
    }));
    return apply(true);
  }

  window.AparenciaPreferences = {
    read,
    setTheme,
    setAccent,
    setMotion,
    setVisual,
    restoreDefaults
  };

  window.addEventListener('storage', event => {
    if (event.key === null || Object.values(KEYS).includes(event.key)) apply(true);
  });

  if (media) {
    const onMediaChange = () => {
      if (read().preference === 'system') apply(true);
    };
    if (typeof media.addEventListener === 'function') media.addEventListener('change', onMediaChange);
    else if (typeof media.addListener === 'function') media.addListener(onMediaChange);
  }

  apply(false);
})();
