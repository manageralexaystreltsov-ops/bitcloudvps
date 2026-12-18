(function(){const PT={en:{"dep_locked_t":"Server paid and built. Activation needs a {money} deposit.","dep_need_lbl":"Activation deposit","dep_in_lbl":"Received","dep_btn":"Deposit {money}","dep_btn_more":"Add {money}","dep_partial_t":"Received {have} of {need}. Activation starts once the deposit reaches {need}.","dep_note":"The deposit is not a surcharge — the server is already paid. The money stays on your account and goes toward renewal: the server is not suspended while funds remain.","dep_note_small":"Withdrawal only when closing the account, from {money}.","dep_queued_t":"Deposit received. Server is queued — access in about {min} min.","dep_24h":"Server is waiting for activation. A {money} deposit and we deploy within 10 minutes. The money stays yours and goes toward renewal.","dep_cancel_btn":"Delete order","dep_cancelled_t":"Order cancelled. The deposit is kept — you can order a server again.","dep_ticket_need":"Support opens after the activation deposit. {money} left →","dep_page_t":"Activation deposit","dep_page_p":"A paid server activates once the deposit reaches {need}. The deposit stays on your balance and goes toward renewal.","dep_page_done":"Deposit complete — servers activate automatically.","close_only":"I am closing the account (deposit payout)","withdraw_close_p":"Payout only when closing the account, from {money}. The activation deposit stays on the balance until then.","dep_status_paid":"Paid","dep_status_need":"Deposit needed","dep_status_partial":"Deposit partial","dep_status_queue":"Queued"},
ru:{"dep_locked_t":"Сервер оплачен и собран. Для активации нужен депозит {money}.","dep_need_lbl":"Депозит активации","dep_in_lbl":"Внесено","dep_btn":"Внести депозит {money}","dep_btn_more":"Внести ещё {money}","dep_partial_t":"Внесено {have} из {need}. Активация произойдёт, как только депозит достигнет {need}.","dep_note":"Депозит — не доплата за сервер, сервер уже оплачен. Деньги остаются на вашем счету и идут на продление: пока на балансе есть средства, сервер не отключают.","dep_note_small":"Вывести депозит можно при закрытии аккаунта, от {money}.","dep_queued_t":"Депозит внесён. Сервер в очереди — доступ примерно через {min} мин.","dep_24h":"Сервер ждёт активации. Депозит {money} — и выдаём в течение 10 минут. Деньги остаются вашими и идут на продление.","dep_cancel_btn":"Удалить заказ","dep_cancelled_t":"Заказ отменён. Депозит сохранён — сервер можно заказать снова.","dep_ticket_need":"Поддержка открывается после депозита активации. Осталось {money} →","dep_page_t":"Депозит активации","dep_page_p":"Оплаченный сервер активируется, когда депозит достигнет {need}. Депозит остаётся на балансе и идёт на продление.","dep_page_done":"Депозит внесён — серверы активируются автоматически.","close_only":"Закрываю аккаунт (вывод депозита)","withdraw_close_p":"Вывод — только при закрытии аккаунта, от {money}. Депозит активации остаётся на балансе до этого момента.","dep_status_paid":"Оплачен","dep_status_need":"Нужен депозит","dep_status_partial":"Депозит частично","dep_status_queue":"В очереди"},
uk:{"dep_locked_t":"Сервер оплачено й зібрано. Для активації потрібен депозит {money}.","dep_need_lbl":"Депозит активації","dep_in_lbl":"Внесено","dep_btn":"Внести депозит {money}","dep_btn_more":"Внести ще {money}","dep_partial_t":"Внесено {have} з {need}. Активація почнеться, щойно депозит сягне {need}.","dep_note":"Депозит — не доплата за сервер, сервер уже оплачено. Гроші залишаються на вашому рахунку і йдуть на продовження: поки на балансі є кошти, сервер не вимикають.","dep_note_small":"Вивести депозит можна під час закриття акаунта, від {money}.","dep_queued_t":"Депозит внесено. Сервер у черзі — доступ приблизно за {min} хв.","dep_24h":"Сервер чекає активації. Депозит {money} — і видаємо протягом 10 хвилин. Гроші залишаються вашими і йдуть на продовження.","dep_cancel_btn":"Видалити замовлення","dep_cancelled_t":"Замовлення скасовано. Депозит збережено — сервер можна замовити знову.","dep_ticket_need":"Підтримка відкривається після депозиту активації. Залишилось {money} →","dep_page_t":"Депозит активації","dep_page_p":"Оплачений сервер активується, коли депозит сягне {need}. Депозит залишається на балансі і йде на продовження.","dep_page_done":"Депозит внесено — сервери активуються автоматично.","close_only":"Закриваю акаунт (виплата депозиту)","withdraw_close_p":"Виплата — лише під час закриття акаунта, від {money}. Депозит активації залишається на балансі до того часу.","dep_status_paid":"Оплачено","dep_status_need":"Потрібен депозит","dep_status_partial":"Депозит частково","dep_status_queue":"У черзі"}};
function tr(k,vars){const lang=(document.documentElement.getAttribute("lang")||"en").slice(0,2);const pack=PT[lang]||PT.en;let s=pack[k];if(s==null&&window.NV&&window.NV.tr)s=window.NV.tr(k,vars);if(s==null)s=k;if(vars)Object.keys(vars).forEach((n)=>{s=s.split("{"+n+"}").join(String(vars[n]));});return s;}
function home(){return(window.NV&&window.NV.HOME)||"../";}
function goHome(path){if(window.NV&&window.NV.go)window.NV.go(home()+(path||""));else location.href=home()+(path||"");}
function esc(s){return String(s||"").replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function hintQ(bodyHtml,titleKey){const title=titleKey?`<strong class="hint-title">${esc(tr(titleKey))}</strong>`:"";return`<span class="hint" tabindex="0" role="note" aria-label="${esc(tr(titleKey || "hint_q_label"))}"><span class="hint-dot" aria-hidden="true">?</span><span class="hint-body">${title}${bodyHtml}</span></span>`;}
function hintBody(keys){return keys.map((k)=>`<p>${esc(tr(k))}</p>`).join("");}
function bindHints(){if(bindHints.bound)return;bindHints.bound=true;let floater=null;let current=null;const ensure=()=>{if(!floater){floater=document.createElement("div");floater.className="hint-pop";floater.setAttribute("role","tooltip");document.body.appendChild(floater);}
return floater;};const place=(host)=>{const body=host.querySelector(".hint-body");if(!body)return;const f=ensure();f.innerHTML=body.innerHTML;current=host;f.classList.add("is-on");const r=host.getBoundingClientRect();const w=f.offsetWidth;const h=f.offsetHeight;let x=Math.round(r.left+r.width/2-w/2);x=Math.max(8,Math.min(x,window.innerWidth-w-8));let y=Math.round(r.bottom+8);if(y+h>window.innerHeight-8)y=Math.round(r.top-h-8);f.style.left=x+"px";f.style.top=Math.max(8,y)+"px";};const hide=()=>{current=null;if(floater)floater.classList.remove("is-on");};document.addEventListener("pointerover",(ev)=>{const host=ev.target instanceof Element?ev.target.closest(".hint"):null;if(host)place(host);else hide();});document.addEventListener("focusin",(ev)=>{const host=ev.target instanceof Element?ev.target.closest(".hint"):null;if(host)place(host);else hide();});document.addEventListener("click",(ev)=>{const host=ev.target instanceof Element?ev.target.closest(".hint"):null;if(host&&host!==current)place(host);else hide();});document.addEventListener("keydown",(ev)=>{if(ev.key==="Escape")hide();});window.addEventListener("scroll",hide,{passive:true,capture:true});window.addEventListener("resize",hide);}
function when(ts){const n=Number(ts);if(!n)return"";const d=new Date(n*1000);return d.toISOString().slice(0,16).replace("T"," ");}
function money(n){const x=Math.round(Number(n||0)*100)/100;if(!Number.isFinite(x))return"$0";const whole=Math.round(x);if(Math.abs(x-whole)<1e-9)return"$"+whole;return("$"+x.toFixed(2)).replace(/\.00$/,"").replace(/(\.\d)0$/,"$1");}
const LOC_FLAG={iceland:"is",netherlands:"nl",romania:"ro",switzerland:"ch",brazil:"br",usa:"us",dallas:"us",mexico:"mx",germany:"de",latvia:"lv","hong-kong":"hk",shanghai:"cn",tokyo:"jp",};const REFRESH_COOLDOWN_MS=5000;let lastPanelRefreshAt=0;const REDUCE=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const SWITCH_MS=REDUCE?0:280;let panelData=null;let currentSection="home";let switching=false;function showInline(anchor,message){const host=(anchor&&anchor.closest(".card, .server-card, form"))||document.getElementById("panelApp");if(!host)return;let el=host.querySelector(".panel-inline-error");if(!el){el=document.createElement("p");el.className="auth-err panel-inline-error";host.appendChild(el);}
el.textContent=String(message||"");el.hidden=false;}
function sectionFromSearch(){return new URLSearchParams(location.search).get("section")||"home";}
function sectionFromHref(href){try{return new URL(href,location.href).searchParams.get("section")||"home";}catch{return"home";}}
function sectionUrl(section){return section==="home"?"./":`./?section=${encodeURIComponent(section)}`;}
function statusLabel(s){if(s==="pending_payment")return tr("act_pending");if(s==="pending")return tr("unpaid");if(s==="processing")return tr("wait_process");if(s==="paid_locked")return tr("dep_status_need");if(s==="deposit_partial")return tr("dep_status_partial");if(s==="queued")return tr("dep_status_queue");if(s==="provisioning")return tr("provisioning");if(s==="active"||s==="paid")return tr("active");if(s==="cancelled"||s==="payment_error"||s==="failed")return tr("cancelled");if(s==="open")return tr("tix_open");return s||"";}
function isPendingInv(i){return i&&(i.status==="pending"||i.status==="processing");}
function isReceivedInv(i){return!!(i&&i.txid&&i.status!=="paid"&&i.status!=="cancelled"&&i.status!=="payment_error"&&i.status!=="failed");}
function isWaitingInv(i){return isPendingInv(i)||isReceivedInv(i);}
function waitPayP(kind){if(kind==="fund")return tr("wait_pay_p_fund");if(kind==="support")return tr("wait_pay_p_tix");return tr("wait_pay_p");}
function waitProcessP(kind){if(kind==="fund")return tr("wait_process_p_fund");if(kind==="support")return tr("wait_process_p_tix");return tr("wait_process_p");}
function waitCard(opts){const id=opts.invoiceId?` data-invoice="${esc(opts.invoiceId)}"`:"";const extra=opts.extra||"";const txid=opts.txid||"";const kind=opts.kind||"";const received=!!opts.received||!!txid;const title=txid?tr("wait_conf_title"):received?tr("wait_process"):tr("pending");const body=txid?tr("wait_conf_p"):received?waitProcessP(kind):waitPayP(kind);const hash=txid?`<p class="faint">${esc(tr("tx_hash"))}: <code class="mono">${esc(txid)}</code></p>`:"";return`<div class="panel-wait card"${id}>
      <div class="panel-wait-title hint-row">${esc(title)}${hintQ(`<p>${esc(body)}</p>`)}</div>
      ${hash}
      <div class="panel-wait-actions">
        <button type="button" class="btn btn-primary" data-refresh-status>${esc(tr("refresh_status"))}</button>
        ${extra}
      </div>
    </div>`;}
function waitFromInv(inv,extra,received){return waitCard({invoiceId:inv&&inv.id,txid:(inv&&inv.txid)||"",kind:(inv&&inv.kind)||"",received:!!received||!!(inv&&inv.txid),extra:extra||"",});}
function unpaidPill(){return`<span class="status-pill status-pending_payment">${esc(tr("unpaid"))}</span>`;}
async function spinRefresh(btn,invoiceId){if(!btn||btn.classList.contains("is-busy"))return null;const now=Date.now();if(now-lastPanelRefreshAt<REFRESH_COOLDOWN_MS){showInline(btn,tr("refresh_wait",{s:Math.ceil((REFRESH_COOLDOWN_MS-(now-lastPanelRefreshAt))/1000)}));return null;}
const label=btn.innerHTML;btn.classList.add("is-busy");btn.innerHTML=`<span class="spin" aria-hidden="true"></span>${esc(tr("refreshing"))}`;let data=null;try{if(invoiceId){data=await window.NV.api("/pay/status",{method:"POST",body:JSON.stringify({invoice_id:Number(invoiceId)}),});lastPanelRefreshAt=Date.now();}
if(window.NV.refreshMe)await window.NV.refreshMe();}catch(e){showInline(btn,e.message);}
btn.classList.remove("is-busy");btn.innerHTML=label;return data;}
function startFundPay(usd,kind){const acc=window.NV.account()||{};const due=fundAmt(acc,usd==null?fundDefault(acc):usd);const support=kind==="support";sessionStorage.setItem("nv_order",JSON.stringify({kind:support?"support":"fund",plan:support?"support":"fund",planName:tr(support?"tix_dep":"support_dep"),location:"",city:"—",os:"—",period:0,months:0,termLabel:"—",sub:due,off:0,discount:0,due:due,bonus_usd:support?0:fundBonusUsd(acc,due),}));try{sessionStorage.removeItem("nv_last_invoice");}catch{}
goHome("pay/");}
function startSupportPay(){startFundPay(undefined,"support");}
function fundAmt(acc,raw){const min=Number(acc.fund_min||1);const max=Number(acc.fund_max||5000);let n=Number(raw);if(!Number.isFinite(n))n=min;if(n<min)n=min;if(n>max)n=max;return Math.round(n*100)/100;}
function fundPresets(acc){return Array.isArray(acc.fund_presets)&&acc.fund_presets.length?acc.fund_presets:[10,20,50,100,250,500];}
function fundBonusUsd(acc,pay){const n=Number(pay)||0;const tiers=Array.isArray(acc.fund_bonus_tiers)?acc.fund_bonus_tiers:[];let rate=0;for(const t of tiers){if(n+1e-9>=Number(t.pay||0))rate=Number(t.rate||0);}
return Math.round(n*rate*100)/100;}
function fundCreditUsd(acc,pay){const n=Number(pay)||0;return Math.round((n+fundBonusUsd(acc,n))*100)/100;}
function fundDefault(acc){const presets=fundPresets(acc);return presets.length?Number(presets[0]):Number(acc.fund_min||1);}
function fundGoBtn(usd){return`<button type="button" class="btn btn-primary btn-lg fund-go" data-fund id="fundGo">${esc(tr("fund_go", { money: money(usd) }))}</button>`;}
function fundChipHtml(acc,n,pick){const credit=fundCreditUsd(acc,n);const bonus=fundBonusUsd(acc,n);const get=bonus>0?`<span class="fund-chip-get">${esc(tr("fund_you_get", { money: money(credit) }))}</span>`:"";return`<button type="button" class="fund-chip${n === pick ? " on" : ""}" data-fund-usd="${n}" aria-pressed="${n === pick ? "true" : "false"}"><b>${money(n)}</b>${get}</button>`;}
function fundPickHtml(acc){const min=Number(acc.fund_min||1);const max=Number(acc.fund_max||5000);const pick=fundDefault(acc);const bal=Number(acc.balance_usd||0);const credit=fundCreditUsd(acc,pick);const bonus=fundBonusUsd(acc,pick);const chips=fundPresets(acc).map((n)=>fundChipHtml(acc,n,pick)).join("");const howList=`<ol class="hint-ol"><li>${esc(tr("fund_how1"))}</li><li>${esc(tr("fund_how2"))}</li><li>${esc(tr("fund_how3"))}</li></ol>`;return`<div class="fund-board fund-board-bit">
      <div class="fund-hero card">
        <div class="kicker">${tr("balance")}</div>
        <div class="hint-row">
          <h2>${esc(tr("fund_h2"))}</h2>
          ${hintQ(hintBody(["fund_p", "fund_never"]), "hint_lbl_currency")}
          ${hintQ(hintBody(["fund_bonus_hint"]), "hint_lbl_bonus")}
        </div>
        <p class="fund-now num" id="fundNow">${esc(money(bal))}</p>
        <dl class="fund-math" id="fundMath">
          <div><dt>${esc(tr("fund_cur"))}</dt><dd id="fundCur">${esc(money(bal))}</dd></div>
          <div><dt>${esc(tr("fund_top"))}</dt><dd id="fundTop">+${esc(money(pick))}</dd></div>
          ${bonus > 0 ? `<div class="fund-math-bonus"><dt>${esc(tr("fund_bonus"))}</dt><dd id="fundBonus">+${esc(money(bonus))}</dd></div>` : `<div class="fund-math-bonus"hidden><dt>${esc(tr("fund_bonus"))}</dt><dd id="fundBonus"></dd></div>`}
          <div class="fund-math-after"><dt>${esc(tr("fund_after_lbl"))}</dt><dd id="fundAfter">${esc(money(bal + credit))}</dd></div>
        </dl>
      </div>
      <div class="card" id="fundPick">
        <div class="fund-pick-head">
          <h3>${esc(tr("fund_pick"))}</h3>
          ${hintQ(hintBody(["min_max"]), "hint_lbl_limits")}
        </div>
        <div class="fund-presets">${chips}</div>
        <label class="fund-custom"><span>${esc(tr("custom_own"))}</span>
          <span class="fund-usd"><span class="fund-usd-prefix" aria-hidden="true">$</span><input type="number" id="fundCustom" min="${min}" max="${max}" step="1" value="${pick}" inputmode="numeric"><span class="fund-usd-suffix">USD</span></span>
        </label>
        ${fundGoBtn(pick)}
        <div class="hint-row hint-row-after">
          ${hintQ(howList, "fund_how_tip_h")}
        </div>
      </div>
    </div>`;}
function previewFund(){const inp=document.getElementById("fundCustom");const acc=window.NV.account()||{};if(!inp)return fundAmt(acc);const n=fundAmt(acc,inp.value);const bal=Number(acc.balance_usd||0);const bonus=fundBonusUsd(acc,n);const credit=fundCreditUsd(acc,n);document.querySelectorAll("[data-fund-usd]").forEach((b)=>{const on=Number(b.getAttribute("data-fund-usd"))===Number(inp.value);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");});const go=document.getElementById("fundGo");if(go)go.textContent=tr("fund_go",{money:money(n)});const top=document.getElementById("fundTop");if(top)top.textContent="+"+money(n);const after=document.getElementById("fundAfter");if(after)after.textContent=money(bal+credit);const bonusEl=document.getElementById("fundBonus");const bonusRow=bonusEl&&bonusEl.closest(".fund-math-bonus");if(bonusEl&&bonusRow){if(bonus>0){bonusRow.hidden=false;bonusEl.textContent="+"+money(bonus);}else{bonusRow.hidden=true;}}
return n;}
function fundBtn(){return fundGoBtn(fundDefault(window.NV.account()||{}));}
function syncFundPick(){const inp=document.getElementById("fundCustom");const n=previewFund();if(inp)inp.value=String(Math.round(n));return n;}
async function startPanel(){if(!window.NV)return;bindHints();if(!window.NV.account())paintNeed();try{if(window.NV.refreshMe)await window.NV.refreshMe();}catch{}
if(!window.NV.account()){window.NV.openAuth("signin");paintNeed();return;}
currentSection=sectionFromSearch();await paint();}
function paintNeed(){const app=document.getElementById("panelApp");if(!app)return;app.innerHTML=`<div class="card"><h2>${tr("panel_need")}</h2>
      <p>${tr("panel_need_p")}</p>
      <button class="btn btn-primary" type="button" id="pAuth">${tr("create")}</button></div>`;document.getElementById("pAuth").onclick=()=>window.NV.openAuth("register");}
async function loadPanelData(){const[s,tix,inv]=await Promise.all([window.NV.api("/servers"),window.NV.api("/tickets"),window.NV.api("/invoices"),]);panelData={servers:s.servers||[],tickets:tix.tickets||[],invoices:inv.invoices||[],};return panelData;}
function navHtml(section){return`
      <nav class="panel-nav" aria-label="${esc(tr("panel"))}">
        <a class="${section === "home" ? "on" : ""}" href="./" data-panel-section="home"><span class="ico ico-home"></span>${tr("overview")}</a>
        <a class="${section === "servers" ? "on" : ""}" href="./?section=servers" data-panel-section="servers"><span class="ico ico-server"></span>${tr("servers")}</a>
        <a class="${section === "billing" ? "on" : ""}" href="./?section=billing" data-panel-section="billing"><span class="ico ico-bill"></span>${tr("billing")}</a>
        <a class="${section === "balance" ? "on" : ""}" href="./?section=balance" data-panel-section="balance"><span class="ico ico-bill"></span>${tr("balance")}</a>
        <a class="${section === "support" ? "on" : ""}" href="./?section=support" data-panel-section="support"><span class="ico ico-ticket"></span>${tr("support")}</a>
        <a href="${home()}deploy/"><span class="ico ico-plus"></span>${tr("deploy")}</a>
      </nav>`;}
function sectionBody(section,acc,servers,invoices,tickets){if(section==="servers")return serversHtml(servers,invoices);if(section==="billing")return billingHtml(acc,invoices);if(section==="balance")return balanceHtml(acc,invoices);if(section==="support")return supportHtml(acc,tickets,invoices);return homeHtml(acc,servers,invoices,tickets);}
function setNavActive(section){document.querySelectorAll(".panel-nav [data-panel-section]").forEach((a)=>{a.classList.toggle("on",a.getAttribute("data-panel-section")===section);});}
async function switchSection(section,opts){const animate=!(opts&&opts.animate===false);if(switching||(section===currentSection&&animate))return;const acc=window.NV.account();if(!acc)return;if(!panelData){currentSection=section;await paint(false);return;}
const body=document.querySelector(".panel-body");if(!body){currentSection=section;await paint(false);return;}
switching=true;if(animate&&SWITCH_MS>0){body.classList.remove("is-enter");body.classList.add("is-out");await new Promise((r)=>setTimeout(r,SWITCH_MS));}
currentSection=section;try{history.replaceState({panelSection:section},"",sectionUrl(section));}catch{}
setNavActive(section);const{servers,tickets,invoices}=panelData;body.innerHTML=sectionBody(section,acc,servers,invoices,tickets);body.classList.remove("is-out");if(animate&&SWITCH_MS>0){body.classList.add("is-enter");window.setTimeout(()=>body.classList.remove("is-enter"),720);}
bindPanel(section,invoices);scheduleAuto(servers);switching=false;}
function bindPanelNav(){const nav=document.querySelector(".panel-nav");if(!nav||nav.dataset.bound)return;nav.dataset.bound="1";nav.addEventListener("click",(ev)=>{const a=ev.target.closest("a[data-panel-section]");if(!a)return;ev.preventDefault();ev.stopPropagation();const section=a.getAttribute("data-panel-section")||"home";switchSection(section);},true);}
async function paint(){const acc=window.NV.account();const app=document.getElementById("panelApp");if(!app)return;if(!acc){paintNeed();return;}
try{await loadPanelData();}catch{app.innerHTML=`<div class="card"><h2>${tr("panel_need")}</h2><p>${tr("auth_ready")}</p></div>`;return;}
const section=currentSection||sectionFromSearch();currentSection=section;const{servers,tickets,invoices}=panelData;app.innerHTML=navHtml(section)+`<div class="panel-body">${sectionBody(section, acc, servers, invoices, tickets)}</div>`;bindPanel(section,invoices);bindPanelNav();scheduleAuto(servers);window.addEventListener("popstate",()=>{const next=sectionFromSearch();if(next!==currentSection)switchSection(next);});}
function accountCardHtml(acc){if(!acc.token_account){return`<p class="panel-email">${esc(acc.email)}</p>`;}
const tok=(window.NV&&window.NV.storedAccountToken)?window.NV.storedAccountToken():"";return`<p class="panel-email">${esc(tr("anon_account"))}</p>
      <div class="tok-row">
        <code class="tok-val mono">${esc(tok || tr("tok_missing"))}</code>
        ${tok ? `<button class="btn btn-ghost"type="button"id="tokCopy"data-copy="${esc(tok)}">${esc(tr("copy"))}</button>` : ""}
        ${hintQ(hintBody(["tok_row_hint"]))}
      </div>`;}
function homeHtml(acc,servers,invoices,tickets){const pending=invoices.filter(isPendingInv);const receivedInv=invoices.filter(isReceivedInv);const prov=servers.some((s)=>s.status==="queued"||s.status==="provisioning");const bal=money(acc.balance_usd);const list=servers.slice(0,5).map((s)=>serverLi(s,invoices)).join("")||`<p class="faint">${tr("noservers")}</p>`;const bannerInv=receivedInv[0]||pending[0];const waitBlock=receivedInv.length||prov?waitFromInv(bannerInv,bannerInv?`<a class="btn btn-ghost" href="${home()}pay/?invoice=${esc(bannerInv.id)}">${esc(tr("open_invoice"))}</a>
                    <a class="btn btn-ghost" href="./?section=billing" data-panel-section="billing">${esc(tr("billing"))}</a>`:`<a class="btn btn-ghost" href="./?section=billing" data-panel-section="billing">${esc(tr("billing"))}</a>`,true):pending.length?waitFromInv(pending[0],`<a class="btn btn-ghost" href="${home()}pay/?invoice=${esc(pending[0].id)}">${esc(tr("open_invoice"))}</a>
                    <a class="btn btn-ghost" href="./?section=billing" data-panel-section="billing">${esc(tr("billing"))}</a>`):"";return`<div class="panel-stack">
      ${waitBlock}
      <div class="grid-2 panel-stats">
        <div class="card">
          <div class="kicker">${tr("account")}</div>
          ${accountCardHtml(acc)}
          <ul class="panel-stats-list">
            <li><span>${tr("balance")}</span><b class="num">${esc(bal)}</b></li>
            <li><span>${tr("servers")}</span><b class="num">${servers.length}</b></li>
            <li><span>${tr("support")}</span><b class="num">${sentTickets(tickets).length}</b></li>
          </ul>
          <div class="panel-card-actions">
            <button class="btn btn-ghost" type="button" id="signout">${tr("signout")}</button>
          </div>
        </div>
        <div class="card">
          <div class="kicker">${tr("billing")}</div>
          <p>${pending.length ? tr("unpaid") + ": " + pending.length : receivedInv.length || prov ? tr("wait_process") : tr("no_pending")}</p>
          <div class="panel-card-actions">
            <a class="btn btn-ghost" href="./?section=balance" data-panel-section="balance">${tr("add_funds")}</a>
            <a class="btn btn-ghost" href="./?section=billing" data-panel-section="billing">${tr("billing")}</a>
            <a class="btn btn-primary" href="${home()}deploy/">${tr("launch")}</a>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="panel-card-head">
          <h3>${tr("servers")}</h3>
          <a class="btn btn-ghost" href="./?section=servers" data-panel-section="servers">${tr("servers")}</a>
        </div>
        <div class="server-list">${list}</div>
      </div>
    </div>`;}
function invForServer(s,invoices){return(invoices||[]).find((i)=>i.kind!=="instant"&&i.kind!=="fund"&&i.kind!=="support"&&(String(i.order_id)===String(s.id)||String(i.id)===String(s.order_id)));}
function isLive(s){return s&&s.status==="active";}
function serverLi(s,invoices){const live=isLive(s);const unpaid=s.status==="pending_payment";const prov=s.status==="provisioning";const locked=s.status==="paid_locked"||s.status==="deposit_partial";const queued=s.status==="queued";const dead=s.status==="cancelled";const payErr=s.status==="payment_error"||s.status==="failed";const fl=LOC_FLAG[s.loc]||"is";const inv=invForServer(s,invoices);const acc=window.NV.account()||{};const prices=acc.prices||{};const need=Number(acc.activation_min||20);const dep=Number(acc.deposit_usd||0);const depLeft=Math.max(0,Math.round((need-dep)*100)/100);const paidInv=!!(inv&&inv.status==="paid");const old24=s.created&&Date.now()/1000-Number(s.created)>86400;let body="";if(live){const powerKind=s.power_state==="off"?"power_on":"power_off";const powerLabel=s.power_state==="off"?tr("mgr_power_on"):tr("mgr_power_off");const ssh=s.ip?`<div class="server-access">
        <p><span class="faint">${esc(tr("srv_ssh"))}</span> <code class="mono">root@${esc(s.ip)}</code>
          <button type="button" class="btn btn-ghost" data-srv-ssh="${esc("ssh root@" + s.ip)}">${esc(tr("copy"))}</button></p>
        <p><span class="faint">${esc(tr("srv_pass"))}</span> <code class="mono">${esc(s.root_pw || "")}</code>
          <button type="button" class="btn btn-ghost" data-copy-text="${esc(s.root_pw || "")}">${esc(tr("copy"))}</button></p>
      </div>`:"";const until=s.expires_at?`<p class="faint">${esc(tr("srv_until",{date:when(s.expires_at)}))}</p>`:"";const backupInfo=s.backup?`<p class="faint">${esc(tr("srv_backup_on",{date:when(s.backup_until)}))}</p>`:"";const locs=Object.keys(LOC_FLAG).map((k)=>`<option value="${k}">${k}</option>`).join("");body=`${ssh}${until}${backupInfo}
      <div class="server-actions" data-server-id="${esc(s.id)}" data-server-os="${esc(s.os)}">
        <button type="button" class="btn btn-ghost" data-srv-action="reboot">${esc(tr("reboot"))}</button>
        <button type="button" class="btn btn-ghost" data-srv-action="${powerKind}">${esc(powerLabel)}</button>
        <button type="button" class="btn btn-ghost" data-srv-action="console">${esc(tr("mgr_console"))}</button>
        <button type="button" class="btn btn-ghost" data-srv-action="reinstall">${esc(tr("srv_reinstall_paid",{money:money(prices.reinstall||1.5)}))}</button>
      </div>
      <p class="faint server-command-status" aria-live="polite"></p>
      <details class="srv-services">
        <summary>${esc(tr("srv_services"))}</summary>
        <div class="panel-card-actions">
          <select data-srv-loc aria-label="${esc(tr("srv_loc"))}">${locs}</select>
          <button type="button" class="btn btn-ghost" data-srv-addon="relocate" data-server-id="${esc(s.id)}">${esc(tr("srv_relocate",{money:money(prices.relocate||2)}))}</button>
          <button type="button" class="btn btn-ghost" data-srv-addon="backup" data-server-id="${esc(s.id)}">${esc(tr("srv_backup",{money:money(prices.backup||1)}))}</button>
          <button type="button" class="btn btn-ghost" data-srv-addon="auto_renew" data-server-id="${esc(s.id)}">${esc(s.auto_renew?tr("srv_auto_on"):tr("srv_auto_off"))}</button>
        </div>
        <p class="faint server-command-status" aria-live="polite"></p>
      </details>`;}else if(dead&&paidInv){body=`<div class="server-lock">
        <p>${esc(tr("dep_cancelled_t"))}</p>
        <div class="panel-card-actions"><a class="btn btn-primary" href="${home()}deploy/">${esc(tr("launch"))}</a></div>
      </div>`;}else if(payErr){body=`<div class="server-lock">
        <p>${esc(tr("mgr_locked_err"))}</p>
        <div class="panel-card-actions">
          ${inv ? `<a class="btn btn-primary"href="${home()}pay/?retry=${esc(inv.id)}">${esc(tr("pay_err_try"))}</a>` : ""}
          <a class="btn btn-ghost" href="${home()}panel/?section=support">${esc(tr("pay_err_support"))}</a>
        </div>
      </div>`;}else if(locked){body=`<div class="server-lock">
        <p>${esc(tr("dep_locked_t",{money:money(need)}))}</p>
        <dl class="fund-math">
          <div><dt>${esc(tr("dep_need_lbl"))}</dt><dd class="num">${esc(money(need))}</dd></div>
          <div><dt>${esc(tr("dep_in_lbl"))}</dt><dd class="num">${esc(money(dep))}</dd></div>
        </dl>
        ${dep>0?`<p class="faint">${esc(tr("dep_partial_t",{have:money(dep),need:money(need)}))}</p>`:""}
        <div class="panel-card-actions">
          <button type="button" class="btn btn-primary" data-srv-deposit="${esc(depLeft||need)}">${esc(tr(dep>0?"dep_btn_more":"dep_btn",{money:money(depLeft||need)}))}</button>
          <button type="button" class="btn btn-ghost" data-srv-cancel="${esc(s.id)}">${esc(tr("dep_cancel_btn"))}</button>
        </div>
        <p class="faint">${esc(tr("dep_note"))}</p>
        <p class="faint">${esc(tr("dep_note_small",{money:money(50)}))}</p>
        ${old24?`<p class="faint">${esc(tr("dep_24h",{money:money(need)}))}</p>`:""}
      </div>`;}else if(queued){const mins=Math.max(1,Math.ceil(Number(s.activate_in||0)/60));body=`<div class="server-lock">
        <p>${esc(tr("dep_queued_t",{min:mins}))}</p>
        <button type="button" class="btn btn-ghost" data-refresh-status data-invoice="${esc((inv && inv.id) || "")}">${esc(tr("refresh_status"))}</button>
      </div>`;}else if(unpaid){body=`<div class="server-lock">
        <p>${esc(tr(paidInv ? "act_need" : "mgr_locked_pay",{money:money(need)}))}</p>
        <p class="faint">${esc(tr("act_need_p",{money:money(need)}))}</p>
        <div class="panel-card-actions">
          ${paidInv ? `<button type="button" class="btn btn-primary" data-srv-activate="${esc(s.id)}">${esc(tr("act_btn"))}</button>` : (inv ? `<a class="btn btn-primary" href="${home()}pay/?invoice=${esc(inv.id)}">${esc(tr("open_invoice"))}</a>` : "")}
          ${inv ? `<button type="button" class="btn btn-ghost" data-refresh-status data-invoice="${esc(inv.id)}">${esc(tr("refresh_status"))}</button>` : ""}
        </div>
      </div>`;}else if(prov){const mins=Math.max(1,Math.ceil(Number(s.activate_in||0)/60));body=`<div class="server-lock">
        <p>${esc(tr("prov_eta",{min:mins}))}</p>
        <button type="button" class="btn btn-ghost" data-refresh-status data-invoice="${esc((inv && inv.id) || "")}">${esc(tr("refresh_status"))}</button>
      </div>`;}else{body=`<div class="server-lock"><p>${esc(tr("mgr_locked_title"))}</p></div>`;}
return`<article class="server-card${live ? " is-live" : " is-locked"}${unpaid ? " is-unpaid" : ""}">
      <div class="server-card-top">
        <div class="server-meta">
          <span class="flag flag-${fl}" aria-hidden="true"></span>
          <div>
            <b>${esc(s.label || s.plan)}</b>
            <span class="faint"> ${esc(s.loc)} / ${esc(s.os)}</span>
            ${unpaid ? `<span class="status-pill status-pending_payment">${esc(tr("act_pending"))}</span>` : `<span class="status-pill status-${esc(s.status || "")}">${esc(statusLabel(s.status))}</span>`}
          </div>
        </div>
      </div>
      ${body}
    </article>`;}
function serversHtml(servers,invoices){const list=servers.map((s)=>serverLi(s,invoices)).join("")||`<p class="faint">${tr("noservers")}</p>`;const pending=invoices.filter(isPendingInv);const receivedInv=invoices.filter(isReceivedInv);const prov=servers.some((s)=>s.status==="queued"||s.status==="provisioning");const bannerInv=receivedInv[0]||pending[0];const banner=receivedInv.length||prov?waitFromInv(bannerInv,`<a class="btn btn-ghost" href="./?section=billing" data-panel-section="billing">${esc(tr("billing"))}</a>`,true):pending.length?waitFromInv(pending[0],`<a class="btn btn-ghost" href="./?section=billing" data-panel-section="billing">${esc(tr("billing"))}</a>`):"";return`<div class="panel-stack">
      ${banner}
      <div class="card">
        <div class="panel-card-head">
          <div class="hint-row">
            <h2>${tr("servers")}</h2>
            ${hintQ(hintBody(["mgr_help"]), "hint_lbl_manage")}
          </div>
          <a class="btn btn-primary" href="${home()}deploy/">${tr("launch")}</a>
        </div>
        <div class="server-list">${list}</div>
      </div>
    </div>`;}
function billingHtml(acc,invoices){const pending=invoices.filter(isPendingInv);const receivedInv=invoices.filter(isReceivedInv);const bannerInv=receivedInv[0]||pending[0];const banner=receivedInv.length?waitFromInv(bannerInv,`<a class="btn btn-ghost" href="${home()}pay/?invoice=${esc(bannerInv.id)}">${esc(tr("open_invoice"))}</a>`,true):pending.length?waitFromInv(pending[0],`<a class="btn btn-ghost" href="${home()}pay/?invoice=${esc(pending[0].id)}">${esc(tr("open_invoice"))}</a>`):"";const cards=invoices.map((i)=>{const wait=isPendingInv(i);const received=isReceivedInv(i);const err=i.status==="cancelled"||i.status==="payment_error"||i.status==="failed";const st=received?`<span class="status-pill status-provisioning">${esc(tr("wait_process"))}</span>`:wait?unpaidPill():err?`<span class="status-pill status-cancelled">${esc(tr("cancelled"))}</span>`:i.status==="paid"?`<span class="status-pill status-active">${esc(tr("active"))}</span>`:esc(i.status);const open=wait||received?`<a class="btn btn-ghost" href="${home()}pay/?invoice=${esc(i.id)}">${esc(tr("open_invoice"))}</a>
               <button type="button" class="btn btn-ghost" data-refresh-status data-invoice="${esc(i.id)}">${esc(tr("refresh_status"))}</button>`:err?`<a class="btn btn-ghost" href="${home()}pay/?retry=${esc(i.id)}">${esc(tr("pay_err_try"))}</a>
                 <a class="btn btn-ghost" href="${home()}panel/?section=support">${esc(tr("pay_err_support"))}</a>`:i.status==="paid"?`<span class="faint">${esc(tr("active"))}</span>`:"";return`<article class="bill-card">
        <div class="bill-card-top"><b class="mono">${esc(i.code || "—")}</b>${st}</div>
        <p class="faint">${esc(i.coin)} · <span class="num">${money(i.usd)}</span> · ${when(i.created)}</p>
        <div class="bill-acts">${open}</div>
      </article>`;}).join("")||`<p class="faint">${tr("no_invoices")}</p>`;return`<div class="panel-stack">${banner}<div class="card"><h2>${tr("billing")}</h2>
      <div class="panel-card-actions">${fundBtn()}</div>
      <div class="bill-list">${cards}</div>
    </div></div>`;}
function withdrawHtml(acc){const min=Number(acc.withdraw_min||50);const bal=Number(acc.balance_usd||0);const pre=Math.max(min,Math.round(bal*100)/100);return`<div class="card" id="wdCard">
        <h3>${tr("withdraw_h")}</h3>
        <p class="faint">${esc(tr("withdraw_close_p",{money:money(min)}))}</p>
        <div class="panel-form">
          <label><span>${tr("withdraw_amt")}</span> <input id="wdAmt" type="number" min="${min}" step="0.01" value="${pre}" inputmode="decimal"></label>
          <label><span>${tr("withdraw_addr")}</span> <input id="wdAddr" maxlength="160" placeholder="T..."></label>
          <label class="wd-close"><input id="wdClose" type="checkbox"> <span>${esc(tr("close_only"))}</span></label>
          <button type="button" class="btn btn-ghost" id="wdGo">${tr("withdraw_btn")}</button>
          <p class="faint auth-err" id="wdMsg" hidden></p>
        </div>
      </div>`;}
function recoverHtml(acc){const price=Number((acc.prices||{}).recover||5);return`<div class="card">
        <h3>${tr("srv_recover",{money:money(price)})}</h3>
        <p class="faint">${esc(tr("recover_p",{money:money(price)}))}</p>
        <div class="panel-card-actions"><button type="button" class="btn btn-ghost" id="recGo">${esc(tr("srv_recover",{money:money(price)}))}</button></div>
        <p class="faint" id="recMsg" hidden></p>
      </div>`;}
function depositCardHtml(acc){const need=Number(acc.deposit_min||20);const dep=Number(acc.deposit_usd||0);const left=Number(acc.deposit_left||0);const done=left<=0;return`<div class="card" id="depCard">
        <div class="kicker">${tr("dep_page_t")}</div>
        <h3>${esc(money(dep))} / ${esc(money(need))}</h3>
        <p class="faint">${esc(tr(done ? "dep_page_done" : "dep_page_p",{need:money(need)}))}</p>
        ${done ? "" : `<div class="panel-card-actions"><button type="button" class="btn btn-primary" data-srv-deposit="${esc(left||need)}">${esc(tr(dep>0?"dep_btn_more":"dep_btn",{money:money(left||need)}))}</button></div>`}
        <p class="faint">${esc(tr("dep_note"))}</p>
      </div>`;}
function balanceHtml(acc,invoices){const hist=(invoices||[]).filter((i)=>i.kind==="fund"||i.kind==="support");const rows=hist.map((i)=>{const hash=i.txid?`<code class="mono">${esc(i.txid)}</code>`:"";return`<article class="bill-card">
            <div class="bill-card-top"><b class="mono">${esc(i.code || "—")}</b><span class="status-pill">${esc(statusLabel(i.status))}</span></div>
            <p class="faint">${esc(i.coin)} · <span class="num">${money(i.usd)}</span> · ${when(i.created)}</p>
            ${hash ? `<p class="faint">${esc(tr("tx_hash"))}:${hash}</p>` : ""}
          </article>`;}).join("")||`<p class="faint">${tr("no_invoices")}</p>`;return`<div class="panel-stack">
      ${fundPickHtml(acc)}
      ${depositCardHtml(acc)}
      ${withdrawHtml(acc)}
      ${recoverHtml(acc)}
      <div class="card">
        <h3>${tr("fund_hist")}</h3>
        <div class="bill-list">${rows}</div>
      </div>
    </div>`;}
function ticketForm(acc){const need=Number(acc.deposit_min||20);const left=Number(acc.deposit_left||0);const ok=!!acc.support_ok;return`<form id="tixForm" class="panel-form">
        <label><span>${tr("subject")}</span> <input name="subject" required maxlength="120"></label>
        <label><span>${tr("message")}</span> <textarea name="body" required rows="6" maxlength="4000"></textarea></label>
        ${ok ? "" : `<p class="faint">${esc(tr("dep_ticket_need",{money:money(left||need)}))} <a href="./?section=balance" data-panel-section="balance">${esc(tr("add_funds"))}</a></p>`}
        <button class="btn btn-primary" type="submit"${ok ? "" : " disabled"}>${tr("send")}</button>
      </form>`;}
function sentTickets(tickets){return(tickets||[]).filter((t)=>{const s=t.status||"open";return s!=="draft"&&s!=="closed";});}
function ticketsList(tickets){const open=sentTickets(tickets);const list=open.map((t)=>`<article class="tix-row"><h3>${esc(t.subject)}</h3><p>${esc(t.body)}</p><p class="faint">${when(t.created)} · ${esc(statusLabel(t.status || "open"))}</p></article>`).join("")||`<p class="faint">${tr("no_tickets")}</p>`;return`<div class="card"><h3>${tr("active_tickets")}</h3><div class="tix-list">${list}</div></div>`;}
function supportHtml(acc,tickets,invoices){const fundInv=invoices.find((i)=>(i.kind==="fund"||i.kind==="support")&&isWaitingInv(i));const wait=fundInv?waitFromInv(fundInv,`<a class="btn btn-ghost" href="${home()}pay/?invoice=${esc(fundInv.id)}">${esc(tr("open_invoice"))}</a>`):"";const main=`<div class="card">
        <div class="kicker">${tr("support")}</div>
        <div class="hint-row">
          <h2>${tr("contact")}</h2>
          ${hintQ(hintBody(["contact_p"]))}
        </div>
        ${ticketForm(acc)}
      </div>`;return`<div class="panel-stack">${wait}${main}${ticketsList(tickets)}</div>`;}
function commandKey(){if(crypto.randomUUID)return crypto.randomUUID();const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);return[...bytes].map((n)=>n.toString(16).padStart(2,"0")).join("");}
function commandStatus(host,text,isError){const el=host&&host.querySelector(".server-command-status");if(!el)return;el.textContent=text;el.classList.toggle("auth-err",!!isError);}
function confirmReinstall(serverId,osName){return new Promise((resolve)=>{const dialog=document.createElement("dialog");dialog.className="confirm-dialog";dialog.innerHTML=`<form method="dialog" class="card">
        <h2>${esc(tr("mgr_reinstall"))}</h2>
        <p>${esc(tr("cmd_reinstall_confirm", { id: serverId, os: osName }))}</p>
        <div class="panel-card-actions">
          <button type="submit" class="btn btn-ghost" value="cancel">${esc(tr("cancel"))}</button>
          <button type="submit" class="btn btn-primary" value="confirm">${esc(tr("mgr_reinstall"))}</button>
        </div>
      </form>`;document.body.appendChild(dialog);dialog.addEventListener("close",()=>{const ok=dialog.returnValue==="confirm";dialog.remove();resolve(ok);},{once:true});dialog.showModal();});}
async function pollCommand(publicId,host,popup){for(let attempt=0;attempt<60;attempt++){let data;try{data=await window.NV.api("/server-command?id="+encodeURIComponent(publicId));}catch(e){commandStatus(host,e.message,true);if(popup)popup.close();return;}
const cmd=data.command||{};commandStatus(host,tr("cmd_"+(cmd.status||"queued")),cmd.status==="failed");if(cmd.status==="succeeded"){if(cmd.kind==="console"){const url=cmd.console&&cmd.console.url;if(url&&popup)popup.location.replace(url);else if(popup)popup.close();}else{await loadPanelData();await switchSection(currentSection,{animate:false});}
return;}
if(cmd.status==="failed"){if(cmd.error_message)commandStatus(host,cmd.error_message,true);if(popup)popup.close();return;}
await new Promise((resolve)=>setTimeout(resolve,2000));}
commandStatus(host,tr("cmd_timeout"),true);if(popup)popup.close();}
async function runServerCommand(btn){const host=btn.closest(".server-card");const actions=btn.closest("[data-server-id]");const serverId=Number(actions&&actions.dataset.serverId);const kind=btn.dataset.srvAction||"";const osName=(actions&&actions.dataset.serverOs)||"";if(!serverId||!kind||btn.disabled)return;if(kind==="reinstall"&&!(await confirmReinstall(serverId,osName)))return;const popup=kind==="console"?window.open("about:blank","_blank"):null;if(popup)popup.opener=null;host.querySelectorAll("[data-srv-action]").forEach((b)=>{b.disabled=true;});commandStatus(host,tr("cmd_sending"),false);try{const params=kind==="reinstall"?{os:osName,confirm:String(serverId)}:{};const data=await window.NV.api("/server-command",{method:"POST",body:JSON.stringify({server_id:serverId,kind,params,idempotency_key:commandKey(),}),});await pollCommand(data.command.public_id,host,popup);}catch(e){commandStatus(host,e.message,true);host.querySelectorAll("[data-srv-action]").forEach((b)=>{b.disabled=false;});if(popup)popup.close();}}
function bindPanel(section,invoices){document.getElementById("signout")?.addEventListener("click",async()=>{if(window.NV.signOut)await window.NV.signOut();goHome();});document.getElementById("tokCopy")?.addEventListener("click",async(ev)=>{const btn=ev.currentTarget;try{await navigator.clipboard.writeText(btn.getAttribute("data-copy")||"");btn.textContent=tr("copied");}catch{btn.textContent=btn.getAttribute("data-copy")||"";}
window.setTimeout(()=>{btn.textContent=tr("copy");},2500);});document.querySelectorAll("[data-srv-ssh]").forEach((btn)=>{btn.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(btn.getAttribute("data-srv-ssh")||"");btn.textContent=tr("copied");}catch{}window.setTimeout(()=>{btn.textContent=tr("copy");},2500);});});document.getElementById("paySupport")?.addEventListener("click",startSupportPay);document.getElementById("goFund")?.addEventListener("click",()=>{document.getElementById("fundPick")?.scrollIntoView({behavior:REDUCE?"auto":"smooth",block:"start"});});document.querySelectorAll("[data-fund]").forEach((btn)=>{btn.addEventListener("click",()=>startFundPay(syncFundPick(),currentSection==="support"?"support":"fund"));});document.querySelectorAll("[data-fund-usd]").forEach((btn)=>{btn.addEventListener("click",()=>{const inp=document.getElementById("fundCustom");if(inp)inp.value=btn.getAttribute("data-fund-usd");syncFundPick();});});document.getElementById("fundCustom")?.addEventListener("input",previewFund);document.getElementById("tixForm")?.addEventListener("submit",async(ev)=>{ev.preventDefault();const fd=new FormData(ev.target);try{await window.NV.api("/tickets",{method:"POST",body:JSON.stringify({subject:String(fd.get("subject")||""),body:String(fd.get("body")||""),}),});if(window.NV.refreshMe)await window.NV.refreshMe();await loadPanelData();await switchSection("support",{animate:false});}catch(e){showInline(ev.target,e.message);}});document.querySelectorAll("[data-refresh-status]").forEach((btn)=>{btn.addEventListener("click",async()=>{const inv=btn.getAttribute("data-invoice")||btn.closest("[data-invoice]")?.getAttribute("data-invoice")||(invoices.find(isWaitingInv)||{}).id;await spinRefresh(btn,inv);await loadPanelData();await switchSection(currentSection,{animate:false});});});document.querySelectorAll("[data-srv-action]").forEach((btn)=>{btn.addEventListener("click",()=>runServerCommand(btn));});document.querySelectorAll("[data-panel-section]").forEach((a)=>{if(a.closest(".panel-nav"))return;a.addEventListener("click",(ev)=>{ev.preventDefault();ev.stopPropagation();switchSection(a.getAttribute("data-panel-section")||"home");});});bindExtras();}

let autoTimer=null;
function scheduleAuto(servers){if(autoTimer){clearTimeout(autoTimer);autoTimer=null;}
const waiting=(servers||[]).some((x)=>x.status==="pending_payment"||x.status==="paid_locked"||x.status==="deposit_partial"||x.status==="queued"||x.status==="provisioning");
if(!waiting)return;
autoTimer=setTimeout(async()=>{autoTimer=null;if(switching)return;
try{if(window.NV.refreshMe)await window.NV.refreshMe();await loadPanelData();if(!switching)await switchSection(currentSection,{animate:false});}catch{}},15000);}
function bindExtras(){
document.querySelectorAll("[data-copy-text]").forEach((btn)=>{btn.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(btn.getAttribute("data-copy-text")||"");btn.textContent=tr("copied");}catch{}window.setTimeout(()=>{btn.textContent=tr("copy");},2500);});});
document.querySelectorAll("[data-srv-activate]").forEach((btn)=>{btn.addEventListener("click",async()=>{if(btn.disabled)return;btn.disabled=true;
try{await window.NV.api("/server/activate",{method:"POST",body:JSON.stringify({server_id:Number(btn.getAttribute("data-srv-activate"))})});if(window.NV.refreshMe)await window.NV.refreshMe();await loadPanelData();await switchSection(currentSection,{animate:false});}catch(e){showInline(btn,e.message);btn.disabled=false;}});});
document.querySelectorAll("[data-srv-deposit]").forEach((btn)=>{btn.addEventListener("click",()=>{if(btn.disabled)return;startFundPay(Number(btn.getAttribute("data-srv-deposit"))||undefined);});});
document.querySelectorAll("[data-srv-cancel]").forEach((btn)=>{btn.addEventListener("click",async()=>{if(btn.disabled)return;if(!window.confirm(tr("dep_cancel_btn")+"?"))return;btn.disabled=true;
try{await window.NV.api("/server/cancel",{method:"POST",body:JSON.stringify({server_id:Number(btn.getAttribute("data-srv-cancel"))})});if(window.NV.refreshMe)await window.NV.refreshMe();await loadPanelData();await switchSection(currentSection,{animate:false});}catch(e){showInline(btn,e.message);btn.disabled=false;}});});
document.querySelectorAll("[data-srv-addon]").forEach((btn)=>{btn.addEventListener("click",async()=>{if(btn.disabled||btn.dataset.busy)return;btn.dataset.busy="1";btn.disabled=true;
const addon=btn.getAttribute("data-srv-addon");const host=btn.closest(".server-card");const payload={addon:addon,server_id:Number(btn.getAttribute("data-server-id"))};
if(addon==="relocate"){const sel=host&&host.querySelector("[data-srv-loc]");payload.loc=sel?sel.value:"";}
try{await window.NV.api("/server/addon",{method:"POST",body:JSON.stringify(payload)});delete btn.dataset.busy;if(window.NV.refreshMe)await window.NV.refreshMe();await loadPanelData();await switchSection(currentSection,{animate:false});}catch(e){commandStatus(host,e.message,true);showInline(btn,e.message);delete btn.dataset.busy;btn.disabled=false;}});});
document.getElementById("wdGo")?.addEventListener("click",async(ev)=>{const btn=ev.currentTarget;const msg=document.getElementById("wdMsg");const amount=Number((document.getElementById("wdAmt")||{}).value||0);const address=String((document.getElementById("wdAddr")||{}).value||"").trim();const close=!!(document.getElementById("wdClose")||{}).checked;if(!address){if(msg){msg.hidden=false;msg.textContent=tr("withdraw_addr");}return;}
if(!close){if(msg){msg.hidden=false;msg.classList.add("auth-err");msg.textContent=tr("close_only");}return;}
btn.disabled=true;try{await window.NV.api("/withdraw",{method:"POST",body:JSON.stringify({amount:amount,address:address,close:true})});if(msg){msg.hidden=false;msg.classList.remove("auth-err");msg.textContent=tr("withdraw_ok");}if(window.NV.refreshMe)await window.NV.refreshMe();await loadPanelData();await switchSection("balance",{animate:false});}catch(e){if(msg){msg.hidden=false;msg.classList.add("auth-err");msg.textContent=e.message;}btn.disabled=false;}});
document.getElementById("recGo")?.addEventListener("click",async(ev)=>{const btn=ev.currentTarget;const msg=document.getElementById("recMsg");btn.disabled=true;
try{const data=await window.NV.api("/server/addon",{method:"POST",body:JSON.stringify({addon:"recover"})});if(data.account_token)window.NV.saveAccountToken(data.account_token);if(msg){msg.hidden=false;msg.textContent=tr("token_new",{token:data.account_token||""});}if(window.NV.refreshMe)await window.NV.refreshMe();await loadPanelData();}catch(e){if(msg){msg.hidden=false;msg.textContent=e.message;}btn.disabled=false;}});
}
window.addEventListener("nv:auth",()=>startPanel());document.addEventListener("DOMContentLoaded",startPanel);})();
