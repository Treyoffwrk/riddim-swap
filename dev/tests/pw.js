/* persistent phone-sized browser with the tracker files served locally */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const TA='/home/claude/mv/testassets';
exports.open=async(dir,o={})=>{const ctx=await chromium.launchPersistentContext(dir,{headless:true,executablePath:fs.existsSync('/opt/pw-browsers/chromium/chrome-linux/chrome')?undefined:undefined,viewport:o.vp||{width:402,height:874},deviceScaleFactor:o.dsf||2,hasTouch:true,isMobile:true,colorScheme:o.scheme||'dark',permissions:['camera'],serviceWorkers:'block',
 args:['--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture=/home/claude/tests/media/cam.y4m']});
 await ctx.route(/cdn\.jsdelivr\.net\/npm\/@mediapipe\/tasks-vision@0\.10\.18\/(.*)/,r=>{const rel=r.request().url().split('tasks-vision@0.10.18/')[1].split('?')[0],f=path.join(TA,'tasks-vision',rel);if(!fs.existsSync(f))return r.fulfill({status:404});
  r.fulfill({status:200,headers:{'content-type':rel.endsWith('.wasm')?'application/wasm':/\.m?js$/.test(rel)?'text/javascript':'application/octet-stream','access-control-allow-origin':'*'},body:fs.readFileSync(f)})});
 await ctx.route(/storage\.googleapis\.com\/.*pose_landmarker_(full|lite|heavy)/,r=>{const m=r.request().url().match(/pose_landmarker_(full|lite|heavy)/)[1];r.fulfill({status:200,headers:{'content-type':'application/octet-stream','access-control-allow-origin':'*'},body:fs.readFileSync(TA+'/pose_landmarker_'+m+'.task')})});
 await ctx.addInitScript(()=>{window.RB_DELEGATE='CPU';window.RB_TEST_FPS=30;window.RB_MODEL='full'});
 return ctx};
