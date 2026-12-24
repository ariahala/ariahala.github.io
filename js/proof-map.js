// All results and source links are ordinary HTML, including without JavaScript.
(() => {
  'use strict';
  const maps = [...document.querySelectorAll('.maps .graph')];
  const toolbar = document.querySelector('.toolbar');
  const tabs = toolbar.querySelectorAll('nav a');
  const menu = toolbar.querySelector('select');
  const inspector = document.querySelector('.inspector');
  const notes = document.querySelector('.notes');
  const dialog = document.querySelector('dialog');
  const compact = matchMedia('(max-width: 960px)');
  const narrow = matchMedia('(max-width: 680px)');
  const results = new Map([...notes.querySelectorAll('article')].map(a => [a.id, a]));
  const steps = [...results.keys()];
  const uses = new Map();
  const owners = new Map();
  const controls = notes.querySelector('.step-controls');
  let current, map, focusStep;

  // A result shared by two graphs opens in its own (more detailed) map.
  for (const graph of maps) {
    for (const node of graph.querySelectorAll('.node')) owners.set(node.hash.slice(1), graph);
  }
  for (const [id, article] of results) {
    uses.set(id, article.dataset.uses.split(' ').filter(Boolean));
    // Keep the address of each step without jumping past the diagram.
    article.removeAttribute('id');
  }
  document.querySelectorAll('.maps h2').forEach(h => h.removeAttribute('id'));
  document.body.classList.add('enhanced');
  // The shared theme control would cover nodes on smaller screens.
  document.addEventListener('DOMContentLoaded', () => {
    const theme = document.querySelector('.theme-toggle');
    if (theme) toolbar.append(theme);
  });

  // Single-paper maps derive the jump menu and related links from the same
  // dependencies as the arrows. Lean has its own grouped menu and source notes.
  function connections(article, label, ids) {
    if (!ids.length) return;
    const line = document.createElement('p');
    line.className = 'connections';
    line.append(label + ' ');
    for (const id of ids) {
      const link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = results.get(id).querySelector('h2').textContent;
      if (line.childElementCount) line.append(', ');
      line.append(link);
    }
    article.append(line);
  }
  if (maps.length === 1) {
    const sequence = maps[0].matches('.cylindrical-map, .foliation-map');
    for (const [id, article] of results) {
      const title = article.querySelector('h2').textContent;
      const ref = article.querySelector('.overline').textContent;
      menu.add(new Option(ref + ' · ' + title, id));
      connections(article, sequence ? 'From' : 'Uses', uses.get(id));
      connections(article, sequence ? 'Next' : 'Used in', steps.filter(key => uses.get(key).includes(id)));
    }
  }
  if (controls) {
    controls.hidden = false;
    for (const button of controls.querySelectorAll('button')) {
      button.addEventListener('click', () => {
        location.hash = steps[steps.indexOf(current) + Number(button.dataset.shift)];
      });
    }
  }
  const toggles = notes.querySelectorAll('.sources button');
  for (const link of notes.querySelectorAll('.sources + ul a[title]')) {
    const name = document.createElement('code');
    name.textContent = link.title;
    link.querySelector('span').append(name);
  }
  for (const button of toggles) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const shown = notes.classList.toggle('show-names');
      for (const toggle of toggles) {
        toggle.setAttribute('aria-pressed', shown);
        toggle.textContent = shown ? 'Hide names' : 'Show names';
      }
    });
  }
  menu.hidden = false;
  menu.addEventListener('change', () => {
    if (menu.value && location.hash === '#' + menu.value) show();
    else if (menu.value) location.hash = menu.value;
    menu.value = '';
  });

  function select(element, selected, type) {
    if (selected) element.setAttribute('aria-current', type);
    else element.removeAttribute('aria-current');
  }

  function show() {
    const hash = location.hash.slice(1);
    const step = results.has(hash);
    const tab = maps.find(graph => graph.dataset.map === hash);
    map = owners.get(hash) || tab || maps[0];
    current = step ? hash : map.dataset.default;
    for (const link of tabs) select(link, link.hash === '#' + map.dataset.map, 'page');
    for (const graph of maps) graph.hidden = graph !== map;
    for (const node of map.querySelectorAll('.node')) select(node, node.hash === '#' + current, 'step');
    for (const [id, article] of results) article.hidden = id !== current;
    if (controls) {
      controls.firstElementChild.disabled = current === steps[0];
      controls.lastElementChild.disabled = current === steps.at(-1);
    }
    draw();
    if (compact.matches && step) {
      if (!dialog.open) {
        dialog.append(notes);
        dialog.showModal();
      }
      dialog.scrollTop = 0;
      dialog.querySelector('button').focus({ preventScroll: true });
    } else {
      dialog.close();
      if (notes.parentElement !== inspector) inspector.append(notes);
      if (step && !compact.matches) {
        const rect = map.getBoundingClientRect();
        if (rect.top >= innerHeight || rect.bottom < 0) toolbar.scrollIntoView();
        map.querySelector('[aria-current]').scrollIntoView({block: 'nearest'});
        if (focusStep === current) results.get(current).querySelector('h2').focus({preventScroll: true});
      }
    }
    focusStep = undefined;
  }

  dialog.addEventListener('close', () => {
    if (!compact.matches || dialog.open || !results.has(location.hash.slice(1))) return;
    history.replaceState(null, '', '#' + map.dataset.map);
    map.querySelector('[aria-current]').focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  window.addEventListener('hashchange', show);
  compact.addEventListener('change', show);
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || link.pathname !== location.pathname || !link.hash ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!results.has(link.hash.slice(1))) return;
    // Wait until show() has made the requested article visible before focusing it.
    if (!compact.matches && (link.closest('footer, .connections') || event.detail === 0)) {
      focusStep = link.hash.slice(1);
    }
    if (link.hash === location.hash) show();
  });

  // Attach the arrows to the actual edges of the typeset nodes. The same
  // dependency list feeds both the wide diagram and the two-column layout.
  function box(node) {
    const {offsetLeft: left, offsetTop: top, offsetWidth: w, offsetHeight: h} = node;
    return {left, top, w, right:left+w, bottom:top+h, x:left+w/2, y:top+h/2};
  }

  function route(from, to, a, b) {
    const down = 'm-4 -6 4 6 4 -6';
    const right = 'm-6 -4 6 4 -6 4';
    const left = 'm6 -4 -6 4 6 4';
    const small = narrow.matches;
    const middle = (a.bottom + b.top)/2;

    // Follow the paper's cross-branch arrows through the gaps between rows.
    if (small && ((from === 'poincare' && to === 'potentials') ||
                  (from === 'disks' && to === 'single-disk'))) {
      return `M${a.left} ${a.y}h-12V${b.y}H${b.left}${right}`;
    }
    if (map.classList.contains('structure-map')) {
      if (small && (from === 'step-3' || from === 'step-6')) {
        const west = from === 'step-3';
        const gutter = west ? a.left-12 : a.right+12;
        return west ? `M${a.left} ${a.y}H${gutter}V${b.y}H${b.left}${right}` :
          `M${a.right} ${a.y}H${gutter}V${b.y}H${b.right}${left}`;
      }
      if (!small && from === 'step-10' && to === 'step-12') {
        return `M${a.x-a.w*.3} ${a.top}V${a.top-14}H${b.x+b.w*.3}V${b.top}${down}`;
      }
      if (small && from === 'step-10' && to === 'step-14') {
        return `M${a.x+a.w*.14} ${a.bottom}v18H${a.right+11}V${b.top-13}H${b.left+18}V${b.top}${down}`;
      }
    }
    if (small && map.classList.contains('szekelyhidi-map') && from === 'step-4' && to === 'step-7') {
      return `M${a.right} ${a.y}h12V${b.y}H${b.right}${left}`;
    }
    if (small && map.classList.contains('foliation-map') && from === 'step-2') {
      const branch = `M${a.x} ${a.bottom}v12`;
      if (to === 'step-3') return `${branch}H${b.x}V${b.top}${down}`;
      return `${branch}H${b.left-12}V${b.y}H${b.left}${right}`;
    }
    // Long edges around the two shared estimates in the Schauder diagram.
    if (from === 'superlinear' && to === 'harmonic') {
      const gutter = a.right + 12;
      if (small) return `M${a.right} ${a.y}H${gutter}V${b.y}H${b.right}${left}`;
      return `M${a.right} ${a.y}H${gutter}V${b.top}${down}`;
    }
    if (small && from === 'conical') {
      return `M${a.left} ${a.y}H${a.left-12}V${b.y}H${b.left}${right}`;
    }
    if (small && from === 'degree-one') {
      const end = b.x + (to === 'fixed' ? 1 : -1)*b.w*.26;
      return `M${a.left} ${a.y}H${a.left-11}V${b.top-13}H${end}V${b.top}${down}`;
    }
    if (b.top < a.bottom && b.bottom > a.top) {
      const y = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom))/2;
      if (a.x < b.x) return `M${a.right} ${y}H${b.left}${right}`;
      return `M${a.left} ${y}H${b.right}${left}`;
    }

    // Route straight through the common column of two stacked cards.
    if (map.dataset.map === 'proof' || map.dataset.routing === 'columns') {
      const start = Math.max(a.left, b.left), stop = Math.min(a.right, b.right);
      if (stop > start) return `M${(start+stop)/2} ${a.bottom}V${b.top}${down}`;
      const sign = Math.sign(b.x - a.x);
      return `M${a.x+sign*a.w*.27} ${a.bottom}V${middle}H${b.x-sign*b.w*.27}V${b.top}${down}`;
    }

    // Stagger the arrowheads where two paths enter a step from above.
    let x = a.x, end = b.x;
    if (from === 'links' && to === 'slice') { x += a.w*.28; end -= b.w*.27; }
    if (from === 'initial' || from === 'localize' || (from === 'traces' && to === 'theorem-a')) {
      x -= a.w*.28;
      end += b.w*(to === 'theorem-a' && !small ? .39 : .27);
    }
    if (from === 'superlinear' && to === 'conical') end += b.w*.27;
    if (!small && from === 'degree-one' && to === 'fixed') x -= a.w*.24;
    if (!small && to === 'fixed') end = from === 'degree-one' ? b.right-18 : x;
    if (!small && to === 'harmonic') end = x;
    return `M${x} ${a.bottom}V${middle}H${end}V${b.top}${down}`;
  }

  function light(map, id) {
    for (const edge of map.querySelectorAll('path[data-from]')) {
      const lit = edge.dataset.from === id || edge.dataset.to === id;
      edge.classList.toggle('lit', lit);
      if (lit) edge.parentNode.append(edge); // Paint shared segments last.
    }
  }
  function draw() {
    const svg = map.querySelector('.edges');
    const boxes = new Map([...map.querySelectorAll('a')].map(n => [n.hash.slice(1), box(n)]));
    svg.replaceChildren();
    for (const [to, b] of boxes) {
      for (const from of uses.get(to)) {
        if (!boxes.has(from)) continue;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.dataset.from = from;
        path.dataset.to = to;
        path.setAttribute('d', route(from, to, boxes.get(from), b));
        svg.append(path);
      }
    }
    light(map, current);
  }
  const resize = new ResizeObserver(draw);
  for (const map of maps) {
    resize.observe(map);
    for (const node of map.querySelectorAll('a')) {
      const highlight = () => light(map, node.hash.slice(1));
      const reset = () => light(map, current);
      node.addEventListener('pointerenter', highlight);
      node.addEventListener('focus', highlight);
      node.addEventListener('pointerleave', reset);
      node.addEventListener('blur', reset);
    }
  }
  show();
})();
