const $=id=>document.getElementById(id),s=$('s');
let pw=210,ph=297,items=[],sel=-1,caret=0,hist=[],drag,field,fresh,shift=false,caps=false,ctrl=false,clip;
const cx=document.createElement('canvas').getContext('2d');
const fonts=['Arial','Arial Black','Impact','Georgia','Times New Roman','Courier New','Verdana'];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cur=()=>items[sel];
function fillFonts(){$('f').innerHTML=fonts.map(f=>`<option>${esc(f)}</option>`).join('')}
let all=false,redos=[];
let zoom=1,panx=0,pany=0,preview=false,locked=true,ox=0,oy=0,land=true,view='';
const paper=()=>land?[297,210]:[210,297];
function tiles(){const [W,H]=paper(),out=[],seen=new Set();
 for(const o of items){if(o.type=='text'&&!o.text.trim())continue;
  for(let r=Math.floor((o.y-oy)/H);r*H+oy<o.y+o.h-.5;r++)for(let c=Math.floor((o.x-ox)/W);c*W+ox<o.x+o.w-.5;c++){
   const k=r+','+c;if(!seen.has(k)){seen.add(k);out.push({r,c,x:ox+c*W,y:oy+r*H,W,H})}}}
 return out.sort((a,b)=>a.r-b.r||a.c-b.c)}
