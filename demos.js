const modal = document.querySelector('#preview');
const stage = modal.querySelector('.stage');
let activePlayer;

function enableVideo(card, src) {
  const name = card.querySelector('h3').textContent;
  const button = card.querySelector('button') || document.createElement('button');
  if (!button.parentElement) {
    button.type = 'button';
    button.textContent = 'Watch demo ↗';
    button.setAttribute('aria-label', 'Watch demo for ' + name);
    button.setAttribute('aria-haspopup', 'dialog');
    card.lastElementChild.append(button);
  }
  let player;
  function prepare() {
    if (player) return;
    player = document.createElement('video');
    player.controls = true;
    player.muted = card.dataset.demo === 'fan';
    player.playsInline = true;
    player.preload = 'auto';
    player.setAttribute('aria-label', name + ' demonstration');
    player.src = src;
  }
  for (const event of ['pointerenter','focusin','pointerdown']) {
    card.addEventListener(event, prepare, {once:true});
  }
  button.onclick = () => {
    prepare();
    activePlayer = player;
    modal.querySelector('h2').textContent = name;
    modal.querySelector('.note').textContent = card.dataset.demo === 'fan'
      ? 'Arduino UNO R3 · Temperature-controlled fan' : 'Project demo';
    stage.replaceChildren(player);
    modal.showModal();
    document.querySelector('.circuit')?.pauseAnimations?.();
    player.play().catch(() => { /* Native controls remain available. */ });
  };
}

for (const card of document.querySelectorAll('[data-demo]')) {
  const src = card.dataset.src.trim();
  if (!src) continue;
  const url = new URL(src, document.baseURI);
  if (!['http:', 'https:', 'file:'].includes(url.protocol)) continue;
  if (/\.(mp4|webm|m4v)$/i.test(url.pathname)) {
    enableVideo(card, src);
  } else {
    const link = document.createElement('a');
    link.className = 'demo-link';
    link.href = url.href;
    link.textContent = /^(www\.)?(github|gitlab)\.com$/.test(url.hostname) ? 'View code ↗' : 'View demo ↗';
    card.lastElementChild.append(link);
  }
}
modal.addEventListener('close', () => {
  if (!activePlayer) return;
  activePlayer.pause();
  activePlayer.currentTime = 0;
  activePlayer = null;
  stage.replaceChildren();
  document.querySelector('.circuit')?.unpauseAnimations?.();
});
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
});
