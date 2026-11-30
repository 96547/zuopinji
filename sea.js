// Displace narrow bands of the photographed water. All coordinates refer to
// the source image so the horizon stays aligned with the still sky at any size.
(() => {
  const canvas = document.querySelector('.water-motion');
  const context = canvas.getContext('2d');
  if (!context) return;
  const photo = new Image();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const horizon = 520;
  let frame = 0;
  let last = 0;
  let phase = 0;
  let fit, left, top, firstRow;

  function layout() {
    const rect = canvas.getBoundingClientRect();
    const density = Math.min(devicePixelRatio, 1.5, 2200 / rect.width);
    canvas.width = Math.max(1, Math.round(rect.width * density));
    canvas.height = Math.max(1, Math.round(rect.height * density));
    fit = Math.max(canvas.width / photo.width, canvas.height / photo.height);
    left = (photo.width - canvas.width / fit) / 2;
    top = (photo.height - canvas.height / fit) / 2;
    firstRow = Math.max(0, Math.ceil((horizon - top) * fit));
  }

  function draw(now) {
    if (now - last >= 32) {
      phase += Math.min(now - last, 80) / 1000;
      last = now;
      const width = canvas.width / fit;
      const height = photo.height - horizon;
      // Leave room below the foreground bands for the larger vertical displacement.
      const verticalMargin = 10;
      for (let y = firstRow; y < canvas.height; y += 2) {
        const sourceY = top + y / fit;
        const depth = Math.max(0, (sourceY - horizon) / height);
        const swell = Math.sin(8 * Math.sqrt(depth) - phase * 1.26);
        const chop = Math.sin(19 * Math.sqrt(depth) + phase * 0.84);
        const dx = depth * (4.8 * swell + 1.5 * chop);
        const dy = depth * (4.2 * chop - 4.8 * swell);
        const margin = 7 * depth;
        const sy = Math.max(horizon, Math.min(photo.height - 2 / fit, sourceY - verticalMargin * depth + dy));
        context.drawImage(photo, left + margin + dx, sy, width - 2 * margin, 2 / fit,
                          0, y, canvas.width, 2);
      }
    }
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    const active = !reduced.matches && !document.hidden && photo.naturalWidth > 0;
    canvas.hidden = !active;
    if (!active) return;
    layout();
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }
  photo.onload = sync;
  photo.src = 'assets/ocean.jpg';
  reduced.addEventListener('change', sync);
  window.addEventListener('resize', sync);
  document.addEventListener('visibilitychange', sync);
})();
