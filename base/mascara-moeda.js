/* ANTEVÊ — Máscara financeira global (R$) para todos os campos monetários. */
(function () {
  'use strict';
  const CURRENCY_NAMES = new Set(['valor', 'amount', 'limit', 'target', 'inicial', 'aporte', 'meta', 'atual', 'compra', 'saldo', 'preco', 'price']);
  const FMT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function isCurrencyInput(el) {
    if (!el || el.tagName !== 'INPUT') return false;
    if (el.dataset.moedaIgnorar === '1') return false;
    if (el.dataset.moeda === '1') return true;
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type !== 'number' && type !== 'text') return false;
    const name = (el.getAttribute('name') || '').toLowerCase();
    if (CURRENCY_NAMES.has(name)) return true;
    const label = el.closest('label');
    if (label && /R\$/i.test(label.textContent || '')) return true;
    return false;
  }

  function formatCents(cents) {
    if (!Number.isFinite(cents) || cents <= 0) return '';
    return FMT.format(cents / 100);
  }

  function parseInitialToCents(raw) {
    const s = String(raw || '').trim();
    if (!s) return 0;
    if (/^\d+\.\d{1,2}$/.test(s)) return Math.round(Number(s) * 100);
    if (/^\d{1,3}(\.\d{3})*,\d{2}$/.test(s) || /^\d+,\d{1,2}$/.test(s)) {
      return Math.round(Number(s.replace(/\./g, '').replace(',', '.')) * 100);
    }
    const digits = s.replace(/\D/g, '');
    return digits ? Number(digits) : 0;
  }

  function attach(el) {
    if (!isCurrencyInput(el) || el.dataset.moedaAtiva === '1') return;
    el.dataset.moedaAtiva = '1';
    if (el.getAttribute('type') === 'number') {
      el.setAttribute('type', 'text');
      el.removeAttribute('step');
      el.removeAttribute('min');
    }
    el.setAttribute('inputmode', 'numeric');
    el.setAttribute('autocomplete', 'off');
    if (!el.getAttribute('placeholder')) el.setAttribute('placeholder', '0,00');
    const cents = parseInitialToCents(el.value);
    if (cents > 0) el.value = formatCents(cents);
  }

  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('input').forEach(attach);
  }

  document.addEventListener('input', function (e) {
    const el = e.target;
    if (!el || el.tagName !== 'INPUT') return;
    if (el.dataset.moedaAtiva !== '1') {
      if (!isCurrencyInput(el)) return;
      attach(el);
    }
    const digits = String(el.value || '').replace(/\D/g, '').slice(0, 12);
    const cents = digits ? Number(digits) : 0;
    el.value = cents > 0 ? formatCents(cents) : '';
  }, true);

  document.addEventListener('submit', function (e) {
    const form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    const restored = [];
    form.querySelectorAll('input[data-moeda-ativa="1"]').forEach(function (el) {
      const visual = el.value;
      if (!visual) return;
      const cents = parseInitialToCents(visual);
      el.value = cents > 0 ? (cents / 100).toFixed(2) : '';
      restored.push([el, visual]);
    });
    if (restored.length) {
      setTimeout(function () {
        restored.forEach(function (pair) {
          if (pair[0].isConnected && pair[0].value) pair[0].value = pair[1];
        });
      }, 0);
    }
  }, true);

  function boot() {
    scan(document);
    if (typeof MutationObserver === 'function' && document.body) {
      const obs = new MutationObserver(function (records) {
        records.forEach(function (r) {
          r.addedNodes.forEach(function (n) {
            if (n.nodeType !== 1) return;
            if (n.tagName === 'INPUT') attach(n);
            else scan(n);
          });
        });
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
