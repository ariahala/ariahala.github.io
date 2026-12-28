// Aria Halavati, Zachary Lihn and Luca Spolaor, Appendix L.
// Adapted from https://lspolaor.github.io/r9/assets/r9/scherk.html
(()=>{
 const root=document.getElementById('r9-scherk');
 const [stage,cut]=root.querySelectorAll('canvas'), [spin,angle]=root.querySelectorAll('input');
 const [sLabel,aLabel]=root.querySelectorAll('output');
 const {PI,sin,cos,sinh,cosh,asinh,sqrt,abs,min,max,round,floor,ceil}=Math;
 const deg=PI/180,L=2.26,half=1.5*PI,points=[],faces=[];
 const palette=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 const probe=document.createElement('span');
 probe.hidden=true;
 root.appendChild(probe);
 function color(name){
   probe.style.color='var(--'+name+')';
   palette.fillStyle=getComputedStyle(probe).color;
   palette.fillRect(0,0,1,1);
   return Array.from(palette.getImageData(0,0,1,1).data).slice(0,3);
 }
 function mix(c,d,f){return c.map((v,j)=>v*(1-f)+d[j]*f)}
 function css(c){return 'rgb('+c.map(round).join(',')+')'}
 for(let n=-1;n<=1;n++) for(const sign of [-1,1]) for(const swap of [false,true]){
   const m=48,k=25;
   for(let i=0;i<=m;i++){
     const y=n*PI+PI/2*sin(PI*(i/m-.5)),u=i===0||i===m?0:-cos(y),r=asinh(sqrt(abs(u)));
     for(let j=0;j<=k;j++){
       let x=sign*(r+(L-r)*j/k),z=x?asinh(-u/sinh(x)):0;
       if(swap)[x,z]=[z,x];
       let nx=cosh(x)*sinh(z),ny=sin(y),nz=cosh(z)*sinh(x),d=Math.hypot(nx,ny,nz);
       let a=points.push([x,y,z,nx/d,ny/d,nz/d])-1;
       if(i&&j)faces.push([a-k-2,a-k-1,a],[a-k-2,a-1,a]);
     }
   }
 }
 let frame=0;
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 function size(c){
   const scale=min(2,Math.max(1.5,devicePixelRatio||1));
   const w=max(1,round(c.clientWidth*scale)),h=max(1,round(c.clientHeight*scale));
   if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
   return [c.getContext('2d'),w,h];
 }
 function draw(){
   frame=0;
   const blue=color('viz-series-1'),gold=color('viz-series-2'),bg=color('background'),ink=color('foreground');
   const [g,W,H]=size(stage),[h,U,V]=size(cut);
   // The mesh uses y = Y − π, so sinh(x) sinh(z) = cos(y).
   const az=Number(spin.value)*deg,slice=(Number(angle.value)-180)*deg,tilt=.43;
   cut.setAttribute('aria-label', 'Slice at '+angle.value+' degrees. '+(Math.abs(cos(slice))<1e-8
     ? 'The section is a cross.' : cos(slice)>0 ? 'The branches lie in the upper right and lower left.' : 'The branches lie in the upper left and lower right.'));
   sLabel.value=spin.value+'°';aLabel.value=angle.value+'°';
   const sa=sin(az),ca=cos(az),st=sin(tilt),ct=cos(tilt);
   const scale=min(.965*W/(2*(half*abs(ca)+L*abs(sa))),.965*H/(2*(L*ct+st*(half*abs(sa)+L*abs(ca)))));
   const raster=g.createImageData(W,H),data=raster.data,depth=new Float32Array(W*H).fill(-1e5);
   const shade=[blue,gold].map(c=>Array.from({length:256},(_,i)=>{
      const rgb=mix(mix(c,bg,.11),i<130?[0,0,0]:[255,255,255],i<130?(130-i)/180:(i-130)/205);
      return rgb.map(round)
   }));
   const view=points.map(([x,y,z,nx,ny,nz])=>{
     const d=x*ca-y*sa;
     return [W/2+scale*(y*ca+x*sa),H/2-scale*(z*ct-d*st),d*ct+z*st,(nx*ca-ny*sa)*ct+nz*st,
       nx*.34-ny*.39+nz*.856,y,x,z];
   });
   const gridWidth=.67/scale;
   for(const [a,b,c] of faces){
     const A=view[a],B=view[b],C=view[c],i0=max(0,ceil(min(A[0],B[0],C[0]))),i1=min(W-1,floor(max(A[0],B[0],C[0]))),
       j0=max(0,ceil(min(A[1],B[1],C[1]))),j1=min(H-1,floor(max(A[1],B[1],C[1])));
     const m=B[0]-A[0],n=B[1]-A[1],u=C[0]-A[0],v=C[1]-A[1],D=m*v-u*n;
     if(abs(D)<1e-6)continue;
     for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
       const s=((i-A[0])*v-(j-A[1])*u)/D,t=((j-A[1])*m-(i-A[0])*n)/D,r=1-s-t;
       if(s<-.00001||t<-.00001||r<-.00001)continue;
       const idx=j*W+i,dist=r*A[2]+s*B[2]+t*C[2];
       if(dist<depth[idx])continue;
       depth[idx]=dist;
       const f=r*A[3]+s*B[3]+t*C[3],side=f>0?0:1;
       const light=(side?-1:1)*(r*A[4]+s*B[4]+t*C[4]);
       const y=r*A[5]+s*B[5]+t*C[5],x=r*A[6]+s*B[6]+t*C[6],z=r*A[7]+s*B[7]+t*C[7];
       const radius=Math.hypot(x,z);
       const mesh=abs(y-round(y*6/PI)*PI/6)<gridWidth||abs(radius-round(radius*2)*.5)<gridWidth;
       const level=max(0,min(255,round(76+80*light+62*abs(f)+6*dist-(mesh?27:0))));
       const rgb=abs(y-slice)<gridWidth*3.3?ink:shade[side][level],p=4*idx;
       data[p]=rgb[0];data[p+1]=rgb[1];data[p+2]=rgb[2];data[p+3]=255;
     }
   }
   g.putImageData(raster,0,0);
   const k=cos(slice),atZero=abs(k)<1e-8;
   const pix=h.createImageData(U,V),clrs=[mix(bg,blue,.57),mix(bg,gold,.52)];
   for(let j=0;j<V;j++)for(let i=0;i<U;i++){
     const x=L*(2*(i+.5)/U-1),z=L*(1-2*(j+.5)/V),p=4*(j*U+i);
     const rgb=clrs[sinh(x)*sinh(z)>k?0:1];
     pix.data[p]=rgb[0];pix.data[p+1]=rgb[1];pix.data[p+2]=rgb[2];pix.data[p+3]=255;
   }
   h.putImageData(pix,0,0);
   h.beginPath();h.strokeStyle=css(ink);h.lineWidth=3.5;
   if(atZero){
     h.moveTo(U/2,0);h.lineTo(U/2,V);h.moveTo(0,V/2);h.lineTo(U,V/2);
   }else for(const side of [-1,1]){
     const r0=asinh(abs(k)/sinh(L));
     for(let i=0;i<=280;i++){
       const x=side*(r0+(L-r0)*(i/280)**2),z=asinh(k/sinh(x));
       h[i?'lineTo':'moveTo'](U/2*(1+x/L),V/2*(1-z/L));
     }
   }
   h.stroke();
 }
 let start=null;
 stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);start=[e.clientX,+spin.value]});
 stage.addEventListener('pointermove',e=>{
   if(!start)return;
   spin.value=round(((start[1]+(e.clientX-start[0])*270/stage.clientWidth+900)%360)-180);schedule();
 });
 stage.addEventListener('lostpointercapture',()=>{start=null});
 for(const el of [spin,angle]) el.addEventListener('input',schedule);
 const frameElement = window.frameElement;
 function resize(){
   if(frameElement) frameElement.style.height=Math.ceil(document.body.getBoundingClientRect().height)+2+'px';
   schedule();
 }
 new ResizeObserver(resize).observe(document.body);
 const theme = frameElement ? parent.document.documentElement : document.documentElement;
 const updateTheme = () => {
   if(frameElement) document.documentElement.dataset.theme=theme.dataset.theme;
   schedule();
 };
 new MutationObserver(updateTheme).observe(theme,{attributes:true,attributeFilter:['data-theme']});
 updateTheme();
})();
