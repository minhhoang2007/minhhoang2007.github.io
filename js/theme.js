(() => {
  const root = document.documentElement;
  let theme;
  try { theme = localStorage.getItem('theme'); } catch {}
  root.dataset.theme = theme === 'dark' ? 'dark' : 'light';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.dataset.motion = 'pending';
  setTimeout(() => { if (root.dataset.motion === 'pending') delete root.dataset.motion; }, 2500);
})();
