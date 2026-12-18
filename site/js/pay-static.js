(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const cfg = (() => {
    try { return JSON.parse($("#nv-checkout").textContent || "null"); } catch (e) { return null; }
  })();
  const wallets = window.NV_WALLETS || { coins: [], telegram: "", email: "" };
  const qid = (() => {
    const v = String(new URLSearchParams(location.search).get("o") || "").toLowerCase();
    return /^[a-z0-9]{8,16}$/.test(v) ? v : "";
  })();
  const order = (() => {
    let o = null;
    if (qid) { try { o = JSON.parse(localStorage.getItem("nv_order:" + qid) || "null"); } catch (e) {} }
    if (!o) { try { o = JSON.parse(sessionStorage.getItem("nv_order") || "null"); } catch (e) {} }
    if (!o && !qid) {
      try {
        const last = localStorage.getItem("nv_order_last");
        if (last) o = JSON.parse(localStorage.getItem("nv_order:" + last) || "null");
      } catch (e) {}
    }
    if (o && !o.id) o.id = qid || "";
    return o;
  })();
  if (order && order.id && !qid) {
    try { history.replaceState(null, "", location.pathname + "?o=" + encodeURIComponent(order.id) + location.hash); } catch (e) {}
  }
  const boxes = { main: $("#spMain"), side: $("#spOrder") };
  if (!boxes.main) return;

  const lang = String(document.documentElement.lang || "en").toLowerCase().slice(0, 2);
  const ru = lang === "ru" || lang === "uk";
  const base = lang === "en" ? "" : "/" + lang;
  const deployHref = base + "/deploy/" + (order && order.id ? "?o=" + encodeURIComponent(order.id) : "");
  const t = ru ? {
    order: "Заказ",
    none: "Конфигурация не выбрана.",
    choose: "Выбрать сервер",
    edit: "Изменить конфигурацию",
    ref: "Номер заказа",
    location: "Локация",
    os: "ОС",
    term: "Срок",
    addons: "Дополнения",
    due: "К оплате",
    pay: "Оплата",
    amount: "Сумма",
    address: "Адрес",
    copy: "Скопировать адрес",
    copied: "Скопировано",
    qrEmpty: "QR появится после выбора конфигурации",
    warn: (n, net) => "Отправляйте только " + n + " в сети " + net + ". Другая сеть или другая монета — деньги потеряны.",
    s1: (link) => 'Выберите конфигурацию на странице <a href="' + link + '">Запустить сервер</a>.',
    s2: "Переведите <b>точную сумму</b> на адрес выше. Комиссию сети платит отправитель.",
    s3: (c) => "После отправки пришлите " + c + ": хеш транзакции (txid), сумму, тариф и локацию.",
    viaTg: "в Telegram ",
    viaMail: "на почту ",
    viaSupport: "через ",
    supportPage: "страницу поддержки",
    s4: (c) => "Мы проверяем " + c + " и выдаём доступ.",
    conf: (n) => {
      const d = n % 10, h = n % 100;
      const word = d === 1 && h !== 11 ? "подтверждение" : (d >= 2 && d <= 4 && (h < 12 || h > 14) ? "подтверждения" : "подтверждений");
      return n + " " + word;
    },
    regTitle: "Как проходит оплата",
    p1: "Цена тарифа — первый платёж. Сервер создаётся сразу, но доступ (IP, root, пароль) открывается после депозита активации $20. Депозит остаётся на счету и идёт на продление — это не доплата за сервер.",
    p2: "Активация не мгновенная: развёртывание занимает 3–10 минут. Статус виден в кабинете, кнопка «Обновить статус» перечитывает его.",
    p3: "Тикеты принимаются при депозите от $20. Депозит не сгорает: он идёт на продление и услуги, вывод — при закрытии аккаунта и от $50.",
    p4: "Допродажи в кабинете: смена локации $2, переустановка ОС $1.50, бэкап $1/мес, восстановление токена $5. Автопродление списывается с баланса за 7 дней до конца срока.",
    email: "Почта для документов:",
    note: "Оплата идёт напрямую на кошелёк. Страница не создаёт счёт: подтверждение — по хешу транзакции.",
    heroTitle: "Оплата",
    heroLead: "Переведите точную сумму на кошелёк. Активация — после депозита 20 $, развёртывание занимает 3–10 минут.",
    step1: "Конфигурация"
  } : {
    order: "Order",
    none: "No configuration selected.",
    choose: "Choose a server",
    edit: "Edit configuration",
    ref: "Order ref",
    location: "Location",
    os: "OS",
    term: "Term",
    addons: "Add-ons",
    due: "Total",
    pay: "Payment",
    amount: "Amount",
    address: "Address",
    copy: "Copy address",
    copied: "Copied",
    qrEmpty: "The QR code appears after you pick a configuration",
    warn: (n, net) => "Send only " + n + " on " + net + ". Another network or another coin means lost funds.",
    s1: (link) => 'Pick a configuration on the <a href="' + link + '">Launch server</a> page.',
    s2: "Send the <b>exact amount</b> to the address above. The network fee is paid by the sender.",
    s3: (c) => "After sending, send us " + c + ": the transaction hash (txid), the amount, the plan and the location.",
    viaTg: "on Telegram ",
    viaMail: "by email to ",
    viaSupport: "via the ",
    supportPage: "support page",
    s4: (c) => "We check " + c + " and hand over access.",
    conf: (n) => n + " confirmations",
    regTitle: "How payment works",
    p1: "The plan price is the first payment. The server is created right away, but access (IP, root, password) opens after a $20 activation deposit. The deposit stays on your account and goes toward renewals — it is not a surcharge on the server.",
    p2: "Activation is not instant: deployment takes 3–10 minutes. The status shows in the panel and Refresh status re-reads it.",
    p3: "Tickets are accepted with a deposit of $20 or more. The deposit never expires: it goes toward renewals and services; withdrawal is on account closure, from $50.",
    p4: "Services in the panel: location change $2, OS reinstall $1.50, backup $1/mo, token recovery $5. Auto-renew charges the balance 7 days before the term ends.",
    email: "Paperwork:",
    note: "Payment goes straight to the wallet. This page creates no invoice: confirmation is by transaction hash.",
    heroTitle: "Payment",
    heroLead: "Send the exact amount to the wallet. Activation follows a $20 deposit; deployment takes 3–10 minutes.",
    step1: "Configuration"
  };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const usd = (n) => "$" + Number(n || 0).toFixed(2);

  const isUsdt = (id) => String(id).indexOf("USDT") === 0;
  const coinRates = {};
  wallets.coins.forEach((c) => { coinRates[c.id] = isUsdt(c.id) ? 1 : 97000; });
  (cfg && cfg.coins || []).forEach((c) => { if (coinRates[c.id] == null) coinRates[c.id] = c.usd; });

  function rate(coin) {
    return Number(coinRates[coin.id]) || 1;
  }
  function ticker(coin) {
    return isUsdt(coin.id) ? "USDT" : coin.id;
  }
  function amountFor(coin) {
    if (!order || !order.due) return "";
    const v = isUsdt(coin.id) ? Number(order.due) : Number(order.due) / rate(coin);
    if (coin.id === "BTC") return v.toFixed(8);
    return v.toFixed(2);
  }
  function uriFor(coin) {
    if (!coin.address) return "";
    return coin.address;
  }
  function tgLink() {
    const s = String(wallets.telegram || "").trim();
    if (!s) return "";
    return "https://t.me/" + s.replace(/^@/, "");
  }

  let current = wallets.coins[0] || { id: "USDT-TRC20", name: "USDT (TRC-20)", network: "Tron · TRC-20", address: "" };
  let ratesLoaded = false;
  let ratesPending = false;

  function summaryHtml() {
    if (!order) {
      return `<h2 class="sp-h2">${esc(t.order)}</h2>
        <p class="faint">${esc(t.none)}</p>
        <a class="btn btn-primary" href="${base}/deploy/">${esc(t.choose)}</a>`;
    }
    const lines = [
      [order.planName || order.plan, order.kind],
      [order.city || order.location, t.location],
      [order.os, t.os],
      [order.termLabel || (order.period ? order.period + " " + (ru ? "мес." : "mo") : ""), t.term],
      [order.addonLines && order.addonLines.length ? order.addonLines.join(", ") : "", t.addons]
    ].filter((x) => x[0]);
    return `<h2 class="sp-h2">${esc(t.order)}</h2>
      ${lines.map((l) => `<div class="sp-row"><span>${esc(l[1])}</span><b>${esc(l[0])}</b></div>`).join("")}
      <div class="sp-total"><span>${esc(t.due)}</span><b>${usd(order.due)}</b></div>
      ${order.id ? `<div class="sp-row sp-ref"><span>${esc(t.ref)}</span><b><code>${esc(order.id)}</code></b></div>` : ""}
      <a class="sp-edit" href="${deployHref}">${esc(t.edit)}</a>`;
  }

  function coinTabs() {
    return wallets.coins.map((c, i) => `<button type="button" class="sp-coin${c.id === current.id ? " on" : ""}" data-i="${i}">
      <span>${esc(c.name)}</span><small>${esc(c.network)}</small></button>`).join("");
  }

  function mainHtml() {
    const amt = amountFor(current);
    const uri = uriFor(current);
    const qr = uri && window.NV_QR
      ? `<div class="sp-qr">${window.NV_QR.svg(uri)}</div>`
      : `<div class="sp-qr sp-qr-empty">${esc(t.qrEmpty)}</div>`;
    const address = current.address || "";
    const tgUrl = tgLink();
    const contact = tgUrl
      ? t.viaTg + `<a href="${tgUrl}" target="_blank" rel="noopener">${esc(wallets.telegram)}</a>`
      : wallets.email
        ? t.viaMail + `<a href="mailto:${esc(wallets.email)}">${esc(wallets.email)}</a>`
        : t.viaSupport + `<a href="/support/">${esc(t.supportPage)}</a>`;
    const need = Number((wallets.confirm || {})[current.id] || 0);
    return `
      <h2 class="sp-h2">${esc(t.pay)}</h2>
      <div class="sp-coins">${coinTabs()}</div>
      <div class="sp-amount">
        <span>${esc(t.amount)}</span>
        <b>${amt ? esc(amt) + " " + esc(ticker(current)) : "—"}</b>
      </div>
      <div class="sp-addr">
        <span>${esc(t.address)} ${esc(current.network)}</span>
        <code id="spAddr">${esc(address)}</code>
        <button type="button" class="btn sp-copy" id="spCopyAddr">${esc(t.copy)}</button>
      </div>
      ${qr}
      <p class="sp-warn">${esc(t.warn(current.name, current.network))}</p>
      <ol class="sp-steps">
        <li>${t.s1(deployHref)}</li>
        <li>${t.s2}</li>
        <li>${t.s3(contact)}</li>
        <li>${esc(t.s4(need ? t.conf(need) : (ru ? "подтверждения сети" : "the network confirmations")))}</li>
      </ol>
      <div class="sp-reg">
        <h3>${esc(t.regTitle)}</h3>
        <p>${esc(t.p1)}</p>
        <p>${esc(t.p2)}</p>
        <p>${esc(t.p3)}</p>
        <p>${esc(t.p4)}</p>
        ${wallets.email ? `<p>${esc(t.email)} <a href="mailto:${esc(wallets.email)}">${esc(wallets.email)}</a></p>` : ""}
      </div>
      <p class="sp-note">${esc(t.note)}</p>`;
  }

  function paint() {
    boxes.side.innerHTML = summaryHtml();
    boxes.main.innerHTML = mainHtml();
    boxes.main.querySelectorAll(".sp-coin").forEach((b) => {
      b.addEventListener("click", () => { current = wallets.coins[+b.dataset.i]; paint(); });
    });
    const copy = $("#spCopyAddr");
    if (copy) copy.addEventListener("click", async () => {
      const text = current.address || "";
      try { await navigator.clipboard.writeText(text); } catch (e) {
        const r = document.createRange(); r.selectNodeContents($("#spAddr"));
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        try { document.execCommand("copy"); } catch (e2) {}
        sel.removeAllRanges();
      }
      copy.textContent = t.copied;
      setTimeout(() => { copy.textContent = t.copy; }, 1400);
    });

    if (order && order.due && !ratesLoaded && !ratesPending) {
      ratesPending = true;
      const done = (btc, usdt) => {
        if (btc) coinRates.BTC = btc;
        if (usdt) wallets.coins.forEach((c) => { if (isUsdt(c.id)) coinRates[c.id] = usdt; });
        ratesPending = false;
        ratesLoaded = true;
        paint();
      };
      fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,tether&vs_currencies=usd", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          const btc = d && d.bitcoin && d.bitcoin.usd;
          if (!btc) throw new Error("no rate");
          done(btc, d && d.tether && d.tether.usd);
        })
        .catch(() => fetch("https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT", { cache: "no-store" })
          .then((r) => r.json())
          .then((d) => { const p = Number(d && d.price); done(p > 0 ? p : 0, 0); })
          .catch(() => { ratesPending = false; }));
    }
  }

  const heroTitle = $("#spHeroTitle");
  if (heroTitle) heroTitle.textContent = t.heroTitle;
  const heroLead = $("#spHeroLead");
  if (heroLead) heroLead.textContent = t.heroLead;
  const step1 = $("#spStep1");
  if (step1) { step1.textContent = t.step1; step1.href = deployHref; }
  const step2 = $("#spStep2");
  if (step2) step2.textContent = t.pay;

  paint();
})();
