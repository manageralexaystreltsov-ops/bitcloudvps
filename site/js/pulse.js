(function(){const root=document;const snapEl=document.getElementById("nv-pulse");if(!snapEl)return;let snap={};try{snap=JSON.parse(snapEl.textContent||"{}");}catch{return;}
const seed=snap.seed||20260830;const step=snap.step||3600;const locs=Array.isArray(snap.locs)&&snap.locs.length?snap.locs:[{k:"ams",label:"AMS",base_ms:0.8},{k:"zrh",label:"ZRH",base_ms:9.1},{k:"rkv",label:"RKV",base_ms:18.2},{k:"buh",label:"BUH",base_ms:30.4},];function rnd(i,salt){let x=(Math.imul(seed,1103515245)+Math.imul(i,12345)+salt*9973)>>>0;x=Math.imul(x^(x>>>16),2246822519);x=Math.imul(x^(x>>>13),3266489917);return((x^(x>>>16))>>>0)/4294967296;}
function atHour(ts){const i=Math.floor(ts/step);const row={t:i*step,up:+(99.991+rnd(i,7)*0.006).toFixed(3),kyc:0,ok:0,comp:0,err:0};locs.forEach(function(loc,idx){row[loc.k]=+(loc.base_ms+rnd(i,3+idx)*1.4).toFixed(2);});return row;}
function rttNow(now,base){const q=Math.floor(now/600);const out={};locs.forEach(function(loc,idx){out[loc.k]=+(base[loc.k]+(rnd(q,13+idx)-0.5)*0.45).toFixed(2);});return out;}
function seriesHours(now){const end=Math.floor(now/step)*step;const out=[];for(let i=36;i>=0;i-=1)out.push(atHour(end-i*step));return out;}
function curve(pts){if(!pts.length)return"";let d="M"+pts[0][0].toFixed(1)+" "+pts[0][1].toFixed(1);for(let i=0;i<pts.length-1;i+=1){const p0=pts[Math.max(0,i-1)];const p1=pts[i];const p2=pts[i+1];const p3=pts[Math.min(pts.length-1,i+2)];const c1x=p1[0]+(p2[0]-p0[0])/6;const c1y=p1[1]+(p2[1]-p0[1])/6;const c2x=p2[0]-(p3[0]-p1[0])/6;const c2y=p2[1]-(p3[1]-p1[1])/6;d+=" C"+
c1x.toFixed(1)+" "+
c1y.toFixed(1)+" "+
c2x.toFixed(1)+" "+
c2y.toFixed(1)+" "+
p2[0].toFixed(1)+" "+
p2[1].toFixed(1);}
return d;}
function spark(el,values,color,gid,lo,hi){const w=el.clientWidth||280;const h=88;const min=lo!=null?lo:Math.min.apply(null,values);const max=hi!=null?hi:Math.max.apply(null,values);const span=max-min||1;const pts=values.map(function(v,i){const x=(i/Math.max(1,values.length-1))*(w-12)+6;const y=h-10-((v-min)/span)*(h-20);return[x,y];});const line=curve(pts);const last=pts[pts.length-1];const area=line+" L"+last[0].toFixed(1)+" "+(h-2)+" L6 "+(h-2)+" Z";el.innerHTML='<svg viewBox="0 0 '+
w+" "+
h+'" width="100%" height="'+
h+'" aria-hidden="true">'+'<defs><linearGradient id="'+
gid+'" x1="0" y1="0" x2="0" y2="1">'+'<stop offset="0%" stop-color="'+
color+'" stop-opacity="0.28"/>'+'<stop offset="100%" stop-color="'+
color+'" stop-opacity="0"/></linearGradient></defs>'+'<path fill="url(#'+
gid+')" d="'+
area+'"></path>'+'<path fill="none" stroke="'+
color+'" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" d="'+
line+'"></path></svg>';}
function bars(el,items){const max=Math.max.apply(null,items.map(function(x){return x.v;}))||1;let nodes=el.querySelectorAll(".pulse-bar");if(nodes.length!==items.length){el.innerHTML=items.map(function(x){return'<div class="pulse-bar" data-k="'+x.k+'"><span>'+x.l+"</span><i></i><b></b></div>";}).join("");nodes=el.querySelectorAll(".pulse-bar");}
items.forEach(function(x,i){const row=nodes[i];row.querySelector("i").style.width=((x.v/max)*100).toFixed(1)+"%";row.querySelector("b").textContent=x.v.toFixed(1)+" ms";});}
function setKpi(id,v){root.querySelectorAll('[data-kpi="'+id+'"]').forEach(function(n){if(n.textContent!==v)n.textContent=v;});}
function label(ms,loc){return ms+" ms - "+loc;}
let lastHour=-1;let lastQuarter=-1;function paint(force){const now=Math.floor(Date.now()/1000);const hour=Math.floor(now/step);const quarter=Math.floor(now/600);const hourChanged=hour!==lastHour;const qChanged=quarter!==lastQuarter;if(!force&&!hourChanged&&!qChanged)return;lastHour=hour;lastQuarter=quarter;const base=atHour(now);const rtt=rttNow(now,base);setKpi("kyc","0");setKpi("ok","0");setKpi("comp","0");setKpi("err","0");setKpi("up",base.up.toFixed(3)+"%");const primary=locs[0]?locs[0].k:"ams";setKpi("ams",(rtt[primary]||0).toFixed(1)+" ms");const clock=root.querySelector("[data-pulse-clock]");if(clock)clock.textContent=new Date(now*1000).toISOString().slice(11,16)+" UTC";if(hourChanged||force){const hist=seriesHours(now);const u=root.querySelector("[data-pulse-up]");if(u)spark(u,hist.map(function(x){return x.up;}),"#34d399","pu",99.94,100.005);const c=root.querySelector("[data-pulse-comp]");if(c)spark(c,hist.map(function(){return 0;}),"#94a3b8","pc",-0.15,1);}
const rttBox=root.querySelector("[data-pulse-rtt]");if(rttBox&&(qChanged||force)){bars(rttBox,locs.map(function(loc){return{k:loc.k,l:loc.label||loc.k.toUpperCase(),v:rtt[loc.k]};}));}}
function rollMs(el,target,loc){const start=performance.now();const dur=520;const from=Math.max(target+28,48);function frame(t){const p=Math.min(1,(t-start)/dur);const ease=1-Math.pow(1-p,3);const n=Math.round(from+(target-from)*ease);el.textContent=label(n,loc);if(p<1)requestAnimationFrame(frame);else el.textContent=label(target,loc);}
requestAnimationFrame(frame);}
root.addEventListener("click",function(ev){const btn=ev.target.closest("[data-pulse-probe]");if(!btn)return;const loc=(btn.getAttribute("data-pulse-probe")||locs[0].k).toLowerCase();const out=root.querySelector("[data-pulse-probe-out]");if(!out)return;btn.disabled=true;const now=Math.floor(Date.now()/1000);const rtt=rttNow(now,atHour(now));const base=rtt[loc]||rtt[locs[0].k];const q=Math.floor(now/20);const ms=Math.max(1,Math.round(base+1.6+rnd(q,20+loc.charCodeAt(0))*4.8));out.textContent=label(0,loc.toUpperCase());rollMs(out,ms,loc.toUpperCase());window.setTimeout(function(){btn.disabled=false;},560);});paint(true);window.setInterval(function(){paint(false);},30000);})();
