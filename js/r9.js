(() => {
  const page = document.body.classList;
  if (page.contains('bernstein')) {
    location.replace('foliation.html' + (location.hash || '#bernstein'));
    return;
  }
  if (page.contains('r9') && /^#(step-\d+|proof)$/.test(location.hash)) {
    location.replace('structure.html' + location.hash);
    return;
  }
  const range = document.getElementById('number');
  if (!range) return;
  const control = document.getElementById('accumulate');
  const $ = id => document.getElementById(id);
  const svg = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    return el;
  };
  function draw() {
    const k=Number(range.value);
    if(k===0) control.checked=true;
    control.disabled = k===0;
    const seq=control.checked;
    $('arc-count').value=k;
    $('density').textContent=k%2?k+'/2':k/2;
    $('rays').textContent='≥ '+(k+Number(seq));
    $('interpretation').textContent= k===0 ? 'Since x is an accumulation point and no arc arrives, isolated singularities must approach it.' :
      seq ? 'The isolated points give a direction distinct from every incident arc.' :
      'There could be more rays. The theorem leaves open whether every singular ray carries an arc.';
    const arcs=$('arcs'),points=$('points');
    const rays=$('directions');
    rays.replaceChildren();
    const ray = angle => rays.append(svg('line',{x1:180,y1:122,x2:292,y2:122,transform:'rotate('+angle+' 180 122)'}));
    if(seq) ray(Math.atan(.19)*180/Math.PI);
    arcs.replaceChildren();points.replaceChildren();
    for(let i=0;i<k;i++){
      const angle=360*(i+1)/(k+1)+12;
      ray(angle);
      arcs.append(svg('path',{d:'M180 122 Q234 122 281 '+(i%2 ? 88:158),transform:'rotate('+angle+' 180 122)'}));
    }
    if(seq)for(let i=0;i<9;i++){
      const r=107*Math.pow(.718,i);
      points.append(svg('circle',{cx:180+r,cy:122+.19*r+.0015*r*r,r:Math.min(3.9,.12*r)}));
    }
    $('incidence').setAttribute('aria-label',k+' incident arcs '+(seq?'with a sequence of isolated points':'without isolated points')+' near x.');
  }
  range.addEventListener('input',draw);
  control.addEventListener('change',draw);
  draw();
})();
