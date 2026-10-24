export function initTheme() {
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('gravi-theme', next); } catch {}
  });
}

export function initMenu() {
  const nav = document.querySelector('.nav');
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn');
  btn?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(!!open));
  });
  nav?.querySelectorAll('.links a').forEach((a) => a.addEventListener('click', () => nav.classList.remove('open')));
}

export function initGallery() {
  const dlg = document.querySelector<HTMLDialogElement>('.lightbox');
  if (!dlg) return;
  const img = dlg.querySelector('img')!;
  const cap = dlg.querySelector('figcaption')!;
  document.querySelectorAll<HTMLButtonElement>('.gallery button').forEach((b) => {
    b.addEventListener('click', () => {
      const i = b.querySelector('img')!;
      img.src = i.src;
      img.alt = i.alt;
      cap.textContent = i.alt;
      dlg.showModal();
    });
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.querySelector('.close')?.addEventListener('click', () => dlg.close());
}
