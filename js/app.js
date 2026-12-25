/**
 * Türkiye Odyoloji — Ana Uygulama Yönlendirici (Router) ve Modül Koordinatörü
 */

import { audioEngine } from './audio-engine.js';
import { initHearingTest } from './modules/hearing-test.js';
import { initABRSimulator } from './modules/abr-simulator.js';
import { initAudiometerSim } from './modules/audiometer-sim.js';
import { initHearingAidSim } from './modules/hearing-aid-sim.js';
import { initAcademy, selectAcademyTab } from './modules/academy.js';

const VALID_ROUTES = [
  'home',
  'hearing-test',
  'abr-sim',
  'audiometer-sim',
  'hearing-aid-sim',
  'academy',
  'masking',
  'cases'
];

const initializedModules = new Set();

function getViewIdForRoute(route) {
  if (route === 'masking' || route === 'cases' || route === 'academy') {
    return 'view-academy';
  }
  return `view-${route}`;
}

function ensureModuleMounted(route, appApi) {
  if (route === 'hearing-test' && !initializedModules.has('hearing-test')) {
    initHearingTest(document.getElementById('view-hearing-test'), appApi);
    initializedModules.add('hearing-test');
  } else if (route === 'abr-sim' && !initializedModules.has('abr-sim')) {
    initABRSimulator(document.getElementById('view-abr-sim'), appApi);
    initializedModules.add('abr-sim');
  } else if (route === 'audiometer-sim' && !initializedModules.has('audiometer-sim')) {
    initAudiometerSim(document.getElementById('view-audiometer-sim'), appApi);
    initializedModules.add('audiometer-sim');
  } else if (route === 'hearing-aid-sim' && !initializedModules.has('hearing-aid-sim')) {
    initHearingAidSim(document.getElementById('view-hearing-aid-sim'), appApi);
    initializedModules.add('hearing-aid-sim');
  } else if ((route === 'academy' || route === 'masking' || route === 'cases') && !initializedModules.has('academy')) {
    initAcademy(document.getElementById('view-academy'), appApi);
    initializedModules.add('academy');
  }

  if (route === 'academy') {
    selectAcademyTab('curriculum');
  } else if (route === 'masking') {
    selectAcademyTab('masking');
  } else if (route === 'cases') {
    selectAcademyTab('cases');
  }
}

export function navigateTo(rawRoute, { pushHash = true } = {}) {
  const route = VALID_ROUTES.includes(rawRoute) ? rawRoute : 'home';

  // Görünüm değişirken açık kalan sürekli ton veya önizleme sesini güvenli şekilde kapat
  audioEngine.stopAll();

  const targetViewId = getViewIdForRoute(route);
  document.querySelectorAll('.app-view').forEach((sec) => {
    sec.classList.toggle('is-active', sec.id === targetViewId);
  });

  document.querySelectorAll('.main-nav .nav-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.route === route);
  });

  const appApi = { navigateTo, audioEngine };
  ensureModuleMounted(route, appApi);

  // Mobil menüyü kapat
  const mainNav = document.getElementById('primary-navigation');
  const mobileBtn = document.getElementById('mobile-nav-toggle');
  if (mainNav && mainNav.classList.contains('is-open')) {
    mainNav.classList.remove('is-open');
    if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
  }

  if (pushHash && window.location.hash !== `#${route}`) {
    history.pushState(null, '', `#${route}`);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupInstagramIntegration() {
  const STORAGE_KEY = 'turkiye_odyoloji_ig_handle';
  const saved = (localStorage.getItem(STORAGE_KEY) || 'turkiyeodyoloji').replace(/^@+/, '').trim() || 'turkiyeodyoloji';

  const applyHandle = (cleanHandle) => {
    const url = `https://www.instagram.com/${encodeURIComponent(cleanHandle)}/`;
    const topLink = document.getElementById('topbar-ig-link');
    const topSpan = document.getElementById('topbar-ig-handle');
    const ctaLink = document.getElementById('ig-profile-cta');
    const ctaSpan = document.getElementById('ig-cta-handle');
    const footLink = document.getElementById('footer-ig-link');
    const input = document.getElementById('ig-handle-input');

    if (topLink) topLink.href = url;
    if (topSpan) topSpan.textContent = `@${cleanHandle}`;
    if (ctaLink) ctaLink.href = url;
    if (ctaSpan) ctaSpan.textContent = `@${cleanHandle}`;
    if (footLink) {
      footLink.href = url;
      footLink.textContent = `Instagram: @${cleanHandle}`;
    }
    if (input) input.value = cleanHandle;
  };

  applyHandle(saved);

  const toggleBtn = document.getElementById('ig-edit-toggle-btn');
  const drawer = document.getElementById('ig-editor-drawer');
  const saveBtn = document.getElementById('ig-save-handle-btn');
  const input = document.getElementById('ig-handle-input');

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      const hidden = drawer.style.display === 'none';
      drawer.style.display = hidden ? 'block' : 'none';
    });
  }

  if (saveBtn && input) {
    saveBtn.addEventListener('click', () => {
      const clean = input.value.replace(/^@+/, '').replace(/[^a-zA-Z0-9._]/g, '').trim() || 'turkiyeodyoloji';
      localStorage.setItem(STORAGE_KEY, clean);
      applyHandle(clean);
      if (drawer) drawer.style.display = 'none';
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Tüm data-route yönlendirme tetikleyicilerini bağla
  document.body.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-route]');
    if (!trigger) return;
    e.preventDefault();
    navigateTo(trigger.dataset.route);
  });

  // Mobil menü kontrolü
  const mobileBtn = document.getElementById('mobile-nav-toggle');
  const mainNav = document.getElementById('primary-navigation');
  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  setupInstagramIntegration();

  // Başlangıç URL hash kontrolü
  const initialHash = window.location.hash.replace(/^#/, '');
  if (initialHash && VALID_ROUTES.includes(initialHash)) {
    navigateTo(initialHash, { pushHash: false });
  }

  window.addEventListener('popstate', () => {
    const h = window.location.hash.replace(/^#/, '') || 'home';
    navigateTo(h, { pushHash: false });
  });
});
