// Toolbox, menus, colour palette, rulers and status bar
for(const m of document.querySelectorAll('.menu'))m.onchange=()=>{const t=$(m.value);m.selectedIndex=0;t.click()};
$('pick').onclick=()=>{$('kb').classList.remove('show');$('kbBtn').classList.remove('on')};
$('addE').onclick=()=>add('ellipse',{w:80,h:80});
$('zin').onclick=()=>{zoom=zoom>=4?1:zoom*2;if(zoom==1)panx=pany=0;$('zoom').value=zoom;render()};
$('zoom').onchange=()=>{zoom=+$('zoom').value;panx=pany=0;render()};
// Tap a colour to fill; hold it to colour the outline
for(const c of ['none','#000000','#404040','#808080','#c0c0c0','#ffffff','#1f2a8c','#0000ff','#00a0e0','#00c0c0','#009040','#ffe000','#ff8000','#ff0000','#e00070','#ff00ff','#800080','#805030','#ffb0c0']){
 const b=document.createElement('button');b.title=c;b.style.background=c=='none'?'':c;b.textContent=c=='none'?'✕':'';
 let timer,held;const outline=()=>{held=true;change(o=>o.stroke=c)};
 b.onpointerdown=()=>{held=false;timer=setTimeout(outline,500)};
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(timer);
 b.onclick=()=>{if(!held)change(o=>o.fill=c)};
 b.oncontextmenu=e=>{e.preventDefault();clearTimeout(timer);if(!held)outline()};
 $('pal').appendChild(b)}
function ruler(){const m=s.getScreenCTM();if(!m)return;
 const step=[5,10,20,50,100,200,500,1000].find(v=>v*m.a>=34)||2000;
 for(const [id,across] of [['rx',true],['ry',false]]){const el=$(id),box=el.getBoundingClientRect(),len=across?box.width:box.height;
  const zero=across?m.e-box.left:m.f-box.top;let h='';
  for(let v=Math.ceil(-zero/m.a/step)*step;zero+v*m.a<len;v+=step){const p=zero+v*m.a;
   h+=across?`<path d="M${p} 10v8" stroke="currentColor"/><text x="${p+2}" y="9" fill="currentColor">${v}</text>`
    :`<path d="M10 ${p}h8" stroke="currentColor"/><text transform="translate(9 ${p-2}) rotate(-90)" fill="currentColor">${v}</text>`}
  el.innerHTML=h}}
const baseRender=render;
render=function(){baseRender();ruler();const o=cur();$('info').textContent=o?`${o.type}: ${Math.round(o.w)} × ${Math.round(o.h)} mm`:'Nothing selected'};
s.addEventListener('pointermove',e=>{const p=point(e);$('pos').textContent=`( ${Math.round(p.x)}, ${Math.round(p.y)} ) mm`;
 if(drag&&drag.pan){const m=s.getScreenCTM();panx=drag.px-(e.clientX-drag.cx)/m.a;pany=drag.py-(e.clientY-drag.cy)/m.a;render()}});
// Drag empty space to move around when zoomed in
s.addEventListener('pointerdown',e=>{if(zoom>1&&!drag&&!preview){drag={pan:true,p:point(e),px:panx,py:pany,cx:e.clientX,cy:e.clientY};s.setPointerCapture(e.pointerId)}});
new ResizeObserver(()=>render()).observe($('desk'));
