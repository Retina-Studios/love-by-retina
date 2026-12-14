// Keep the scheduler off the initial page load.
const calendar = document.querySelector('.zcal-inline-widget');
const calendarObserver = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  calendarObserver.disconnect();
  const embed = document.createElement('script');
  embed.async = true;
  embed.src = 'https://static.zcal.co/embed/v1/embed.js';
  embed.onload = () => {
    const frame = calendar.querySelector('iframe');
    if (frame) frame.title = 'Κράτηση συνάντησης 45 λεπτών στο γραφείο μας στη Δράμα';
  };
  document.head.append(embed);
});
calendarObserver.observe(calendar);
