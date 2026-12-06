// Play on a fresh entry or reload, keeping in-app links and history navigation quick.
(() => {
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  if (location.hash || navigation === 'back_forward') return;
  if (navigation !== 'reload' && document.referrer && new URL(document.referrer).origin === location.origin) return;

  const quotes = [
    'A little practice today gives tomorrow a place to start.',
    'Look at what changed. That’s where the learning begins.',
    'Give yourself room to try another way.'
  ];
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.className = 'quote-opening';
  dialog.setAttribute('aria-labelledby', 'opening-quote');
  dialog.innerHTML = '<div class="quote-content"><div class="quote-brand"><img src="./icon.svg" alt="">Gradefold</div><blockquote id="opening-quote"></blockquote><button type="button">Enter dashboard</button></div>';
  dialog.querySelector('blockquote').textContent = quotes[Math.floor(Math.random() * quotes.length)];
  document.body.append(dialog);
  dialog.showModal();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = setTimeout(dismiss, 2400);
  let closing = false;
  function dismiss() {
    if (closing) return;
    closing = true;
    clearTimeout(timer);
    dialog.classList.add('leaving');
    setTimeout(() => { dialog.close(); dialog.remove(); }, reduced ? 0 : 520);
  }
  dialog.querySelector('button').onclick = dismiss;
  dialog.oncancel = event => { event.preventDefault(); dismiss(); };
})();