const state=()=>JSON.stringify(items);
let multi=[];
const picked=()=>all?[...items]:multi.length?multi.filter(o=>items.includes(o)):cur()?[cur()]:[];
function snap(){const t=state();if(hist[hist.length-1]!==t)hist.push(t);if(hist.length>60)hist.shift()}
function draw(o){
 const paint=`fill="${o.fill}" stroke="${o.stroke}" stroke-width=".4"`;
 if(o.type=='ellipse')return `<ellipse cx="${o.x+o.w/2}" cy="${o.y+o.h/2}" rx="${o.w/2}" ry="${o.h/2}" ${paint}/>`;
 if(o.type=='rect')return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" ${paint}/>`;
 const fs=`${o.italic?'italic ':''}${o.bold?'bold ':''}100px "${o.font}"`;cx.font=fs;
 const t=o.text||' ',m=cx.measureText(t),l=-m.actualBoundingBoxLeft,a=m.actualBoundingBoxAscent;
 const bw=Math.max(1,m.actualBoundingBoxRight-l),bh=Math.max(1,a+m.actualBoundingBoxDescent)+(o.underline?14:0);
 return `<g transform="translate(${o.x} ${o.y}) scale(${o.w/bw} ${o.h/bh}) translate(${-l} ${a})" ${paint}><text xml:space="preserve" style='font:${esc(fs)}' vector-effect="non-scaling-stroke">${esc(t)}</text>${o.underline?`<rect x="${l}" y="${bh-a-8}" width="${bw}" height="8" vector-effect="non-scaling-stroke"/>`:''}</g>`;
}
function natural(o){cx.font=`${o.italic?'italic ':''}${o.bold?'bold ':''}100px "${o.font}"`;const m=cx.measureText(o.text||' ');return Math.max(1,m.actualBoundingBoxRight+m.actualBoundingBoxLeft)}
function render(){
 let u=Math.max(pw,ph)/100,h;
 if(preview){const t=tiles(),[W,H]=paper();
  if(!drag){const x0=Math.min(0,...t.map(p=>p.x)),y0=Math.min(0,...t.map(p=>p.y)),x1=Math.max(W,...t.map(p=>p.x+W)),y1=Math.max(H,...t.map(p=>p.y+H));
   u=Math.max(x1-x0,y1-y0)/100;view=`${x0-4*u} ${y0-4*u} ${x1-x0+8*u} ${y1-y0+8*u}`}
  else u=+view.split(' ')[2]/108;
  h=t.map((p,n)=>`<rect x="${p.x}" y="${p.y}" width="${W}" height="${H}" fill="#fff" stroke="#e33" stroke-width="${u/3}"/><text x="${p.x+u}" y="${p.y+3*u}" font-size="${2.5*u}" fill="#e33">Page ${n+1}</text>`).join('');
 }else{const vw=(pw+8*u)/zoom,vh=(ph+8*u)/zoom;view=`${pw/2-vw/2+panx} ${ph/2-vh/2+pany} ${vw} ${vh}`;h=`<rect width="${pw}" height="${ph}" fill="#fff" stroke="#555" stroke-width="${u/5}"/>`}
 s.setAttribute('viewBox',view);
 h+=items.map((o,i)=>`<g data-i="${i}">${draw(o)}<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="transparent"/></g>`).join('');
 if(all)h+=items.map(o=>`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="none" stroke="#0a6cff" stroke-width="${u/4}"/>`).join('');
 const o=all?null:cur();
 if(o){h+=`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="none" stroke="#0a6cff" stroke-width="${u/4}" stroke-dasharray="${u}"/>`;
  for(const [a,b] of [[1,.5],[.5,1],[1,1]])h+=`<rect data-hx="${a==1?1:0}" data-hy="${b==1?1:0}" x="${o.x+a*o.w-1.5*u}" y="${o.y+b*o.h-1.5*u}" width="${3*u}" height="${3*u}" fill="#0a6cff"/>`;
  if(o.type=='text')h+=`<text x="${o.x}" y="${o.y-u}" font-size="${2.5*u}" fill="#0a6cff">${esc(o.text.slice(0,caret)+'|'+o.text.slice(caret))}</text>`}
 s.innerHTML=h;
 $('pw').value=field==$('pw')?$('pw').value:pw;$('ph').value=field==$('ph')?$('ph').value:ph;
 if(o){for(const k of ['w','h'])if(field!=$(k))$(k).value=Math.round(o[k]);$('f').value=o.font||'Arial';
  if(o.fill!='none')$('fill').value=o.fill;$('stroke').value=o.stroke}
 for(const k of ['bold','italic','underline'])$(k).classList.toggle('on',!!(o&&o[k]));
}
function add(type,extra){snap();all=false;items.push(Object.assign({type,x:20,y:Math.max(10,...items.map(o=>o.y+o.h))+10,w:160,h:50,text:'TEXT',font:$('f').value,fill:'#ffffff',stroke:'#000000'},extra));sel=items.length-1;caret=items[sel].text.length;field=null;render()}
function change(fn){if(!picked().length)return;snap();picked().forEach(fn);render()}
$('addT').onclick=()=>{add('text',{text:'',w:30,h:40});$('kb').classList.add('show');$('kbBtn').classList.add('on')};
$('addR').onclick=()=>add('rect');
function put(list){const ids={},made=list.map(o=>{add(o.type,{...o,x:o.x+10,y:o.y+10,g:o.g&&(ids[o.g]=ids[o.g]||'g'+Math.random())});return cur()});if(made.length>1){multi=made;sel=-1;render()}}
const copy=()=>put(picked());
function remove(){const p=picked();if(!p.length)return;snap();items=items.filter(o=>!p.includes(o));sel=-1;all=false;render()}
function undo(){const now=state();let t;do t=hist.pop();while(t===now);if(t===undefined)return;redos.push({from:t,to:now});items=JSON.parse(t);sel=-1;all=false;render()}
function redo(){const r=redos.pop();if(!r||r.from!==state()){redos=[];return}snap();items=JSON.parse(r.to);sel=-1;all=false;render()}
function nudge(dx,dy){change(o=>{o.x+=dx;o.y+=dy})}
function breakApart(){const o=cur();if(all||!o||o.type!='text')return;
 const t=o.text.trim(),parts=/\s/.test(o.text)?o.text.match(/\S+/g)||[]:Array.from(t);if(parts.length<2)return;
 cx.font=`${o.italic?'italic ':''}${o.bold?'bold ':''}100px "${o.font}"`;
 const m=cx.measureText(o.text),L=m.actualBoundingBoxLeft,T=m.actualBoundingBoxAscent,u=o.underline?14:0;
 const sx=o.w/Math.max(1,L+m.actualBoundingBoxRight),sy=o.h/(Math.max(1,T+m.actualBoundingBoxDescent)+u);
 let from=0;const made=parts.map(p=>{const at=o.text.indexOf(p,from);from=at+p.length;
  const n=cx.measureText(p),before=cx.measureText(o.text.slice(0,at)).width;
  return {...o,text:p,x:o.x+sx*(before-n.actualBoundingBoxLeft+L),y:o.y+sy*(T-n.actualBoundingBoxAscent),
   w:sx*Math.max(1,n.actualBoundingBoxLeft+n.actualBoundingBoxRight),h:sy*(Math.max(1,n.actualBoundingBoxAscent+n.actualBoundingBoxDescent)+u)}});
 snap();items.splice(sel,1,...made);caret=cur().text.length;render()}
