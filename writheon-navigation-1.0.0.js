/* Writheon navigation guard — ensures every visible sidebar destination opens.
   This is deliberately independent of the legacy inline handlers: one broken handler
   must never leave the workspace trapped on the dashboard. */
(function () {
  'use strict';
  const pageId = page => 'page-' + String(page || '').trim();
  function activatePage(page) {
    const target = document.getElementById(pageId(page));
    if (!target) {
      const status = document.getElementById('saveStatus');
      if (status) status.textContent = 'This workspace page is unavailable: ' + page;
      return false;
    }

    // Reveal the requested destination first. Rendering/persistence errors must not
    // prevent the user from leaving the page they are currently viewing.
    document.querySelectorAll('main section[id^="page-"]').forEach(section => {
      section.classList.toggle('hidden', section !== target);
    });
    target.classList.remove('hidden');
    document.querySelectorAll('nav button[data-page]').forEach(button => {
      button.classList.toggle('active', button.dataset.page === page);
      if (button.dataset.page === page) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    try { localStorage.setItem('writheon_navigation_page', page); } catch (_) {}

    // Preserve the existing page-specific data loading and persistence contract.
    // The visible page remains open even if one of these legacy routines throws.
    let legacySucceeded = false;
    try {
      // Book Director is a workflow entry point, not a plain page route:
      // openDirector creates the first project when none exists.
      if (page === 'director' && typeof window.openDirector === 'function') {
        window.openDirector();
        legacySucceeded = true;
      } else if (typeof window.showPage === 'function') {
        window.showPage(page);
        legacySucceeded = true;
      }
    } catch (error) {
      console.error('[Writheon navigation] page initializer failed:', page, error);
    }

    // Reassert the requested destination after the legacy routine. This also
    // protects against stale route state or an initializer hiding the wrong panel.
    document.querySelectorAll('main section[id^="page-"]').forEach(section => {
      section.classList.toggle('hidden', section !== target);
    });
    target.classList.remove('hidden');
    document.querySelectorAll('nav button[data-page]').forEach(button => {
      button.classList.toggle('active', button.dataset.page === page);
      if (button.dataset.page === page) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });

    // Run the destination's renderer independently when available. These are
    // intentionally guarded so one missing feature cannot break navigation.
    const renderers = {
      dashboard: 'renderWorkflowBoard',
      projects: 'renderProjects',
      research: 'renderSources',
      parts: 'renderBookParts',
      design: 'loadDesignBrief',
      cover: 'loadCoverSettings',
      voice: 'loadVoicePreference',
      settings: 'loadSettings',
      promptStudio: 'renderPromptStudio',
      export: 'loadPrinterProfile',
      director: 'fillWizard'
    };
    const renderer = renderers[page];
    if (!legacySucceeded && renderer && typeof window[renderer] === 'function') {
      try { window[renderer](); }
      catch (error) { console.error('[Writheon navigation] renderer failed:', page, error); }
    }
    try {
      const banner = document.getElementById('noProjectBanner');
      if (banner) banner.classList.toggle('hidden',
        !!(typeof window.project === 'function' && window.project()) ||
        ['home', 'projects', 'dashboard', 'settings'].includes(page));
    } catch (_) {}
    return true;
  }

  // Capture the navigation click before inline onclick handlers. This prevents a
  // stale/throwing handler from swallowing the user's navigation request.
  document.addEventListener('click', function (event) {
    const button = event.target && event.target.closest
      ? event.target.closest('nav button[data-page]') : null;
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    activatePage(button.dataset.page);
  }, true);

  window.writheonNavigate = activatePage;
  window.addEventListener('error', function (event) {
    const status = document.getElementById('saveStatus');
    if (status && event && event.message) status.textContent = 'Workspace error: ' + String(event.message).slice(0, 140);
  });
})();