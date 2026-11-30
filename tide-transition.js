(() => {
  if (window.top !== window) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function page(url) {
    if (!url) return null;
    const path = new URL(url, location.href);
    if (path.origin !== location.origin) return null;
    const name = path.pathname.split('/').pop();
    if (['', 'index', 'index.html'].includes(name)) return 'home';
    if (['portfolio', 'portfolio.html'].includes(name)) return 'inside';
    return null;
  }
  function crossing(from, to) {
    const a = page(from), b = page(to);
    return a && b && a !== b && !reduced.matches;
  }
  function makeFoam() {
    const band = document.createElement('div');
    band.className = 'foam-line';
    band.setAttribute('aria-hidden','true');
    document.body.append(band);
    const {width,height} = band.getBoundingClientRect();
    // Stagger four overlapping rows, varying both radius and motion phase.
    for (let row = 0; row < 4; row++) {
      let x = -height * (.28 + Math.random() * .16);
      while (x < width) {
        const bubble = document.createElement('i');
        const diameter = height * (.16 + Math.random() * .24);
        const center = (.21 + row * .19 + (Math.random() - .5) * .14) * height;
        bubble.style.width = diameter + 'px';
        bubble.style.left = x + 'px';
        bubble.style.top = center - diameter / 2 + 'px';
        bubble.style.setProperty('--period', (.65 + Math.random() * 1.25) + 's');
        bubble.style.setProperty('--delay', (-Math.random() * 3) + 's');
        band.append(bubble);
        x += diameter * (.49 + Math.random() * .29);
      }
    }
    return band;
  }

  if ('onpagereveal' in window && 'onpageswap' in window && location.protocol !== 'file:') {
    window.addEventListener('pageswap', event => {
      if (!crossing(location.href, event.activation?.entry?.url)) event.viewTransition?.skipTransition();
    });
    window.addEventListener('pagereveal', event => {
      const transition = event.viewTransition;
      if (!transition) return;
      if (!crossing(window.navigation?.activation?.from?.url || document.referrer, location.href)) {
        transition.skipTransition();
        return;
      }
      // Capture the requested chapter in place, even for a deep link.
      if (document.querySelector('.chapters') && location.hash && window.navigation?.activation?.navigationType !== 'traverse') {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
      }
      const band = makeFoam();
      document.documentElement.classList.toggle('tide-return', page(location.href) === 'home');
      document.documentElement.classList.add('tide-crossing');
      transition.finished.finally(() => {
        band.remove();
        document.documentElement.classList.remove('tide-crossing','tide-return');
      });
    });
    return;
  }

  // Without cross-document snapshots, reveal the real destination in a
  // temporary, noninteractive frame, then hand off to normal navigation.
  let busy = false;
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank' || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !crossing(location.href,link.href)) return;
    event.preventDefault();
    if (busy) return;
    busy = true;
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden','true');
    frame.tabIndex = -1;
    frame.inert = true;
    frame.style.visibility = 'hidden';
    frame.src = link.href;
    const go = () => location.assign(link.href);
    const timeout = setTimeout(go, 2600);
    frame.onload = () => {
      document.documentElement.classList.toggle('tide-return', page(link.href) === 'home');
      frame.className = 'tide-preview';
      frame.style.visibility = '';
      const band = makeFoam();
      band.classList.add('fallback');
      frame.addEventListener('animationend', () => { clearTimeout(timeout); go(); }, {once:true});
    };
    frame.style.position = 'fixed';
    document.body.append(frame);
    window.addEventListener('pagehide', () => {
      document.documentElement.classList.remove('tide-return');
      clearTimeout(timeout);
      frame.remove();
      document.querySelector('.foam-line.fallback')?.remove();
      busy = false;
    }, {once:true});
  });
})();
