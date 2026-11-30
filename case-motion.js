(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function createStage(name, initial) {
    const panel = document.querySelector('[data-case="' + name + '"]');
    const stage = panel.querySelector('.case-interaction');
    const track = stage.querySelector('.case-plates');
    const frames = Array.from(track.querySelectorAll('figure'));
    function select(index) {
      frames.forEach((frame, i) => {
        const delta = i - index;
        frame.dataset.position = ['far-before','before','current','after','far'][delta + 2];
        frame.inert = delta !== 0;
        frame.setAttribute('aria-hidden', String(delta !== 0));
      });
    }
    select(initial);
    stage.classList.add('ready');
    stage.querySelector('.stage-controls').hidden = false;
    return {panel, stage, track, frames, select};
  }
  const training = createStage('dayforge', 1);
  const play = training.stage.querySelector('.training-play');
  const steps = Array.from(training.stage.querySelectorAll('.training-steps button'));
  const timer = training.stage.querySelector('.timer-overlay');
  const xp = training.stage.querySelector('.reward-xp');
  const points = training.stage.querySelector('.reward-points');
  const status = training.stage.querySelector('[role=status]');
  let animation = 0;
  function selectStep(index) {
    training.select(index);
    steps.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  }
  function stopTraining() {
    cancelAnimationFrame(animation);
    animation = 0;
    play.removeAttribute('aria-disabled');
    timer.hidden = xp.hidden = points.hidden = true;
    play.querySelector('[data-copy=trainStart]').hidden = false;
    play.querySelector('[data-copy=trainReplay]').hidden = true;
    status.textContent = '';
  }
  steps.forEach((button, index) => button.addEventListener('click', () => {
    stopTraining();
    selectStep(index);
  }));
  selectStep(1);
  play.addEventListener('click', () => {
    if (animation) return;
    selectStep(1);
    play.setAttribute('aria-disabled', 'true');
    status.textContent = '';
    const start = performance.now();
    function tick(now) {
      const elapsed = reduced.matches ? 1600 : now - start;
      if (elapsed < 840) {
        timer.hidden = false;
        timer.textContent = elapsed < 600 ? '00:01' : '00:00';
        timer.style.setProperty('--progress', (60 + 40 * Math.min(1, elapsed / 690)) + '%');
      } else {
        timer.hidden = true;
        selectStep(2);
        const fraction = Math.min(1, (elapsed - 840) / 680);
        xp.hidden = points.hidden = false;
        xp.textContent = '+' + Math.round(100 * fraction);
        points.textContent = '+' + Math.round(50 * fraction);
      }
      if (elapsed < 1520) animation = requestAnimationFrame(tick);
      else {
        stopTraining();
        play.querySelector('[data-copy=trainStart]').hidden = true;
        play.querySelector('[data-copy=trainReplay]').hidden = false;
        status.textContent = '训练完成，获得 100 经验值和 50 积分。';
      }
    }
    animation = requestAnimationFrame(tick);
  });
  new MutationObserver(() => {
    if (training.panel.hidden && animation) { stopTraining(); selectStep(1); }
  }).observe(training.panel, {attributes:true, attributeFilter:['hidden']});

  const film = createStage('film', 0);
  const [previous, next] = film.stage.querySelectorAll('.film-controls button');
  const captions = [...film.stage.querySelectorAll('.film-caption > div')];
  let scene = 0;
  function showScene(index) {
    scene = Math.max(0, Math.min(film.frames.length - 1, index));
    film.select(scene);
    captions.forEach((caption, i) => caption.hidden = i !== scene);
    previous.disabled = scene === 0;
    next.disabled = scene === film.frames.length - 1;
  }
  previous.onclick = () => showScene(scene - 1);
  next.onclick = () => showScene(scene + 1);
  film.stage.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showScene(scene + (event.key === 'ArrowLeft' ? -1 : 1));
    film.frames[scene].querySelector('a').focus({preventScroll:true});
  });
  let gesture, suppressClick = false;
  film.track.addEventListener('dragstart', event => event.preventDefault());
  film.track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY};
    suppressClick = false;
  });
  film.track.addEventListener('pointercancel', () => { gesture = null; });
  film.track.addEventListener('pointerup', event => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) < 30 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
    suppressClick = true;
    showScene(scene + (dx < 0 ? 1 : -1));
  });
  film.track.addEventListener('click', event => {
    if (suppressClick && event.detail) {
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }
  }, true);
  showScene(0);
})();
