(function(){const $=(s,el)=>(el||document).querySelector(s);let cfg=null;try{cfg=JSON.parse(document.getElementById("nv-checkout")?.textContent||"null");}catch{}
if(!cfg||!$("#payPage"))return;let web3PayCache=null;function web3Pay(){if(web3PayCache===null){try{web3PayCache=JSON.parse(document.getElementById("nv-web3-pay")?.textContent||"null")!==false;}catch{web3PayCache=true;}}
return web3PayCache;}
function tr(k,vars){return window.NV&&window.NV.tr?window.NV.tr(k,vars):k;}
function home(){return(window.NV&&window.NV.HOME)||"../";}
function goTo(path,replace){const url=home()+(path||"");if(window.NV&&window.NV.go)window.NV.go(url,replace);else if(replace)location.replace(url);else location.href=url;}
function esc(s){return String(s||"").replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function track(name){if(window.NV&&window.NV.track)window.NV.track(name);}
const ticker={live:false,at:0,usd:{}};let coinId=(cfg.coins[0]&&cfg.coins[0].id)||"BTC";let paintN=0;let cancelBusy=false;let creatingBusy=false;const WALLET_MODE=()=>web3Pay()&&!!$("#payBox")?.dataset.walletMode;let walletPageCoin="USDT-BEP20";let wpBusy=false;function order(){try{return JSON.parse(sessionStorage.getItem("nv_order")||"null");}catch{return null;}}
function payMode(o){const k=(o&&o.kind)||"";if(k==="support")return"tix";if(k==="fund")return"fund";return"inv";}
function payTr(key,o){const m=payMode(o);if(m!=="inv")return tr(key+"_"+m);return tr(key);}
function payCtx(){return order()||resumeInv||{};}
function applyCheckoutCopy(o){const ctx=o||payCtx();const mode=payMode(ctx);const h1=document.querySelector(".checkout-head h1");const lead=document.querySelector(".checkout-head .lead");const flow=document.querySelector(".checkout-flow");if(h1)h1.textContent=tr(mode==="inv"?"pay_h1":"pay_h1_"+mode);if(lead)lead.textContent=tr(mode==="inv"?"pay_lead":"pay_lead_"+mode);if(flow)flow.hidden=mode!=="inv";}
function coin(){return cfg.coins.find((c)=>c.id===coinId)||cfg.coins[0];}
function money(n){const x=Math.round(Number(n||0)*100)/100;if(!Number.isFinite(x))return"$0";const whole=Math.round(x);if(Math.abs(x-whole)<1e-9)return"$"+whole;return("$"+x.toFixed(2)).replace(/\.00$/,"").replace(/(\.\d)0$/,"$1");}
function usdOf(c){const n=ticker.usd[c.id];return n>0?n:c.usd;}
function cryptoAmt(usd,c){const px=usdOf(c);if(!(px>0))return"-";return(usd/px).toFixed(c.decimals);}
function applyUsd(byCoin){let n=0;cfg.coins.forEach((c)=>{const px=Number(byCoin[c.id]);if(px>0){ticker.usd[c.id]=px;n+=1;}});return n;}
async function fetchRates(){try{const j=await window.NV.api("/rates");if(!applyUsd(j.usd||{}))throw new Error("empty rates");ticker.live=!!j.live;ticker.at=Number(j.at||0)*1000||Date.now();}catch{if(!ticker.at){cfg.coins.forEach((c)=>{ticker.usd[c.id]=c.usd;});ticker.at=Date.now();}
ticker.live=false;}
paintInvoice({soft:true});}
function rateLine(c){const px=usdOf(c);const pxTxt="$"+(px>=1?px.toFixed(2):px.toFixed(6));if(ticker.live)return tr("rate_now",{px:pxTxt});return tr("rate_stale",{px:pxTxt});}
function coinCss(id){return String(id).split("-")[0].toLowerCase().replace(/[^a-z0-9]/g,"");}
async function copyText(s,btn){try{await navigator.clipboard.writeText(s);}catch{const ta=document.createElement("textarea");ta.value=s;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.left="-9999px";document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
const prev=btn.textContent;btn.textContent=tr("copied");setTimeout(()=>{btn.textContent=prev;},1200);}
function siteLocale(){const lang=((document.body&&document.body.dataset.lang)||document.documentElement.lang||"en").toLowerCase();const map={en:"en-US",ru:"ru-RU",uk:"uk-UA",zh:"zh-CN",es:"es-ES",ar:"ar",pt:"pt-BR",fr:"fr-FR",de:"de-DE",tr:"tr-TR",fa:"fa-IR",};return map[lang]||lang;}
function fmtInvDate(ms){const d=new Date(ms);try{return d.toLocaleDateString(siteLocale(),{weekday:"long",year:"numeric",month:"long",day:"numeric"});}catch{return d.toISOString().slice(0,10);}}
function invMeta(o,opts){const st=(opts&&opts.status)||"unpaid";const code=(opts&&opts.code)||o.code||"";const createdMs=opts&&opts.created?(opts.created>1e12?opts.created:opts.created*1000):Date.now();return{status:st,code,createdMs};}
function draftRef(o){const key="nv_draft:"+String((o&&o.plan)||"")+":"+String((o&&o.due)||"");try{let v=sessionStorage.getItem(key);if(v)return v;const alphabet="23456789ABCDEFGHJKLMNPQRSTUVWXYZ";let s="NV-";const buf=new Uint8Array(8);crypto.getRandomValues(buf);for(let i=0;i<8;i++)s+=alphabet[buf[i]%alphabet.length];sessionStorage.setItem(key,s);return s;}catch{return tr("draft");}}
function coinLabel(id){const c=cfg.coins.find((x)=>x.id===id)||{id:id||"",name:id||""};return c.name||String(c.id).replace(/-/g," ");}
function invPayHtml(coinId,amt,addr){const hidden=!addr;const idStr=coinId||coin().id;return`<div class="inv-pay${hidden ? " is-empty" : ""}" id="invPayBlock"${hidden ? " hidden" : ""}>
      <div class="kicker">${esc(tr("inv_pay"))}</div>
      <dl class="inv-meta inv-pay-meta">
        <div><dt>${esc(tr("coin"))}</dt><dd id="invPayCoin">${esc(coinLabel(idStr))}</dd></div>
        <div><dt>${esc(tr("amount"))}</dt><dd class="mono tabular-nums" id="invPayAmt">${esc(amt)} ${esc(idStr)}</dd></div>
        <div class="inv-pay-addr-row"><dt>${esc(tr("address"))}</dt><dd class="mono inv-pay-addr" id="invPayAddr">${esc(addr)}</dd></div>
      </dl>
    </div>`;}
function syncOrderPayment(coinId,amt,addr){const orderBox=$("#payOrder");if(!orderBox)return;const block=$("#invPayBlock",orderBox);if(!addr){if(block)block.hidden=true;return;}
const html=invPayHtml(coinId,amt,addr);if(!block){const anchor=$(".inv-meta",orderBox);if(anchor)anchor.insertAdjacentHTML("afterend",html);return;}
block.outerHTML=html;}
function paintOrder(o,opts){const box=$("#payOrder");if(!box||!o)return;applyCheckoutCopy(o);const meta=invMeta(o,opts);const acc=window.NV&&window.NV.account();const email=(acc&&acc.email)||"—";const codeShow=meta.code||draftRef(o);const pay=(opts&&opts.payment)||{};const payCoin=pay.coin||coinId;const payAmt=pay.amt||"";const payAddr=pay.addr||"";const dueMs=meta.createdMs+24*3600*1000;let badgeClass="inv-badge";let badgeTxt=tr("unpaid");if(meta.status==="paid"){badgeClass+=" is-ok";badgeTxt=tr("badge_paid");}else if(meta.status==="received"){badgeClass+=" is-wait";badgeTxt=tr("wait_process");}else if(meta.status==="waiting"){badgeClass+=" is-wait";badgeTxt=tr("inv_waiting");}else if(meta.status==="error"){badgeClass+=" is-err";badgeTxt=tr("inv_error");}
const lines=[];if(o.kind==="support"){lines.push(`<tr><td>${esc(tr("tix_dep"))}</td><td class="num">${esc(money(o.due))}</td></tr>`);}else if(o.kind==="fund"){const bonus=Number(o.bonus_usd||(opts&&opts.bonus_usd)||0);const credit=Math.round((Number(o.due||0)+bonus)*100)/100;lines.push(`<tr><td>${esc(tr("support_dep"))}</td><td class="num">${esc(money(o.due))}</td></tr>`);if(bonus>0){lines.push(`<tr class="inv-bonus"><td>${esc(tr("fund_bonus_line"))}</td><td class="num">+${esc(money(bonus))}</td></tr>`);lines.push(`<tr class="inv-credit"><td>${esc(tr("fund_credit_line"))}</td><td class="num">${esc(money(credit))}</td></tr>`);}}else{const mo=esc(tr("mo")).replace("/","");const qtyTxt=Number(o.qty)>1?` × ${Number(o.qty)}`:"";lines.push(`<tr><td>${esc(o.planName)}${qtyTxt} · ${esc(String(o.kind || "").toUpperCase())} × ${esc(String(o.months))} ${mo}</td><td class="num">${esc(money(o.sub))}</td></tr>`);if(o.off>0){lines.push(`<tr class="inv-disc"><td>${esc(tr("discount", { pct: Math.round(o.discount * 100) }))}</td><td class="num">-${esc(money(o.off))}</td></tr>`);}
(o.addonLines||[]).forEach((a)=>{const once=a.once?" · "+esc(tr("addon_once")):"";lines.push(`<tr><td>${esc(tr("addon." + a.id + "_t"))}${once}</td><td class="num">${esc(money(a.due))}</td></tr>`);});if(o.city||o.location){lines.push(`<tr class="inv-meta-row"><td>${esc(tr("dc"))}: ${esc(o.city || o.location)}</td><td></td></tr>`);}
if(o.os){lines.push(`<tr class="inv-meta-row"><td>${esc(tr("os"))}: ${esc(o.os)}</td><td></td></tr>`);}
if(o.termLabel){lines.push(`<tr class="inv-meta-row"><td>${esc(tr("term"))}: ${esc(o.termLabel)}</td><td></td></tr>`);}}
const back=meta.status==="unpaid"?o.kind==="support"?`<p class="inv-change no-print"><a class="nv-link" href="${home()}panel/?section=support">${esc(tr("change_amt"))}</a></p>`:o.kind==="fund"?`<p class="inv-change no-print"><a class="nv-link" href="${home()}panel/?section=balance">${esc(tr("change_amt"))}</a></p>`:`<p class="inv-change no-print"><a class="nv-link" href="${home()}deploy/">${esc(tr("change_a"))}</a></p>`:"";box.innerHTML=`<div class="inv-top">
        <span class="${badgeClass}">${esc(badgeTxt)}</span>
        <button type="button" class="btn btn-ghost inv-print no-print" id="invPrint">${esc(tr("download_inv"))}</button>
      </div>
      <div class="inv-parties">
        <div class="inv-bill">
          <div class="kicker">${esc(tr("bill_to"))}</div>
          <b>${esc(email)}</b>
        </div>
      </div>
      <dl class="inv-meta">
        <div><dt>${esc(tr("inv_no"))}</dt><dd class="mono">${esc(codeShow)}</dd></div>
        <div><dt>${esc(tr("inv_date"))}</dt><dd>${esc(fmtInvDate(meta.createdMs))}</dd></div>
        <div><dt>${esc(tr("inv_due_date"))}</dt><dd>${esc(fmtInvDate(dueMs))}</dd></div>
      </dl>
      ${invPayHtml(payCoin, payAmt, payAddr)}
      <table class="inv-table">
        <thead><tr><th>${esc(tr("inv_desc"))}</th><th>${esc(tr("inv_total"))}</th></tr></thead>
        <tbody>${lines.join("")}</tbody>
      </table>
      <ul class="sum-lines inv-totals">
        <li class="due-line"><span>${esc(tr("inv_balance"))}</span><b>${esc(money(o.due))}</b></li>
      </ul>
      ${o.kind === "support" ? `<p class="faint">${esc(tr("tix_pay_note"))}</p>` : o.kind === "fund" ? `<p class="faint">${esc(tr("support_pay_note"))}</p>` : ""}
      ${back}`;$("#invPrint")?.addEventListener("click",()=>{try{window.print();}catch{}});}
function copyBtn(val){return`<button type="button" class="btn btn-ghost" data-copy="${esc(val)}">${esc(tr("copy"))}</button>`;}
function tokenUnits(amt,decimals){const s=String(amt||"0");const parts=s.split(".");const whole=parts[0]||"0";const frac=(parts[1]||"").padEnd(decimals,"0").slice(0,decimals);return(whole+frac).replace(/^0+/,"")||"0";}
function paymentUri(coinId,addr,amt){if(!addr)return"";const a=String(amt);const id=String(coinId);if(id==="BTC")return"bitcoin:"+addr+"?amount="+a;if(id==="LTC")return"litecoin:"+addr+"?amount="+a;if(id==="ETH")return"ethereum:"+addr+"@1?value="+tokenUnits(a,18);if(id==="XRP")return"xrp:"+addr+"?amount="+a;if(id==="DOGE")return"dogecoin:"+addr+"?amount="+a;if(id==="DASH")return"dash:"+addr+"?amount="+a;if(id==="ADA")return"web+cardano:"+addr+"?amount="+a;if(id==="BNB")return"ethereum:"+addr+"@56?value="+tokenUnits(a,18);if(id==="GRAM")return"ton://transfer/"+addr+"?amount="+tokenUnits(a,9);if(id==="SOL")return"solana:"+addr+"?amount="+a;if(id==="TRX")return"tron:"+addr+"?amount="+a;if(id==="XMR")return"monero:"+addr+"?tx_amount="+a;if(id==="USDT-TRC20")return"tron:"+addr+"?amount="+a;if(id==="USDT-SPL"){return("solana:"+
addr+"?amount="+
a+"&spl-token=Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB");}
if(id==="USDT-ERC20"){return("ethereum:0xdac17f958d2ee523a2206206994597c13d831ec7/transfer?address="+
addr+"&uint256="+
tokenUnits(a,6));}
if(id==="USDT-BEP20"){return("ethereum:0x55d398326f99059fF775485246999027B3197955@56/transfer?address="+
addr+"&uint256="+
tokenUnits(a,18));}
const evmMeta=EVM_COINS[id];if(evmMeta&&evmMeta.token){return("ethereum:"+evmMeta.token+"@"+parseInt(evmMeta.chainId,16)+"/transfer?address="+addr+"&uint256="+tokenUnits(a,evmMeta.decimals));}
return addr;}
function qrPayload(coinId,addr,amt){const uri=paymentUri(coinId,addr,amt);return uri||addr||"";}
function qrHtml(coinId,addr,amt){if(!addr){return`<div class="pay-qr pay-qr-empty"><p class="faint">${esc(tr("pay_err_p"))}</p></div>`;}
const text=qrPayload(coinId,addr,amt);return window.NV_QR?`<div class="pay-qr">${window.NV_QR.svg(text)}</div>`:"";}
function updatePayHead(box,c,amt,due){const amtEl=$(".pay-amt",box);if(amtEl)amtEl.innerHTML=`${esc(amt)} <span>${esc(c.id)}</span>`;const rate=$("#payRate",box);if(rate)rate.textContent=rateLine(c);const amtCode=$("#payAmtCode",box);if(amtCode){amtCode.textContent=amt+" "+c.id;const btn=amtCode.parentElement&&amtCode.parentElement.querySelector("[data-copy]");if(btn)btn.setAttribute("data-copy",amt);}}
function updateCoinChips(box,c){box.querySelectorAll(".pay-chip").forEach((chip)=>{const on=chip.dataset.coin===c.id;chip.classList.toggle("on",on);chip.setAttribute("aria-pressed",on?"true":"false");});}
function payTrackHtml(txid,coinId){if(!txid)return"";const hint=String(coinId||"").toUpperCase()==="BTC"?tr("wait_conf_hint_btc"):tr("wait_conf_hint_fast");return`<div class="pay-track">
      <div class="pay-row"><span class="faint">${esc(tr("tx_hash"))}</span><code class="mono pay-addr">${esc(txid)}</code>${copyBtn(txid)}</div>
      <p class="faint">${esc(hint)}</p>
    </div>`;}
function payFootHtml(waiting,canPay,code,readyToCreate,received,txid){if(waiting){const title=txid?tr("wait_conf_title"):tr("pending");const note=txid?tr("wait_conf_p"):payTr("wait_pay_p",payCtx());return`<div class="pay-wait-inline">
          <p class="pay-wait-title">${esc(title)}</p>
          <p class="faint" id="payWaitNote">${esc(note)}</p>
          ${txid ? "" : `<p class="faint pay-ttl">${esc(tr("reserved_ttl"))}</p>`}
          <p class="auth-err" id="payInlineErr" hidden></p>
          <p class="num faint">${esc(tr("invoice_lbl", { code: code }))}</p>
          <p class="pay-pulse" id="payPulse"><span class="pulse-dot" aria-hidden="true"></span>${esc(tr("pulse"))}</p>
          <div class="pay-wait-actions">
            <button type="button" class="btn btn-ghost" id="payChangeCoin">${esc(tr("pay_change_coin"))}</button>
            <button type="button" class="btn btn-ghost" id="payCancel">${esc(tr("pay_cancel"))}</button>
          </div>
        </div>`;}
if(canPay||readyToCreate){if(readyToCreate){return`<div class="pay-actions"><p class="auth-err" id="payInlineErr" hidden></p></div>`;}
return`<div class="pay-actions"><button type="button" class="btn btn-primary btn-lg" id="payConfirm">${esc(tr("mark"))}</button><p class="auth-err" id="payInlineErr" hidden></p></div>`;}
return`<div class="pay-empty"><p>${esc(tr("pay_err_p"))}</p></div>`;}
function qrInnerHtml(coinId,addr,amt){if(!addr){return`<div class="pay-qr pay-qr-empty"><p class="faint">${esc(tr("pay_err_p"))}</p></div>`;}
if(!window.NV_QR)return"";return`<div class="pay-qr">${window.NV_QR.svg(qrPayload(coinId, addr, amt))}</div>`;}
function setQrWrap(qrWrap,coinId,amt,addr,pending){const hasLive=qrWrap.querySelector(".pay-qr-stage, .pay-qr:not(.pay-qr-skel)");qrWrap.classList.toggle("is-pending",pending);if(pending&&hasLive)return;if(pending&&!hasLive){qrWrap.innerHTML='<div class="pay-qr pay-qr-skel nv-shimmer" aria-hidden="true"></div>';return;}
const sig=addr?qrPayload(coinId,addr,amt):"";const next=qrInnerHtml(coinId,addr,amt);const stage=qrWrap.querySelector(".pay-qr-stage");if(!stage){qrWrap.innerHTML=`<div class="pay-qr-stage" data-qr="${esc(sig)}">${next}</div>`;return;}
if(stage.dataset.qr===sig)return;if(reduceMotion()){stage.innerHTML=next;stage.dataset.qr=sig;return;}
stage.classList.add("is-fade-out");window.setTimeout(()=>{stage.innerHTML=next;stage.dataset.qr=sig;stage.classList.remove("is-fade-out");stage.classList.add("is-fade-in");window.setTimeout(()=>stage.classList.remove("is-fade-in"),260);},140);}
function addrRowHtml(addr){return`<div class="pay-row"><span class="faint">${esc(tr("address"))}</span><code class="mono pay-addr">${esc(addr)}</code>${copyBtn(addr)}</div>`;}
function setAddrWrap(addrWrap,addr,pending){const row=addrWrap.querySelector(".pay-row:not(.pay-row-skel)");const skel=addrWrap.querySelector(".pay-row-skel");addrWrap.classList.toggle("is-pending",pending);if(pending&&row)return;if(pending&&!row){if(!skel)addrWrap.innerHTML='<div class="pay-row pay-row-skel"><div class="nv-shimmer pay-row-sk"></div></div>';return;}
if(!addr){addrWrap.innerHTML="";return;}
if(!row){addrWrap.innerHTML=addrRowHtml(addr);return;}
const code=row.querySelector(".pay-addr");if(code&&code.textContent!==addr){code.textContent=addr;const btn=row.querySelector("[data-copy]");if(btn)btn.setAttribute("data-copy",addr);}}
function paintScanState(box,coinId,amt,addr,pending){const scan=$("#payScan",box);if(scan)scan.classList.toggle("is-pending",pending);const qrWrap=$("#payQrWrap",box);if(qrWrap)setQrWrap(qrWrap,coinId,amt,addr,pending);const addrWrap=$("#payAddrWrap",box);if(addrWrap)setAddrWrap(addrWrap,addr,pending);const foot=$("#payFoot",box);if(foot&&box.dataset.waiting!=="1"){foot.innerHTML=payFootHtml(false,addr&&!pending,"-");}}
function coinListHtml(selectedId,locked){return`<div class="pay-coin-list" role="list">
      ${cfg.coins
        .map((x) => {
          const on = x.id === selectedId ? " on" : "";
          const dis = locked ? " disabled" : "";
          const eta = x.eta ? `<span class="pay-coin-eta"title="${esc(tr("eta_title"))}">≈ ${esc(x.eta)}</span>` : "";
          return `<button type="button"class="pay-coin-card${on}"role="listitem"aria-pressed="${x.id === selectedId}"data-coin="${esc(x.id)}"${dis}><span class="coin coin-${esc(coinCss(x.id))}"aria-hidden="true"></span><b>${esc(x.name||x.id.replace(/-/g," "))}</b>${eta}</button>`;
        })
        .join("")}
    </div>`;}
function assetRoot(){return(document.body&&document.body.dataset.root)||"/";}
function walletCtaHtml(){const root=assetRoot();const btns=WP_WALLETS.map((w,i)=>`
      <button type="button" class="pay-wallet-cta" data-wp-wallet="${i}" title="${esc(tr("pay_in_coin", { coin: "USDT (BEP-20)" }))}">
        <span class="pay-wallet-logos" aria-hidden="true"><img src="${esc(root)}img/wallets/${w.img}" alt=""></span>
        <span>${esc(w.name)}</span>
      </button>`).join("");return`<div class="pay-pick-wallets" id="payWpList">${btns}</div><p class="auth-err" id="payWpErr" hidden></p>`;}
function payCreatingHtml(){return`<div class="pay-creating" id="payCreating" role="status" aria-live="polite">
      <div class="pay-creating-card">
        <div class="spin pay-creating-spin" aria-hidden="true"></div>
        <h3>${esc(tr("pay_creating"))}</h3>
        <p class="faint">${esc(tr("pay_creating_p"))}</p>
        <ol class="pay-creating-steps">
          <li class="on" data-step="0">${esc(tr("pay_step_rate"))}</li>
          <li data-step="1">${esc(tr("pay_step_addr"))}</li>
          <li data-step="2">${esc(tr("pay_step_qr"))}</li>
        </ol>
      </div>
    </div>`;}
const CREATING_MIN_MS=3000;const CREATING_STEP_MS=900;let creatingTheater=true;function sleep(ms){return new Promise((r)=>setTimeout(r,ms));}
function nextPaint(){return new Promise((resolve)=>{let done=false;const once=()=>{if(!done){done=true;resolve();}};requestAnimationFrame(()=>requestAnimationFrame(once));setTimeout(once,250);});}
function hidePayCreating(){document.getElementById("payCreating")?.remove();document.documentElement.classList.remove("nv-pay-creating");$("#payPage")?.classList.remove("is-creating");$("#payBox")?.classList.remove("is-creating");}
function setCreatingStep(i){document.querySelectorAll("#payCreating .pay-creating-steps li").forEach((li,j)=>{li.classList.toggle("on",j===i);li.classList.toggle("done",j<i);});}
async function playCreatingSteps(startedAt){const started=startedAt||Date.now();for(let i=0;i<3;i++){setCreatingStep(i);await sleep(CREATING_STEP_MS);}
setCreatingStep(2);document.querySelectorAll("#payCreating .pay-creating-steps li").forEach((li)=>{li.classList.add("done");});const left=CREATING_MIN_MS-(Date.now()-started);if(left>0)await sleep(left);}
async function showPayCreating(){hidePayCreating();const host=document.body;host.insertAdjacentHTML("beforeend",payCreatingHtml());document.documentElement.classList.add("nv-pay-creating");$("#payPage")?.classList.add("is-creating");await nextPaint();}
function keepOrderDraft(inv){const cur=order();const from=inv?orderFromInvoice(inv):null;if(cur&&Number(cur.due)>0){const o=Object.assign({},cur);if(from){if(from.due)o.due=from.due;if(from.bonus_usd!=null)o.bonus_usd=from.bonus_usd;if(from.kind)o.kind=from.kind;if(from.plan)o.plan=from.plan;}
sessionStorage.setItem("nv_order",JSON.stringify(o));return o;}
if(from){sessionStorage.setItem("nv_order",JSON.stringify(from));return from;}
return cur;}
function invoiceShell(opts){const c=opts.c;const amt=opts.amt;const addr=opts.addr;const due=opts.due;const waiting=!!opts.waiting;const received=!!opts.received;const txid=String(opts.txid||"");const loadingWallet=!!opts.loadingWallet;const readyToCreate=!!opts.readyToCreate;const code=opts.code||"-";const pickCoins=readyToCreate&&!waiting;const coins=pickCoins?coinListHtml(c.id,false):waiting?`<div class="pay-coin-picked"><span class="coin coin-${esc(coinCss(c.id))}" aria-hidden="true"></span><span>${esc(tr("pay_in_coin", { coin: c.name || c.id }))}</span></div>`:(waiting?cfg.coins.filter((x)=>x.id===c.id):cfg.coins).map((x)=>{const on=x.id===c.id?" on":"";const locked=waiting?" disabled":"";return`<button type="button" class="pay-chip${on}" aria-pressed="${x.id === c.id}" data-coin="${esc(x.id)}"${locked}><span class="coin coin-${esc(coinCss(x.id))}" aria-hidden="true"></span>${esc(x.name || x.id.replace(/-/g, " "))}</button>`;}).join("");const amtRow=`<div class="pay-row"><span class="faint">${esc(tr("amount"))}</span><code class="mono" id="payAmtCode">${esc(amt)} ${esc(c.id)}</code>${copyBtn(amt)}</div>`;const qrInner=loadingWallet?'<div class="pay-qr pay-qr-skel nv-shimmer" aria-hidden="true"></div>':`<div class="pay-qr-stage" data-qr="${esc(addr ? qrPayload(c.id, addr, amt) : "")}">${addr ? (window.NV_QR ? `<div class="pay-qr">${window.NV_QR.svg(qrPayload(c.id,addr,amt))}</div>` : "") : `<div class="pay-qr pay-qr-empty"><p class="faint">${esc(tr("pay_err_p"))}</p></div>`}</div>`;const addrInner=loadingWallet?'<div class="pay-row pay-row-skel"><div class="nv-shimmer pay-row-sk"></div></div>':addr?addrRowHtml(addr):"";const canPay=addr&&!loadingWallet;const netWarn=canPay?`<p class="pay-net-warn">${esc(tr("net_warn", { coin: c.name || c.id }))}</p>`:"";const foot=payFootHtml(waiting,canPay,code,readyToCreate,received,txid);const scan=txid?payTrackHtml(txid,c.id):`<div class="pay-scan${loadingWallet ? " is-pending" : ""}" id="payScan">
      <div class="pay-qr-wrap${loadingWallet ? " is-pending" : ""}" id="payQrWrap">${qrInner}</div>
      <div class="pay-send">${amtRow}<div class="pay-addr-wrap${loadingWallet ? " is-pending" : ""}" id="payAddrWrap">${addrInner}</div>${netWarn}</div>
    </div>`;const head=pickCoins?`<div class="kicker">${esc(tr("invoice"))}</div>
      <div class="pay-pick-head">
        <h2 class="pay-pick-h1">${esc(tr("pay_pick_coin_h"))}</h2>
        ${web3Pay() ? walletCtaHtml() : ""}
      </div>
      <p class="pay-amt">${esc(money(due))} <span>USD</span></p>
      ${coins}`:`<div class="kicker">${esc(tr("invoice"))}</div>
      <p class="pay-amt">${esc(amt)} <span>${esc(c.id)}</span></p>
      <p>${esc(tr("usd_due", { money: money(due) }))}</p>
      <p class="faint" id="payRate">${esc(rateLine(c))}</p>
      <div class="pay-coin-label">${esc(tr("pay_with_coin"))}</div>
      ${waiting ? coins : `<div class="pay-coins">${coins}</div>`}`;return`${head}
      ${readyToCreate ? "" : scan}
      ${waiting && canPay && web3Pay() ? walletAreaHtml(c.id, addr, amt) : ""}
      <div id="payFoot">${foot}</div>`;}
function invLoadHtml(){return`<div class="inv-skeleton" aria-busy="true" aria-label="${esc(tr("inv_loading"))}">
      <div class="inv-sk-top">
        <div class="nv-shimmer inv-sk-badge"></div>
        <div class="nv-shimmer inv-sk-btn"></div>
      </div>
      <div class="inv-sk-parties">
        <div class="nv-shimmer inv-sk-block"></div>
        <div class="nv-shimmer inv-sk-block short"></div>
      </div>
      <div class="inv-sk-meta">
        <div class="nv-shimmer inv-sk-line"></div>
        <div class="nv-shimmer inv-sk-line"></div>
        <div class="nv-shimmer inv-sk-line"></div>
      </div>
      <div class="nv-shimmer inv-sk-table"></div>
      <div class="nv-shimmer inv-sk-total"></div>
    </div>`;}
function payLoadHtml(){return`<div class="pay-skeleton" aria-busy="true" aria-label="${esc(tr("wallet_loading"))}">
      <div class="nv-shimmer pay-sk-kicker"></div>
      <div class="nv-shimmer pay-sk-amt"></div>
      <div class="nv-shimmer pay-sk-sub"></div>
      <div class="pay-sk-chips" aria-hidden="true">
        <span class="nv-shimmer pay-sk-chip"></span>
        <span class="nv-shimmer pay-sk-chip"></span>
        <span class="nv-shimmer pay-sk-chip"></span>
        <span class="nv-shimmer pay-sk-chip wide"></span>
      </div>
      <div class="pay-sk-scan">
        <div class="nv-shimmer pay-sk-qr"></div>
        <div class="pay-sk-rows">
          <div class="nv-shimmer pay-sk-row"></div>
          <div class="nv-shimmer pay-sk-row wide"></div>
        </div>
      </div>
      <div class="nv-shimmer pay-sk-btn"></div>
    </div>`;}
async function paintInvoice(opts){if(WALLET_MODE())return;const o=order();const box=$("#payBox");if(!o||!box)return;if(box.dataset.paid==="1")return;if(box.dataset.waiting==="1")return;const c=coin();const amt=cryptoAmt(o.due,c);const swap=box.querySelector(".pay-coins");if(swap){updatePayHead(box,c,amt,o.due);updateCoinChips(box,c);return;}
box.dataset.waiting="";box.innerHTML=invoiceShell({c,amt,addr:"",due:o.due,waiting:false,readyToCreate:true});}
async function openFreshInvoice(o){const payBox=$("#payBox");const c=coin();const amt=cryptoAmt(o.due,c);lastInvoiceId=0;resumeInv=null;paintOrder(o);if(payBox){payBox.dataset.waiting="";payBox.innerHTML=invoiceShell({c,amt,addr:"",due:o.due,waiting:false,readyToCreate:true});}
revealPayBox(".pay-pick-h1, .pay-coin-list");}
const REFRESH_COOLDOWN_MS=5000;let lastInvoiceId=0;let lastPay=null;let resumeInv=null;let lastRefreshAt=0;let waitPoll=0;function isDeadStatus(st){return st==="cancelled"||st==="payment_error"||st==="failed";}
function isFund(inv){return inv&&(inv.kind==="fund"||inv.kind==="support");}
function payIsReceived(inv){return!!(inv&&inv.txid);}
function payLeavePath(inv,server){if(!inv)return"";if(isFund(inv)&&inv.status==="paid"){return inv.kind==="support"?"panel/?section=support":"panel/?section=balance";}
if(inv.status==="paid")return"panel/?section=servers";if(server&&server.status==="active")return"panel/?section=servers";return"";}
function startWaitPoll(){if(waitPoll)return;waitPoll=setInterval(()=>{if(!lastInvoiceId)return;refreshStatus().catch(()=>{});},REFRESH_COOLDOWN_MS);}
function orderFromInvoice(inv){const kind=inv.kind==="support"?"support":inv.kind==="fund"?"fund":inv.kind==="dedicated"?"dedicated":"vps";const fundish=kind==="fund"||kind==="support";const planId=inv.plan||(fundish?kind:"");const plans=cfg[kind==="support"?"vps":kind]||[];const p=plans.find((x)=>x.id===planId);const months=Number(inv.period)||(fundish?0:1);const due=Number(inv.usd||inv.order_due||0);const bonus=Number(inv.bonus_usd||0);const locSlug=inv.location||"";const locObj=(cfg.locs||[]).find((l)=>l.slug===locSlug);return{kind,plan:planId,planName:kind==="support"?tr("tix_dep"):kind==="fund"?tr("support_dep"):p?p.name:planId,location:locSlug,city:locObj?locObj.city:locSlug||"—",os:inv.os||"—",period:months,months,termLabel:months?String(months):"—",due,bonus_usd:bonus,sub:due,off:0,discount:0,label:"",ssh_public:"",};}
async function retryCheckout(inv){let full=inv;const id=Number((inv&&inv.id)||lastInvoiceId||0);if(id&&!(inv&&inv.plan)&&!(inv&&isFund(inv)&&inv.usd)){try{const data=await window.NV.api("/invoice?id="+encodeURIComponent(id));full=data.invoice||inv;}catch{}}
if(!full)return;if(full.coin)coinId=full.coin;const o=orderFromInvoice(full);sessionStorage.setItem("nv_order",JSON.stringify(o));sessionStorage.removeItem("nv_last_invoice");lastInvoiceId=0;resumeInv=null;syncPayQuery(0);await openFreshInvoice(o);}
function paintPayError(inv){const box=$("#payBox");if(!box)return;const id=Number((inv&&inv.id)||lastInvoiceId||0);const code=(inv&&inv.code)||"—";lastInvoiceId=id;resumeInv=inv||resumeInv;const cancelled=(inv&&inv.status)==="cancelled";box.innerHTML=`<div class="pay-err">
      <div class="kicker">${esc(tr("invoice"))}</div>
      <p class="pay-err-title">${esc(tr("pay_err_title"))}</p>
      <p>${esc(tr("pay_err_p"))}</p>
      <p class="num faint mono">${esc(tr("invoice_lbl", { code: code }))}</p>
      ${cancelled ? `<p class="faint">${esc(tr("pay_err_cancelled"))}</p>` : ""}
      <div class="pay-wait-actions">
        <button type="button" class="btn btn-primary" id="payRetry">${esc(tr("pay_err_try"))}</button>
        <a class="btn btn-ghost" href="${home()}panel/?section=support">${esc(tr("pay_err_support"))}</a>
        <a class="btn btn-ghost" href="${home()}panel/?section=billing">${esc(tr("billing"))}</a>
      </div>
    </div>`;const o=orderFromInvoice(inv||resumeInv||{});paintOrder(o,{status:"error",code:code,created:inv&&inv.created});}
function reduceMotion(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches;}
function syncPayQuery(invoiceId){try{const u=new URL(location.href);const id=Number(invoiceId||0);if(id>0)u.searchParams.set("invoice",String(id));else{u.searchParams.delete("invoice");u.searchParams.delete("retry");}
const next=u.pathname+(u.search||"");if(next!==location.pathname+location.search)history.replaceState(null,"",next);}catch{}}
function dlKeyFile(tok){const a=document.createElement("a");const txt="BitCloudVPS access key\n\n"+tok+"\n\nThis key is the only way to sign in to this account.\nKeep it private. https://bitcloudvps.com/panel/\n";const blob=new Blob([txt],{type:"text/plain"});a.href=URL.createObjectURL(blob);a.download="bitcloudvps-access-key.txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
function paintPaidScreen(inv){const box=$("#payBox");if(!box)return;stopWaitPoll();track("invoice_paid."+String(inv.coin||""));const kind=String(inv.kind||"vps");const dedicated=kind==="dedicated";const c=cfg.coins.find((x)=>x.id===(inv.coin||coinId))||coin();let tok="";try{tok=(window.NV&&window.NV.storedAccountToken&&window.NV.storedAccountToken())||"";}catch(e){tok="";}
const keyBlock=tok?`<div class="paid-key">
          <p class="faint">${esc(tr("key_p"))}</p>
          <pre class="nv-gate-token">${esc(tok)}</pre>
          <div class="nv-gate-actions">
            <button type="button" class="btn btn-ghost" id="paidKeyCopy">${esc(tr("copy"))}</button>
            <button type="button" class="btn btn-ghost" id="paidKeyDl">${esc(tr("key_dl"))}</button>
          </div>
        </div>`:"";const months=Number(inv.period||0);const upsell=!dedicated&&months>0&&months<12&&inv.plan?`<a class="nv-link paid-upsell" href="${esc(home())}deploy/?kind=${encodeURIComponent(kind)}&plan=${encodeURIComponent(String(inv.plan))}&period=12">${esc(tr("paid_year"))}</a>`:"";box.dataset.paid="1";box.dataset.waiting="0";delete box.dataset.phase;delete box.dataset.txid;box.innerHTML=`<div class="paid-screen">
        <div class="paid-check" aria-hidden="true">✓</div>
        <h2 class="paid-title">${esc(tr("paid_title"))}</h2>
        <p class="faint">${esc(tr(dedicated ? "paid_p_ded" : "paid_p"))}</p>
        ${keyBlock}
        <div class="nv-gate-actions">
          <button type="button" class="btn btn-primary btn-lg" id="paidPanel">${esc(tr("paid_open_panel"))}</button>
        </div>
        ${upsell}
      </div>`;$("#paidPanel")?.addEventListener("click",()=>goTo("panel/?section=servers"));$("#paidKeyCopy")?.addEventListener("click",async(ev)=>{const b=ev.currentTarget;try{await navigator.clipboard.writeText(tok);}catch{}
b.textContent=tr("copied");setTimeout(()=>{b.textContent=tr("copy");},1200);});$("#paidKeyDl")?.addEventListener("click",()=>{track("token_dl");dlKeyFile(tok);});const oPaint=keepOrderDraft(inv);paintOrder(oPaint,{status:"paid",code:inv.code||"",created:inv.created,payment:{coin:c.id,amt:inv.crypto_amt||"",addr:inv.address||""},});}
async function paintWaiting(res){const box=$("#payBox");if(!box)return;lastInvoiceId=Number(res.invoice_id||(res.invoice&&res.invoice.id)||0);const inv=res.invoice||resumeInv||{};const server=res.server||null;if(isDeadStatus(inv.status)){paintPayError(inv);return;}
const leave=payLeavePath(inv,server);if(leave){if(inv.status==="paid"&&!isFund(inv))paintPaidScreen(inv);else goTo(leave);return;}
lastPay=res.pay||{txid:inv.txid||"",confirmations:Number(inv.confs||0),required:Number((lastPay&&lastPay.required)||1),phase:inv.status==="paid"?"paid":inv.txid?"confirming":"pending",};const received=payIsReceived(inv);if(inv.coin)coinId=inv.coin;const c=cfg.coins.find((x)=>x.id===(inv.coin||coinId))||coin();const due=Number(inv.usd||0);const amt=inv.crypto_amt||(due?cryptoAmt(due,c):"—");const addr=inv.address||"";const txid=c.id==="XMR"?"":String((lastPay&&lastPay.txid)||inv.txid||"");box.dataset.paySig=JSON.stringify([c.id,amt,addr,txid||"wait",lastInvoiceId]);box.dataset.waiting="1";box.dataset.phase=txid?"confirming":"pending";box.dataset.txid=txid;box.innerHTML=invoiceShell({c,amt,addr,due,waiting:true,received,txid,invoiceId:lastInvoiceId,code:inv.code||"",});const oPaint=keepOrderDraft(inv);paintOrder(oPaint,{status:received?"received":"waiting",code:inv.code||"",created:inv.created,payment:{coin:c.id,amt,addr},});if(txid)track("tx_seen");paintWalletButtons();startWaitPoll();if(lastInvoiceId){sessionStorage.setItem("nv_last_invoice",String(lastInvoiceId));syncPayQuery(lastInvoiceId);}
revealPayBox("#payScan, .pay-scan, .pay-send");}
function revealPayBox(sel){const prefer=sel||".pay-pick-h1, .pay-coin-list, #payBox";const target=document.querySelector(prefer)||document.getElementById("payBox");if(!target)return;const run=()=>{const header=document.querySelector(".site-header");const offset=(header?header.offsetHeight:64)+16;const r=target.getBoundingClientRect();const ideal=offset+4;if(Math.abs(r.top-ideal)<28&&r.bottom<=innerHeight-24)return;const top=Math.max(0,r.top+window.scrollY-offset);window.scrollTo({top,behavior:reduceMotion()?"auto":"smooth"});};const kick=()=>requestAnimationFrame(()=>requestAnimationFrame(run));if(!reduceMotion()&&window.matchMedia("(max-width: 720px)").matches){setTimeout(kick,200);}else{kick();}}
async function resumeInvoice(){const q=new URLSearchParams(location.search);const fromRetry=Number(q.get("retry")||0);const fromUrl=Number(q.get("invoice")||0);const fromSession=Number(sessionStorage.getItem("nv_last_invoice")||0);if(fromRetry){if(window.NV&&window.NV.refreshMe)await window.NV.refreshMe();if(!(window.NV&&window.NV.account())){goTo("deploy/",true);return true;}
let data;try{data=await window.NV.api("/invoice?id="+encodeURIComponent(fromRetry));}catch{return false;}
const inv=data.invoice;if(!inv)return false;await retryCheckout(inv);return true;}
const id=fromUrl||fromSession;if(!id)return false;if(window.NV&&window.NV.refreshMe)await window.NV.refreshMe();if(!(window.NV&&window.NV.account())){goTo("deploy/",true);return true;}
let data;try{data=await window.NV.api("/invoice?id="+encodeURIComponent(id));}catch{return false;}
const inv=data.invoice;if(!inv)return false;if(!fromUrl){const draft=order();if(draft&&!invoiceMatchesDraft(inv,draft)){try{sessionStorage.removeItem("nv_last_invoice");}catch{}
return false;}}
resumeInv=inv;coinId=inv.coin||coinId;if(isDeadStatus(inv.status)){paintPayError(inv);return true;}
await paintWaiting({invoice_id:inv.id,invoice:inv,server:data.server});sessionStorage.setItem("nv_last_invoice",String(inv.id));return true;}
function invoiceMatchesDraft(inv,draft){if(!inv||!draft)return true;const invKind=inv.kind==="support"?"support":inv.kind==="fund"?"fund":inv.kind==="dedicated"?"dedicated":inv.kind==="storage"?"storage":"vps";const draftKind=String(draft.kind||"vps");if(invKind!==draftKind)return false;if(draftKind==="fund"||draftKind==="support"){const invDue=Number(inv.usd||inv.order_due||0);const draftDue=Number(draft.due||0);return Math.abs(invDue-draftDue)<0.02;}
if(draft.plan&&inv.plan&&String(draft.plan)!==String(inv.plan))return false;return true;}
let refreshing=false;async function refreshStatus(){if(refreshing||!lastInvoiceId)return;const now=Date.now();if(now-lastRefreshAt<REFRESH_COOLDOWN_MS)return;refreshing=true;const pulse=$("#payPulse");if(pulse)pulse.classList.add("is-checking");let data=null;try{data=await window.NV.api("/pay/status",{method:"POST",body:JSON.stringify({invoice_id:lastInvoiceId}),});if(window.NV.refreshMe)await window.NV.refreshMe();lastRefreshAt=Date.now();}catch(e){showPayError(e.message);}
refreshing=false;const pulse2=$("#payPulse");if(pulse2)pulse2.classList.remove("is-checking");if(!data)return;const inv=data.invoice||{};resumeInv=inv;lastPay=data.pay||lastPay;const st=inv.status;if(isDeadStatus(st)){paintPayError(inv);return;}
const leave=payLeavePath(inv,data.server);if(leave){if(inv.status==="paid"&&!isFund(inv))paintPaidScreen(inv);else goTo(leave);return;}
const box=$("#payBox");const received=payIsReceived(inv);const txid=String((data.pay&&data.pay.txid)||inv.txid||"");if(txid&&box&&box.dataset.txid!==txid){await paintWaiting({invoice_id:lastInvoiceId,invoice:inv,server:data.server});return;}
if(received&&box&&box.dataset.phase!=="confirming"){await paintWaiting({invoice_id:lastInvoiceId,invoice:inv,server:data.server});return;}
const note=$("#payWaitNote");if(note){note.textContent=tr(txid?"wait_conf_p":"still_waiting");}}
function showPayError(message){const el=$("#payInlineErr");if(!el)return;el.hidden=false;el.textContent=String(message||tr("bad_req"));}
async function confirmPay(){if(creatingBusy||cancelBusy)return;if(window.NV&&window.NV.refreshMe)await window.NV.refreshMe();const acc=window.NV&&window.NV.account();const o=order();if(!acc){goTo("deploy/");return;}
if(!o){const box2=$("#payBox");if(box2){box2.innerHTML=`<div class="pay-noorder"><h2>${esc(tr("noorder_t"))}</h2><p class="faint">${esc(tr("noorder_p"))}</p><a class="btn btn-primary" href="${home()}deploy/">${esc(tr("noorder_cta"))}</a></div>`;}
return;}
creatingBusy=true;const btn=$("#payConfirm");if(btn){btn.classList.add("is-busy");btn.disabled=true;btn.innerHTML=`<span class="spin" aria-hidden="true"></span>${esc(tr("confirming"))}`;}
const theater=creatingTheater;if(theater)await showPayCreating();else $("#payBox")?.classList.add("is-creating");const hangGuard=setTimeout(()=>{hidePayCreating();creatingBusy=false;showPayError(tr("pay_err_p"));const btn=document.getElementById("payConfirm");if(btn){btn.classList.remove("is-busy");btn.disabled=false;btn.textContent=tr("mark");}},15000);const started=Date.now();const stepsP=theater?playCreatingSteps(started):Promise.resolve();let res;try{const body={kind:o.kind,plan:o.plan,coin:coinId,addons:Array.isArray(o.addons)?o.addons:[],qty:Math.max(1,Math.min(10,Number(o.qty)||1)),};if(o.kind==="fund"||o.kind==="support"){body.kind=o.kind;body.usd=o.due;}else{body.location=o.location;body.os=o.os;body.period=o.period;if(o.label)body.label=o.label;if(o.ssh_public)body.ssh_public=o.ssh_public;}
res=await window.NV.api("/orders",{method:"POST",body:JSON.stringify(body),});clearTimeout(hangGuard);await stepsP;if(theater){const left=CREATING_MIN_MS-(Date.now()-started);if(left>0)await sleep(left);}}catch(e){clearTimeout(hangGuard);hidePayCreating();creatingBusy=false;showPayError(e.message);if(btn){btn.classList.remove("is-busy");btn.disabled=false;btn.textContent=tr("mark");}
return;}
hidePayCreating();creatingTheater=false;track("invoice_created."+coinId);if(Number(res.bonus_usd||0)>0){o.bonus_usd=Number(res.bonus_usd);sessionStorage.setItem("nv_order",JSON.stringify(o));}
sessionStorage.setItem("nv_last_invoice",String(res.invoice_id||""));syncPayQuery(res.invoice_id);resumeInv={id:res.invoice_id,code:res.invoice_code||"",coin:coinId,usd:o.due,bonus_usd:Number(res.bonus_usd||o.bonus_usd||0),kind:o.kind,plan:o.plan,status:"pending",crypto_amt:res.crypto_amt||"",address:res.wallet||"",created:Math.floor(Date.now()/1000),location:o.location||"",os:o.os||"",period:o.period||0,};hidePayCreating();creatingBusy=false;await paintWaiting({invoice_id:res.invoice_id,invoice:resumeInv});}
function stopWaitPoll(){if(typeof waitPoll!=="undefined"&&waitPoll){clearInterval(waitPoll);waitPoll=0;}}
const EVM_COINS={ETH:{chainId:"0x1",decimals:18,token:""},BNB:{chainId:"0x38",decimals:18,token:""},"USDT-ERC20":{chainId:"0x1",decimals:6,token:"0xdac17f958d2ee523a2206206994597c13d831ec7"},"USDT-BEP20":{chainId:"0x38",decimals:18,token:"0x55d398326f99059fF775485246999027B3197955"},"USDT-POLYGON":{chainId:"0x89",decimals:6,token:"0xc2132D05D31c914a87C6611C10748AEb04B58e8F"},"USDT-ARBITRUM":{chainId:"0xa4b1",decimals:6,token:"0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9"},"USDT-OPTIMISM":{chainId:"0xa",decimals:6,token:"0x94b008aA00579c1302CaDd46eC50b664606C417e"},};const EVM_CHAINS={"0x1":{name:"Ethereum",rpc:["https://ethereum.publicnode.com"],explorer:["https://etherscan.io"],symbol:"ETH",},"0x38":{name:"BNB Smart Chain",rpc:["https://bsc.publicnode.com"],explorer:["https://bscscan.com"],symbol:"BNB",},"0x89":{name:"Polygon",rpc:["https://polygon-bor-rpc.publicnode.com"],explorer:["https://polygonscan.com"],symbol:"POL",},"0xa4b1":{name:"Arbitrum One",rpc:["https://arbitrum-one-rpc.publicnode.com"],explorer:["https://arbiscan.io"],symbol:"ETH",},"0xa":{name:"OP Mainnet",rpc:["https://optimism-rpc.publicnode.com"],explorer:["https://optimistic.etherscan.io"],symbol:"ETH",},};const evmWallets=(window.NVWallet&&window.NVWallet.found)||[];if(!window.NVWallet&&typeof window.addEventListener==="function"){window.addEventListener("eip6963:announceProvider",(ev)=>{const d=ev.detail;if(!d||!d.info||!d.provider)return;if(evmWallets.some((w)=>w.rdns===d.info.rdns))return;evmWallets.push({rdns:String(d.info.rdns||""),name:String(d.info.name||d.info.rdns||"Wallet"),icon:String(d.info.icon||""),provider:d.provider,});});window.dispatchEvent(new Event("eip6963:requestProvider"));}
function legacyWallet(){if(window.NVWallet)return window.NVWallet.legacy();const e=window.ethereum;if(!e)return null;const name=e.isRabby?"Rabby":e.isCoinbaseWallet?"Coinbase Wallet":e.isTrust?"Trust Wallet":e.isBraveWallet?"Brave Wallet":e.isMetaMask?"MetaMask":"Wallet";return{rdns:"",name,icon:"",provider:e};}
function walletReq(provider,method,params){if(window.NVWallet)return window.NVWallet.req(provider,method,params);return provider.request({method,params:params||[]}).catch((e)=>{const err=new Error(String((e&&e.message)||method));err.code=e&&typeof e.code==="number"?e.code:0;throw err;});}
async function pickWallet(waitMs){try{window.dispatchEvent(new Event("eip6963:requestProvider"));}catch{}
await sleep(80);const t0=Date.now();while(!evmWallets.length&&Date.now()-t0<(waitMs||600))await sleep(80);const list=evmWallets.slice();if(!list.length){const lg=legacyWallet();if(lg)list.push(lg);}
return list;}
const HEX36="0x000000000000000000000000";function padAddress(addr){return HEX36+String(addr||"").toLowerCase().replace(/^0x/,"");}
function padUint256(n){let s=n.toString(16);while(s.length<64)s="0"+s;return"0x"+s;}
async function ensureChain(provider,chainId){try{await walletReq(provider,"wallet_switchEthereumChain",[{chainId}]);}catch(e){const meta=EVM_CHAINS[chainId];if(meta&&(e.code===4902||e.code===-32603)){await walletReq(provider,"wallet_addEthereumChain",[{chainId,chainName:meta.name,nativeCurrency:{name:meta.symbol,symbol:meta.symbol,decimals:18},rpcUrls:meta.rpc,blockExplorerUrls:meta.explorer,}]);return;}
throw e;}}
function evmCoin(coinKey){return EVM_COINS[String(coinKey||"").toUpperCase()]||null;}
function walletAreaHtml(coinKey,addr,amt){if(!evmCoin(coinKey)||!addr||!amt)return"";return`<div class="pay-wallet" id="payWallet" hidden>
      <div class="pay-wallet-list" id="payWalletList"></div>
      <p class="pay-wallet-err" id="payWalletErr" hidden></p>
      <p class="pay-wallet-note" id="payWalletNote" hidden></p>
    </div>`;}
function walletBtnLabel(w){const label=tr("pay_wallet_with",{wallet:w.name});const icon=w.icon&&/^data:image\//.test(w.icon)?`<img src="${esc(w.icon)}" alt="" aria-hidden="true">`:`<span aria-hidden="true">◈</span>`;return`${icon}<span>${esc(label)}</span>`;}
function genericWalletBtnHtml(){return`<span aria-hidden="true">◈</span><span>${esc(tr("pay_wallet_generic"))}</span>`;}
function restoreWalletBtns(){document.querySelectorAll("#payWalletList [data-wallet-idx]").forEach((b)=>{b.disabled=false;b.classList.remove("is-busy");const w=(lastWallets||[])[Number(b.getAttribute("data-wallet-idx"))||0];b.innerHTML=w?walletBtnLabel(w):genericWalletBtnHtml();});}
let walletBusy=false;let lastWallets=[];function paintWalletButtons(){if(!web3Pay())return;const box=$("#payBox");const area=$("#payWallet");const list=$("#payWalletList");if(!box||!area||!list||walletBusy||box.dataset.waiting!=="1")return;if(!evmCoin(coinId))return;pickWallet().then((wallets)=>{if(!$("#payWalletList")||walletBusy||box.dataset.waiting!=="1")return;const note=$("#payWalletNote");if(!wallets.length){list.textContent="";const b=document.createElement("button");b.type="button";b.className="btn btn-ghost pay-wallet-btn";b.setAttribute("data-wallet-idx","0");b.innerHTML=genericWalletBtnHtml();list.appendChild(b);if(note)note.hidden=true;area.hidden=false;return;}
if(note)note.hidden=true;list.textContent="";wallets.forEach((w,i)=>{const b=document.createElement("button");b.type="button";b.className="btn btn-ghost pay-wallet-btn";b.setAttribute("data-wallet-idx",String(i));b.innerHTML=walletBtnLabel(w);list.appendChild(b);});area.hidden=false;}).catch(()=>{});}
function setWalletBtnState(btn,state,label){if(!btn)return;const busy=state==="busy"||state==="sent";btn.disabled=busy;btn.classList.toggle("is-busy",state==="busy");if(label)btn.innerHTML=`<span aria-hidden="true">◈</span><span>${esc(label)}</span>`;}
function showWalletErr(msg){const el=$("#payWalletErr");if(!el)return;el.hidden=!msg;el.textContent=String(msg||"");}
function walletErrMsg(e,coinObj){if(e&&e.code===4001)return tr("pay_wallet_rej");if(e&&(e.code===4902||e.code===-32603)){const meta=evmCoin(coinObj?coinObj.id:"");return tr("pay_wallet_net",{chain:(EVM_CHAINS[(meta&&meta.chainId)||""]||{}).name||""});}
if(e&&e.code===-32002)return tr("pay_wallet_confirm");return tr("pay_wallet_fail");}
function walletFail(e){restoreWalletBtns();showWalletErr(walletErrMsg(e,coin()));}
function buildEvmTx(meta,addr,amt,coinId,from){const units=BigInt(tokenUnits(amt,meta.decimals));const tx={from,to:meta.token||addr};if(meta.token){tx.data="0xa9059cbb"+padAddress(addr).slice(2)+padUint256(units).slice(2);if(coinId==="USDT-ERC20")tx.gas="0x186a0";}else{tx.value=padUint256(units);}
return tx;}
async function payWithWallet(idx){if(walletBusy||!lastInvoiceId)return;const box=$("#payBox");if(!box||box.dataset.waiting!=="1")return;const c=coin();if(!evmCoin(c.id))return;const inv=resumeInv||{};const addr=String(inv.address||"");const amt=String(inv.crypto_amt||cryptoAmt(Number(inv.usd||0),c));if(!addr||!amt||amt==="-")return;showWalletErr("");const meta=evmCoin(c.id);const btn=document.querySelector(`#payWalletList [data-wallet-idx="${Number(idx) || 0}"]`);setWalletBtnState(btn,"busy",tr("pay_wallet_conn"));document.querySelectorAll("#payWalletList [data-wallet-idx]").forEach((b)=>{if(b!==btn)b.disabled=true;});walletBusy=true;const list=await pickWallet(1400);const w=list[Number(idx)||0]||list[0];lastWallets=list;if(!w){walletBusy=false;restoreWalletBtns();showWalletErr(tr("pay_wallet_none"));return;}
try{const accs=await walletReq(w.provider,"eth_requestAccounts");const from=String((accs&&accs[0])||"");if(!from)throw new Error("no account");await ensureChain(w.provider,meta.chainId);setWalletBtnState(btn,"busy",tr("pay_wallet_confirm"));const tx=buildEvmTx(meta,addr,amt,c.id,from);const hash=await walletReq(w.provider,"eth_sendTransaction",[tx]);const h=String(hash||"");if(!/^0x[0-9a-fA-F]{64}$/.test(h))throw new Error("bad tx hash");setWalletBtnState(btn,"sent",tr("pay_wallet_sent"));try{await window.NV.api("/pay/tx",{method:"POST",body:JSON.stringify({invoice_id:lastInvoiceId,txid:h}),});}catch{}
lastRefreshAt=0;refreshStatus().catch(()=>{});}catch(e){walletBusy=false;walletFail(e);return;}
walletBusy=false;}
const WP_WALLETS=[{name:"MetaMask",img:"metamask.svg",match:(w)=>/metamask/i.test(w.rdns)||w.name.toLowerCase().includes("metamask")||!!(w.provider&&w.provider.isMetaMask),},{name:"Trust Wallet",img:"trustwallet.png",match:(w)=>/trust/i.test(w.rdns)||w.name.toLowerCase().includes("trust")||!!(w.provider&&w.provider.isTrust),},{name:"Coinbase Wallet",img:"coinbase.svg",match:(w)=>/coinbase/i.test(w.rdns)||w.name.toLowerCase().includes("coinbase")||!!(w.provider&&w.provider.isCoinbaseWallet),},];function wpCoinChipsHtml(){return cfg.coins.filter((x)=>evmCoin(x.id)).map((x)=>{const on=x.id===walletPageCoin?" on":"";return`<button type="button" class="pay-coin-card${on}" role="listitem" aria-pressed="${x.id === walletPageCoin}" data-wp-coin="${esc(x.id)}">
          <span class="coin coin-${esc(coinCss(x.id))}" aria-hidden="true"></span>
          <b>${esc(x.name || x.id.replace(/-/g, " "))}</b>
        </button>`;}).join("");}
function wpWalletBtnsHtml(){const root=assetRoot();return WP_WALLETS.map((w,i)=>`
      <button type="button" class="pay-wp-btn" data-wp-wallet="${i}">
        <img src="${esc(root)}img/wallets/${w.img}" alt="" aria-hidden="true">
        <span>${esc(w.name)}</span>
        <span class="pay-coin-go" aria-hidden="true">→</span>
      </button>`).join("");}
function wpErr(msg){const el=$("#payWpErr");if(!el)return;el.hidden=!msg;el.textContent=String(msg||"");}
function wpBusyBtn(idx,busy,label){const btns=document.querySelectorAll("#payWpList [data-wp-wallet]");btns.forEach((b,i)=>{if(i===idx){b.disabled=!!busy;b.classList.toggle("is-busy",!!busy);if(busy&&label){b.innerHTML=`<img src="${esc(assetRoot())}img/wallets/${WP_WALLETS[idx].img}" alt="" aria-hidden="true"><span>${esc(label)}</span>`;}}else{b.disabled=!!busy;}});}
function wpRestoreBtns(){document.querySelectorAll("#payWpList [data-wp-wallet]").forEach((b,i)=>{b.disabled=false;b.classList.remove("is-busy");b.innerHTML=`<img src="${esc(assetRoot())}img/wallets/${WP_WALLETS[i].img}" alt="" aria-hidden="true"><span>${esc(WP_WALLETS[i].name)}</span><span class="pay-coin-go" aria-hidden="true">→</span>`;});}
async function paintWalletPage(){const box=$("#payBox");if(!box)return;const o=order();if(!o||!(Number(o.due)>0)){box.innerHTML=`<div class="pay-noorder"><h2>${esc(tr("noorder_t"))}</h2><p class="faint">${esc(tr("noorder_p"))}</p><a class="btn btn-primary" href="${home()}deploy/">${esc(tr("noorder_cta"))}</a></div>`;return;}
if(!evmCoin(walletPageCoin))walletPageCoin="USDT-BEP20";box.innerHTML=`
      <div class="kicker">${esc(tr("invoice"))}</div>
      <h2 class="pay-pick-h1">${esc(tr("pay_wallet_pick_h"))}</h2>
      <p class="pay-amt">${esc(money(o.due))} <span>USD</span></p>
      <div class="pay-coin-label">${esc(tr("coin"))}</div>
      <div class="pay-coin-list pay-wp-coins" role="list">${wpCoinChipsHtml()}</div>
      <div class="pay-wp-list" id="payWpList">${wpWalletBtnsHtml()}</div>
      <p class="auth-err" id="payWpErr" hidden></p>
      <p class="pay-wp-back" id="payWpBack" hidden></p>
      <p class="faint pay-wp-note">${esc(tr("pay_wallet_note"))}</p>
      <p class="faint"><a class="nv-link" href="${esc(home())}pay/">← ${esc(tr("pay_pick_coin_h"))}</a></p>`;paintOrder(o,{status:"unpaid"});}
async function payWithWalletPage(idx){if(wpBusy)return;const o=order();if(!o||!(Number(o.due)>0))return;const meta=evmCoin(walletPageCoin);if(!meta){wpErr(tr("pay_wallet_pick"));return;}
const wanted=WP_WALLETS[Number(idx)||0]||WP_WALLETS[0];wpErr("");wpBusy=true;wpBusyBtn(Number(idx)||0,true,tr("pay_wallet_conn"));try{const list=await pickWallet(1400);let w=list.find((x)=>wanted.match(x));if(!w&&list.length===1)w=list[0];if(!w){wpErr(tr("pay_wallet_none"));return;}
wpBusyBtn(Number(idx)||0,true,tr("pay_wallet_conn"));const stale=Number(sessionStorage.getItem("nv_last_invoice")||0);if(stale){try{await window.NV.api("/pay/fail",{method:"POST",body:JSON.stringify({invoice_id:stale})});}catch{}
sessionStorage.removeItem("nv_last_invoice");}
const body={kind:o.kind,plan:o.plan,coin:walletPageCoin,addons:Array.isArray(o.addons)?o.addons:[],qty:Math.max(1,Math.min(10,Number(o.qty)||1)),};if(o.kind==="fund"||o.kind==="support")body.usd=o.due;else{body.location=o.location;body.os=o.os;body.period=o.period;if(o.label)body.label=o.label;if(o.ssh_public)body.ssh_public=o.ssh_public;}
const res=await window.NV.api("/orders",{method:"POST",body:JSON.stringify(body)});const invoiceId=Number(res.invoice_id||0);sessionStorage.setItem("nv_last_invoice",String(invoiceId||""));track("invoice_created."+walletPageCoin);const c=cfg.coins.find((x)=>x.id===walletPageCoin)||{id:walletPageCoin,decimals:meta.decimals,usd:0};const addr=String(res.wallet||"");const amt=String(res.crypto_amt||cryptoAmt(o.due,c));if(!invoiceId||!addr||!amt||amt==="-")throw new Error("bad invoice");const accs=await walletReq(w.provider,"eth_requestAccounts");const from=String((accs&&accs[0])||"");if(!from)throw new Error("no account");await ensureChain(w.provider,meta.chainId);wpBusyBtn(Number(idx)||0,true,tr("pay_wallet_confirm"));const tx=buildEvmTx(meta,addr,amt,walletPageCoin,from);const hash=await walletReq(w.provider,"eth_sendTransaction",[tx]);const h=String(hash||"");if(!/^0x[0-9a-fA-F]{64}$/.test(h))throw new Error("bad tx hash");try{await window.NV.api("/pay/tx",{method:"POST",body:JSON.stringify({invoice_id:invoiceId,txid:h}),});}catch{}
goTo("pay/?invoice="+invoiceId);}catch(e){wpErr(walletErrMsg(e,cfg.coins.find((x)=>x.id===walletPageCoin)));const inv=Number(sessionStorage.getItem("nv_last_invoice")||0);if(inv){const back=$("#payWpBack");if(back){back.innerHTML=`<a class="nv-link" href="${esc(home())}pay/?invoice=${inv}">${esc(tr("pay_pick_coin_h"))} →</a>`;back.hidden=false;}}}finally{wpBusy=false;wpRestoreBtns();}}
async function cancelPay(opts){if(cancelBusy||creatingBusy)return;const reselect=!!(opts&&opts.reselect);const iid=lastInvoiceId||Number((resumeInv&&resumeInv.id)||0);if(!iid)return;cancelBusy=true;stopWaitPoll();const inv=resumeInv||{};try{await window.NV.api("/pay/fail",{method:"POST",body:JSON.stringify({invoice_id:iid}),});}catch(e){cancelBusy=false;showPayError(e.message);return;}
sessionStorage.removeItem("nv_last_invoice");syncPayQuery(0);track(reselect?"coin_switch":"invoice_cancel");if(reselect){const draft=keepOrderDraft(inv);resumeInv=null;lastInvoiceId=0;const box=$("#payBox");if(box){box.dataset.waiting="0";delete box.dataset.phase;delete box.dataset.txid;}
hidePayCreating();cancelBusy=false;await openFreshInvoice(draft||order());return;}
sessionStorage.removeItem("nv_order");const kind=inv.kind||(order()&&order().kind)||"";cancelBusy=false;if(kind==="fund")goTo("panel/?section=balance",true);else if(kind==="support")goTo("panel/?section=support",true);else goTo("panel/?section=billing",true);}
async function bind(){if(window.NV&&window.NV.refreshMe)await window.NV.refreshMe();const acc=window.NV&&window.NV.account();if(!acc){const q=new URLSearchParams(location.search);const id=Number(q.get("invoice")||q.get("retry")||sessionStorage.getItem("nv_last_invoice")||0);if(id)sessionStorage.setItem("nv_last_invoice",String(id));try{sessionStorage.setItem("nv_after_login",WALLET_MODE()?"pay/wallet":"pay");}catch{}
goTo("deploy/",true);return;}
if(WALLET_MODE()){await paintWalletPage();$("#payBox")?.addEventListener("click",(ev)=>{const chip=ev.target.closest("[data-wp-coin]");if(chip){walletPageCoin=chip.getAttribute("data-wp-coin")||walletPageCoin;wpErr("");const box=$("#payBox");if(box){box.querySelectorAll("[data-wp-coin]").forEach((el)=>{const on=el.getAttribute("data-wp-coin")===walletPageCoin;el.classList.toggle("on",on);el.setAttribute("aria-pressed",on?"true":"false");});}
return;}
const wb=ev.target.closest("[data-wp-wallet]");if(wb){payWithWalletPage(Number(wb.getAttribute("data-wp-wallet")||0));return;}
const copy=ev.target.closest("[data-copy]");if(copy)copyText(copy.getAttribute("data-copy")||"",copy);});return;}
const resumed=await resumeInvoice();if(!resumed){const o=order();if(!o){goTo("deploy/",true);return;}
await openFreshInvoice(o);}
$("#payBox")?.addEventListener("click",(ev)=>{const copy=ev.target.closest("[data-copy]");if(copy){copyText(copy.getAttribute("data-copy")||"",copy);return;}
const wpw=ev.target.closest("[data-wp-wallet]");if(wpw){payWithWalletPage(Number(wpw.getAttribute("data-wp-wallet")||0));return;}
const wb=ev.target.closest("[data-wallet-idx]");if(wb){payWithWallet(Number(wb.getAttribute("data-wallet-idx")||0));return;}
const b=ev.target.closest("[data-coin]");if(b){if($("#payBox")?.dataset.waiting==="1"||b.disabled)return;coinId=b.dataset.coin;if(order()&&(!$("#payBox")?.dataset.waiting||$("#payBox").dataset.waiting!=="1")){const o=order();if(o&&!lastInvoiceId){confirmPay();return;}}
paintInvoice();return;}
if(ev.target.closest("#payConfirm")){track("pay_confirm");confirmPay();}
if(ev.target.closest("#payChangeCoin"))cancelPay({reselect:true});if(ev.target.closest("#payCancel"))cancelPay({reselect:false});if(ev.target.closest("#payRetry"))retryCheckout(resumeInv||{id:lastInvoiceId});});fetchRates();setInterval(fetchRates,60000);}
async function boot(){const payBox=$("#payBox");const orderBox=$("#payOrder");if(payBox)payBox.innerHTML=payLoadHtml();if(orderBox)orderBox.innerHTML=invLoadHtml();await bind();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();})();
