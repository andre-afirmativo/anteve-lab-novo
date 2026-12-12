const THEMES = [
  { id: 'original', name: 'Original', dots: ['#222427', '#ffd24a'] },
  { id: 'light', name: 'Claro', dots: ['#ffffff', '#252832'] },
  { id: 'dark', name: 'Escuro', dots: ['#1c1e25', '#e9eaf0'] },
  { id: 'system', name: 'Sistema', dots: ['#666b76', '#d7d9e0'] }
];

const SELECTS = {
  accent: {
    title: 'Cor de destaque',
    options: [
      { id: 'default', name: 'Padrão do tema' },
      { id: 'blue', name: 'Azul' },
      { id: 'green', name: 'Verde' },
      { id: 'purple', name: 'Roxo' }
    ]
  },
  icons: {
    title: 'Estilo dos ícones',
    options: [
      { id: 'standard', name: 'Original' },
      { id: 'soft', name: 'Fino e leve' },
      { id: 'bold', name: 'Marcante' }
    ]
  },
  indicators: {
    title: 'Apresentação dos indicadores',
    options: [
      { id: 'standard', name: 'Padrão' },
      { id: 'compact', name: 'Compacta' },
      { id: 'comfortable', name: 'Ampla (destaque)' }
    ]
  },
  customIcons: {
    title: 'Ícones personalizados',
    options: [
      { id: 'show', name: 'Exibir' },
      { id: 'hide', name: 'Ocultar' }
    ]
  }
};

function selectMarkup(key, selected) {
  const definition = SELECTS[key];
  const value = key === 'accent' ? selected.accent : selected.visual[key];
  const current = definition.options.find(option => option.id === value) || definition.options[0];
  const options = definition.options.map(option => `
    <button type="button" class="anteve-select-option" role="option"
      data-select-option="${option.id}" aria-selected="${option.id === value}"
      aria-pressed="${option.id === value}">
      <span class="anteve-select-option-icon" aria-hidden="true">${option.id === value ? '✓' : '○'}</span>
      <span>${option.name}</span>
    </button>`).join('');

  return `
    <div class="anteve-flat-field" data-select-field="${key}">
      <span>${definition.title}</span>
      <button type="button" class="anteve-select-trigger"
        data-open-select="${key}" aria-label="${definition.title}"
        aria-haspopup="dialog" aria-expanded="false">
        <span data-select-value>${current.name}</span>
        <span class="anteve-select-chevron" aria-hidden="true">⌄</span>
      </button>
      <dialog class="anteve-select-dialog" data-select-dialog="${key}"
        aria-label="${definition.title}">
        <div class="anteve-select-dialog-head">
          <h2>${definition.title}</h2>
          <button type="button" class="anteve-select-close" data-close-select
            aria-label="Fechar opções">×</button>
        </div>
        <div class="anteve-select-options" role="listbox" aria-label="${definition.title}">
          ${options}
        </div>
      </dialog>
    </div>`;
}

