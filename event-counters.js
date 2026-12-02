/* Event context and aggregate counters shared by the Belanjawan activities. */
(() => {
  'use strict';
  const events = Object.freeze({
    kl: {label: 'KL', page: 'kl.html'},
    kampar: {label: 'Kampar', page: 'kampar.html'},
    papar: {label: 'Papar', page: 'papar.html'}
  });
  const keys = new Set(['visitors', 'cari_kenali', 'cari_perbezaan', 'tekan_jawab', 'teka_cari_kata']);
  const mainRoot = 'https://ismailyjoe.github.io/belanjawan-2027-game/';
  const counterRoot = 'https://belanjawan-2027-games-default-rtdb.asia-southeast1.firebasedatabase.app/counters/';
  const candidate = (document.documentElement.dataset.event || new URLSearchParams(location.search).get('event') || '').toLowerCase();
  const id = Object.prototype.hasOwnProperty.call(events, candidate) ? candidate : null;
  const event = id ? events[id] : null;
  const values = new Map();
  function counterUrl(key) {
    if (!keys.has(key)) throw new Error('Unknown counter');
    return counterRoot + (id ? id + '_' : '') + key + '.json';
  }
  function render(key, value) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid counter value');
    const latest = Math.max(values.get(key) || 0, value);
    values.set(key, latest);
    document.querySelectorAll('[data-count="' + key + '"]').forEach(el => {
      el.textContent = new Intl.NumberFormat('ms-MY').format(latest);
    });
    return latest;
  }
  async function request(key, increment) {
    const response = await fetch(counterUrl(key), increment ? {
      method: 'PUT', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({'.sv': {increment: 1}})
    } : {cache: 'no-store'});
    if (!response.ok) throw new Error('Counter request failed: ' + response.status);
    const value = await response.json();
    return render(key, value === null ? 0 : value);
  }
  function decorate() {
    document.querySelectorAll('[data-event-name]').forEach(el => { el.textContent = event ? event.label : ''; });
    document.querySelectorAll('[data-event-suffix]').forEach(el => { el.textContent = event ? ' (' + event.label + ')' : ''; });
    const gamePaths = new Set([
      '/belanjawan-2027-game/', '/belanjawan-2027-game/index.html',
      '/belanjawan-2027-cari-perbezaan/', '/belanjawan-2027-cari-perbezaan/index.html',
      '/belanjawan-2027-cari-perbezaan/game-original.html',
      '/belanjawan-2027-soalan-santai/', '/belanjawan-2027-soalan-santai/index.html',
      '/belanjawan-2027-teka-cari-kata/', '/belanjawan-2027-teka-cari-kata/index.html'
    ]);
    for (const link of document.querySelectorAll('a[href]')) {
      if (link.hasAttribute('data-event-picker')) continue;
      const url = new URL(link.getAttribute('href'), location.href);
      if (url.origin !== 'https://ismailyjoe.github.io') continue;
      if (url.pathname === '/belanjawan-2027-game/landing.html') {
        if (event) link.href = mainRoot + event.page;
      } else if (event && gamePaths.has(url.pathname)) {
        url.searchParams.set('event', id);
        link.href = url.href;
      }
    }
  }
  window.BudgetEvents = Object.freeze({
    id, label: event ? event.label : null,
    menuUrl: mainRoot + (event ? event.page : 'landing.html'),
    counterUrl, render, decorate,
    read: key => request(key, false),
    increment: key => request(key, true)
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate, {once: true});
  else decorate();
})();
