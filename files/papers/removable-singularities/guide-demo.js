(() => {
  const demo = document.getElementById('gap-demo');
  if (!demo) return;
  const slider = demo.querySelector('input');
  const sheet = demo.querySelector('#gap-demo-sheet');
  const value = demo.querySelector('#gap-demo-value');
  const fill = demo.querySelector('#gap-demo-fill');
  const factor = demo.querySelector('#gap-demo-factor');

  function updateGap() {
    // The control moves in hundredths of a decade. SVG coordinates use
    // 400 units per T r(x), with x at 180 and the third crossing at 308.
    const gap = 10 ** (Number(slider.value) / 100);
    const label = String(Number(gap.toPrecision(3)));
    value.textContent = label;
    slider.setAttribute('aria-valuetext', label);
    sheet.setAttribute('transform', 'translate(' + (180 + 400 * gap) + ' 0)');
    // Keep the label clear of both fixed crossings.
    const side = gap > .16 ? -1 : 1;
    sheet.querySelector('path:nth-child(2)').setAttribute('d', 'M0 31L' + (12 * side) + ' 21');
    sheet.querySelector('text').setAttribute('x', 18 * side);
    const weight = (2 * gap) ** 0.25;
    fill.style.width = (100 * weight) + '%';
    factor.textContent = weight.toFixed(3);
  }

  slider.addEventListener('input', updateGap);
  updateGap();
})();
