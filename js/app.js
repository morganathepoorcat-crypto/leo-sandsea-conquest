// LEO-SSC App Module
// Contains: Onboarding overlay, tab management, language toggle
// Contains: Onboarding overlay, tab management, language toggle

window.setLanguage = function(lang) {
  document.documentElement.setAttribute('data-lang', lang);
  
  // Update all dictionary strings
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (I18N[lang] && I18N[lang][key]) {
      el.innerHTML = I18N[lang][key];
    }
  });

  // Update active toggle buttons
  document.querySelectorAll('[data-set-lang]').forEach(b => {
    if (b.dataset.setLang === lang) b.classList.add('active');
    else b.classList.remove('active');
  });
};

// Initial language setup
window.addEventListener('DOMContentLoaded', () => {
  const defaultLang = document.documentElement.getAttribute('data-lang') || 'en';
  window.setLanguage(defaultLang);
});
(function setupOnboarding() {
  const backdrop = document.getElementById('onboardBackdrop');
  const dismiss = document.getElementById('onboardDismiss');
  // Show once per page load (in-memory only — no localStorage per Claude.ai restrictions)
  let shownThisLoad = false;
  function maybeShow() {
    if (shownThisLoad) return;
    // Only show when Battlefield tab becomes active
    const mapPanel = document.querySelector('.panel[data-panel="map"]');
    if (mapPanel && mapPanel.classList.contains('active')) {
      backdrop.classList.add('show');
      shownThisLoad = true;
    }
  }
  // Show immediately if Battlefield is the default active tab
  setTimeout(maybeShow, 300);
  // Also show when user navigates to Battlefield
  document.querySelectorAll('.tab-btn[data-tab="map"]').forEach(btn => {
    btn.addEventListener('click', () => setTimeout(maybeShow, 100));
  });
  dismiss.addEventListener('click', () => backdrop.classList.remove('show'));
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.classList.remove('show');
  });
})();

// === SQUAD CARDS WITH MINI MAPS ===