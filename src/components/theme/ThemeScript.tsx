/**
 * Injected inline so the html.dark class is set before the first paint —
 * eliminates the light-mode flash for users who prefer or have chosen dark.
 */
export function ThemeScript() {
  const code = `
(function () {
  try {
    var stored = localStorage.getItem('loop.theme');
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored === 'light' || stored === 'dark' ? stored : (systemDark ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
