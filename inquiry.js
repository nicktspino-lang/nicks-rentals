// Sends an inquiry form straight to Nick's Rentals and shows the result on the page.
const ENDPOINT = 'https://nicks-rentals-forms.nicksrentals716.workers.dev/';
document.querySelectorAll('form[data-form]').forEach(form => {
  const trap = document.createElement('input');
  trap.name = 'website';
  trap.tabIndex = -1;
  trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true');
  trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px';
  const status = document.createElement('p');
  status.className = 'form-feedback';
  status.setAttribute('role', 'status');
  form.append(trap, status);
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = [...form.querySelectorAll('label')].map(label => ({
      label: label.firstChild.textContent.trim(),
      value: label.querySelector('input, select, textarea').value,
    }));
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: form.dataset.form, website: trap.value, fields }),
      });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      status.textContent = "Request sent. We'll be in touch.";
    } catch {
      status.textContent = "That didn't send. Please call or text (716) 997-0535, or email nicksrentals716@gmail.com.";
    } finally {
      button.disabled = false;
    }
  });
});
