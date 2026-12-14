(() => {
  const key = 'retina.analytics.v1';
  const lifetime = 180 * 86400000;
  const dialog = document.getElementById('cookie-choice');
  const settings = document.getElementById('cookie-settings');
  const status = document.getElementById('cookie-status');
  let active = false;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.expires > Date.now() && ['granted', 'denied'].includes(saved.choice)) {
        return saved.choice;
      }
    } catch { /* Storage may be blocked. Keep analytics off by default. */ }
    return null;
  }

  function enableAnalytics() {
    if (active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-KSFLNNDN';
    document.head.append(script);
  }

  function clearAnalyticsCookies() {
    const parts = location.hostname.split('.');
    const domains = [''];
    while (parts.length > 1) {
      domains.push('; Domain=' + parts.join('.'));
      parts.shift();
    }
    for (const item of document.cookie.split(';')) {
      const name = item.trim().split('=')[0];
      if (/^(_ga(_.*)?|_gid|_gat(_.*)?)$/.test(name)) {
        for (const domain of domains) {
          document.cookie = name + '=; Max-Age=0; Path=/' + domain;
        }
      }
    }
  }

  function applyChoice(choice) {
    if (choice === 'granted') {
      enableAnalytics();
    } else {
      if (active) window['ga-disable-G-TVRSTB60XQ'] = true;
      clearAnalyticsCookies();
      if (active) location.reload();
    }
  }

  function showSettings() {
    const choice = readChoice();
    status.hidden = !choice;
    status.textContent = choice === 'granted' ? 'Τρέχουσα επιλογή — Αποδοχή' : 'Τρέχουσα επιλογή — Απόρριψη';
    dialog.show();
  }

  dialog.querySelector('a[href="#contact"]').addEventListener('click', () => dialog.close());
  settings.addEventListener('click', showSettings);
  dialog.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const choice = button.value;
      try {
        localStorage.setItem(key, JSON.stringify({choice, expires: Date.now() + lifetime}));
      } catch { /* Honor the choice for this page even without storage. */ }
      dialog.close();
      dialog.querySelector('details').open = false;
      applyChoice(choice);
    });
  });
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    const choice = readChoice();
    dialog.close();
    applyChoice(choice);
    if (!choice) showSettings();
  });

  const choice = readChoice();
  if (!choice) showSettings();
  applyChoice(choice);
})();
