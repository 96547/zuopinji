const reader = document.querySelector('.chapters');
const sections = [...reader.querySelectorAll('section')];
const stops = [...document.querySelectorAll('.rail a')];
let scheduled = false;
function markSection() {
  const midpoint = reader.clientHeight / 2;
  const current = sections.find(section => section.getBoundingClientRect().bottom > midpoint) || sections.at(-1);
  stops.forEach(stop => {
    if (stop.hash === '#' + current.id) stop.setAttribute('aria-current','location');
    else stop.removeAttribute('aria-current');
  });
  scheduled = false;
}
reader.addEventListener('scroll', () => {
  if (!scheduled) { scheduled = true; requestAnimationFrame(markSection); }
});
window.addEventListener('resize', markSection);
window.addEventListener('pageshow', markSection);
document.querySelector('.rail').addEventListener('wheel', event => {
  if (!event.deltaY) return;
  event.preventDefault();
  reader.scrollBy({top:event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? reader.clientHeight : 1),behavior:'instant'});
}, {passive:false});
const casePages = [...document.querySelectorAll('[data-case]')];
const caseLinks = [...document.querySelectorAll('a[data-project]')];
const extensions = document.querySelector('.project-nav details');

function showCase() {
  const requested = new URL(location.href).searchParams.get('project');
  const active = casePages.find(card => card.dataset.case === requested) || casePages[0];
  for (const card of casePages) card.hidden = card !== active;
  for (const link of caseLinks) {
    if (link.dataset.project === active.dataset.case) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  extensions.open = false;
  markSection();
}

for (const link of caseLinks) {
  const url = new URL(location.href);
  url.searchParams.set('project',link.dataset.project);
  url.hash = 'works';
  link.href = url.href;
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.href !== link.href) history.pushState(null,'',link.href);
    if (extensions.contains(link)) extensions.querySelector('summary').focus({preventScroll:true});
    showCase();
  });
}
document.addEventListener('click', event => { if (!extensions.contains(event.target)) extensions.open = false; });
extensions.addEventListener('keydown', event => {
  if (event.key === 'Escape') { extensions.open = false; extensions.querySelector('summary').focus(); }
});
window.addEventListener('popstate',showCase);
showCase();

const preview = document.querySelector('.screen-dialog');
document.querySelectorAll('.screen-preview').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const caption = link.closest('figure').querySelector('[data-copy]');
  const heading = preview.querySelector('h2');
  heading.dataset.copy = caption.dataset.copy;
  heading.textContent = caption.textContent;
  const picture = preview.querySelector('img');
  picture.src = link.href;
  picture.alt = caption.textContent;
  preview.dispatchEvent(new Event('previewtext'));
  preview.showModal();
}));
preview.querySelector('button').addEventListener('click', () => preview.close());
preview.addEventListener('click', event => {
  if (event.target !== preview) return;
  const bounds = preview.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) preview.close();
});