export function montar({ container }) {
  const preferences = window.AparenciaPreferences;
  if (!preferences) throw new Error('Preferências de aparência não foram inicializadas.');

  const pagina = document.createElement('section');
  pagina.className = 'pagina anteve-module anteve-flat-screen aparencia-screen';
  pagina.setAttribute('aria-labelledby', 'aparencia-titulo');

  pagina.innerHTML = `
    <header class="pagina__cabecalho">
      <h1 class="pagina__titulo" id="aparencia-titulo">Aparência</h1>
    </header>

    <section class="anteve-flat-section" aria-labelledby="aparencia-tema">
      <h2 class="anteve-section-label" id="aparencia-tema">Tema</h2>
      <div class="anteve-flat-select-list" role="group" aria-label="Tema do aplicativo">
        ${THEMES.map(({ id, name, dots }) => `
          <button type="button" class="anteve-flat-choice"
            data-theme-option="${id}" aria-pressed="false">
            <span class="anteve-theme-dots" aria-hidden="true">
              <i style="background:${dots[0]}"></i>
              <i style="background:${dots[1]}"></i>
            </span>
            <span class="anteve-choice-copy"><strong>${name}</strong></span>
            <span class="anteve-choice-check" aria-hidden="true"></span>
          </button>`).join('')}
      </div>
    </section>

    <section class="anteve-flat-section" aria-labelledby="aparencia-preferencias">
      <h2 class="anteve-section-label" id="aparencia-preferencias">Preferências visuais</h2>

      <label class="anteve-setting-switch">
        <span class="anteve-setting-icon" aria-hidden="true">✦</span>
        <span class="anteve-setting-copy">
          <strong>Animações e efeitos visuais</strong>
          <small>Movimento nos números, barras, gráfico e na abertura dos atalhos de lançamento.</small>
        </span>
        <input type="checkbox" data-motion-toggle aria-label="Animações e efeitos visuais">
      </label>

      <div class="anteve-visual-preview">
        <div class="anteve-visual-preview-head">
          <span class="anteve-setting-icon" aria-hidden="true">✦</span>
          <span class="anteve-setting-copy">
            <strong>Prévia do visual</strong>
            <small>Veja na hora cor, ícones e tamanho dos números</small>
          </span>
          <span class="anteve-preview-pill">Destaque</span>
        </div>
        <div class="anteve-visual-preview-grid" data-preview-indicators="standard">
          <div>
            <small><span data-custom-symbol>💰 </span>Saldo</small>
            <strong>R$ 1.250,00</strong>
          </div>
          <div>
            <small><span data-custom-symbol>🛒 </span>Diários</small>
            <strong>R$ 85,00</strong>
          </div>
          <div>
            <small><span data-custom-symbol>🐷 </span>Economia</small>
            <strong>R$ 400,00</strong>
          </div>
        </div>
      </div>

      <div class="anteve-flat-form">
        ${selectMarkup('accent', preferences.read())}
        ${selectMarkup('icons', preferences.read())}
        ${selectMarkup('indicators', preferences.read())}
        ${selectMarkup('customIcons', preferences.read())}
      </div>

      <button type="button" class="anteve-centered-action" data-restore-defaults>
        Restaurar padrão visual
      </button>
      <p class="anteve-status-notice" role="status" aria-live="polite" hidden></p>
    </section>
  `;

  container.replaceChildren(pagina);

  let noticeTimer = 0;
  const notice = pagina.querySelector('.anteve-status-notice');

  function showNotice(message) {
    window.clearTimeout(noticeTimer);
    notice.textContent = message;
    notice.hidden = !message;
    if (message) {
      noticeTimer = window.setTimeout(() => {
        notice.hidden = true;
        notice.textContent = '';
      }, 5000);
    }
  }

  function renderState() {
    const state = preferences.read();

    pagina.querySelectorAll('[data-theme-option]').forEach(button => {
      const selected = button.dataset.themeOption === state.preference;
      button.setAttribute('aria-pressed', String(selected));
      button.querySelector('.anteve-choice-check').textContent = selected ? '✓' : '';
    });

    const motion = pagina.querySelector('[data-motion-toggle]');
    motion.checked = state.motionOn;

    const preview = pagina.querySelector('[data-preview-indicators]');
    preview.dataset.previewIndicators = state.visual.indicators;

    const selectedValues = {
      accent: state.accent,
      icons: state.visual.icons,
      indicators: state.visual.indicators,
      customIcons: state.visual.customIcons
    };

    Object.entries(selectedValues).forEach(([key, value]) => {
      const field = pagina.querySelector('[data-select-field="' + key + '"]');
      const option = SELECTS[key].options.find(item => item.id === value) || SELECTS[key].options[0];
      field.querySelector('[data-select-value]').textContent = option.name;
      field.querySelectorAll('[data-select-option]').forEach(button => {
        const selected = button.dataset.selectOption === value;
        button.setAttribute('aria-selected', String(selected));
        button.setAttribute('aria-pressed', String(selected));
        button.querySelector('.anteve-select-option-icon').textContent = selected ? '✓' : '○';
      });
    });
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
    const key = dialog?.dataset.selectDialog;
    if (key) pagina.querySelector('[data-open-select="' + key + '"]')?.setAttribute('aria-expanded', 'false');
  }

  pagina.addEventListener('click', event => {
    const themeButton = event.target.closest('[data-theme-option]');
    if (themeButton) {
      preferences.setTheme(themeButton.dataset.themeOption);
      return;
    }

    const openButton = event.target.closest('[data-open-select]');
    if (openButton) {
      const key = openButton.dataset.openSelect;
      const dialog = pagina.querySelector('[data-select-dialog="' + key + '"]');
      if (dialog && !dialog.open) {
        openButton.setAttribute('aria-expanded', 'true');
        dialog.showModal();
      }
      return;
    }

    const closeButton = event.target.closest('[data-close-select]');
    if (closeButton) {
      closeDialog(closeButton.closest('dialog'));
      return;
    }

    const optionButton = event.target.closest('[data-select-option]');
    if (optionButton) {
      const dialog = optionButton.closest('dialog');
      const key = dialog?.dataset.selectDialog;
      const value = optionButton.dataset.selectOption;
      if (key === 'accent') preferences.setAccent(value);
      else if (key === 'icons' || key === 'indicators' || key === 'customIcons') {
        preferences.setVisual({ [key]: value });
      }
      closeDialog(dialog);
      return;
    }

    if (event.target.matches('[data-restore-defaults]')) {
      preferences.restoreDefaults();
      showNotice('Padrão visual restaurado.');
    }
  });

  pagina.addEventListener('change', event => {
    if (event.target.matches('[data-motion-toggle]')) {
      preferences.setMotion(event.target.checked);
    }
  });

  pagina.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      const key = dialog.dataset.selectDialog;
      pagina.querySelector('[data-open-select="' + key + '"]')?.setAttribute('aria-expanded', 'false');
    });
  });

  const onPreferencesChanged = () => renderState();
  window.addEventListener('anteve-lab-appearance-changed', onPreferencesChanged);
  renderState();

  return () => {
    window.removeEventListener('anteve-lab-appearance-changed', onPreferencesChanged);
    window.clearTimeout(noticeTimer);
    pagina.querySelectorAll('dialog').forEach(dialog => {
      if (dialog.open) dialog.close();
    });
  };
}
