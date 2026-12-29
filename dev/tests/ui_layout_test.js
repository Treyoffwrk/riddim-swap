/* The screen (29 Dec, user: "make it a lot easier to use, view and edit"): watching gives the video the room; editing shows
   one tool at a time under the play bar; nothing sits on the dancer; what plays follows what you edit; the strip's yellow
   ends trim. Needs a tracked project in a profile folder (made by ui_layout_setup.js). Usage: node ui_layout_test.js <page> <profile dir> */
const {open}=require('./pw.js');const fs=require('fs');const [,,PAGE,PROF]=process.argv;const rec=(n,ok,d)=>console.log((ok?'PASSED':'FAILED').padEnd(8),n,'—',JSON.stringify(d));
(async()=>{fs.rmSync('/tmp/uiprof',{recursive:true,force:true});fs.cpSync(PROF,'/tmp/uiprof',{recursive:true});const ctx=await open('/tmp/uiprof'),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(PAGE+'#debug-closed');await p.waitForTimeout(4500);
 const box=q=>p.evaluate(q=>{const e=document.querySelector(q);if(!e||!e.offsetParent)return null;const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,b:r.bottom,r:r.right}},q);
 const G=()=>p.evaluate(()=>{const v=document.getElementById('vid'),s=document.getElementById('stage').getBoundingClientRect(),t=document.querySelector('.tabs').getBoundingClientRect(),q=e=>{e=document.querySelector(e);return e&&e.offsetParent?e.getBoundingClientRect():null};
  const h=Math.min(s.height,s.width*v.videoHeight/v.videoWidth),rec=q('#recBtn'),over=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.id!=='fsBtn'&&!b.closest('.sheet')&&(()=>{const r=b.getBoundingClientRect();return r.width&&r.top<s.bottom-1&&r.bottom>s.top+1&&r.left<s.right&&r.right>s.left})()).map(b=>b.id);
  return {vidH:Math.round(h),vidW:Math.round(h*v.videoWidth/v.videoHeight),stageW:Math.round(s.width),over,recBottom:rec&&Math.round(rec.bottom),tabs:Math.round(t.top),wide:document.documentElement.scrollWidth-innerWidth,panel:!!document.querySelector('.panel:not([hidden])').offsetParent}});
 const w=await G();rec('Watching: the video is the biggest thing (over half the screen high; it was 225 px), no settings showing, every button above the tabs',w.vidH>874*0.5&&!w.panel&&w.recBottom<=w.tabs&&w.wide<=0,w);
 rec('Nothing but the full-screen button sits on the video',w.over.length===0,w.over);
 await p.tap('#t-clip');await p.waitForTimeout(700);const e=await G();rec('Tap Clip: its tools open right under the play bar and the video stays in view',e.panel&&e.vidH>=170&&e.over.length===0&&e.wide<=0,e);
 /* every tool: opens, starts high on the screen, only that one shows, nothing wider than the phone, hand-sized buttons */
 const bad=[],seen=[];for(const t of ['clip','song','routine']){await p.evaluate(t=>{window.__rsShell.open(true);document.getElementById('t-'+t).click()},t);await p.waitForTimeout(400);const ks=await p.$$eval('.toolchip',b=>b.map(x=>[x.dataset.p,x.dataset.k]));
  for(const [q,k] of ks){const c=p.locator(`.toolchip[data-p="${q}"][data-k="${k}"]`);await c.scrollIntoViewIfNeeded();await c.tap();await p.waitForTimeout(450);
   const r=await p.evaluate(([q,k])=>{const V=[...document.querySelectorAll('.panel>.tool')].filter(e=>e.offsetParent),r=V[0]&&V[0].getBoundingClientRect(),small=[...(V[0]?V[0].querySelectorAll('button:not(.linkbtn),input[type=range],select'):[])].filter(b=>b.offsetParent&&b.tagName!=='INPUT'&&b.getBoundingClientRect().height<34).map(b=>b.id||b.textContent.slice(0,12));return {n:V.length,ok:V[0]&&V[0].dataset.tool===k&&V[0].parentElement.id===q,top:r&&Math.round(r.top),wide:document.documentElement.scrollWidth-innerWidth,over:V[0]?V[0].scrollWidth-V[0].clientWidth:0,small,words:V[0]?V[0].innerText.split(/\s+/).filter(Boolean).length:0}},[q,k]);
   seen.push([k,r.words]);if(r.n!==1||!r.ok||r.top>460||r.wide>0||r.over>1||r.small.length)bad.push({q,k,...r})}}
 rec('Every tool of Clip, Song and Routine: a tap opens it on its own, high on the screen, nothing cut off, buttons big enough',seen.length>=18&&!bad.length,{tools:seen.length,bad});
 rec('Few words on screen (the old Clip tab had 685)',Math.max(...seen.map(x=>x[1]))<130,seen);
 const hidden=await p.evaluate(()=>[...document.querySelectorAll('.how')].filter(e=>e.offsetParent).length);await p.evaluate(()=>window.__rsShell.tool('p-clip','trim'));await p.tap('#helpBtn');await p.waitForTimeout(200);const shown=await p.evaluate(()=>[...document.querySelectorAll('.how')].filter(e=>e.offsetParent).length);await p.tap('#helpBtn');
 rec('? shows how the open tool works, and hides it again',hidden===0&&shown>0,{hidden,shown});
 /* trim by the yellow ends; undo */
 const c=await box('#cutCanvas');const drag=async(x0,x1)=>{await p.mouse.move(x0,c.y+c.h/2);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(x0+(x1-x0)*i/8,c.y+c.h/2);await p.mouse.up();await p.waitForTimeout(400)};const io=()=>p.evaluate(()=>[window.__rs.S.cIn,window.__rs.S.cOut]);
 await drag(c.x+7,c.x+c.w*0.2);const a=await io();await drag(c.x+c.w-7,c.x+c.w*0.8);const b=await io();await p.tap('#cutUndo');await p.waitForTimeout(300);await p.tap('#cutUndo');await p.waitForTimeout(300);const u=await io();
 rec('Drag the yellow ends of the strip: the clip starts at 3 s and ends at 12 s; Undo twice puts both back',Math.abs(a[0]-3)<0.4&&Math.abs((b[1]||0)-12)<0.4&&u[0]===0&&u[1]==null,{a,b,u});
 /* tap again / tick: back to watching */
 await p.tap('#toolDone');await p.waitForTimeout(400);const d=await G();await p.tap('#t-song');await p.waitForTimeout(400);const d2=await G();await p.tap('#t-song');await p.waitForTimeout(400);const d3=await G();
 rec('The tick, or tapping the open tab again, goes back to the big video',!d.panel&&d.vidH===w.vidH&&d2.panel&&!d3.panel,{d:d.vidH,d3:d3.vidH});
 /* cut three moves, add them, and what plays follows the tab */
 await p.tap('#t-routine');await p.waitForTimeout(400);const first=await p.evaluate(()=>document.querySelector('.tool:not(.toff)')&&[...document.querySelectorAll('.panel>.tool')].find(e=>e.offsetParent).dataset.tool);
 for(const [x,y] of [[1,3],[5,7]]){await p.evaluate(x=>{document.getElementById('vid').currentTime=x},x);await p.waitForTimeout(400);await p.tap('#markIn');await p.evaluate(x=>{document.getElementById('vid').currentTime=x},y);await p.waitForTimeout(400);await p.tap('#markOut');await p.tap('#saveMove');await p.waitForTimeout(400)}
 await p.tap('.toolchip[data-k=arrange]');await p.waitForTimeout(300);await p.locator('#tray > *').nth(0).tap();await p.locator('#tray > *').nth(1).tap();await p.waitForTimeout(400);
 await p.tap('.toolchip[data-k=arrange]');await p.waitForTimeout(400);const s1=await p.evaluate(()=>window.__rs.S.useSeq);await p.tap('#t-clip');await p.waitForTimeout(400);const s2=await p.evaluate(()=>window.__rs.S.useSeq);await p.tap('#t-routine');await p.waitForTimeout(400);const s3=await p.evaluate(()=>window.__rs.S.useSeq);
 rec('With no moves yet Routine opens on Cut moves; then Arrange plays the routine, Clip plays the clip, Routine the routine again',first==='moves'&&s1&&!s2&&s3,{first,s1,s2,s3});
 /* crop needs the big picture */
 await p.tap('#t-clip');await p.evaluate(()=>window.__rsShell.tool('p-clip','body'));await p.waitForTimeout(400);await p.tap('#cropBtn');await p.waitForTimeout(900);const cr=await G();await p.tap('#cropDone');await p.waitForTimeout(700);const cr2=await G();
 rec('Crop to a dancer: the video grows while you draw the box, then the Body tool comes back',cr.vidH>e.vidH*1.4&&!cr.panel&&cr2.panel,{before:e.vidH,crop:cr.vidH,after:cr2.vidH});
 /* practice */
 await p.tap('#t-body');await p.waitForTimeout(3000);const pr=await p.evaluate(()=>({on:document.getElementById('stage').classList.contains('practice'),panel:!!document.querySelector('.panel:not([hidden])').offsetParent,mode:document.getElementById('pracMode').getBoundingClientRect().bottom,tabs:document.querySelector('.tabs').getBoundingClientRect().top}));await p.tap('#t-clip');await p.waitForTimeout(500);const off=await p.evaluate(()=>!document.getElementById('stage').classList.contains('practice')&&!document.getElementById('camVid').srcObject);
 rec('Practice: camera beside the dancer with its options in view; opening another tab turns the camera off',pr.on&&!pr.panel&&pr.mode<pr.tabs&&off,{pr,off});
 rec('No page errors',!errs.length,errs.slice(0,3));await ctx.close()})();
