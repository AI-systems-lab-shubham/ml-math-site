// The site header's markup, in one place. Used by assets/js/shell.mjs (a page that ships no header), tools/page-chrome.mjs
// (which writes it into every page) and tools/split-modules.mjs. Pure text, no DOM, so Node can import it.
// `root` is the way to the site root, ending in "/" ("" on the home page). `terms` adds "Highlight all terms" (concept pages only).

/** What goes inside <header id="site-header">. */
export const headerInner = ({ root = "", terms = false } = {}) => `  <button class="button-secondary button-small outline-toggle" type="button" data-nav-toggle aria-controls="site-nav" aria-expanded="false" aria-label="Show outline"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h10M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="outline-toggle-text">Outline</span></button>
  <a class="brand" translate="no" href="${root}index.html">ML Math</a>
  <div class="topbar-actions">
    <a class="topbar-progress" href="${root}index.html#syllabus" data-course-progress aria-label="– of – complete, course progress"><svg class="ring" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="var(--rule)" stroke-width="3"/></svg><span class="topbar-progress-text">– of – complete</span></a>${terms ? `
      <button class="button-secondary button-small" type="button" data-highlight-toggle aria-label="Highlight all terms" aria-pressed="false"><span class="long">Highlight all terms</span><span class="short">Terms</span></button>` : ""}
    <button class="button-secondary button-small theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme" title="Switch to dark theme"><svg class="icon-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><svg class="icon-sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg></button>
  </div>
`;

/** The whole header element. */
export const headerHtml = (opts) => `<header class="topbar" id="site-header">
${headerInner(opts)}</header>`;
