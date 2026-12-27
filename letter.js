(() => {
  const form = document.querySelector('.letter form');
  const input = form.querySelector('input');
  const submit = form.querySelector('[type="submit"]');
  const compose = form.querySelector('.compose');
  const result = form.querySelector('.result');
  const error = form.querySelector('.error');
  const reset = result.querySelector('button');
  const label = submit.firstChild;
  const ready = label.textContent;
  let sending;

  // A Pages preview can link to the real signup, but cannot collect addresses.
  if (!['secondactlabs.com', 'localhost', '127.0.0.1'].includes(location.hostname)) {
    compose.hidden = true;
    const link = document.createElement('a');
    link.href = 'https://secondactlabs.com/#letters';
    link.textContent = 'Sign up at secondactlabs.com ↗';
    form.querySelector('.disclosure').replaceChildren(link);
    return;
  }

  function busy(state) {
    input.readOnly = state;
    submit.disabled = state;
    form.setAttribute('aria-busy', String(state));
    label.textContent = state ? 'Saving… ' : ready;
  }

  function clearError() {
    error.textContent = '';
    input.removeAttribute('aria-invalid');
  }

  function invalid() {
    input.setAttribute('aria-invalid', 'true');
    error.textContent = input.validity.valueMissing
      ? 'Enter your email address.'
      : 'Try an address like you@example.com.';
    input.focus();
  }

  input.addEventListener('input', clearError);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    clearError();
    if (!input.validity.valid || !input.value.split('@').pop().includes('.')) {
      invalid();
      return;
    }

    const controller = new AbortController();
    sending = controller;
    busy(true);
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: input.value.trim() }),
        mode: 'same-origin',
        credentials: 'omit',
        redirect: 'error',
        signal: controller.signal
      });
      if (response.status === 400) {
        busy(false);
        invalid();
        return;
      }
      if (!response.ok || (await response.json()).ok !== true) throw new Error();
      if (sending !== controller) return;
      form.reset();
      compose.hidden = true;
      result.hidden = false;
      result.querySelector('p').focus();
    } catch {
      if (sending === controller) {
        error.textContent = 'I couldn’t confirm your signup. Please try again.';
      }
    } finally {
      clearTimeout(timer);
      if (sending === controller) {
        sending = null;
        busy(false);
      }
    }
  });

  function resetForm() {
    sending?.abort();
    sending = null;
    busy(false);
    form.reset();
    clearError();
    result.hidden = true;
    compose.hidden = false;
  }

  reset.addEventListener('click', () => {
    resetForm();
    input.focus();
  });
  window.addEventListener('pagehide', resetForm);
  input.disabled = false;
  busy(false);
})();
