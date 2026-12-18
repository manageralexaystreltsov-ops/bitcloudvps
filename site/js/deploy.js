(function(){const $=(s,el)=>(el||document).querySelector(s);const $$=(s,el)=>[...(el||document).querySelectorAll(s)];let cfg=null;try{cfg=JSON.parse(document.getElementById("nv-checkout")?.textContent||"null");}catch{}
if(!cfg||!$("#checkout"))return;function tr(k,vars){return window.NV&&window.NV.tr?window.NV.tr(k,vars):k;}
function home(){return(window.NV&&window.NV.HOME)||"../";}
function stagger(box){$$("[data-i]",box).forEach((el)=>el.style.setProperty("--i",el.dataset.i));}
const q=new URLSearchParams(location.search);const qOid=(q.get("o")||"").toLowerCase().match(/^[a-z0-9]{8,16}$/)?q.get("o").toLowerCase():"";let linkedOrder=null;try{linkedOrder=qOid?JSON.parse(localStorage.getItem("nv_order:"+qOid)||"null"):null;}catch(e){}const KINDS=["vps","storage","dedicated"];const qHashRaw=(location.hash.match(/[#&]d=([A-Za-z0-9_-]{8,400})/)||[])[1]||"";const qHashLink=qHashRaw?hashParseOrder(qHashRaw):null;const qHashId=qHashRaw?hashId(qHashRaw):"";const qHashSalt=(qHashLink&&qHashLink.salt)||"";if(!linkedOrder&&qHashLink)linkedOrder=qHashLink;const qLoc=q.get("location")||"";const qOs=q.get("os")||"";const locOk=(cfg.locs||[]).some((l)=>l.slug===qLoc);const osOk=(cfg.os||[]).includes(qOs);let savedQty=1;try{savedQty=parseInt((JSON.parse(sessionStorage.getItem("nv_order")||"{}").qty),10)||1;}catch(e){savedQty=1;}
const qKind=KINDS.includes(q.get("kind"))?q.get("kind"):(qHashLink&&qHashLink.kind)||"vps";const qPlanRaw=q.get("plan")||"";const qPlanOk=plansById(qPlanRaw,qKind);let savedOrder=null;try{savedOrder=JSON.parse(sessionStorage.getItem("nv_order")||"null");}catch(e){savedOrder=null;}
const state={kind:qKind,plan:qPlanRaw&&qPlanOk&&!pausedPlan(qPlanRaw)?qPlanRaw:(savedOrder&&savedOrder.kind===qKind&&savedOrder.plan&&plansById(savedOrder.plan,qKind)&&!pausedPlan(savedOrder.plan)?savedOrder.plan:""),location:locOk?qLoc:((cfg.locs||[])[0]||{}).slug||"",os:osOk?qOs:(cfg.os||[])[0]||"",period:[1,3,12].includes(parseInt(q.get("period"),10))?parseInt(q.get("period"),10):1,addons:[],qty:Math.min(10,Math.max(1,savedQty||1)),authForPay:false,label:"",ssh_public:"",ssh_generated:false,ssh_saved:false,ssh_ack:false,};if(linkedOrder&&linkedOrder.kind===state.kind&&plansById(linkedOrder.plan,state.kind)){state.plan=linkedOrder.plan;if((cfg.locs||[]).some((l)=>l.slug===linkedOrder.location))state.location=linkedOrder.location;if((cfg.os||[]).includes(linkedOrder.os))state.os=linkedOrder.os;const m=parseInt(linkedOrder.months,10);if([1,3,12].includes(m))state.period=m;if(Array.isArray(linkedOrder.addons))state.addons=linkedOrder.addons.filter((a)=>(cfg.addons&&cfg.addons[state.kind]||[]).some((x)=>x.id===a));const qq=parseInt(linkedOrder.qty,10);if(qq>=1&&qq<=10)state.qty=qq;if(linkedOrder.label)state.label=String(linkedOrder.label).slice(0,32);if(linkedOrder.ssh_public)state.ssh_public=String(linkedOrder.ssh_public);}
function b64uEnc(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function b64uDec(s){const b=String(s).replace(/-/g,"+").replace(/_/g,"/");return decodeURIComponent(escape(atob(b+"=".repeat((4-b.length%4)%4))));}
function hashId(raw){let h=2166136261;for(let i=0;i<raw.length;i++){h^=raw.charCodeAt(i);h=Math.imul(h,16777619);}return"d"+(h>>>0).toString(36).padStart(6,"0").slice(0,7);}
function orderHash(o){const osi=(cfg.os||[]).indexOf(o.os);const s=["1",o.kind,o.plan,o.location,String(osi<0?0:osi),String(o.months||1),String(o.qty||1),(o.addons||[]).join("|"),String(o.salt||"")].join("/");return"d="+b64uEnc(s);}
function hashParseOrder(raw){let s="";try{s=b64uDec(raw);}catch(e){return null;}const a=String(s).split("/");if(a.length<8||a[0]!=="1")return null;const kind=a[1];if(!KINDS.includes(kind))return null;const plan=a[2];if(!plansById(plan,kind)||pausedPlan(plan))return null;const loc=(cfg.locs||[]).find((l)=>l.slug===a[3]);if(!loc)return null;const os=(cfg.os||[])[parseInt(a[4],10)];if(!os)return null;const months=parseInt(a[5],10);if(![1,3,12].includes(months))return null;const qty=Math.min(10,Math.max(1,parseInt(a[6],10)||1));const validAddons=(cfg.addons&&cfg.addons[kind])||[];const addons=String(a[7]||"").split("|").filter((id)=>id&&validAddons.some((x)=>x.id===id));const salt=/^[a-z0-9]{2,8}$/.test(String(a[8]||""))?String(a[8]):"";const p=(cfg[kind]||[]).find((x)=>x.id===plan);const t=(cfg.periods||[]).find((x)=>x.months===months)||null;const disc=t?t.discount:0;const subBase=p.price*months;let offBase=+(subBase*disc).toFixed(2);let dueBase=+(subBase-offBase).toFixed(2);if(months===12&&p.annual){dueBase=+Number(p.annual).toFixed(2);offBase=+(subBase-dueBase).toFixed(2);}const addonLines=[];let addonDue=0;for(const ad of validAddons){if(!addons.includes(ad.id))continue;const line=ad.once?+Number(ad.price).toFixed(2):+((ad.price*months)*(1-disc)).toFixed(2);addonDue+=line;addonLines.push({id:ad.id,due:line,once:!!ad.once});}addonDue=+addonDue.toFixed(2);dueBase=+(dueBase+addonDue).toFixed(2);for(const l of addonLines)l.due=+(l.due*qty).toFixed(2);return{id:"",at:0,kind,plan,planName:p.name,salt,location:loc.slug,city:loc.city,os,period:t?t.label:"",termLabel:t?t.label:"",due:+(dueBase*qty).toFixed(2),sub:+(subBase*qty).toFixed(2),off:+(offBase*qty).toFixed(2),discount:disc,months,addons,addonLines,qty,label:"",ssh_public:""};}
function plansById(id,kind){return(cfg[kind]||[]).some((p)=>p.id===id);}
function pausedPlan(id){return(cfg.paused||[]).includes(id);}
function anchorPlan(kind){const list=(cfg[kind]||[]).filter((p)=>!pausedPlan(p.id));return list.length?list[0].id:"";}
function track(name){if(window.NV&&window.NV.track)window.NV.track(name);}
function paused(id){return(cfg.paused||[]).includes(id);}
function effPrice(p,term){const t=term||period();if(t&&t.months===12&&p.annual)return+(p.annual/12).toFixed(2);return+(p.price*(1-(t?t.discount:0))).toFixed(2);}
function plansFor(kind){return cfg[kind]||[];}
function plan(){const p=plansFor(state.kind).find((x)=>x.id===state.plan)||null;return p&&!paused(p.id)?p:null;}
function period(){return cfg.periods.find((p)=>p.months===state.period)||null;}
function loc(){return cfg.locs.find((l)=>l.slug===state.location)||null;}
function addonsFor(){return(cfg.addons&&cfg.addons[state.kind])||[];}
function money(n){const v=Number(n)||0;if(window.NVKZT&&window.NVKZT.on)return window.NVKZT.fmt(v);return"$"+v.toFixed(2);}
function quote(){const p=plan();const t=period();if(!p||!t)return{sub:0,off:0,due:0,monthly:0,discount:0,months:1,addonLines:[],addonDue:0,qty:1};const qty=Math.max(1,Math.min(10,state.qty|0));const subBase=p.price*t.months;let offBase=+(subBase*t.discount).toFixed(2);let dueBase=+(subBase-offBase).toFixed(2);if(t.months===12&&p.annual){dueBase=+Number(p.annual).toFixed(2);offBase=+(subBase-dueBase).toFixed(2);}
const addonLines=[];let addonDue=0;for(const a of addonsFor()){if(!state.addons.includes(a.id))continue;const line=a.once?+Number(a.price).toFixed(2):+((a.price*t.months)*(1-t.discount)).toFixed(2);addonDue+=line;addonLines.push({id:a.id,due:line,once:!!a.once});}
addonDue=+addonDue.toFixed(2);dueBase=+(dueBase+addonDue).toFixed(2);const sub=+(subBase*qty).toFixed(2);const off=+(offBase*qty).toFixed(2);const due=+(dueBase*qty).toFixed(2);const addonDueT=+(addonDue*qty).toFixed(2);for(const l of addonLines)l.due=+(l.due*qty).toFixed(2);return{sub,off,due,monthly:p.price,discount:t.discount,months:t.months,addonLines,addonDue:addonDueT,qty};}
function esc(s){return String(s||"").replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function mark(group,value){$$(`[data-group="${group}"]`).forEach((el)=>{const on=String(el.dataset.value)===String(value);el.classList.toggle("on",on);el.setAttribute("aria-pressed",on?"true":"false");});}
function slotRoll(el,next){if(!el)return;const prev=el.dataset.v!=null?el.dataset.v:next;if(prev===next)return;el.dataset.v=next;const n=Math.max(prev.length,next.length);let html="";for(let i=0;i<n;i++){const a=prev[i]||" ";const b=next[i]||" ";html+=`<span class="slot-col"><span class="slot-reel"><i>${a}</i><i>${b}</i></span></span>`;}
el.innerHTML=html;el.querySelectorAll(".slot-reel").forEach((r,i)=>{r.style.transitionDelay=(i*55)+"ms";requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.add("rolled")));});}
function updatePlanPrices(){const grid=$("#planGrid");if(!grid)return;grid.querySelectorAll("button[data-group='plan']").forEach((b)=>{const p=plansFor(state.kind).find((x)=>x.id===b.dataset.value);if(!p||paused(p.id))return;slotRoll(b.querySelector(".slot-price"),money(effPrice(p)));});}
function renderPlans(){const box=$("#planGrid");if(!box)return;const setup={vps:"~60 s",storage:"~60 s",dedicated:"2–4 h"};box.innerHTML=plansFor(state.kind).map((p,i)=>{const stop=paused(p.id);const on=!stop&&p.id===state.plan?" on":"";const plaque=stop?`<span class="plan-pause-plaque"><b>${esc(tr("plan_paused"))}</b><span>${esc(tr("nano_pause"))}</span></span>`:"";return`<button type="button" class="plan-pick${on}${stop ? " is-paused" : ""}" data-i="${i}" aria-pressed="${!stop && p.id === state.plan}" ${stop ? "disabled aria-disabled=\"true\"" : ""} data-group="plan" data-value="${p.id}">
          <span class="plan-pick-top"><span class="tier">${p.name}</span><span class="price"><span class="slot-price" data-v="${money(effPrice(p))}">${money(effPrice(p))}</span><span>${tr("mo")}</span></span></span>
          ${p.vs ? `<span class="plan-vs faint">${esc(p.vs)}</span>` : ""}
          <span class="plan-pick-meta">
            <span class="spec-line"><span class="ico ico-cpu" aria-hidden="true"></span><span>CPU</span><b>${p.cpu}</b></span>
            <span class="spec-line"><span class="ico ico-ram" aria-hidden="true"></span><span>RAM</span><b>${p.ram}</b></span>
            <span class="spec-line"><span class="ico ico-disk" aria-hidden="true"></span><span>Disk</span><b>${p.disk}</b></span>
            <span class="spec-line"><span class="ico ico-net" aria-hidden="true"></span><span>Net</span><b>${p.net}</b></span>
            <span class="spec-line"><span class="ico ico-ip" aria-hidden="true"></span><span>IP</span><b>${p.ip}</b></span>
            <span class="spec-line"><span class="ico ico-bolt" aria-hidden="true"></span><span>Setup</span><b>${setup[state.kind] || "~60 s"}</b></span>
          </span>
          <span class="spec-chip faint">${p.chip}</span>
          ${plaque}
        </button>`;}).join("");stagger(box);}
function renderKinds(){const ico={vps:"ico-cpu",storage:"ico-disk",dedicated:"ico-box"};$("#kindGrid").innerHTML=KINDS.map((k,i)=>`<button type="button" class="choice choice-kind${k === state.kind ? " on" : ""}" data-i="${i}" aria-pressed="${k === state.kind}" data-group="kind" data-value="${k}"><span class="ico ${ico[k]}" aria-hidden="true"></span><b>${tr(k)}</b></button>`).join("");stagger($("#kindGrid"));}
function renderQty(){const row=$("#qtyRow");if(!row)return;const p=plan();row.innerHTML=`<span class="qty-label faint">${esc(tr("qty"))}</span>
      <div class="qty-stepper">
        <button type="button" class="qty-btn" data-qty="-1" aria-label="−">−</button>
        <b class="qty-val tabular-nums">${state.qty}</b>
        <button type="button" class="qty-btn" data-qty="1" aria-label="+">+</button>
      </div>
      <span class="faint qty-hint">${esc(tr("qty_hint"))}</span>`;row.querySelectorAll(".qty-btn").forEach((b)=>b.addEventListener("click",()=>{state.qty=Math.min(10,Math.max(1,state.qty+parseInt(b.dataset.qty,10)));renderPlans();renderQty();renderSummary();saveOrder();}));}
function renderPeriods(){const sel=plan();$("#periodGrid").innerHTML=cfg.periods.map((t,i)=>{const on=t.months===state.period?" on":"";const nominal=t.discount?Math.round(t.discount*100):0;let mid;let save;if(sel){const eff=effPrice(sel,t);const pct=sel.price>0&&t.months>1?Math.round((1-eff/sel.price)*100):0;mid=`<span class="tp-price">${money(eff)}${esc(tr("mo"))}</span>`;save=pct>0?`<b class="tp-save">−${pct}%</b>`:`<b class="tp-save tp-list">${esc(tr("list"))}</b>`;}else{mid=`<span class="tp-hint">${esc(t.hint)}</span>`;save=nominal?`<b class="tp-save">−${nominal}%</b>`:"";}
return`<button type="button" class="term-seg${on}${t.months === 12 ? " best" : ""}" data-i="${i}" aria-pressed="${t.months === state.period}" data-group="period" data-value="${t.months}">
          <b>${t.label}</b>
          <span class="tp-mid">${mid}${save}</span>
        </button>`;}).join("");stagger($("#periodGrid"));}
function renderAddons(){const box=$("#addonGrid");if(!box)return;box.innerHTML=addonsFor().map((a,i)=>{const on=state.addons.includes(a.id)?" on":"";const price=a.once?money(a.price)+" "+tr("addon_once"):money(a.price)+tr("mo");return`<button type="button" class="addon-pick${on}" data-i="${i}" aria-pressed="${state.addons.includes(a.id)}" data-group="addon" data-value="${a.id}">
          <span class="addon-top"><b>${esc(tr("addon." + a.id + "_t"))}</b><span class="addon-price">${price}</span></span>
          <span class="faint">${esc(tr("addon." + a.id + "_p"))}</span>
        </button>`;}).join("");stagger(box);}
function renderLocs(){$("#locGrid").innerHTML=cfg.locs.map((l,i)=>`<button type="button" class="choice choice-loc${l.slug === state.location ? " on" : ""}" data-i="${i}" aria-pressed="${l.slug === state.location}" data-group="location" data-value="${l.slug}"><span class="flag flag-${l.flag || "is"}" aria-hidden="true"></span><b>${l.name}</b><span class="faint">${l.city}</span></button>`).join("");stagger($("#locGrid"));}
function renderOs(){$("#osGrid").innerHTML=cfg.os.map((o,i)=>`<button type="button" class="choice${o === state.os ? " on" : ""}" data-i="${i}" aria-pressed="${o === state.os}" data-group="os" data-value="${o}">${o}</button>`).join("");stagger($("#osGrid"));}
const SSH_PUB_RE=/^ssh-[a-z0-9@.\-]+ [A-Za-z0-9+/]{20,800}(=[A-Za-z0-9+/]*)?( .+)?$/;const LABEL_RE=/^[A-Za-z0-9][A-Za-z0-9 ._\-]{0,31}$/;function sshBytes(arr){return Array.from(arr,(b)=>String.fromCharCode(b)).join("");}
function sshB64(bytes){return btoa(sshBytes(bytes));}
function wString(s){const b=new TextEncoder().encode(s);const out=new Uint8Array(4+b.length);new DataView(out.buffer).setUint32(0,b.length);out.set(b,4);return out;}
function wU32(n){const out=new Uint8Array(4);new DataView(out.buffer).setUint32(0,n);return out;}
function cat(parts){const len=parts.reduce((n,p)=>n+p.length,0);const out=new Uint8Array(len);let o=0;for(const p of parts){out.set(p,o);o+=p.length;}
return out;}
function wMpint(b){let i=0;while(i<b.length-1&&b[i]===0)i++;let body=b.slice(i);if(body[0]&0x80)body=cat([new Uint8Array([0]),body]);return wString2(body);}
function wString2(b){const out=new Uint8Array(4+b.length);new DataView(out.buffer).setUint32(0,b.length);out.set(b,4);return out;}
function derLastInt(der){for(let i=der.length-1;i>4;i--){if(der[i-1]===0x02){const len=der[i];if(len>0&&len<=40&&i+len<=der.length){const cand=der.slice(i,i+len);if(len>=24)return cand;}}}
return der.slice(der.length-32);}
async function genSshKeypair(){const subtle=window.crypto&&window.crypto.subtle;if(!subtle)throw new Error("WebCrypto unavailable");let sshType,pubBlob,privParts,privName;try{const kp=await subtle.generateKey({name:"Ed25519"},true,["sign","verify"]);const spki=new Uint8Array(await subtle.exportKey("spki",kp.publicKey));const pkcs8=new Uint8Array(await subtle.exportKey("pkcs8",kp.privateKey));const pub=spki.slice(spki.length-32);const seed=pkcs8.slice(pkcs8.length-32);sshType="ssh-ed25519";pubBlob=cat([wString(sshType),wString2(pub)]);privParts=[wString(sshType),wString2(pub),wString2(cat([seed,pub]))];privName="id_ed25519";}catch(e){const kp=await subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);const spki=new Uint8Array(await subtle.exportKey("spki",kp.publicKey));const pkcs8=new Uint8Array(await subtle.exportKey("pkcs8",kp.privateKey));const Q=spki.slice(spki.length-65);const d=derLastInt(pkcs8);sshType="ecdsa-sha2-nistp256";pubBlob=cat([wString(sshType),wString("nistp256"),wString2(Q)]);privParts=[wString(sshType),wString("nistp256"),wString2(Q),wMpint(d)];privName="id_ecdsa";}
const comment="bitcloudvps-"+Math.random().toString(36).slice(2,8);const pubLine=`${sshType} ${sshB64(pubBlob)} ${comment}`;const check=Math.floor(Math.random()*0xffffffff);const privBody=cat([wU32(check),wU32(check),...privParts,wString(comment)]);const padLen=(8-(privBody.length%8))||8;const pad=new Uint8Array(padLen).map((_,i)=>i+1);const inner=cat([wString2(privBody),pad]);const magic=new TextEncoder().encode("openssh-key-v1\0");const outer=cat([magic,wString("none"),wString("none"),wString(""),wU32(1),wString2(pubBlob),wString2(inner),]);const privPem=["-----BEGIN OPENSSH PRIVATE KEY-----",sshB64(outer).replace(/(.{70})/g,"$1\n"),"-----END OPENSSH PRIVATE KEY-----","",].join("\n");return{pubLine,privPem,privName};}
function wireAccessStep(){const labelEl=$("#srvLabel");labelEl?.addEventListener("input",()=>{const clean=labelEl.value.replace(/[^\w .\-]/g,"").slice(0,32);if(clean!==labelEl.value)labelEl.value=clean;state.label=LABEL_RE.test(clean)?clean:"";saveOrder();renderSummary();});const keyEl=$("#sshKey");keyEl?.addEventListener("input",()=>{const v=keyEl.value.trim();if(!v){state.ssh_public="";state.ssh_generated=false;state.ssh_saved=false;state.ssh_ack=false;setSshNote("");saveOrder();renderSummary();return;}
if(SSH_PUB_RE.test(v)){if(v!==state.ssh_public){state.ssh_generated=false;state.ssh_saved=false;state.ssh_ack=false;}
state.ssh_public=v;setSshNote(tr("ssh_set"));}else{state.ssh_public="";setSshNote(tr("ssh_bad"));}
saveOrder();renderSummary();});$("#sshSkip")?.addEventListener("click",()=>{state.ssh_public="";state.ssh_generated=false;state.ssh_saved=false;state.ssh_ack=false;if(keyEl)keyEl.value="";const priv=$("#sshPriv");if(priv){priv.hidden=true;priv.value="";}
const dl=$("#sshDl");if(dl)dl.hidden=true;setSshNote("");saveOrder();renderSummary();window.setTimeout(()=>{const s=document.getElementById("summary");if(s)s.scrollIntoView({behavior:"smooth",block:"start"});},150);});$("#sshGen")?.addEventListener("click",async()=>{const btn=$("#sshGen");btn.disabled=true;try{const kp=await genSshKeypair();state.ssh_public=kp.pubLine;state.ssh_generated=true;state.ssh_saved=false;state.ssh_ack=false;if(keyEl)keyEl.value=kp.pubLine;const priv=$("#sshPriv");if(priv){priv.hidden=false;priv.value=kp.privPem;priv.setAttribute("aria-label",tr("ssh_priv"));}
const dl=$("#sshDl");if(dl){const blob=new Blob([kp.privPem],{type:"application/octet-stream"});dl.hidden=false;dl.dataset.name=kp.privName;dl.onclick=(ev)=>{ev.preventDefault();state.ssh_saved=true;track("ssh_dl");const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=kp.privName;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);};}
track("ssh_gen");setSshNote(tr("ssh_ready"));saveOrder();renderSummary();window.setTimeout(()=>{const s=document.getElementById("summary");if(s)s.scrollIntoView({behavior:"smooth",block:"start"});},150);}catch(err){setSshNote(String(err&&err.message?err.message:err));}finally{btn.disabled=false;}});}
function setSshNote(msg){let el=$("#sshNote");if(!el){if(!msg)return;const box=$(".ssh-box");if(!box)return;el=document.createElement("p");el.id="sshNote";el.className="ssh-note faint";const priv=$("#sshPriv");if(priv&&priv.parentElement===box)box.insertBefore(el,priv);else box.appendChild(el);}
el.hidden=!msg;el.textContent=msg;}
let lastHash="";const SALT_AB="abcdefghijkmnpqrstuvwxyz23456789";function draftSalt(){let s="";try{s=String(localStorage.getItem("nv_draft_salt")||"");}catch(e){}if(!/^[a-z0-9]{3,8}$/.test(s)){s="";for(let i=0;i<4;i++)s+=SALT_AB[Math.floor(Math.random()*SALT_AB.length)];try{localStorage.setItem("nv_draft_salt",s);}catch(e){}}return s;}
function saveOrder(){const p=plan();const t=period();const l=loc();const qte=quote();const salt=qHashSalt||(linkedOrder&&linkedOrder.salt)||draftSalt();const o={id:"",at:Date.now(),kind:state.kind,plan:state.plan,planName:p?p.name:"",location:state.location,city:l?l.city:"",os:state.os,period:t?t.label:"",termLabel:t?t.label:"",due:qte.due,sub:qte.sub,off:qte.off,discount:qte.discount,months:qte.months,addons:state.addons.slice(),addonLines:qte.addonLines,qty:state.qty,label:state.label,ssh_public:state.ssh_public,salt};lastHash=orderHash(o);const oid=qOid||hashId(lastHash.slice(2));o.id=oid;try{localStorage.setItem("nv_order:"+oid,JSON.stringify(o));localStorage.setItem("nv_order_last",oid);}catch(e){}try{sessionStorage.setItem("nv_order",JSON.stringify(o));}catch(e){}try{history.replaceState(null,"",location.pathname+location.search+"#"+lastHash);}catch(e){}return oid;}
function goPay(){if(!plan()||!period()||!state.location||!state.os)return;const priv=$("#sshPriv");if(state.ssh_generated&&!state.ssh_saved&&!state.ssh_ack&&priv&&priv.value&&!priv.hidden){showSshGuard();return;}
track("cta_pay");const oid=saveOrder();try{sessionStorage.removeItem("nv_last_invoice");}catch(e){}
const payUrl=home()+"pay/?o="+encodeURIComponent(oid)+(lastHash?"#"+lastHash:"");if(window.NV&&window.NV.go)window.NV.go(payUrl);else location.href=payUrl;}
function overlayShell(inner){let ov=$("#nvGate");if(!ov){ov=document.createElement("div");ov.id="nvGate";ov.className="nv-gate";document.body.appendChild(ov);ov.addEventListener("click",(ev)=>{if(ev.target===ov)closeGate();});}
ov.innerHTML=`<div class="nv-gate-card" role="dialog" aria-modal="true">${inner}</div>`;return ov;}
function closeGate(){const ov=$("#nvGate");if(ov)ov.remove();document.removeEventListener("keydown",gateEsc);}
function gateEsc(ev){if(ev.key==="Escape")closeGate();}
function showGuestConsent(){try{if(sessionStorage.getItem("nv_tos_ok")==="1"){registerQuick();return;}}catch(e){}
track("guest_consent");const ov=overlayShell(`
      <h3>${esc(tr("go_quick"))}</h3>
      <p class="faint">${esc(tr("quick_note"))}</p>
      <p class="nv-gate-tos faint">${esc(tr("guest_tos_pre"))} <a href="${home()}terms/" target="_blank" rel="noopener">${esc(tr("tos_terms"))}</a> ${esc(tr("guest_tos_mid"))} <a href="${home()}aup/" target="_blank" rel="noopener">${esc(tr("tos_aup"))}</a>${esc(tr("guest_tos_post"))}</p>
      <div class="nv-gate-actions">
        <button type="button" class="btn btn-primary btn-lg" id="gateGo">${esc(tr("continue"))}</button>
        <button type="button" class="btn btn-ghost" id="gateCancel">${esc(tr("gate_cancel"))}</button>
      </div>`);document.addEventListener("keydown",gateEsc);$("#gateGo",ov)?.addEventListener("click",()=>{try{sessionStorage.setItem("nv_tos_ok","1");}catch(e){}
track("tos_accept");registerQuick();});$("#gateCancel",ov)?.addEventListener("click",closeGate);}
function dlToken(tok){const a=document.createElement("a");const txt="BitCloudVPS access key\n\n"+tok+"\n\nThis key is the only way to sign in to this account.\nKeep it private. https://bitcloudvps.com/panel/\n";const blob=new Blob([txt],{type:"text/plain"});a.href=URL.createObjectURL(blob);a.download="bitcloudvps-access-key.txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
function showAccessKey(tok){track("token_shown");const ov=overlayShell(`
      <h3>${esc(tr("key_title"))}</h3>
      <p class="faint">${esc(tr("key_p"))}</p>
      <pre class="nv-gate-token" id="gateTok">${esc(tok)}</pre>
      <div class="nv-gate-actions">
        <button type="button" class="btn btn-ghost" id="gateCopy">${esc(tr("copy"))}</button>
        <button type="button" class="btn btn-ghost" id="gateDl">${esc(tr("key_dl"))}</button>
        <button type="button" class="btn btn-primary" id="gatePay">${esc(tr("go_pay"))}</button>
      </div>`);document.addEventListener("keydown",gateEsc);$("#gateCopy",ov)?.addEventListener("click",async(ev)=>{const b=ev.currentTarget;try{await navigator.clipboard.writeText(tok);}catch{}
b.textContent=tr("copied");setTimeout(()=>{b.textContent=tr("copy");},1200);});$("#gateDl",ov)?.addEventListener("click",()=>{track("token_dl");dlToken(tok);});$("#gatePay",ov)?.addEventListener("click",()=>{closeGate();goPay();});}
function showSshGuard(){track("ssh_guard");const ov=overlayShell(`
      <h3>${esc(tr("ssh_guard_t"))}</h3>
      <p class="faint">${esc(tr("ssh_guard_p"))}</p>
      <div class="nv-gate-actions">
        <button type="button" class="btn btn-primary" id="guardDl">${esc(tr("ssh_guard_dl"))}</button>
        <button type="button" class="btn btn-ghost" id="guardOk">${esc(tr("ssh_guard_ok"))}</button>
      </div>`);document.addEventListener("keydown",gateEsc);$("#guardDl",ov)?.addEventListener("click",()=>{const dl=$("#sshDl");if(dl)dl.click();});$("#guardOk",ov)?.addEventListener("click",()=>{state.ssh_ack=true;closeGate();goPay();});}
let apiOk=null;async function apiReady(){if(apiOk!==null)return apiOk;try{const r=await fetch(((window.NV&&window.NV.ROOT)||"./")+"api/me",{cache:"no-store",headers:{Accept:"application/json"}});apiOk=r.ok;}catch(e){apiOk=false;}return apiOk;}
async function registerQuick(){try{if(!window.NV)throw new Error(tr("auth_ready"));closeGate();if(!(await apiReady())){track("static_checkout");goPay();return;}await window.NV.registerAccount("","",{mode:"token"});const acc=window.NV.account();const tok=acc&&acc.token_account?acc.account_token:"";track("quick_signup");if(tok)showAccessKey(tok);else goPay();}catch(err){showErr(err.message);}}
function authBlock(){const acc=window.NV&&window.NV.account();if(acc){const who=acc.token_account?tr("anon_signed"):tr("signed",{email:acc.email});return`<p class="faint sum-signed">${esc(who)}</p>
        <button type="button" class="btn btn-primary btn-lg" id="goPay">${tr("go_pay")}</button>`;}
return`<button type="button" class="btn btn-primary btn-lg" id="quickAcc">${tr("go_quick")}</button>
      <p class="faint sum-quick-note">${esc(tr("quick_note"))}</p>
      <button type="button" class="btn btn-ghost" id="haveAccount">${esc(tr("have_account"))}</button>`;}
function coinsHtml(){const coins=["btc","eth","usdt","sol","ltc","trx","xrp"];return coins.map((k)=>`<span class="coin coin-${k}" title="${k.toUpperCase()}"></span>`).join("");}
function summaryHtml(){const p=plan();const t=period();const l=loc();const qte=quote();const dones=[!!p,!!t,!!state.location,!!state.os,!!(state.label||state.ssh_public)];const quoteReady=!!(p&&t&&state.location&&state.os);const dots=dones.map((d,i)=>{const opt=i===4&&!d&&quoteReady;const title=opt?tr("step_optional"):i+1+"/"+dones.length;return`<span class="sum-dot${d ? " on" : ""}${opt ? " opt" : ""}" title="${esc(title)}"></span>`;}).join("");const planBox=p?`<div class="sum-plan">
          <div class="sum-plan-top">
            <h4><span class="type">${esc(state.kind.toUpperCase())}</span>${esc(p.name)}${qte.qty > 1 ? `<span class="sum-qty">× ${qte.qty}</span>` : ""}</h4>
            <span class="price">${money(p.price)}<small>${tr("mo")}</small></span>
          </div>
          <span class="sku">${esc(p.chip || "")}</span>
          <div class="specs">
            <span><span class="ico ico-cpu"></span>${esc(p.cpu)}</span>
            <span><span class="ico ico-ram"></span>${esc(p.ram)}</span>
            <span><span class="ico ico-disk"></span>${esc(p.disk)}</span>
          </div>
        </div>`:`<div class="sum-plan empty">
          <div class="ring"></div>
          <h5>${esc(tr("pick"))}</h5>
          <p>${esc(tr("pick_live"))}</p>
        </div>`;const locBox=l?`<div class="sum-section"><span class="lbl">${esc(tr("dc"))}</span><span class="val"><b><span class="flag flag-${esc(l.flag || "is")}"></span> ${esc(l.city)}</b><span>${esc(l.name)}</span></span></div>`:`<div class="sum-section empty"><span class="lbl">${esc(tr("dc"))}</span><span class="val">${esc(tr("not_picked"))}</span></div>`;const osBox=state.os?`<div class="sum-section"><span class="lbl">${esc(tr("image"))}</span><span class="val"><b>${esc(state.os)}</b></span></div>`:`<div class="sum-section empty"><span class="lbl">${esc(tr("image"))}</span><span class="val">${esc(tr("not_picked"))}</span></div>`;const accessBits=[];if(state.label)accessBits.push(esc(state.label));if(state.ssh_public)accessBits.push(esc(tr("ssh_set")));const accessBox=accessBits.length?`<div class="sum-access">${accessBits.map((c) => `<span class="chip">${c}</span>`).join("")}</div>`:"";const addonRows=(qte.addonLines||[]).map((a)=>`<div class="line"><span class="muted">${esc(tr("addon." + a.id + "_t"))}${a.once ? " · " + tr("addon_once") : ""}</span><b>${money(a.due)}</b></div>`).join("");const save=qte.off>0?`<div class="line save-line"><span class="muted">${esc(tr("you_save"))}</span><b>-${money(qte.off)}</b></div>`:"";const realPct=qte.sub>0?Math.round((qte.off/qte.sub)*100):0;const termLbl=t?`${esc(t.label)}${realPct ? " · −" + realPct + "%" : ""}`:"—";const dueUnit=!t||t.months===1?tr("mo"):tr("total");const effMo=p&&t&&t.months>1?(t.months===12&&p.annual?p.annual/t.months:p.price*(1-t.discount)):0;const eff=effMo?`<div class="grand-eff">${esc(tr("eff_mo", { money: money(+effMo.toFixed(2)) }))}</div>`:"";const ready=!!(p&&t&&l&&state.os);const chipParts=[p?p.name+(qte.qty>1?" ×"+qte.qty:""):null,t?t.label:null,l?l.city:null,state.os||null,state.addons.length?"+"+state.addons.length:null,].filter(Boolean);const chips=chipParts.length?`<div class="sum-chips">${chipParts.map((c) => `<span class="chip">${esc(c)}</span>`).join("")}</div>`:"";return`<div class="sum-dots">${dots}</div>`+`<div class="sum-head"><h3>${esc(tr("order"))}</h3></div>
      ${planBox}
      ${locBox}
      ${osBox}
      ${accessBox}
      <div class="sum-totals">
        <div class="line"><span class="muted">${esc(tr("plan_unit"))}</span><b>${p ? money(p.price) : money(0)}</b></div>
        <div class="line"><span class="muted">${esc(tr("term"))}</span><b>${termLbl}</b></div>
        ${save}
        ${addonRows}
        ${chips}
        <div class="grand"><span>${esc(tr("due"))}</span><strong>${money(qte.due)}</strong><small>${esc(dueUnit)}</small></div>
        ${eff}
      </div>
      ${ready ? authBlock() : ""}
      `;}
const stepFired=new Set();const stepScrolled=new Set();function syncSteps(scroll,actedStep){const d1=!!plan();const d2=!!period();const d3=!!state.location;const d4=!!state.os;const d5=!!(state.label||state.ssh_public);const unlocks=[true,d1&&d2,d1&&d2&&d3,d1&&d2&&d3&&d4,d1&&d2&&d3&&d4];const dones=[d1&&d2,d3,d4,d4,d5];dones.forEach((done,i)=>{if(done&&!stepFired.has(i)){stepFired.add(i);track("checkout_step."+(i+1));}});let firstReveal=null;[1,2,3,4,5].forEach((n)=>{const el=document.getElementById("step-"+n);if(!el)return;const show=unlocks[n-1];const wasHidden=el.classList.contains("step-hidden");if(show){if(wasHidden){el.classList.remove("step-hidden","animate-in");void el.offsetWidth;el.classList.add("animate-in");if(!firstReveal)firstReveal=el;}}else{el.classList.add("step-hidden");el.classList.remove("animate-in");}
el.classList.toggle("step-complete",dones[n-1]);});const p=plan();const t=period();const l=loc();const planBadge=$("#stp-plan-badge");if(planBadge)planBadge.textContent=p&&t?p.name+" · "+t.label.toLowerCase():p?p.name:"—";const locBadge=$("#stp-loc-badge");if(locBadge)locBadge.textContent=l?l.city:"—";const osBadge=$("#stp-os-badge");if(osBadge)osBadge.textContent=state.os||"—";if(scroll&&firstReveal){if(actedStep)stepScrolled.add(actedStep);window.setTimeout(()=>{firstReveal.scrollIntoView({behavior:"smooth",block:"start"});},60);}else if(scroll&&actedStep&&!stepScrolled.has(actedStep)){stepScrolled.add(actedStep);let target=actedStep>=4?$("#summary"):document.getElementById("step-"+(actedStep+1));let block="start";if(actedStep===1&&!plan()){target=document.getElementById("planGrid");block="center";}
if(target&&!target.classList.contains("step-hidden")){window.setTimeout(()=>{target.scrollIntoView({behavior:reduceMotion()?"auto":"smooth",block});},60);}}}
function showErr(msg){let el=$("#sumErr");if(!el){el=document.createElement("p");el.id="sumErr";el.className="auth-err";($("#summary")||$("#checkout"))?.appendChild(el);}
el.hidden=false;el.textContent=msg;}
let prevDue=null;function reduceMotion(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches;}
function renderSummary(){const box=$("#summary");if(!box)return;const wasOpen=(()=>{const d=box.querySelector("details.sum-fold");return d?d.open:null;})();box.innerHTML=summaryHtml();const fold=box.querySelector("details.sum-fold");if(fold&&wasOpen!==null)fold.open=wasOpen;const qte2=quote();const bar=document.getElementById("sumBar");if(bar){bar.textContent=tr("due")+" "+money(qte2.due)+(qte2.qty>1?" \u00d7 "+qte2.qty:"");bar.hidden=false;}
const dueEl=box.querySelector(".grand strong");if(dueEl&&prevDue!==null&&prevDue!==qte2.due&&!reduceMotion()){dueEl.classList.remove("bump");void dueEl.offsetWidth;dueEl.classList.add("bump");}
prevDue=qte2.due;const co=document.getElementById("checkout");if(co&&!co.dataset.entered){co.dataset.entered="1";co.classList.add("is-enter");window.setTimeout(()=>co.classList.remove("is-enter"),950);}}
function select(group,value){if(group==="kind"){state.kind=value;state.addons=[];const list=plansFor(value);if(!list.some((p)=>p.id===state.plan))state.plan="";renderKinds();renderPlans();renderAddons();}else if(group==="plan"){if(paused(value))return;state.plan=value;renderPeriods();mark("plan",value);}else if(group==="period"){state.period=+value;mark("period",value);updatePlanPrices();renderAddons();}else if(group==="location"){state.location=value;mark("location",value);}else if(group==="os"){state.os=value;mark("os",value);}else if(group==="addon"){const i=state.addons.indexOf(value);if(i>=0)state.addons.splice(i,1);else state.addons.push(value);renderAddons();}
state.authForPay=false;syncSteps(true,{kind:1,plan:1,period:1,location:2,os:3,addon:4}[group]||1);renderSummary();}
function bind(){if(state.plan&&(paused(state.plan)||!plansFor(state.kind).some((p)=>p.id===state.plan)))state.plan="";if(!state.plan)state.plan=anchorPlan(state.kind);if(state.location&&!(cfg.locs||[]).some((l)=>l.slug===state.location))state.location="";if(state.os&&!(cfg.os||[]).includes(state.os))state.os="";renderKinds();renderPlans();renderQty();renderPeriods();renderAddons();renderLocs();renderOs();wireAccessStep();syncSteps(false);renderSummary();$("#checkout")?.addEventListener("click",(ev)=>{const act=ev.target.closest("#goPay, #quickAcc, #haveAccount, #sumBar");if(!act){const b=ev.target.closest("[data-group]");if(!b||b.disabled||b.classList.contains("is-paused"))return;select(b.dataset.group,b.dataset.value);return;}
if(act.id==="goPay"){goPay();return;}
if(act.id==="sumBar"){if(plan()&&period()&&state.location&&state.os){const acc=window.NV&&window.NV.account();goPay();return;}
document.getElementById("summary")?.scrollIntoView({behavior:reduceMotion()?"auto":"smooth",block:"start"});return;}
if(act.id==="quickAcc"){showGuestConsent();return;}
if(act.id==="haveAccount"){state.authForPay=true;if(window.NV&&window.NV.openAuth)window.NV.openAuth("signin");}});window.addEventListener("nv:auth",()=>{if(state.authForPay&&window.NV&&window.NV.account()){state.authForPay=false;goPay();return;}
renderSummary();});}
async function boot(){if(window.NV&&window.NV.refreshMe)await window.NV.refreshMe();let resume="";try{resume=sessionStorage.getItem("nv_after_login")||"";}catch(e){}
if(resume==="pay"&&!(window.NV&&window.NV.account())){if(window.NV&&window.NV.openAuth){window.NV.openAuth("signin");const note=document.getElementById("authNotice");if(note){note.textContent=tr("auth_resume");note.hidden=false;}}}
bind();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();})();
