(() => {
  const panel = document.querySelector('.contact-calendar');
  const calendar = panel.querySelector('.zcal-inline-widget');
  const status = panel.querySelector('.calendar-status');

  function setState(state) {
    panel.dataset.state = state;
    status.hidden = state === 'ready';
    calendar.inert = state === 'loading';
    calendar.setAttribute('aria-busy', String(state === 'loading'));
    if (state === 'slow') {
      status.textContent = 'Το ημερολόγιο αργεί να φορτώσει. Μπορείτε να κλείσετε ραντεβού απευθείας στο zcal.';
    } else if (state === 'error') {
      status.textContent = 'Το ημερολόγιο δεν φορτώθηκε. Ανοίξτε το zcal για να κλείσετε ραντεβού.';
    }
  }

  function loadCalendar() {
    const timeout = setTimeout(() => setState('slow'), 12000);
    const embed = document.createElement('script');
    embed.src = 'https://static.zcal.co/embed/v1/embed.js';
    embed.onerror = () => {
      clearTimeout(timeout);
      setState('error');
    };
    embed.onload = () => {
      const frame = calendar.querySelector('iframe');
      if (!frame) return embed.onerror();
      frame.title = 'Κράτηση συνάντησης 45 λεπτών στο γραφείο μας στη Δράμα';

      // zcal first creates a blank frame, then reports its content height.
      const onSize = event => {
        if (event.origin !== 'https://zcal.co' || event.source !== frame.contentWindow) return;
        const height = /^\[iFrameSizer\][^:]+:([\d.]+):/.exec(event.data)?.[1];
        if (!(Number(height) > 0)) return;
        window.removeEventListener('message', onSize);
        clearTimeout(timeout);
        setState('ready');
      };
      window.addEventListener('message', onSize);
    };
    document.head.append(embed);
  }

  setState('loading');
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    loadCalendar();
  });
  observer.observe(calendar);
})();
