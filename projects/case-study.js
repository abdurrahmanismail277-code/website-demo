(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const title = document.querySelector('.case-title');
  const steps = [...document.querySelectorAll('.case-step')];
  const railLinks = [...document.querySelectorAll('.case-rail a')];
  const chips = document.querySelectorAll('.case-chips');
  const codeBlocks = document.querySelectorAll('.case-code');
  let ready = false;

  function show(element) { element.classList.add('is-visible'); }
  if (!reduce.matches) {
    document.documentElement.classList.add('case-ready');
    ready = true;
    if ('IntersectionObserver' in window) {
      const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { show(entry.target); reveal.unobserve(entry.target); }
      }), { threshold: 0.18 });
      [title, ...steps, ...chips, ...codeBlocks].filter(Boolean).forEach(el => reveal.observe(el));
    } else [title, ...steps, ...chips, ...codeBlocks].filter(Boolean).forEach(show);
  } else [title, ...steps, ...chips, ...codeBlocks].filter(Boolean).forEach(show);

  const lead = document.querySelector('.case-lead');
  if (lead) {
    const sentences = lead.textContent.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [lead.textContent];
    lead.replaceChildren(...sentences.map((sentence, index) => {
      const span = document.createElement('span'); span.className = 'sentence'; span.textContent = sentence + (index < sentences.length - 1 ? ' ' : '');
      return span;
    }));
  }

  const rail = document.querySelector('.case-rail');
  const progress = document.querySelector('.case-progress');
  let ticking = false;
  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) document.documentElement.style.setProperty('--read-progress', max > 0 ? String(scrollY / max) : '0');
    if (lead && !reduce.matches) {
      const rect = lead.getBoundingClientRect(), focus = innerHeight * 0.48;
      const active = Math.max(0, Math.min(lead.querySelectorAll('.sentence').length - 1, Math.floor(((focus - rect.top) / Math.max(rect.height, 1)) * lead.querySelectorAll('.sentence').length)));
      lead.querySelectorAll('.sentence').forEach((sentence, index) => sentence.style.opacity = index === active ? '1' : index < active ? '.7' : '.3');
    }
    if (rail && steps.length) {
      const focus = innerHeight * 0.5;
      let active = 0;
      steps.forEach((step, index) => { if (step.getBoundingClientRect().top <= focus) active = index; });
      railLinks.forEach((link, index) => link.classList.toggle('is-active', index === active));
      const first = steps[0].getBoundingClientRect().top, last = steps[steps.length - 1].getBoundingClientRect().bottom;
      const amount = Math.max(0, Math.min(1, (focus - first) / Math.max(1, last - first)));
      rail.style.setProperty('--rail-progress', amount);
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update); update();

  document.querySelectorAll('.case-copy').forEach(button => button.addEventListener('click', async () => {
    const code = button.closest('.case-code').querySelector('code');
    const plain = [...code.querySelectorAll('.code-line')].map(line => line.textContent).join('\n');
    try {
      await navigator.clipboard.writeText(plain); button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy'; }, 1500);
    } catch { button.textContent = 'Copy failed'; setTimeout(() => { button.textContent = 'Copy'; }, 1500); }
  }));

  const panel = document.querySelector('#chat-panel');
  const close = document.querySelector('#chat-close');
  const widget = document.querySelector('#chat-widget');
  if (panel && close && widget) {
    let open = false;
    const setOpen = value => {
      open = value; panel.classList.toggle('is-open', value);
      panel.setAttribute('aria-hidden', String(!value));
      if (value) close.focus();
    };
    document.querySelectorAll('[data-open-contact]').forEach(link => link.addEventListener('click', event => {
      event.preventDefault(); setOpen(true);
    }));
    close.addEventListener('click', () => setOpen(false));
    document.addEventListener('pointerdown', event => { if (open && !widget.contains(event.target)) setOpen(false); });
    addEventListener('keydown', event => {
      if (open && event.key === 'Escape') { setOpen(false); }
    });
  }
})();
