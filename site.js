// Mini board: bombs blast in a cross, pillars stop them, crates hide frogs.
(() => {
  const W = 9, H = 7, RANGE = 2, FROGS = [['frog', 'Frog'], ['bolt', 'Bolt'], ['pebble', 'Pebble'], ['peep', 'Peep'], ['prism', 'Prism Frog'], ['moss', 'Master Moss'], ['bubbles', 'Bubbles'], ['storm_ninja', 'Storm Ninja']];
  const board = document.getElementById('board'), status = document.getElementById('status');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cells = [], found = 0, total = 5, game = 0, focus = 0;
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H ? cells[y * W + x] : null;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const label = c => c.el.setAttribute('aria-label', `Row ${c.y + 1}, column ${c.x + 1}: ` + (c.pillar ? 'stone' : c.crate ? 'crate' : c.bomb ? 'bomb' : c.shown ? c.shown : 'grass'));

  function start() {
    game++; found = 0; cells = []; board.textContent = ''; focus = 0;
    for (let y = 0; y < H; y++) {
      const row = document.createElement('div'); row.className = 'row'; row.setAttribute('role', 'row'); board.append(row);
      for (let x = 0; x < W; x++) {
        const el = document.createElement('button'), pillar = x % 2 === 1 && y % 2 === 1, open = x + y < 3 || (Math.abs(x - 4) + Math.abs(y - 2) < 2);
        const c = { x, y, el, pillar, crate: !pillar && !open && Math.random() < .72 };
        el.type = 'button'; el.setAttribute('role', 'gridcell'); el.tabIndex = x + y ? -1 : 0;
        el.className = 'tile' + ((x + y) % 2 ? ' odd' : '') + (pillar ? ' pillar' : c.crate ? ' crate' : '');
        el.addEventListener('click', () => tap(c)); row.append(el); cells.push(c); label(c);
      }
    }
    const crates = shuffle(cells.filter(c => c.crate)), team = shuffle(FROGS.slice());
    total = Math.min(5, crates.length);
    for (let i = 0; i < total; i++) crates[i].frog = team[i];
  }
  function tap(c) {
    if (c.crate) { c.el.classList.remove('shake'); void c.el.offsetWidth; c.el.classList.add('shake'); if (!found) status.textContent = 'That one is a crate. Drop your bomb on the grass next to it.'; return; }
    if (c.pillar || c.bomb || c.shown) return;
    c.bomb = true; c.el.classList.add('bomb'); label(c);
    const g = game; setTimeout(() => { if (g === game) blast(c); }, 750);
  }
  function blast(c) {
    if (!c.bomb) return;
    c.bomb = false; c.el.classList.remove('bomb'); burn(c); label(c);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i <= RANGE; i++) {
      const n = at(c.x + dx * i, c.y + dy * i);
      if (!n || n.pillar) break;
      burn(n);
      if (n.bomb) { blast(n); break; }
      if (n.crate) { open(n); break; }
    }
  }
  function burn(c) { c.el.classList.remove('fire'); void c.el.offsetWidth; c.el.classList.add('fire'); setTimeout(() => c.el.classList.remove('fire'), 430); }
  function open(c) {
    c.crate = false; c.el.classList.remove('crate');
    if (c.frog) {
      const [id, name] = c.frog, img = new Image(); img.src = `img/${id}.webp`; img.alt = ''; c.el.append(img); c.shown = name; found++;
      if (found === total) { status.textContent = `You found ${name}, and that's all of them! `; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Play again'; b.onclick = () => { start(); status.textContent = 'New board, new frogs. Tap the grass to drop a bomb.'; }; status.append(b); }
      else status.textContent = `You found ${name}! ${total - found} more to go.`;
    }
    label(c);
  }
  board.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: W, ArrowUp: -W }[e.key]; if (!d) return;
    e.preventDefault(); const x = focus % W, n = focus + d;
    if (n < 0 || n >= W * H || (d === 1 && x === W - 1) || (d === -1 && x === 0)) return;
    cells[n].el.focus();
  });
  board.addEventListener('focusin', e => { const n = cells.findIndex(c => c.el === e.target); if (n < 0) return; cells[focus].el.tabIndex = -1; focus = n; cells[n].el.tabIndex = 0; });
  start();
  // One opening bomb shows how it works, unless the visitor has already started.
  if (!calm) setTimeout(() => { if (game === 1 && !found && !cells.some(c => c.bomb)) tap(at(4, 2)); }, 1000);

  const worlds = document.getElementById('worlds'), shot = document.getElementById('world');
  worlds.addEventListener('click', e => {
    const b = e.target.closest('button[data-n]'); if (!b) return;
    worlds.querySelectorAll('button[data-n]').forEach(o => o.setAttribute('aria-pressed', o === b));
    worlds.style.setProperty('--w', b.dataset.c); shot.src = `img/world-${b.dataset.n}.webp`; shot.alt = `The ${b.dataset.name} map screen in Frog Kaboom`;
  });
})();