$('dup').onclick=copy;$('del').onclick=remove;$('undo').onclick=undo;
for(const k of ['bold','italic','underline'])$(k).onclick=()=>change(o=>o[k]=!o[k]);
$('f').onchange=()=>change(o=>o.font=$('f').value);
$('fill').onchange=()=>change(o=>o.fill=$('fill').value);
$('nofill').onclick=()=>change(o=>o.fill='none');
$('stroke').onchange=()=>change(o=>o.stroke=$('stroke').value);
function apply(el){const v=+el.value;if(!(v>0)||v>5000)return;
 if(el.id=='pw')pw=v;else if(el.id=='ph')ph=v;else if(cur())cur()[el.id]=v;render()}
for(const k of ['w','h','pw','ph']){const el=$(k);el.onfocus=()=>{field=el;fresh=true;if(cur())snap()};el.oninput=()=>apply(el);el.onblur=()=>{field=null;render()}}
$('turn').onclick=()=>{[pw,ph]=[ph,pw];render()};
const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse());
s.onpointerdown=e=>{
 if(document.activeElement)document.activeElement.blur();
 all=false;
 if(preview&&!locked){drag={p:point(e),ox,oy,paper:true};s.setPointerCapture(e.pointerId);return}
 if(items.some(o=>o.type=='text'&&!o.text)){items=items.filter(o=>o.type!='text'||o.text);sel=-1}
 const p=point(e),d=e.target.dataset,g=e.target.closest('[data-i]');
 if(d.hx===undefined){sel=g?+g.dataset.i:-1;if(cur())caret=cur().text.length}
 if(cur()){snap();drag={p,o:{...cur()},hx:+d.hx||0,hy:+d.hy||0,size:d.hx!==undefined};s.setPointerCapture(e.pointerId)}
 render()};
s.onpointermove=e=>{if(!drag||drag.pan)return;const p=point(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y,o=cur(),b=drag.o;
 if(drag.paper){ox=drag.ox+dx;oy=drag.oy+dy;return render()}
 if(drag.size){if(drag.hx)o.w=Math.max(5,b.w+dx);if(drag.hy)o.h=Math.max(5,b.h+dy)}else{o.x=b.x+dx;o.y=b.y+dy}render()};
s.onpointerup=s.onpointercancel=()=>{drag=null;render()};
$('font').onchange=async e=>{const file=e.target.files[0];if(!file)return;
 const name=file.name.replace(/\.\w+$/,'').replace(/["'<>&]/g,'');
 try{const f=new FontFace(name,await file.arrayBuffer());await f.load();document.fonts.add(f);
  if(!fonts.includes(name))fonts.push(name);fillFonts();$('f').value=name;change(o=>o.font=name)}
 catch(x){$('font').parentNode.firstChild.textContent='Font failed, try another'}};
$('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({pw,ph,items})],{type:'application/json'}));a.download='design.json';a.click()};
$('open').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());
 const col=c=>/^(none|#[0-9a-f]{6})$/i.test(c)?c:'#000000';
 items=d.items.map(o=>({...o,x:+o.x,y:+o.y,w:+o.w,h:+o.h,text:String(o.text),font:String(o.font).replace(/["'<>&]/g,''),fill:col(o.fill),stroke:col(o.stroke)}));
 pw=+d.pw;ph=+d.ph;sel=-1;render()}catch(x){}e.target.value=''};
function pages(){const [W,H]=paper(),body=items.map(draw).join('');
 $('print').innerHTML=tiles().map(p=>`<svg viewBox="${p.x} ${p.y} ${W} ${H-1}">${body}</svg>`).join('');
 let st=$('pg');if(!st){st=document.createElement('style');st.id='pg';document.head.appendChild(st)}
 st.textContent=`@media print{#print svg{width:${W}mm;height:${H-1}mm}@page{size:A4 ${land?'landscape':'portrait'};margin:0}}`}
addEventListener('beforeprint',pages);
function setPreview(on){preview=on;$('pv').hidden=!on;render()}
$('pr').onclick=()=>setPreview(true);
$('back').onclick=()=>setPreview(false);
$('go').onclick=()=>{pages();window.print()};
$('orient').onclick=()=>{land=!land;$('orient').textContent=land?'Landscape pages':'Portrait pages';render()};
$('lock').onclick=()=>{locked=!locked;$('lock').textContent=locked?'Pages locked':'Pages unlocked: drag them';$('lock').classList.toggle('on',!locked);render()};
$('bigger').onclick=()=>change(o=>{o.w*=1.1;o.h*=1.1});
$('smaller').onclick=()=>change(o=>{o.w/=1.1;o.h/=1.1});
