// Zip fonts, import, export/PDF, long-press menu, grouping, box select, offline
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const GEO=['d','points','x','y','width','height','cx','cy','r','rx','ry','x1','y1','x2','y2'],TAGS=['path','rect','circle','ellipse','polygon','polyline','line'];
const baseDraw=draw;
draw=function(o){
 const box=`x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"`;
 if(o.type=='image'){if(!/^data:image\//.test(o.src))return'';const [l,t,r,b]=o.c||[0,0,0,0],W=1-l-r,H=1-t-b;
  return `<svg ${box} viewBox="${l} ${t} ${W} ${H}" preserveAspectRatio="none"><image width="1" height="1" preserveAspectRatio="none" href="${esc(o.src)}"/></svg>`}
 if(o.type=='shape'){if(!TAGS.includes(o.tag))return'';
  const a=GEO.filter(k=>k in o.a).map(k=>`${k}="${esc(o.a[k])}"`).join(' '),[vx,vy,vw,vh]=o.vb.map(Number);
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.w/vw} ${o.h/vh}) translate(${-vx} ${-vy})" fill="${o.fill}" stroke="${o.stroke}" stroke-width="${+o.sw||0}"><g transform="matrix(${o.m.map(Number).join(' ')})"><${o.tag} ${a}/></g></g>`}
 return baseDraw(o)};
const gid=()=>'g'+Math.random().toString(36).slice(2);
const mates=o=>o.g?items.filter(i=>i.g===o.g):[o];
function bounds(l){const x=Math.min(...l.map(o=>o.x)),y=Math.min(...l.map(o=>o.y));return{x,y,w:Math.max(...l.map(o=>o.x+o.w))-x,h:Math.max(...l.map(o=>o.y+o.h))-y}}
let marquee;
const prevRender=render;
render=function(){prevRender();const u=+s.getAttribute('viewBox').split(' ')[2]/108;
 const frame=(b,c)=>s.insertAdjacentHTML('beforeend',`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="${c}" stroke-width="${u/3}" stroke-dasharray="${u}" pointer-events="none"/>`);
 const l=multi.filter(o=>items.includes(o));if(l.length){frame(bounds(l),'#0a6cff');$('info').textContent=l.length+' objects selected'}
 if(marquee)frame(marquee,'#f80')};
// touch: tap = left click, hold = right click, hold on empty space then drag = box select
const down=s.onpointerdown,move=s.onpointermove,up=s.onpointerup;let timer,start;
function choose(l){all=false;if(l.length>1){multi=l;sel=-1}else{multi=[];sel=l.length?items.indexOf(l[0]):-1;if(cur())caret=(cur().text||'').length}render()}
function dragList(l,p){snap();drag={list:l.map(o=>[o,o.x,o.y]),p}}
function closeMenu(){const m=$('ctx');if(m)m.remove()}
s.onpointerdown=e=>{closeMenu();const p=point(e),g=e.target.closest('[data-i]'),o=g&&items[+g.dataset.i],handle=e.target.dataset.hx!==undefined;
 start={x:e.clientX,y:e.clientY};clearTimeout(timer);s.setPointerCapture(e.pointerId);
 if(preview&&locked){if(!items.length)return;choose([...items]);dragList(items,p);return}
 if(o&&multi.includes(o)){dragList(multi,p)}
 else{multi=[];down(e);if(o&&o.g&&!handle){choose(mates(o));dragList(multi,p)}}
 if(!preview&&!handle)timer=setTimeout(()=>{if(o){drag=null;openMenu(start.x,start.y)}else{drag={box:true,p};choose([])}},500)};
s.onpointermove=e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)clearTimeout(timer);
 const p=point(e);
 if(drag&&drag.list){for(const [o,x,y] of drag.list){o.x=x+p.x-drag.p.x;o.y=y+p.y-drag.p.y}return render()}
 if(drag&&drag.box){marquee={x:Math.min(p.x,drag.p.x),y:Math.min(p.y,drag.p.y),w:Math.abs(p.x-drag.p.x),h:Math.abs(p.y-drag.p.y)};return render()}
 move(e)};
