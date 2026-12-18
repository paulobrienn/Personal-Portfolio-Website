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
  if (!useSpotlight.matches || document.querySelector('dialog[open]')) return;
  document.body.style.setProperty('--x', event.clientX + 'px');
  document.body.style.setProperty('--y', event.clientY + 'px');
});

// Route signals through the outer margins, with quieter traces behind the copy.
const circuit = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
circuit.setAttribute('aria-hidden', 'true');
circuit.setAttribute('class', 'circuit');
document.body.prepend(circuit);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function drawCircuit() {
  const w = innerWidth, h = innerHeight;
  const gap = w < 700 ? 62 : 89;
  const svg = [];
  for (let side = 0; side < 2; side++) {
    svg.push(side ? '<g transform="translate(' + w + ' 0) scale(-1 1)">' : '<g>');
    for (let col = 0; col * gap < w / 2 - 25; col++) {
      const x = 16 + gap * col, step = Math.round(gap * .52);
      for (let row = -1; row <= Math.ceil(h / 455); row++) {
        const n = col * 37 + (row + 2) * 53 + side * 71;
        const y = row * 455 + n * 7 % 173;
        const bend = 62 + n * 13 % 120;
        const end = y + 264 + n * 17 % 94;
        const dx = n % 3 ? step : 0;
        const route = 'M' + x + ' ' + y + 'v' + bend + 'l' + dx + ' ' + dx + 'V' + end;
        svg.push('<path d="' + route + '"/><circle cx="' + x + '" cy="' + y + '" r="3.4"/><circle class="pin" cx="' + (x+dx) + '" cy="' + end + '" r="2"/>');
        if (!reduced.matches && (n % 3 === 0 || col === 0)) {
          const duration = 6 + n % 5;
          svg.push('<g class="signal"><animateMotion path="' + route + '" dur="' + duration + 's" begin="-' + (n % duration) + 's" repeatCount="indefinite"/><circle r="11" opacity=".14"/><circle r="5" opacity=".32"/><circle r="2.4"/></g>');
        }
      }
    }
    svg.push('</g>');
  }
  circuit.innerHTML = svg.join('');
}
drawCircuit();
reduced.addEventListener('change', drawCircuit);
let redraw;
window.addEventListener('resize', () => {
  clearTimeout(redraw);
  redraw = setTimeout(drawCircuit, 120);
});
