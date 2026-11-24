// Applies the stored or system theme before the first paint, so there is no flash. Mirrors themeUtils.ts: keep
// the key in step with THEME_STORAGE_KEY there.
// Loaded as a blocking classic script from index.html (not inline, so the CSP needs no 'unsafe-inline').
(function () {
  try {
    // The old key until main.tsx has moved it (moveOldStorageKeys), so the first visit after the rename keeps the theme.
    var stored = localStorage.getItem('collectionhub.theme') || localStorage.getItem('funkos.theme');
    var system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    var theme = stored === 'light' || stored === 'dark' ? stored : system;
    document.documentElement.classList.add(theme);
  } catch {
    /* storage blocked: the provider decides after mount */
  }
})();
