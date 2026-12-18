// Standalone examples using fictional data, independent of the original projects.
const modal = document.querySelector('#preview');
const stage = modal.querySelector('.stage');
const title = modal.querySelector('h2');
const note = modal.querySelector('.note');
function render(markup, update) {
  stage.innerHTML = markup + '<output aria-live="polite"></output>';
  const paint = () => {
    const values = [...stage.querySelectorAll('select,input')].map(field => field.value);
    stage.querySelector('output').textContent = update(...values);
  };
  stage.oninput = paint;
  paint();
}
function select(label, options) {
  return '<label>' + label + '<select>' + options.map((option,i) => '<option value="' + option + '"' + (i === 0 ? ' selected' : '') + '>' + option + '</option>').join('') + '</select></label>';
}
const samples = {
  sigma() {
    render(select('View as', ['Member','Recruit']) + select('Explore a member’s lineage', ['Alex','Morgan','Riley']),
      (role, person) => (role === 'Member' ? 'Member calendar · Chapter meeting, Monday at 7 PM' : 'Recruitment · Meet the chapter, Thursday at 6 PM') +
      '\n\nMentor → Member → Mentee\n' + ({Alex:'Jordan → Alex → Sam', Morgan:'Lee → Morgan → Taylor', Riley:'Jamie → Riley → Drew'})[person]);
  },
  gifts() {
    render(select('Interest', ['Outdoors','Music','Cooking']) + '<label>Budget in dollars<input type="range" min="10" max="60" step="5" value="25"></label>',
      (topic, budget) => {
        const ideas = {Outdoors:['Trail map','Water bottle','Day pack'], Music:['Guitar picks','Vinyl record','Headphones'], Cooking:['Spice blend','Apron','Chef’s knife']};
        return 'Budget · $' + budget + '\n' + ideas[topic].map((item,i) => [10,25,50][i] <= budget ? item + ' · $' + [10,25,50][i] : '').filter(Boolean).join('\n');
      });
  },
  bus() {
    render(select('Weather', ['Clear','Rain','Snow']) + '<label>Distance remaining in miles<input type="range" min="1" max="10" value="4"></label>',
      (weather,miles) => {
        const speed = {Clear:20,Rain:15,Snow:10}[weather];
        return miles + ' mi at ' + speed + ' mph → ' + Math.round(miles * 60 / speed) + ' min to arrival\n\nIllustrative speeds only. No live bus data.';
      });
  },
  graph() {
    const edges = {Music:{Sound:1,Math:5},Sound:{Physics:1},Physics:{Math:1,Space:2},Math:{Space:4},Space:{}};
    const names = Object.keys(edges);
    const legend = [];
    for (const from of names) for (const [to,cost] of Object.entries(edges[from])) {
      if (edges[to][from]) continue;
      edges[to][from] = cost;
      legend.push(from + '–' + to + ' (' + cost + ')');
    }
    render(select('Start',names) + select('Destination',[...names].reverse()), (from,to) => {
      const queue = [{path:[from],cost:0}];
      while (queue.length) {
        queue.sort((a,b) => a.cost-b.cost);
        const {path,cost} = queue.shift();
        const node = path[path.length-1];
        if (node === to) return path.join(' → ') + '\nTotal cost · ' + cost + '\n\nEdge weights\n' + legend.join(', ');
        for (const [next,weight] of Object.entries(edges[node])) {
          if (!path.includes(next)) queue.push({path:[...path,next],cost:cost+weight});
        }
      }
    });
  },
  tree() {
    render(select('Is it raining?', ['No','Yes']) + select('Is it windy?', ['No','Yes']),
      (rain,wind) => 'Should we play outside?\n' + (rain === 'Yes' ? 'Rain → Stay inside' : 'No rain → ' + (wind === 'Yes' ? 'Wind → Stay inside' : 'Calm → Play outside')) + '\n\nFollow a branch through a sample decision tree.');
  },
  topics() {
    const docs = {Astronomy:'space stars planets telescope',Physics:'energy motion planets space',Optics:'light telescope lens',Photography:'light lens camera',Mechanics:'motion force energy'};
    render(select('Choose a topic',Object.keys(docs)), topic => {
      const counts = Object.entries(docs).filter(([k]) => k !== topic).map(([k,v]) =>
        [k,v.split(' ').filter(word => docs[topic].split(' ').includes(word))]).sort((a,b) => b[1].length-a[1].length);
      return 'Related topics by shared keywords\n' + counts.filter(([,words]) => words.length).map(([k,words]) => k + ' · ' + words.join(', ')).join('\n');
    });
  },
  escape() {
    let key = false, team = 0;
    function room(message) {
      stage.innerHTML = '<output aria-live="polite">' + message + '\n\nKeys: ' + Number(key) + '  ·  Prisoners: ' + team + '</output>';
      function action(label,run) {
        const button = document.createElement('button');
        button.textContent = label;
        button.onclick = run;
        stage.append(button);
      }
      if (team === 2 && !key) return action('Play again',samples.escape);
      if (!key) action('Search desk',() => {key = true; room('You found the cell key.');});
      if (team < 2) action('Open cell',() => {
        if (!key) return room('Locked. Find a key first.');
        team++; room('A prisoner joins you.');
      });
      action('Pass two guards',() => {
        key = false;
        if (team === 2) return room('You escaped with both prisoners!');
        team = 0; room('Outnumbered! Back to the start.');
      });
    }
    room('Two guards block the exit. Recruit help before leaving.');
  }
};
// Start buffering on intent, and reuse the same player across openings.
const fanCard = document.querySelector('[data-demo="fan"]');
let player;
function prepareFan() {
  if (player) return;
  player = document.createElement('video');
  player.controls = true;
  player.muted = true;
  player.playsInline = true;
  player.preload = 'auto';
  player.setAttribute('aria-label', 'Silent Arduino fan demonstration');
  player.src = 'fan.mp4?v=60fps';
}
for (const event of ['pointerenter','focusin','pointerdown']) {
  fanCard.addEventListener(event, prepareFan, {once:true});
}
function showDemo(card) {
  const id = card.dataset.demo;
  title.textContent = card.querySelector('h3').textContent;
  stage.oninput = null;
  note.textContent = 'Interactive example using sample data. The original project runs separately.';
  if (id === 'fan') {
    note.textContent = 'Arduino UNO R3 · Temperature-controlled fan';
    prepareFan();
    stage.replaceChildren(player);
  } else samples[id]();
  modal.showModal();
  if (id === 'fan') {
    document.querySelector('.circuit')?.pauseAnimations?.();
    player.play().catch(() => { /* Native controls remain available. */ });
  }
}
modal.addEventListener('close', () => {
  if (stage.querySelector('video')) {
    player.pause();
    player.currentTime = 0;
    document.querySelector('.circuit')?.unpauseAnimations?.();
  }
  stage.replaceChildren();
  stage.oninput = null;
});
modal.addEventListener('click', event => {
  if (event.target === modal) {
    const r = modal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
  }
});
for (const card of document.querySelectorAll('[data-demo]')) {
  card.querySelector('button').onclick = () => showDemo(card);
}