s.onpointerup=s.onpointercancel=e=>{clearTimeout(timer);const b=marquee;marquee=null;
 if(b){drag=null;return choose([...new Set(items.filter(o=>o.x<b.x+b.w&&o.x+o.w>b.x&&o.y<b.y+b.h&&o.y+o.h>b.y).flatMap(mates))])}
 up(e)};
s.oncontextmenu=e=>e.preventDefault();
function openMenu(x,y){const key=k=>()=>{ctrl=true;press(k)};
 const list=[['Group',()=>{if(picked().length<2)return;const id=gid();change(o=>o.g=id)}],['Ungroup',()=>{change(o=>delete o.g);choose([])}],
  ['Copy',key('c')],['Cut',key('x')],['Paste',key('v')],['Duplicate',key('d')],['Delete',remove],
  ['To front',()=>{const l=picked();snap();items=items.filter(o=>!l.includes(o)).concat(l);choose(l)}],
  ['To back',()=>{const l=picked();snap();items=l.concat(items.filter(o=>!l.includes(o)));choose(l)}],['Select all',key('a')]];
 if(picked().some(o=>o.type=='image')){['left','top','right','bottom'].forEach((n,i)=>list.push(['Crop '+n,()=>change(o=>{if(o.type!='image')return;const c=[...(o.c||[0,0,0,0])];if(c[i]+c[(i+2)%4]>.85)return;c[i]+=.05;if(i%2)o.h*=1-.05/(1-c[i]-c[(i+2)%4]+.05);else o.w*=1-.05/(1-c[i]-c[(i+2)%4]+.05);o.c=c})]));list.push(['Reset crop',()=>change(o=>delete o.c)])}
 const m=document.createElement('div');m.id='ctx';
 for(const [t,f] of list){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{closeMenu();f()};m.appendChild(b)}
 document.body.appendChild(m);m.style.left=Math.min(x,innerWidth-m.offsetWidth)+'px';m.style.top=Math.max(0,Math.min(y,innerHeight-m.offsetHeight))+'px'}
// fonts: single files or a zip, remembered for offline use
const fontData={};
const dataURL=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function useFont(file,buf){const name=file.split('/').pop().replace(/\.\w+$/,'').replace(/["'<>&]/g,'');
 const f=new FontFace(name,buf);await f.load();document.fonts.add(f);fontData[name]=await dataURL(new Blob([buf],{type:'font/ttf'}));
 if(!fonts.includes(name))fonts.push(name);fillFonts();return name}
async function unzip(buf){const v=new DataView(buf),out=[];let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;
 if(e<0)throw 0;let p=v.getUint32(e+16,true);
 for(let n=v.getUint16(e+10,true);n--;){const how=v.getUint16(p+10,true),size=v.getUint32(p+20,true),len=v.getUint16(p+28,true),at=v.getUint32(p+42,true);
  const name=new TextDecoder().decode(new Uint8Array(buf,p+46,len));p+=46+len+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  if(!/\.(ttf|otf|woff2?)$/i.test(name)||/__MACOSX|\/\./.test(name))continue;
  let data=buf.slice(at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true)).slice(0,size);
  if(how==8)data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  out.push([name,data])}
 return out}
const note=t=>$('info').textContent=t;
$('font').onchange=async e=>{const file=e.target.files[0];if(!file)return;e.target.value='';let last,count=0;
 try{const list=/\.zip$/i.test(file.name)?await unzip(await file.arrayBuffer()):[[file.name,await file.arrayBuffer()]];
  for(const [n,b] of list)try{last=await useFont(n,b);count++;await(await caches.open('fonts')).put('userfont/'+encodeURIComponent(n.split('/').pop()),new Response(b))}catch(x){}
 }catch(x){}
 if(last){$('f').value=last;change(o=>o.font=last)}note(count?count+' font(s) added':'No usable font found')};
(async()=>{try{const c=await caches.open('fonts');for(const k of await c.keys())await useFont(decodeURIComponent(k.url.split('/').pop()),await(await c.match(k)).arrayBuffer());render()}catch(x){}})();
// import photos and SVG
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
async function importPhoto(file){const i=await loadImg(await dataURL(file)),k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');
 c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);
 add('image',{src:c.toDataURL(file.type=='image/jpeg'?'image/jpeg':'image/png'),w:150,h:150*c.height/c.width})}
