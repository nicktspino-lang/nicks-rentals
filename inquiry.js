// Builds a ready-to-send email to Nick's Rentals from an inquiry form.
document.querySelectorAll('form[data-subject]').forEach(form => {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const lines = [...form.querySelectorAll('label')].map(label => {
      const field = label.querySelector('input, select, textarea');
      return label.firstChild.textContent.trim() + ': ' + (field.value.trim() || 'Not provided');
    });
    window.location.href = 'mailto:nicksrentals716@gmail.com?subject=' + encodeURIComponent(form.dataset.subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));
  });
});
