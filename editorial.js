(() => {
  const dayforge = document.querySelector('[data-case="dayforge"]');
  const play = dayforge.querySelector('.training-play');
  if (dayforge.querySelector('.case-interaction.ready')) {
    dayforge.querySelector('.case-actions').prepend(play);
  }
  const original = document.querySelector('.trial-original');
  function matchOriginal() {
    const target = new URL('portfolio.html', location.href);
    const currentProject = document.querySelector('.project-nav [aria-current="page"]');
    if (currentProject) target.searchParams.set('project', currentProject.dataset.project);
    target.hash = document.querySelector('.rail [aria-current="location"]')?.hash || location.hash || '#works';
    original.href = target.href;
  }
  const changes = new MutationObserver(matchOriginal);
  for (const nav of document.querySelectorAll('.rail, .project-nav')) {
    changes.observe(nav, {subtree:true, attributes:true, attributeFilter:['aria-current']});
  }
  matchOriginal();
})();