function importSVG(text){const svg=new DOMParser().parseFromString(text,'image/svg+xml').documentElement;if(svg.nodeName!='svg')throw 0;
 svg.querySelectorAll('script,foreignObject,image,use').forEach(n=>n.remove());
 svg.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{if(/^on|href/i.test(a.name))n.removeAttribute(a.name)}));
 const host=document.createElement('div');host.style.cssText='position:fixed;left:-9999px;top:0';host.appendChild(document.importNode(svg,true));document.body.appendChild(host);
 const root=host.firstChild,vb=root.viewBox.baseVal;if(vb&&vb.width){root.setAttribute('width',vb.width);root.setAttribute('height',vb.height)}
 const base=root.getScreenCTM().inverse(),hex=c=>{const n=c.match(/[\d.]+/g);return c.startsWith('rgb')?'#'+n.slice(0,3).map(v=>(+v|0).toString(16).padStart(2,'0')).join(''):c=='none'?'none':'#808080'};
 const found=[];
 for(const el of root.querySelectorAll([...TAGS,'text'].join(','))){if(el.closest('defs,clipPath,mask,symbol,pattern'))continue;
  const m=base.multiply(el.getScreenCTM()),b=el.getBBox(),cs=getComputedStyle(el);
  const pts=[[0,0],[1,0],[0,1],[1,1]].map(([i,j])=>new DOMPoint(b.x+i*b.width,b.y+j*b.height).matrixTransform(m)),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(.1,Math.max(...xs)-x),h=Math.max(.1,Math.max(...ys)-y);
  const o={x,y,w,h,fill:hex(cs.fill),stroke:hex(cs.stroke),sw:parseFloat(cs.strokeWidth)||0};
  if(el.localName=='text')Object.assign(o,{type:'text',text:el.textContent.trim(),font:cs.fontFamily.split(',')[0].replace(/["'<>&]/g,'')});
  else{const a={};for(const k of GEO)if(el.hasAttribute(k))a[k]=el.getAttribute(k);Object.assign(o,{type:'shape',tag:el.localName,a,m:[m.a,m.b,m.c,m.d,m.e,m.f],vb:[x,y,w,h]})}
  found.push(o)}
 host.remove();if(!found.length)throw 0;
 const all_=bounds(found),k=Math.min(25.4/96,(pw-20)/all_.w,(ph-20)/all_.h),id=gid();snap();
 for(const o of found){o.x=10+(o.x-all_.x)*k;o.y=10+(o.y-all_.y)*k;o.w*=k;o.h*=k;o.g=id;items.push(o)}
 choose(found)}
$('imp').onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(/svg/i.test(f.type+f.name))importSVG(await f.text());else await importPhoto(f)}catch(x){note('Could not import that file')}};
// export
function svgText(b,pxW,pxH){const css=Object.entries(fontData).filter(([n])=>items.some(o=>o.font==n)).map(([n,d])=>`@font-face{font-family:"${n}";src:url(${d})}`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${pxW}" height="${pxH}"><style>${css}</style>${items.map(draw).join('')}</svg>`}
async function raster(b,dpi,white){const k=Math.min(dpi/25.4,4000/Math.max(b.w,b.h)),c=document.createElement('canvas');c.width=Math.round(b.w*k);c.height=Math.round(b.h*k);
 const i=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgText(b,c.width,c.height))),g=c.getContext('2d');
 await new Promise(r=>setTimeout(r,200));if(white){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}g.drawImage(i,0,0);return c}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
async function makePDF(){const list=preview?tiles():[{x:0,y:0,W:pw,H:ph}];if(!list.length)return note('Nothing to save');note('Making PDF…');
 const parts=[],at=[];let len=0;const put=d=>{const b=new Blob([d]);parts.push(b);len+=b.size};
 const obj=(n,head,stream)=>{at[n]=len;put(`${n} 0 obj\n${head}\n`);if(stream){put('stream\n');put(stream);put('\nendstream\n')}put('endobj\n')};
 put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${list.length}/Kids[${list.map((p,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 for(const [i,p] of list.entries()){const n=3+i*3,W=(p.W*72/25.4).toFixed(2),H=(p.H*72/25.4).toFixed(2);
  const c=await raster({x:p.x,y:p.y,w:p.W,h:p.H},200,true),jpg=Uint8Array.from(atob(c.toDataURL('image/jpeg',.92).split(',')[1]),x=>x.charCodeAt(0)),draw_=`q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
  obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R>>`);
  obj(n+1,`<</Length ${draw_.length}>>`,draw_);
  obj(n+2,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`,jpg)}
 const x=len,count=at.length;put(`xref\n0 ${count}\n0000000000 65535 f \n`+at.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 download(new Blob(parts,{type:'application/pdf'}),'drawit.pdf');note('PDF saved to Downloads')}
$('exp').onchange=async()=>{const t=$('exp').value;$('exp').value='';try{
 if(t=='PDF')return await makePDF();if(!items.length)return note('Nothing to export');const b=bounds(items);
 if(t=='SVG')download(new Blob([svgText(b,b.w+'mm',b.h+'mm')],{type:'image/svg+xml'}),'drawit.svg');
 if(t=='PNG')(await raster(b,200)).toBlob(x=>download(x,'drawit.png'))}catch(x){note('Export failed')}};
const saveDesign=$('save').onclick;$('save').onclick=()=>preview?makePDF():saveDesign();
render();
// preview: 8 drag points around the whole design (corners keep shape, sides stretch)
const handleRender=render;
render=function(){
 if(preview&&items.length){multi=[...items];sel=-1;all=false}
 handleRender();
 if(!preview||!items.length)return;
 const b=bounds(items),u=+s.getAttribute('viewBox').split(' ')[2]/108;
 for(const hx of [0,.5,1])for(const hy of [0,.5,1]){if(hx==.5&&hy==.5)continue;
  const x=b.x+hx*b.w,y=b.y+hy*b.h,box=(r,a)=>`<rect data-h="${hx} ${hy}" x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" ${a}/>`;
  s.insertAdjacentHTML('beforeend',box(u*3,'fill="transparent"')+box(u*1.1,'fill="#0a6cff"'))}};
const handleDown=s.onpointerdown,handleMove=s.onpointermove;
s.onpointerdown=e=>{const h=e.target.dataset.h;if(!preview||!h)return handleDown(e);
 clearTimeout(timer);start=null;s.setPointerCapture(e.pointerId);snap();
 const [hx,hy]=h.split(' ').map(Number),b=bounds(items);
 drag={size8:true,hx,hy,p:point(e),w:b.w,h:b.h,ax:b.x+(1-hx)*b.w,ay:b.y+(1-hy)*b.h,old:items.map(o=>[o,{...o}])}};
s.onpointermove=e=>{if(!drag||!drag.size8)return handleMove(e);
 const d=drag,p=point(e),dx=(d.hx*2-1)*d.w,dy=(d.hy*2-1)*d.h,mx=p.x-d.p.x,my=p.y-d.p.y;
 let kx=d.hx==.5?1:(dx+mx)/dx,ky=d.hy==.5?1:(dy+my)/dy;
 if(d.hx!=.5&&d.hy!=.5)kx=ky=1+(mx*dx+my*dy)/(dx*dx+dy*dy);
 kx=Math.max(.05,kx);ky=Math.max(.05,ky);
 for(const [o,was] of d.old){o.x=d.ax+(was.x-d.ax)*kx;o.y=d.ay+(was.y-d.ay)*ky;o.w=was.w*kx;o.h=was.h*ky}
 render()};
const backButton=$('back').onclick;$('back').onclick=()=>{multi=[];backButton()};
// Ctrl+S keeps the design inside the app, also offline
async function keep(){try{const c=await caches.open('design');await c.put('saved-design',new Response(JSON.stringify({items,pw,ph,ox,oy,land})));note('Design kept in the app')}catch(x){note('Could not keep the design')}}
const basePress=press;
press=function(k){if(ctrl&&k.toLowerCase()=='s'){ctrl=false;keys();return keep()}basePress(k)};
(async()=>{try{const r=await(await caches.open('design')).match('saved-design');if(!r||items.length)return;
 const d=await r.json();({items,pw,ph,ox,oy,land}=d);$('orient').textContent=land?'Landscape pages':'Portrait pages';render()}catch(x){}})();
