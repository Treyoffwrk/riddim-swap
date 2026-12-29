const {open}=require('./pw.js');const fs=require('fs');(async()=>{const dir=process.argv[2];fs.rmSync(dir,{recursive:true,force:true});const ctx=await open(dir);const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:8765/index.html#debug');await p.waitForTimeout(1500);await p.screenshot({path:'/home/claude/work/shots/a0-empty.png'});
 await p.setInputFiles('#vidFile','/home/claude/mv/testassets/c2-15s.webm');await p.waitForTimeout(2500);await p.screenshot({path:'/home/claude/work/shots/a1-clip.png'});
 await p.setInputFiles('#audFile','/home/claude/tests/media/dembow100.wav');await p.waitForTimeout(4000);await p.screenshot({path:'/home/claude/work/shots/a2-song.png'});
 await p.evaluate(()=>{const b=document.querySelector('#trackQ [data-q=fast]');b&&b.click()});
 await p.evaluate(()=>document.getElementById('bodyTrack').click());await p.waitForTimeout(6000);await p.screenshot({path:'/home/claude/work/shots/a3-tracking.png'});
 for(let i=0;i<900;i++){await p.waitForTimeout(500);if(await p.evaluate(()=>{const n=window.__rs.srcById(window.__rs.S.cur);return !window.__rs.S.bodyBusy&&!!(n&&n.body)}))break}
 console.log(await p.evaluate(()=>document.getElementById('bodyInfo').textContent));await p.waitForTimeout(5000);await ctx.close()})();
