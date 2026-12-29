/* ---------- the screen: watch, or edit one thing at a time ----------
   Phones: with no tab open you're watching: the video takes all the room there is. Open a tab (Clip, Song, Routine) and
   you're editing: the video shrinks, and the tab's tools are a row of chips right under the play bar, one tool on screen
   at a time. Tap the tab again, or Done, to go back to watching. Practice is a tab too: your camera beside the dancer.
   Song holds what used to be Song and Tempo, Routine what used to be Moves and Routine (the panels are the same ones).
   Wide screens keep the settings open beside the video. ? shows the explanations (off by default, remembered). */
var SHELL={edit:false,pick:{},help:false,focus:false,h:0};
const SHELL_GROUPS={
  't-clip':[['p-clip','videos','Videos'],['p-clip','trim','Trim, cut'],['p-clip','speed','Speed'],['p-clip','graph','Graph'],['p-clip','body','Body'],['p-clip','hips','Hips'],['p-clip','hits','Hits'],['p-clip','clock','Clock'],['p-clip','compare','Compare']],
  't-song':[['p-song','song','Song'],['p-song','start','Start'],['p-song','beat','Beat'],['p-tempo','match','Match'],['p-tempo','cues','Cues'],['p-tempo','delay','Delay'],['p-song','songspeed','Speed']],
  't-routine':[['p-moves','moves','Cut moves'],['p-routine','arrange','Arrange'],['p-routine','fit','Beat fit'],['p-routine','music','Music'],['p-routine','mspeed','Speed'],['p-routine','checks','Checks']]};
