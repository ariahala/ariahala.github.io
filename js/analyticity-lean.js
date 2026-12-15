// All results and source links are ordinary HTML, including without JavaScript.
(() => {
  'use strict';
  const maps = {
    analyticity: document.querySelector('.graph.analyticity'),
    schauder: document.querySelector('.graph.schauder')
  };
  const defaults = { analyticity: 'theorem-a', schauder: 'fixed' };
  const tabs = document.querySelectorAll('.toolbar a');
  const menu = document.querySelector('.toolbar select');
  const inspector = document.querySelector('.inspector');
  const notes = document.querySelector('.notes');
  const dialog = document.querySelector('dialog');
  const compact = matchMedia('(max-width: 960px)');
  const narrow = matchMedia('(max-width: 680px)');
  const results = new Map([...notes.querySelectorAll('article')].map(a => [a.id, a]));
  let current, activeMap;

  // Keep the address of each step without jumping past the diagram.
  for (const article of results.values()) article.removeAttribute('id');
  document.querySelectorAll('.maps h2').forEach(h => h.removeAttribute('id'));
  document.body.classList.add('enhanced');
  // The shared theme control would cover nodes on smaller screens.
  document.addEventListener('DOMContentLoaded', () => {
    const theme = document.querySelector('.theme-toggle');
    if (theme) document.querySelector('.toolbar').append(theme);
  });
  const toggles = notes.querySelectorAll('.sources button');
  for (const link of notes.querySelectorAll('li a')) {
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
    if (menu.value) location.hash = menu.value;
    menu.value = '';
  });

  function select(element, selected, type) {
    if (selected) element.setAttribute('aria-current', type);
    else element.removeAttribute('aria-current');
  }

  function show() {
    const hash = location.hash.slice(1);
    current = results.has(hash) ? hash : hash === 'schauder' ? defaults.schauder : defaults.analyticity;
    activeMap = maps.schauder.querySelector('a[href="#' + current + '"]') ? 'schauder' : 'analyticity';
    const map = maps[activeMap];
    for (const tab of tabs) select(tab, tab.hash === '#' + activeMap, 'page');
    for (const graph of Object.values(maps)) graph.hidden = graph !== map;
    for (const node of map.querySelectorAll('a')) select(node, node.hash === '#' + current, 'step');
    for (const [id, article] of results) article.hidden = id !== current;
    draw();
    if (compact.matches && results.has(hash)) {
      if (!dialog.open) {
        dialog.append(notes);
        dialog.showModal();
      }
      dialog.scrollTop = 0;
      dialog.querySelector('button').focus({ preventScroll: true });
    } else {
      dialog.close();
      if (notes.parentElement !== inspector) inspector.append(notes);
      if (!compact.matches && inspector.getBoundingClientRect().top < 0) {
        inspector.scrollIntoView({block: 'start'});
      }
    }
  }

  dialog.addEventListener('close', () => {
    if (!compact.matches || dialog.open || !results.has(location.hash.slice(1))) return;
    history.replaceState(null, '', '#' + activeMap);
    maps[activeMap].querySelector('[aria-current]').focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  window.addEventListener('hashchange', show);
  compact.addEventListener('change', show);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hash === location.hash) show();
    if (!compact.matches && (link.closest('footer') || link.closest('.connections') || event.detail === 0)) {
      requestAnimationFrame(() => {
        const heading = results.get(link.hash.slice(1))?.querySelector('h2');
        if (heading) heading.focus({preventScroll: true});
        document.querySelector('.toolbar').scrollIntoView({block: 'nearest'});
      });
    }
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
      if (a.x < b.x) return `M${a.right} ${a.y}H${b.left}${right}`;
      return `M${a.left} ${a.y}H${b.right}${left}`;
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
      edge.classList.toggle('lit', edge.dataset.from === id || edge.dataset.to === id);
    }
  }
  function draw() {
    const map = maps[activeMap];
    const svg = map.querySelector('.edges');
    const boxes = new Map([...map.querySelectorAll('a')].map(n => [n.hash.slice(1), box(n)]));
    svg.replaceChildren();
    for (const [to, b] of boxes) {
      for (const from of results.get(to).dataset.uses.split(' ')) {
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
  for (const map of Object.values(maps)) {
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
