// A two-sheet example. The many-sheet update uses a logarithmic average.
(() => {
  const control = document.querySelector('#relative-gap');
  const figure = control.closest('figure');
  const top = figure.querySelector('#upper-sheet');
  const point = figure.querySelector('#upper-point');
  const segment = figure.querySelector('#gap-segment');
  const label = figure.querySelector('#gap-label');
  const fraction = figure.querySelector('#gap-fraction');
  const factor = figure.querySelector('#gap-factor');
  function showGap() {
    const ratio = control.valueAsNumber / 100;
    const height = 240 * ratio; // p and x are 240 SVG units apart.
    top.setAttribute('transform', `translate(0 ${-height})`);
    point.setAttribute('cy', 102 - height);
    segment.setAttribute('d', `M274 102 V${102 - height}`);
    label.setAttribute('y', height < 25 ? 94 - height : 108 - height / 2);
    fraction.value = ratio.toFixed(2);
    factor.value = Math.sqrt(ratio).toFixed(2);
    control.setAttribute('aria-valuetext', fraction.value);
  }
  control.addEventListener('input', showGap);
  showGap();
  figure.querySelector('.gap-control').hidden = false;
})();
