(()=>{
'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

// Oblique three-space in R^(p+1) × R^(q+1) with orthonormal coordinates (x,y,z).
// X+ = (x,y,z/√5,0,...), X− = (2z/√5,0,...). Then x²+y² = (4p/q − 1) z² / 5.
// Use orthographic projection and split each ring at the two tangent generators.
function coneFigure() {
  const view = $('#cone'), ctx = view.getContext('2d');
  const pi = Math.PI, {sin,cos} = Math;
  const initial = {angle:-.39, tilt:.44};
  let {angle,tilt}=initial, model='33', drag, frame;
  const ratio = () => model==='33' ? Math.sqrt(3/5) : Math.sqrt(1/5);

  function render() {
    frame=null;
    const rect=view.getBoundingClientRect();
    if(!rect.width || !rect.height) return;
    const dpr=Math.min(4, Math.max(rect.width<480?4:2.5,window.devicePixelRatio || 1));
    view.width=Math.round(rect.width*dpr);view.height=Math.round(rect.height*dpr);
    const w=660,h=524, small=rect.width<460;
    ctx.setTransform(view.width/w,0,0,view.height/h,view.width/2,view.height/2);
    ctx.rotate(angle);
    const k=ratio(), c=cos(tilt), s=sin(tilt);
    const width=Math.abs(c*cos(angle))+k*Math.hypot(s*cos(angle),sin(angle));
    const height=Math.abs(c*sin(angle))+k*Math.hypot(s*sin(angle),cos(angle));
    const scale=Math.min(305/width,231/height,283);
    const dark=document.documentElement.dataset.theme==='dark';
    const ink=dark?'#b3cde9':'#123f73';
    // The thin dashed line is the axis of this section.
    ctx.save();ctx.strokeStyle='rgba(25,65,57,.44)';ctx.lineWidth=.85;
    const run=Math.min(scale*c+112,310/Math.abs(cos(angle)),245/Math.abs(sin(angle)));
    ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(-run,0);ctx.lineTo(run,0);ctx.stroke();ctx.restore();

    for (const sign of [-1,1]) {
      const edge=Math.acos(sign*k*Math.tan(tilt));
      const point=(a,r=1)=>[scale*r*(sign*c-k*s*cos(a)),scale*r*k*sin(a)];
      // Each visible face is a circular sector projected onto the picture plane.
      function face(a,b,inside) {
        const path=new Path2D();path.moveTo(0,0);
        const outer=new Path2D();
        for(let i=0;i<=200;i++){
          const xy=point(a+(b-a)*i/200);
          path.lineTo(...xy);
          if(!i) outer.moveTo(...xy); else outer.lineTo(...xy);
        }
        path.closePath();
        const off=sign===1 ? -pi : 0;
        const gradient=ctx.createConicGradient(off,0,0);
        const stops=[];
        for(let i=0;i<=100;i++){
          const t=a+(b-a)*i/100, [x,y]=point(t);
          const light=inside ? .46-.34*sin(t+.28) : .39+.28*sin(t-.76*sign)-.065*cos(3*t);
          const v=Math.max(.025,Math.min(1,light));
          const rgb=(dark?[30+68*v,49+66*v,75+65*v]:[250-148*v,253-118*v,255-83*v]).map(Math.round);
          let stop=(Math.atan2(y,x)-off)/(2*pi);
          if(stop<0) stop+=1;
          stops.push([stop,'rgb('+rgb.join(',')+')']);
        }
        stops.sort((a,b)=>a[0]-b[0]).forEach(([t,color])=>gradient.addColorStop(t,color));
        ctx.fillStyle=gradient;ctx.fill(path);
        ctx.strokeStyle=ink;ctx.lineWidth=1.1;ctx.stroke(path);
        // Parallel sections and straight rulings. Bolder every fifth latitude.
        ctx.save();ctx.clip(path);
        const lines=small?(inside?28:32):(inside?41:53);
        for(let i=1;i<lines;i++){
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(...point(a+(b-a)*i/lines));
          ctx.strokeStyle=dark?'#b0d1eea0':inside?'#1949789e':'#143e6cbf';
          ctx.lineWidth=small?1.08:(i%4 ? .63 : .95);ctx.stroke();
        }
        const rings=small?24:36;
        for(let j=1;j<=rings;j++){
          const r=j/rings;
          ctx.save();ctx.scale(r,r);
          ctx.lineWidth=(small?1.06:(j%6===0?1.08:.66))/r;
          ctx.strokeStyle=dark?'#b2d8feb3':inside?'#1f4f83a6':'#174574d4';ctx.stroke(outer);ctx.restore();
        }
        ctx.restore();
        ctx.strokeStyle=ink;ctx.lineWidth=1.25;ctx.stroke(outer);
      }
      if(sign===1) face(edge,2*pi-edge,true);
      face(-edge,edge,false);
    }
    ctx.resetTransform();ctx.setTransform(view.width/w,0,0,view.height/h,view.width/2,view.height/2);
    // Keep the vertex and its annotation in screen coordinates during rotation.
    ctx.fillStyle=dark?'#ffaf82':'#aa4322';ctx.strokeStyle=dark?'#ffaf82':'#aa4322';
    const anchored=angle===initial.angle && tilt===initial.tilt;
    if(anchored){
      ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(-38,-109);ctx.lineTo(-77,-109);
      ctx.lineWidth=1;ctx.stroke();
      ctx.font='italic '+(small?29:22)+'px Georgia, serif';ctx.textAlign='right';ctx.fillText('vertex',-86,-104);
    }
    ctx.beginPath();ctx.arc(0,0,small?6.7:5.3,0,pi*2);ctx.lineWidth=2;ctx.strokeStyle='#f9f8f3';ctx.stroke();ctx.fill();
    $('#reset').classList.toggle('visible',!anchored);
  }
  function queue() { if(!frame) frame=requestAnimationFrame(render); }
  function turn(a,t) {
    angle=a;tilt=Math.min(.85,Math.max(.07,t));queue();
  }
  function reset() {turn(initial.angle,initial.tilt)}
  $('#reset').addEventListener('click',reset);
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag) return;
    view.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,a:angle,t:tilt,id:e.pointerId};
  });
  view.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    turn(drag.a+(e.clientX-drag.x)*3.3/view.clientWidth,drag.t+(e.clientY-drag.y)*1.8/view.clientHeight);
  });
  view.addEventListener('lostpointercapture',()=>drag=null);
  view.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]}[e.key];
    if(d) {e.preventDefault();turn(angle+d[0],tilt+d[1]);}
    if(e.key==='Home') {e.preventDefault();reset()}
  });
  $$('[data-cone]').forEach(button=>button.addEventListener('click',()=>{
    model=button.dataset.cone;
    $$('[data-cone]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    $('#cone-index').textContent=model==='33'?'3,3':'2,4';
    view.setAttribute('aria-label','A three-dimensional section of '+(model==='33'?'the Simons cone':'C 2,4')+'. Drag or use arrow keys to rotate. Press Home to restore the view.');
    queue();
  }));
  new ResizeObserver(queue).observe(view);
  new MutationObserver(queue).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  document.fonts.ready.then(queue);
  render();
}

if($('#cone')) coneFigure();
})();
