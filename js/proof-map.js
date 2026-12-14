(() => {
  const panel = document.querySelector('.proof');
  if (!panel) return;
  const boxes = Array.from(panel.querySelectorAll('.target'));
  const sections = Array.from(panel.querySelectorAll('.step'));
  const controls = panel.querySelector('.controls');
  const menu = controls.querySelector('select');
  const arrows = Array.from(controls.querySelectorAll('button'));
  const viewport = panel.querySelector('.scroll');
  const hint = panel.querySelector('.hint');
  const initialHint = hint.textContent;
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  let index = 0;
  function fit() {
    const box = boxes[index];
    const left = box.offsetLeft - (viewport.clientWidth - box.offsetWidth) / 2;
    viewport.scrollTo({left,behavior:motion});
    hint.textContent = (viewport.clientWidth < viewport.scrollWidth ? 'Swipe the chart or choose a step below.' : initialHint);
  }
  function show(n, updateURL) {
    if (n < 0 || n >= boxes.length) return;
    index = n;
    boxes.forEach((b,i) => {
      if (i === index) b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
      sections[i].hidden = i !== index;
    });
    menu.selectedIndex = index;
    arrows[0].disabled = !index;
    arrows[1].disabled = index === boxes.length - 1;
    if (updateURL) history.replaceState(null,'',boxes[index].hash);
    fit();
  }
  boxes.forEach((b,i) => b.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(i,true);
  }));
  function fromHash() {
    const target = boxes.findIndex(b => b.hash === location.hash);
    if (target >= 0) {
      show(target,false);
      panel.scrollIntoView({block:'start'});
    }
  }
  arrows.forEach(b => b.addEventListener('click',() => show(index+Number(b.dataset.shift),true)));
  menu.addEventListener('change',() => show(menu.selectedIndex,true));
  controls.hidden = false;
  show(0,false);
  window.addEventListener('hashchange',fromHash);
  window.addEventListener('load',fromHash);
  new ResizeObserver(fit).observe(viewport);
})();
