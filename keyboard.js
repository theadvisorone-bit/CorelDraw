function press(k){
 if(k=='Shift'){shift=!shift;return keys()}
 if(k=='Caps'){caps=!caps;return keys()}
 if(k=='Ctrl'){ctrl=!ctrl;return keys()}
 if(k=='Hide'){$('kb').classList.remove('show');$('kbBtn').classList.remove('on');return}
 if(ctrl){const c=k.toLowerCase();ctrl=false;keys();
  if(c=='z')undo();if(c=='y')redo();if(c=='d')copy();
  if((c=='c'||c=='x')&&picked().length){clip=picked().map(o=>({...o}));if(c=='x')remove()}
  if(c=='v'&&clip)put(clip);
  if(c=='a'){all=items.length>0;sel=-1;render()}
  if(c=='s')$('save').click();if(c=='p')$('pr').click();if(c=='k')breakApart();
  if(c=='←')nudge(-1,0);if(c=='→')nudge(1,0);if(c=='↑')nudge(0,-1);if(c=='↓')nudge(0,1);
  if(c=='b')$('bold').click();if(c=='i')$('italic').click();if(c=='u')$('underline').click();return}
 if(field){let v=fresh?'':field.value;
  if(k=='Bksp')v=v.slice(0,-1);else if(k=='Enter')return field.blur();else if(/^[0-9]$/.test(k))v+=k;else return;
  fresh=false;field.value=v;return apply(field)}
 if(k=='↑')return nudge(0,-1);if(k=='↓')return nudge(0,1);
 if(all||multi.length){if(k=='Del'||k=='Bksp')remove();if(k=='←')nudge(-1,0);if(k=='→')nudge(1,0);return}
 const o=cur();if(!o)return;
 if(k=='Del'&&(o.type!='text'||caret>=o.text.length))return remove();
 if(o.type!='text')return;
 if(k=='←'){caret=Math.max(0,caret-1);return render()}
 if(k=='→'){caret=Math.min(o.text.length,caret+1);return render()}
 if(k=='Enter'){sel=-1;return render()}
 snap();const had=o.text.trim(),old=natural(o),a=o.text.slice(0,caret),z=o.text.slice(caret);
 if(k=='Bksp'){o.text=a.slice(0,-1)+z;caret=Math.max(0,caret-1)}
 else if(k=='Del')o.text=a+z.slice(1);
 else{const c=k=='Space'?' ':k;o.text=a+c+z;caret++}
 o.w=had?o.w*natural(o)/old:natural(o)*o.h/72;
 if(shift){shift=false;keys()}render();
}
function keys(){
 const low=['` 1 2 3 4 5 6 7 8 9 0 - = Bksp','Tab q w e r t y u i o p [ ] \\','Caps a s d f g h j k l ; \' Enter','Shift z x c v b n m , . / Del','Hide Ctrl Space ← ↑ ↓ →'];
 const up=['~ ! @ # $ % ^ & * ( ) _ + Bksp','Tab Q W E R T Y U I O P { } |','Caps A S D F G H J K L : " Enter','Shift Z X C V B N M < > ? Del','Hide Ctrl Space ← ↑ ↓ →'];
 $('kb').innerHTML=low.map((r,i)=>'<div>'+r.split(' ').map((k,j)=>{
  const letter=/^[a-z]$/.test(k),v=(letter?shift!=caps:shift)?up[i].split(' ')[j]:k;
  const on=(v=='Shift'&&shift)||(v=='Caps'&&caps)||(v=='Ctrl'&&ctrl);
  const grow=v=='Space'?6:v.length>1?1.7:1;
  return v=='Tab'?'':`<button class="${on?'on':''}" style="flex:${grow}" data-k="${esc(v)}">${esc(v)}</button>`}).join('')+'</div>').join('');
}
$('kb').onpointerdown=e=>{e.preventDefault();const k=e.target.dataset.k;if(k)press(k)};
$('kbBtn').onclick=()=>$('kbBtn').classList.toggle('on',$('kb').classList.toggle('show'));
addEventListener('keydown',e=>{
 if(/INPUT|SELECT/.test(e.target.tagName))return;
 const map={Backspace:'Bksp',Delete:'Del',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Enter:'Enter',' ':'Space'};
 const k=map[e.key]||(e.key.length==1?e.key:'');if(!k)return;
 e.preventDefault();ctrl=e.ctrlKey||e.metaKey;press(k)});
fillFonts();keys();render();