const SHELL_ICON={videos:'<rect x="3" y="5" width="13" height="14" rx="2.5"/><path d="M16 10l5-3v10l-5-3"/>',trim:'<path d="M7 4H4v16h3M17 4h3v16h-3"/><path d="M12 7v10"/>',speed:'<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15l4-5"/>',graph:'<path d="M3 17c4 0 4-10 9-10s4 7 9 7"/><circle cx="12" cy="7" r="1.8" fill="currentColor"/>',body:'<circle cx="12" cy="4.5" r="2.2"/><path d="M12 8v6M6 10l6-2 6 2M12 14l-3 7M12 14l3 7"/>',hips:'<path d="M3 13c2.5-7 5.5 5 9 0s6-7 9 0"/><path d="M3 19h18" stroke-dasharray="2 3"/>',hits:'<path d="M12 3v5M12 16v5M3 12h5M16 12h5"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',compare:'<rect x="3" y="4" width="7.5" height="16" rx="2"/><rect x="13.5" y="4" width="7.5" height="16" rx="2"/>',song:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',start:'<path d="M5 4v16"/><path d="M9 6l10 6-10 6z"/>',beat:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',match:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',cues:'<circle cx="12" cy="8" r="4.5"/><path d="M5 19h14"/>',delay:'<path d="M5 10v4M9 7v10M13 10v4"/><path d="M17 8l4 4-4 4"/>',songspeed:'<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15l4-5"/>',moves:'<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path d="M8.5 8l12 9M8.5 16l12-9"/>',arrange:'<rect x="3" y="5" width="8" height="5" rx="1.5"/><rect x="13" y="5" width="8" height="5" rx="1.5"/><rect x="7" y="14" width="10" height="5" rx="1.5"/>',fit:'<path d="M4 18V9M9 18V5M14 18v-7M19 18V7"/>',music:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',checks:'<path d="M4 12l5 5L20 6"/>',mspeed:'<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15l4-5"/>'};
const SHELL_OF={'p-clip':'t-clip','p-song':'t-song','p-tempo':'t-song','p-moves':'t-routine','p-routine':'t-routine'};
const shellPhone=()=>innerWidth<=860;
const shellPanel=()=>{const t=tabs.find(x=>x.getAttribute('aria-selected')==='true')||tabs[0];return t.getAttribute('aria-controls')};
const shellSec=(p,k)=>document.querySelector(`#${p}>[data-tool="${k}"]`);
/* a tool with nothing to show yet (no beat found, no routine) has no chip */
function shellHas(p,k){
  if(k==='beat')return !$('#songCard').hidden;if(k==='fit')return !$('#fitCard').hidden;
  if(k==='hips'){const n=srcById(S.cur);return !!(S.hasV&&n&&bodyOf(n))}
  if(k==='body'||k==='compare')return !!window.RS_HOSTED;
  return true}
function shellTool(p,k){SHELL.pick[p]=k;try{localStorage.setItem('rs-tool',JSON.stringify(SHELL.pick))}catch(e){}shellSync()}
/* show the picked tool of every panel, and the open panel's chips */
function shellSync(){
  for(const p in SHELL_OF){const L=SHELL_GROUPS[SHELL_OF[p]].filter(x=>x[0]===p&&shellHas(p,x[1]));let k=SHELL.pick[p];if(!L.some(x=>x[1]===k))k=(p==='p-clip'&&S.hasV&&L.some(x=>x[1]==='trim')?'trim':L[0]&&L[0][1]);
    for(const s of document.querySelectorAll(`#${p}>[data-tool]`)){const off=s.dataset.tool!==k;if(s.classList.contains('toff')!==off)s.classList.toggle('toff',off)}
    $('#'+p).dataset.now=k||''}
  const p=shellPanel(),g=SHELL_OF[p],now=$('#'+p).dataset.now,L=SHELL_GROUPS[g].filter(x=>shellHas(x[0],x[1])),box=$('#toolChips'),key=g+L.map(x=>x[1]).join();
  if(SHELL.key!==key){SHELL.key=key;box.textContent='';for(const [q,k,t] of L){const b=el('button','toolchip');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+SHELL_ICON[k]+'</svg>';b.append(el('span',null,t));b.dataset.p=q;b.dataset.k=k;box.append(b)}}
  for(const b of box.children){const on=b.dataset.p===p&&b.dataset.k===now;if((b.getAttribute('aria-pressed')==='true')!==on||!b.hasAttribute('aria-pressed')){b.setAttribute('aria-pressed',String(on));if(on)SHELL.reveal=b}}
  if(SHELL.reveal&&box.clientWidth){const b=SHELL.reveal;SHELL.reveal=null;box.scrollTo({left:Math.max(0,b.offsetLeft-box.clientWidth/2+b.offsetWidth/2),behavior:'smooth'})}
  /* the bottom bar: the group's tab is lit, and only while its tools are open */
  const all=!!window.RS_ALLTOOLS,open=SHELL.edit||all||!shellPhone();document.body.classList.toggle('alltools',all);
  for(const id of Object.keys(SHELL_GROUPS))$('#'+id).classList.toggle('lit',open&&id===g&&!SHELL.focus);
  document.body.classList.toggle('watching',!open);document.body.classList.toggle('editing',open&&!all);document.body.classList.toggle('focusing',SHELL.focus);
  document.body.classList.toggle('noclip',!S.hasV);document.body.classList.toggle('practising',!!PR.on);
  $('#toolRow').hidden=!open;
  shellFit();
}
function shellOpen(on){SHELL.edit=!!on;SHELL.focus=false;shellSync();if(shellPhone())window.scrollTo(0,0);try{TL.redrawAll()}catch(e){}}
/* the video's height: everything left over while watching (and never taller than the clip needs), a compact view while editing */
function shellFit(){
  const st=$('#stage'),pin=$('.pin');
  if(!shellPhone()||pin.classList.contains('fs')){if(st.style.height){st.style.height='';SHELL.h=0}return}
  const vh=innerHeight,top=document.querySelector('header').getBoundingClientRect().height,bot=$('.tabs').getBoundingClientRect().height,chrome=pin.offsetHeight-st.offsetHeight,W=st.clientWidth||innerWidth-32;
  let H;/* room under the header, bar and tabs */const free=vh-top-bot-chrome;
  if(window.RS_ALLTOOLS)H=PR.on?Math.min(innerWidth*1.12,vh*0.5):Math.min(innerWidth*0.56,vh*0.36);   /* tests only */
  else if(SHELL.edit&&!SHELL.focus)H=clamp(vh*0.255,170,free-200);
  else{
    /* what's open under the video (Learn, Snip, crop, practice options, the next step) gets some room too; the card strip only
       when its lane isn't already on the player */
    let under=0;const pb=pin.getBoundingClientRect().bottom;for(const e of [...pin.parentElement.children,$('#startCard')])if(e!==pin&&e.id!=='recCanvas'&&e.offsetParent&&!(e.id==='cardBar'&&laneOn())){const r=e.getBoundingClientRect();if(r.height>4)under=Math.max(under,r.bottom-pb)}
    H=free-Math.min(under,vh*(S.hasV?0.21:0.42))-10;
    if(!PR.on&&S.hasV&&v.videoWidth)H=Math.min(H,W*v.videoHeight/v.videoWidth);
    if(!S.hasV)H=Math.min(H,260);
    H=Math.max(H,200)}
  H=Math.round(H);if(Math.abs(H-SHELL.h)<2&&st.style.height)return;SHELL.h=H;st.style.height=H+'px';
  bodyKey='';try{CUE.stillKey=''}catch(e){}   /* (redraw what's on the video at the new size) */
}
/* tapping a tab: open it; tapping the open one closes it. Clip plays the clip and Routine the routine, so what you edit
   is what you see (only on a real tap, never behind your back) */
function shellTab(t,e){
  const g=t.id,p=shellPanel(),same=SHELL_OF[p]===g;
  if(PR.on)pracOff();
  if(shellPhone()&&SHELL.edit&&same&&e&&e.isTrusted){shellOpen(false);return true}
  shellOpen(true);return false}
(function(){
  try{SHELL.pick=JSON.parse(localStorage.getItem('rs-tool')||'{}')||{}}catch(e){}try{SHELL.help=localStorage.getItem('rs-help')==='1'}catch(e){}
  const help=()=>{document.body.classList.toggle('help',SHELL.help);$('#helpBtn').setAttribute('aria-pressed',String(SHELL.help))};help();
  $('#helpBtn').addEventListener('click',()=>{SHELL.help=!SHELL.help;try{localStorage.setItem('rs-help',SHELL.help?'1':'0')}catch(e){}help()});
  $('#toolDone').addEventListener('click',()=>shellOpen(false));
  $('#toolChips').addEventListener('click',e=>{const b=e.target.closest('.toolchip');if(!b)return;const p=b.dataset.p,k=b.dataset.k;
    if(shellPanel()!==p)showTab(tabs.find(t=>t.getAttribute('aria-controls')===p));
    shellTool(p,k);shellWhat(p,k,e);if(shellPhone())window.scrollTo(0,0);try{TL.redrawAll()}catch(e2){}bodyKey=''});
  /* (before showTab's own listener, which then keeps or restores the panel) */
  for(const t of tabs)t.addEventListener('click',e=>{if(window.RS_ALLTOOLS)return;
    const p=shellPanel(),same=SHELL_OF[p]===t.id;if(shellTab(t,e)||(same&&e.isTrusted)){e.stopImmediatePropagation();if(SHELL.edit)shellWhat(p,$('#'+p).dataset.now,e);return}
    if(t.id==='t-routine'&&e.isTrusted&&!S.seq.length&&!S.moves.length){e.stopImmediatePropagation();showTab(tabs.find(x=>x.id==='t-moves'));shellWhat('p-moves','moves',e);return}
    setTimeout(()=>{shellSync();shellWhat(shellPanel(),$('#'+shellPanel()).dataset.now,e)},0)},true);
  /* Practice: the camera takes over the player, so close the tools */
  $('#t-body').addEventListener('click',()=>{SHELL.edit=false;setTimeout(shellSync,0)},true);
  /* these need the big picture: tapping or boxing a dancer, and tracking */
  $('#bodyTrack').addEventListener('click',()=>{if(SHELL.edit)setTimeout(()=>{if(S.bodyBusy)shellOpen(false)},60)});
  setInterval(()=>{try{const f=SHELL.edit&&!!(CROP.on||S.bodyPicking);if(f!==SHELL.focus)SHELL.focus=f;shellSync()}catch(e){}},300);
  window.addEventListener('resize',()=>{SHELL.h=0;shellSync()});
  try{const ro=new ResizeObserver(()=>{try{shellFit()}catch(e){}});ro.observe($('.transport'));ro.observe($('.playopts'));ro.observe($('#viewRow'));for(const b of document.querySelectorAll('.learnbar'))ro.observe(b)}catch(e){}
  /* the tools row stays under the pinned player */
  const pin=$('.pin'),st=document.head.appendChild(document.createElement('style'));let y='';
  const place=()=>{const cs=getComputedStyle(pin),n=cs.position==='sticky'?Math.round((parseFloat(cs.top)||0)+pin.offsetHeight)+'px':'0px';if(n!==y){y=n;st.textContent=':root{--pinb:'+n+'}'}};
  try{new ResizeObserver(place).observe(pin)}catch(e){}window.addEventListener('resize',place);place();
  shellSync();
  window.__rsShell={get s(){return SHELL},open:shellOpen,tool:(p,k)=>{if(shellPanel()!==p)showTab(tabs.find(t=>t.getAttribute('aria-controls')===p));shellTool(p,k)},fit:shellFit};
})();
/* what plays follows what you're editing: Clip and Cut moves play the clip, the routine's own tools play the routine */
function shellWhat(p,k,e){if(!e||!e.isTrusted||S.rec)return;const seq=p==='p-routine'&&S.seq.length>0;
  if(p==='p-clip'||p==='p-moves'){if(S.useSeq)setMode(false)}else if(seq&&!S.useSeq)setMode(true)}
