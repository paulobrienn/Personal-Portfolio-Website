const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));

function updateNavigation() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let active = 0;
  sections.forEach((section, index) => {
    if (bottom || section.getBoundingClientRect().top <= window.innerHeight * 0.35) active = index;
  });
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNavigation, {passive:true});
window.addEventListener('resize', updateNavigation);
updateNavigation();

const useSpotlight = matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
window.addEventListener('pointermove', event => {
  if (!useSpotlight.matches) return;
  document.body.style.setProperty('--x', event.clientX + 'px');
  document.body.style.setProperty('--y', event.clientY + 'px');
});
