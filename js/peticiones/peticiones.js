document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  const btn = document.getElementById('submit-button');
  const box = document.getElementById('form-alert');
  const iframe = document.getElementById('hidden_iframe');

  if (!form || !btn || !iframe) return;

  const COOLDOWN_MS = 60000;
  let submitted = false;
  let cooldownTimer = null;

  const now = () => Date.now();
  const getCooldownUntil = () => parseInt(localStorage.getItem('contactCooldownUntil') || '0', 10);
  const setCooldownUntil = (ts) => localStorage.setItem('contactCooldownUntil', String(ts));
  const clearCooldownUntil = () => localStorage.removeItem('contactCooldownUntil');

  function showMessage(type, text, autoHideMs) {
    if (!box) return;
    box.className = `mt-2 alert alert-${type}`;
    box.textContent = text;
    box.style.display = 'block';

    if (autoHideMs) {
      setTimeout(() => {
        box.style.display = 'none';
      }, autoHideMs);
    }
  }

  function stopCooldown() {
    clearInterval(cooldownTimer);
    clearCooldownUntil();
    btn.disabled = false;
    btn.textContent = btn.dataset.defaultText || 'Enviar Petición';
  }

  function applyCooldown() {
    const until = getCooldownUntil();

    if (until > now()) {
      btn.disabled = true;
      btn.dataset.defaultText = btn.dataset.defaultText || btn.textContent;

      function tick() {
        const remaining = Math.max(0, until - now());
        const secs = Math.ceil(remaining / 1000);
        btn.textContent = `Espera ${secs}s`;
        if (remaining <= 0) {
          stopCooldown();
        }
      }

      tick();
      clearInterval(cooldownTimer);
      cooldownTimer = setInterval(tick, 1000);
    } else {
      stopCooldown();
    }
  }

  function startCooldown(ms) {
    const until = now() + ms;
    setCooldownUntil(until);
    applyCooldown();
  }

  applyCooldown();

  form.addEventListener('submit', (e) => {
    if (getCooldownUntil() > now()) {
      e.preventDefault();
      const secs = Math.ceil((getCooldownUntil() - now()) / 1000);
      showMessage('warning', `Por favor espera ${secs}s antes de enviar otra petición.`, 5000);
      return;
    }

    const formData = new FormData(form);
    const fullName = (formData.get('name') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();
    const honeypot = (formData.get('website') || '').toString().trim();

    if (honeypot) {
      e.preventDefault();
      return;
    }

    if (!fullName || !message) {
      e.preventDefault();
      showMessage('warning', 'Completa tu nombre y tu petición para continuar.', 5000);
      return;
    }

    submitted = true;
    btn.disabled = true;
    btn.dataset.defaultText = btn.dataset.defaultText || btn.textContent;
    btn.textContent = 'Enviando...';

    if (box) {
      box.style.display = 'none';
      box.className = 'mt-2';
      box.textContent = '';
    }
  });

  iframe.addEventListener('load', () => {
    if (!submitted) return;
    submitted = false;

    form.reset();
    showMessage('success', 'Hemos recibido tu petición y la atenderemos. ¡Dios te bendiga!', 5000);
    btn.textContent = btn.dataset.defaultText || 'Enviar Petición';
    btn.disabled = false;
    startCooldown(COOLDOWN_MS);
  });
});
