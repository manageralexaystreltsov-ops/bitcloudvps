#!/usr/bin/env python3
"""Local copy of bitcloudvps.com with a small self-contained backend.

Serves the mirrored static site from site/ and emulates the /api/* endpoints
the frontend calls, backed by SQLite. No real payments or VPS are involved:
invoices settle on their own after a short delay and server commands succeed.
"""
import hashlib, hmac, json, mimetypes, os, random, re, secrets, sqlite3, sys, time, uuid
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

BASE = Path(__file__).resolve().parent
SITE = Path(os.environ.get("SITE_DIR") or (BASE / "site"))
DB = BASE / "local.sqlite3"


def load_config():
    path = Path(os.environ.get("CONFIG_FILE") or (BASE / "config.json"))
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


CFG = load_config()
WALLETS = {str(k).upper(): str(v) for k, v in (CFG.get("wallets") or {}).items() if v}
AUTO_PAY = os.environ.get("AUTO_PAY", str(CFG.get("auto_pay", True))).lower() not in (
    "0", "false", "no", "off")
DEMO_TOKEN = "ac4d0ad3060d04b614b5bf5687aacb84"
DEMO_PASSWORD = "demo-password-123"
FUND_MIN, FUND_MAX = 10.0, 5000.0
FUND_PRESETS = [10, 20, 50, 100, 250, 500]
FUND_BONUS = [{"pay": 100, "rate": 0.03}, {"pay": 500, "rate": 0.05}, {"pay": 1000, "rate": 0.08}]
ACTIVATION_MIN = 20.0           # activation deposit a server waits for
DEPOSIT_MIN = ACTIVATION_MIN
WITHDRAW_MIN = 50.0             # balance can be paid out only from this amount
PRICE_RELOCATE = 2.0
PRICE_REINSTALL = 1.5
PRICE_RECOVER = 5.0
PRICE_BACKUP = 1.0
RENEW_WINDOW = 7 * 86400        # auto-renew runs this long before expiry
PROVISION_MIN = int(os.environ.get("PROVISION_MIN_S") or 180)
PROVISION_MAX = int(os.environ.get("PROVISION_MAX_S") or 600)
PROVISION_HOLD = int(os.environ.get("PROVISION_HOLD_S") or 60)
REINSTALL_DELAY = int(os.environ.get("REINSTALL_DELAY_S") or 120)
OS_LIST = ["Ubuntu 24.04", "Ubuntu 22.04", "Debian 12", "Debian 13", "AlmaLinux 9",
           "Rocky Linux 9", "Fedora 41", "Arch Linux", "Windows Server 2022", "FreeBSD 14"]

# Catalog mirrors the nv-checkout block of /pay/ on the live site.
PLANS = {
    "vps": {"nano": ("Nano", 5.49), "starter": ("Starter", 8.50), "growth": ("Plus", 13.50),
            "business": ("Business", 30.0), "pro": ("Pro", 45.0), "scale": ("Max", 60.0)},
    "storage": {"stor1": ("Storage 1", 30.0), "stor2": ("Storage 2", 40.0),
                "stor3": ("Storage 3", 50.0), "stor4": ("Storage 4", 60.0),
                "stor5": ("Storage 5", 70.0)},
    "dedicated": {"shield": ("Dedicated Start", 79.5), "lite": ("Dedicated Lite", 99.5),
                  "vault": ("Dedicated Balance", 169.5), "bastion": ("Dedicated Performance", 199.5),
                  "fortress": ("Dedicated Pro+", 289.5), "citadel": ("Dedicated Ultra", 449.5)},
}
ADDONS = {"premium_support": 14.5, "snapshots": 6.5, "extra_ipv4": 3.5, "private_vlan": 3.5,
          "backup_storage": 4.5, "panel_licence": 12.0, "remote_hands": 24.0}
PERIOD_DISCOUNT = {1: 0.0, 3: 0.1, 12: 0.2}
COINS = {"BTC": (8, 97000.0), "USDT-TRC20": (2, 1.0), "TRX": (2, 0.33), "XMR": (12, 165.0),
         "USDT": (2, 1.0), "USDT-BEP20": (2, 1.0), "USDT-POLYGON": (2, 1.0),
         "USDT-ARBITRUM": (2, 1.0), "USDT-OPTIMISM": (2, 1.0), "USDT-SPL": (2, 1.0),
         "ETH": (6, 3500.0), "SOL": (4, 180.0), "LTC": (6, 90.0), "XRP": (4, 2.5),
         "BNB": (6, 600.0), "DOGE": (4, 0.12), "DASH": (6, 40.0), "ADA": (6, 0.45),
         "GRAM": (9, 3.0)}
LOCS = {"iceland", "netherlands", "romania", "switzerland", "brazil", "usa", "hong-kong",
        "shanghai", "tokyo", "latvia", "germany", "dallas", "mexico", "singapore", "dubai",
        "cape-town", "johannesburg", "almaty", "bangkok", "moscow", "saint-petersburg"}
IP_POOL = {"netherlands": "185.104.184.", "germany": "185.104.185.", "usa": "198.23.228.",
           "iceland": "82.221.105.", "switzerland": "185.104.186.", "tokyo": "103.147.10."}

MIME_EXTRA = {".webmanifest": "application/manifest+json", ".webp": "image/webp",
              ".avif": "image/avif", ".woff2": "font/woff2", ".mjs": "text/javascript"}


def db():
    conn = sqlite3.connect(DB, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def ensure_column(conn, table, name, decl):
    cols = {r["name"] for r in conn.execute(f"PRAGMA table_info({table})")}
    if name not in cols:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {name} {decl}")


def init_db():
    with db() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS accounts(
            id INTEGER PRIMARY KEY, email TEXT UNIQUE, salt TEXT NOT NULL, pw_hash TEXT NOT NULL,
            token TEXT UNIQUE, wallet TEXT UNIQUE, balance_cents INTEGER NOT NULL DEFAULT 0,
            created INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(
            sid TEXT PRIMARY KEY, account_id INTEGER NOT NULL, created INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS servers(
            id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL, order_id INTEGER, plan TEXT, label TEXT,
            loc TEXT, os TEXT, status TEXT, power_state TEXT, ip TEXT, created INTEGER);
        CREATE TABLE IF NOT EXISTS invoices(
            id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL, order_id INTEGER, kind TEXT, coin TEXT,
            usd REAL, code TEXT, status TEXT, txid TEXT, address TEXT, created INTEGER,
            crypto_amt TEXT, location TEXT, os TEXT, months INTEGER, plan TEXT, bonus_usd REAL);
        CREATE TABLE IF NOT EXISTS tickets(
            id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL, subject TEXT, body TEXT,
            status TEXT, created INTEGER);
        CREATE TABLE IF NOT EXISTS commands(
            id INTEGER PRIMARY KEY, public_id TEXT UNIQUE, account_id INTEGER, server_id INTEGER,
            kind TEXT, params TEXT, status TEXT, error_message TEXT, created INTEGER);
        CREATE TABLE IF NOT EXISTS nonces(
            address TEXT PRIMARY KEY, nonce TEXT, message TEXT, created INTEGER);
        """)
        ensure_column(c, "accounts", "deposit_cents", "INTEGER DEFAULT 0")
        ensure_column(c, "invoices", "tx_at", "INTEGER")
        ensure_column(c, "invoices", "paid_at", "INTEGER")
        ensure_column(c, "servers", "root_pw", "TEXT")
        ensure_column(c, "servers", "provision_at", "INTEGER")
        ensure_column(c, "servers", "activated_at", "INTEGER")
        ensure_column(c, "servers", "expires_at", "INTEGER")
        ensure_column(c, "servers", "backup", "INTEGER DEFAULT 0")
        ensure_column(c, "servers", "backup_until", "INTEGER")
        ensure_column(c, "servers", "auto_renew", "INTEGER DEFAULT 1")
        if not c.execute("SELECT 1 FROM accounts WHERE token=?", (DEMO_TOKEN,)).fetchone():
            salt = secrets.token_hex(16)
            cur = c.execute("INSERT INTO accounts(email,salt,pw_hash,token,created) VALUES(?,?,?,?,?)",
                            ("demo@local", salt, hash_pw(DEMO_PASSWORD, salt), DEMO_TOKEN, int(time.time())))
            acc = cur.lastrowid
            now = int(time.time())
            inv = c.execute("INSERT INTO invoices(account_id,kind,coin,usd,code,status,txid,created,"
                            "crypto_amt,location,os,months,plan,bonus_usd,paid_at) "
                            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                            (acc, "vps", "USDT-TRC20", 5.49, "BCV-DEMO0001", "paid",
                             "demo-tx-" + secrets.token_hex(8), now - 86400, "5.49", "netherlands",
                             "Ubuntu 24.04", 1, "nano", 0.0, now - 86000)).lastrowid
            c.execute("INSERT INTO servers(account_id,order_id,plan,label,loc,os,status,power_state,ip,created,"
                      "root_pw,activated_at,expires_at,auto_renew) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                      (acc, inv, "nano", "Nano", "netherlands", "Ubuntu 24.04", "active", "on",
                       "185.104.184.27", now - 86000, "BcvdemoRoot2024", now - 86000,
                       now + 29 * 86400, 1))
        demo = c.execute("SELECT * FROM accounts WHERE token=?", (DEMO_TOKEN,)).fetchone()
        if demo:
            if not demo["balance_cents"]:
                c.execute("UPDATE accounts SET balance_cents=? WHERE id=?", (1200, demo["id"]))
            c.execute("UPDATE servers SET activated_at=?, expires_at=? WHERE account_id=? AND "
                      "status='active' AND (expires_at IS NULL OR expires_at=0)",
                      (int(time.time()) - 11 * 86400, int(time.time()) + 18 * 86400, demo["id"]))


def hash_pw(password, salt):
    return hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1).hex()


def account_json(row):
    bal = (row["balance_cents"] or 0) / 100.0
    dep = (row["deposit_cents"] or 0) / 100.0
    funded = dep + 1e-9 >= DEPOSIT_MIN
    return {"email": row["email"] or "", "balance_usd": bal,
            "deposit_usd": dep, "deposit_min": DEPOSIT_MIN,
            "deposit_left": round(max(0.0, DEPOSIT_MIN - dep), 2),
            "support_ok": funded, "support_deposit": DEPOSIT_MIN,
            "ticket_ok": funded, "activation_min": DEPOSIT_MIN,
            "withdraw_min": WITHDRAW_MIN, "withdraw_close_only": True,
            "prices": {"relocate": PRICE_RELOCATE,
                       "reinstall": PRICE_REINSTALL, "recover": PRICE_RECOVER,
                       "backup": PRICE_BACKUP},
            "fund_min": FUND_MIN, "fund_max": FUND_MAX,
            "fund_presets": FUND_PRESETS, "fund_bonus_tiers": FUND_BONUS,
            "token_account": bool(row["token"]), "wallet": row["wallet"] or ""}


def crypto_amt(usd, coin):
    dec, rate = COINS.get(coin, (2, 1.0))
    return f"{usd / rate:.{dec}f}"


def invoice_json(row):
    coin = row["coin"] or "USDT-TRC20"
    usd = round(float(row["usd"] or 0), 2)
    return {"id": row["id"], "order_id": row["order_id"], "kind": row["kind"] or "vps",
            "coin": coin, "usd": usd, "code": row["code"] or "", "status": row["status"],
            "txid": row["txid"] or "", "created": row["created"],
            "address": row["address"] or "",
            "crypto_amt": row["crypto_amt"] or crypto_amt(usd, coin),
            "location": row["location"] or "", "os": row["os"] or "",
            "period": row["months"] or 0, "months": row["months"] or 0,
            "plan": row["plan"] or "", "bonus_usd": row["bonus_usd"] or 0.0,
            "order_due": usd}


def server_root_pw(sid):
    return "Bcv" + hashlib.sha256(("bitcloud-root:%s" % sid).encode()).hexdigest()[:12]


def server_json(row, now=None):
    now = now or int(time.time())
    status = row["status"] or ""
    live = status == "active"
    eta = 0
    if row["provision_at"] and status == "queued":
        eta = max(0, int(row["provision_at"]) - now) + PROVISION_HOLD
    elif row["provision_at"] and status == "provisioning":
        eta = max(0, int(row["provision_at"]) - now)
    reason = {"pending_payment": "pay", "paid_locked": "deposit",
              "deposit_partial": "deposit", "queued": "queue",
              "provisioning": "deploy"}.get(status, "")
    return {"id": row["id"], "order_id": row["order_id"], "plan": row["plan"],
            "label": row["label"] or row["plan"], "loc": row["loc"], "os": row["os"],
            "status": status, "power_state": row["power_state"] or "on",
            "ip": (row["ip"] or "") if live else "", "ssh_user": "root", "ssh_port": 22,
            "root_pw": (row["root_pw"] or server_root_pw(row["id"])) if live else "",
            "created": row["created"], "activated_at": row["activated_at"] or 0,
            "expires_at": row["expires_at"] or 0, "activate_in": eta,
            "pending_reason": reason, "backup": bool(row["backup"]),
            "backup_until": row["backup_until"] or 0,
            "auto_renew": bool(row["auto_renew"])}


def plan_price_cents(plan_id):
    for catalog in PLANS.values():
        if plan_id in catalog:
            return int(round(catalog[plan_id][1] * 100))
    return int(round(PLANS["vps"]["nano"][1] * 100))


def start_provision(conn, srv, now, lo, hi):
    """Queue a deploy: access stays hidden until provision_at passes."""
    delay = random.randint(min(lo, hi), max(lo, hi))
    ip = srv["ip"] or (IP_POOL.get(srv["loc"], "185.104.187.") + str(10 + srv["id"] % 200))
    conn.execute("UPDATE servers SET status='provisioning', provision_at=?, ip=?, root_pw=?, "
                 "power_state='off' WHERE id=?",
                 (now + delay, ip, srv["root_pw"] or server_root_pw(srv["id"]), srv["id"]))
    return now + delay


def deposit_status(acc):
    """Status a paid order takes while it waits for the activation deposit."""
    dep = acc["deposit_cents"] or 0
    if dep >= int(round(DEPOSIT_MIN * 100)):
        return "queued"
    return "paid_locked" if dep <= 0 else "deposit_partial"


def queue_server(conn, srv, now):
    """Delay the deploy by 3-10 minutes once the deposit is in."""
    delay = random.randint(min(PROVISION_MIN, PROVISION_MAX), max(PROVISION_MIN, PROVISION_MAX))
    conn.execute("UPDATE servers SET status='queued', provision_at=? WHERE id=?",
                 (now + delay, srv["id"]))
    return now + delay


def sync_deposit_orders(conn, acc, now):
    """Move paid orders between deposit states as the deposit grows."""
    status = deposit_status(acc)
    for srv in conn.execute("SELECT * FROM servers WHERE account_id=? AND "
                            "status IN ('paid_locked','deposit_partial')",
                            (acc["id"],)).fetchall():
        conn.execute("UPDATE servers SET status=? WHERE id=?", (status, srv["id"]))
        if status == "queued":
            queue_server(conn, srv, now)


def ticket_json(row):
    return {"id": row["id"], "subject": row["subject"], "body": row["body"],
            "status": row["status"] or "open", "created": row["created"]}


def advance(conn):
    """Settle simulated invoices, deployments and commands as time passes."""
    now = int(time.time())
    for inv in conn.execute("SELECT * FROM invoices WHERE status IN ('pending','processing')").fetchall():
        if inv["status"] == "pending":
            if AUTO_PAY and now - inv["created"] >= 20:
                conn.execute("UPDATE invoices SET txid=?, status='processing', tx_at=? WHERE id=?",
                             ("demo-tx-" + secrets.token_hex(8), now, inv["id"]))
            continue
        if now - (inv["tx_at"] or now) < 10:
            continue
        conn.execute("UPDATE invoices SET status='paid', paid_at=? WHERE id=?", (now, inv["id"]))
        kind = inv["kind"] or "vps"
        if kind in ("fund", "support"):
            cents = int(round(inv["usd"] * 100))
            conn.execute("UPDATE accounts SET balance_cents=balance_cents+?, "
                         "deposit_cents=deposit_cents+? WHERE id=?",
                         (cents, cents, inv["account_id"]))
            acc = conn.execute("SELECT * FROM accounts WHERE id=?", (inv["account_id"],)).fetchone()
            sync_deposit_orders(conn, acc, now)
        else:
            acc = conn.execute("SELECT * FROM accounts WHERE id=?", (inv["account_id"],)).fetchone()
            status = deposit_status(acc)
            for srv in conn.execute("SELECT * FROM servers WHERE order_id=? AND "
                                    "status='pending_payment'", (inv["id"],)).fetchall():
                conn.execute("UPDATE servers SET status=? WHERE id=?", (status, srv["id"]))
                if status == "queued":
                    queue_server(conn, srv, now)
    for srv in conn.execute("SELECT * FROM servers WHERE status='queued'").fetchall():
        if not srv["provision_at"] or now < srv["provision_at"]:
            continue
        start_provision(conn, srv, now, PROVISION_HOLD, PROVISION_HOLD)
    for srv in conn.execute("SELECT * FROM servers WHERE status='provisioning'").fetchall():
        if not srv["provision_at"] or now < srv["provision_at"]:
            continue
        expires = srv["expires_at"] or 0
        if not srv["activated_at"]:
            inv = conn.execute("SELECT * FROM invoices WHERE id=?", (srv["order_id"],)).fetchone()
            months = (inv["months"] if inv and inv["months"] else 1)
            expires = now + months * 30 * 86400
        conn.execute("UPDATE servers SET status='active', power_state='on', activated_at=?, "
                     "expires_at=? WHERE id=?",
                     (srv["activated_at"] or now, expires, srv["id"]))
    for srv in conn.execute("SELECT * FROM servers WHERE status='active' AND auto_renew=1 AND "
                            "expires_at>0 AND expires_at-? <= ?", (now, RENEW_WINDOW)).fetchall():
        price = plan_price_cents(srv["plan"])
        acc = conn.execute("SELECT * FROM accounts WHERE id=?", (srv["account_id"],)).fetchone()
        if not acc or (acc["balance_cents"] or 0) < price:
            continue
        conn.execute("UPDATE accounts SET balance_cents=balance_cents-? WHERE id=?",
                     (price, acc["id"]))
        conn.execute("UPDATE servers SET expires_at=? WHERE id=?",
                     (max(srv["expires_at"], now) + 30 * 86400, srv["id"]))
    for cmd in conn.execute("SELECT * FROM commands WHERE status='queued'").fetchall():
        if now - cmd["created"] >= 2:
            conn.execute("UPDATE commands SET status='succeeded' WHERE id=?", (cmd["id"],))
            if cmd["kind"] in ("power_on", "power_off", "reboot", "reinstall"):
                state = "off" if cmd["kind"] == "power_off" else "on"
                conn.execute("UPDATE servers SET power_state=? WHERE id=?", (state, cmd["server_id"]))
                if cmd["kind"] == "reinstall":
                    try:
                        osname = json.loads(cmd["params"] or "{}").get("os")
                    except ValueError:
                        osname = None
                    if osname:
                        conn.execute("UPDATE servers SET os=? WHERE id=?", (osname, cmd["server_id"]))


class Handler(BaseHTTPRequestHandler):
    server_version = "BitCloudLocal/1.0"

    # -- plumbing ---------------------------------------------------------

    def log_message(self, fmt, *args):
        if os.environ.get("SITE_VERBOSE"):
            sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))

    def send_json(self, obj, status=200, cookie=None):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def error(self, code, status=400):
        self.send_json({"error": code}, status)

    def session_account(self, conn):
        raw = self.headers.get("Cookie", "")
        try:
            sid = SimpleCookie(raw)["nv_session"].value
        except KeyError:
            return None
        return conn.execute("SELECT a.* FROM accounts a JOIN sessions s ON s.account_id=a.id "
                            "WHERE s.sid=? AND s.created>?",
                            (hashlib.sha256(sid.encode()).hexdigest(),
                             int(time.time()) - 86400 * 30)).fetchone()

    def make_session(self, conn, account_id):
        sid = secrets.token_urlsafe(32)
        conn.execute("INSERT INTO sessions(sid,account_id,created) VALUES(?,?,?)",
                     (hashlib.sha256(sid.encode()).hexdigest(), account_id, int(time.time())))
        return f"nv_session={sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000"

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 1_000_000:
            raise ValueError("too large")
        raw = self.rfile.read(n) if n else b"{}"
        try:
            data = json.loads(raw or b"{}")
        except ValueError:
            data = {}
        return data if isinstance(data, dict) else {}

    def origin_ok(self):
        origin = self.headers.get("Origin")
        if not origin:
            return True
        host = self.headers.get("Host", "")
        return origin in (f"http://{host}", f"https://{host}")

    # -- HTTP verbs -------------------------------------------------------

    def do_HEAD(self):
        self.do_GET(head=True)

    def do_GET(self, head=False):
        parsed = urlsplit(self.path)
        path = unquote(parsed.path)
        if path.startswith("/api/"):
            return self.api_get(path, parse_qs(parsed.query))
        return self.serve_static(path, head)

    def do_POST(self):
        if not self.origin_ok():
            return self.error("origin", 403)
        path = unquote(urlsplit(self.path).path)
        if not path.startswith("/api/"):
            return self.error("not_found", 404)
        try:
            data = self.read_json()
        except (ValueError, OSError):
            return self.error("bad_req", 400)
        return self.api_post(path, data)

    # -- static files -----------------------------------------------------

    def resolve_file(self, path):
        rel = path.lstrip("/")
        if ".." in rel.split("/"):
            return None
        if not rel or rel.endswith("/"):
            return SITE / rel / "index.html"
        target = SITE / rel
        if target.is_dir():
            return target / "index.html"
        if target.is_file():
            return target
        if not os.path.splitext(rel)[1]:
            for cand in (SITE / rel / "index.html", SITE / (rel + ".html")):
                if cand.is_file():
                    return cand
        return target

    def serve_static(self, path, head=False):
        target = self.resolve_file(path)
        status = 200
        if target is None or not target.is_file():
            target = SITE / "404.html"
            status = 404
            if not target.is_file():
                body = b"Not found"
                self.send_response(404)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                if not head:
                    self.wfile.write(body)
                return
        try:
            data = target.read_bytes()
        except OSError:
            return self.error("io", 500)
        ext = target.suffix.lower()
        ctype = MIME_EXTRA.get(ext) or mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json",
                                                   "application/manifest+json", "image/svg+xml"):
            ctype += "; charset=utf-8"
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache" if ctype.startswith("text/html") else "public, max-age=3600")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if not head:
            self.wfile.write(data)

    # -- API --------------------------------------------------------------

    def api_get(self, path, query):
        with db() as conn:
            advance(conn)
            if path == "/api/me":
                row = self.session_account(conn)
                return self.send_json(account_json(row) if row else {})
            if path == "/api/rates":
                return self.send_json({"usd": {k: v[1] for k, v in COINS.items()},
                                       "live": False, "at": int(time.time())})
            row = self.session_account(conn)
            if path == "/api/servers":
                if not row:
                    return self.error("auth", 401)
                rows = conn.execute("SELECT * FROM servers WHERE account_id=? ORDER BY id DESC",
                                    (row["id"],)).fetchall()
                return self.send_json({"servers": [server_json(r) for r in rows]})
            if path == "/api/invoices":
                if not row:
                    return self.error("auth", 401)
                rows = conn.execute("SELECT * FROM invoices WHERE account_id=? ORDER BY id DESC",
                                    (row["id"],)).fetchall()
                return self.send_json({"invoices": [invoice_json(r) for r in rows]})
            if path == "/api/tickets":
                if not row:
                    return self.error("auth", 401)
                rows = conn.execute("SELECT * FROM tickets WHERE account_id=? ORDER BY id DESC",
                                    (row["id"],)).fetchall()
                return self.send_json({"tickets": [ticket_json(r) for r in rows]})
            if path == "/api/invoice":
                if not row:
                    return self.error("auth", 401)
                try:
                    inv_id = int((query.get("id") or ["0"])[0])
                except ValueError:
                    return self.error("bad_req", 400)
                inv = conn.execute("SELECT * FROM invoices WHERE id=? AND account_id=?",
                                   (inv_id, row["id"])).fetchone()
                if not inv:
                    return self.error("not_found", 404)
                srv = None
                if inv["order_id"]:
                    srv = conn.execute("SELECT * FROM servers WHERE id=?",
                                       (inv["order_id"],)).fetchone()
                return self.send_json({"invoice": invoice_json(inv),
                                       "server": server_json(srv) if srv else None})
            if path == "/api/server-command":
                if not row:
                    return self.error("auth", 401)
                public_id = (query.get("id") or [""])[0]
                cmd = conn.execute("SELECT * FROM commands WHERE public_id=? AND account_id=?",
                                   (public_id, row["id"])).fetchone()
                if not cmd:
                    return self.error("not_found", 404)
                out = {"public_id": cmd["public_id"], "kind": cmd["kind"], "status": cmd["status"],
                       "error_message": cmd["error_message"] or ""}
                if cmd["kind"] == "console" and cmd["status"] == "succeeded":
                    out["console"] = {"url": "/panel/"}
                return self.send_json({"command": out})
        return self.error("not_found", 404)

    def api_post(self, path, data):
        with db() as conn:
            advance(conn)
            if path in ("/api/evt", "/api/hit"):
                self.send_response(204)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            if path == "/api/login":
                return self.api_login(conn, data)
            if path == "/api/register":
                return self.api_register(conn, data)
            if path == "/api/logout":
                raw = self.headers.get("Cookie", "")
                try:
                    sid = SimpleCookie(raw)["nv_session"].value
                    conn.execute("DELETE FROM sessions WHERE sid=?",
                                 (hashlib.sha256(sid.encode()).hexdigest(),))
                except KeyError:
                    pass
                return self.send_json({}, cookie="nv_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0")
            if path == "/api/wallet/challenge":
                return self.api_wallet_challenge(conn, data)
            if path == "/api/wallet/login":
                return self.api_wallet_login(conn, data)
            row = self.session_account(conn)
            if path == "/api/tickets":
                if not row:
                    return self.error("auth", 401)
                subject = str(data.get("subject") or "").strip()[:200]
                body = str(data.get("body") or "").strip()[:4000]
                if not subject or not body:
                    return self.error("fields", 400)
                if (row["deposit_cents"] or 0) < int(round(DEPOSIT_MIN * 100)):
                    left = round(max(0.0, DEPOSIT_MIN - (row["deposit_cents"] or 0) / 100.0), 2)
                    return self.send_json({"error": "deposit_low", "need": DEPOSIT_MIN,
                                           "deposit_left": left}, 402)
                conn.execute("INSERT INTO tickets(account_id,subject,body,status,created) VALUES(?,?,?,?,?)",
                             (row["id"], subject, body, "open", int(time.time())))
                return self.send_json({"ok": True})
            if not row:
                return self.error("auth", 401)
            if path == "/api/orders":
                return self.api_orders(conn, row, data)
            if path == "/api/server/activate":
                return self.api_activate(conn, row, data)
            if path == "/api/server/instant":
                return self.api_instant(conn, row, data)
            if path == "/api/server/cancel":
                return self.api_cancel(conn, row, data)
            if path == "/api/server/addon":
                return self.api_addon(conn, row, data)
            if path == "/api/withdraw":
                return self.api_withdraw(conn, row, data)
            if path == "/api/pay/status":
                return self.api_pay_status(conn, row, data)
            if path == "/api/pay/tx":
                return self.api_pay_tx(conn, row, data)
            if path == "/api/pay/fail":
                return self.api_pay_fail(conn, row, data)
            if path == "/api/server-command":
                return self.api_command(conn, row, data)
        return self.error("not_found", 404)

    def api_login(self, conn, data):
        token = str(data.get("token") or "").strip()
        if token:
            if len(token) != 32:
                return self.error("unknown", 401)
            acc = conn.execute("SELECT * FROM accounts WHERE token=?", (token,)).fetchone()
            if not acc:
                return self.error("unknown", 401)
            return self.send_json(account_json(acc), cookie=self.make_session(conn, acc["id"]))
        email = str(data.get("email") or "").strip().lower()
        password = str(data.get("password") or "")
        acc = conn.execute("SELECT * FROM accounts WHERE email=?", (email,)).fetchone()
        if not acc or not acc["pw_hash"] or not hmac.compare_digest(acc["pw_hash"], hash_pw(password, acc["salt"])):
            return self.error("unknown", 401)
        return self.send_json(account_json(acc), cookie=self.make_session(conn, acc["id"]))

    def api_register(self, conn, data):
        if data.get("mode") == "token":
            token = secrets.token_hex(16)
            email = str(data.get("email") or "").strip().lower() or None
            if email and conn.execute("SELECT 1 FROM accounts WHERE email=?", (email,)).fetchone():
                return self.error("exists", 409)
            cur = conn.execute("INSERT INTO accounts(email,salt,pw_hash,token,created) VALUES(?,?,?,?,?)",
                               (email, secrets.token_hex(16), "", token, int(time.time())))
            acc = conn.execute("SELECT * FROM accounts WHERE id=?", (cur.lastrowid,)).fetchone()
            out = account_json(acc)
            out["account_token"] = token
            return self.send_json(out, cookie=self.make_session(conn, acc["id"]))
        email = str(data.get("email") or "").strip().lower()
        password = str(data.get("password") or "")
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            return self.error("email", 400)
        if not 8 <= len(password) <= 128:
            return self.error("password", 400)
        if conn.execute("SELECT 1 FROM accounts WHERE email=?", (email,)).fetchone():
            return self.error("exists", 409)
        salt = secrets.token_hex(16)
        cur = conn.execute("INSERT INTO accounts(email,salt,pw_hash,created) VALUES(?,?,?,?)",
                           (email, salt, hash_pw(password, salt), int(time.time())))
        acc = conn.execute("SELECT * FROM accounts WHERE id=?", (cur.lastrowid,)).fetchone()
        return self.send_json(account_json(acc), cookie=self.make_session(conn, acc["id"]))

    def api_wallet_challenge(self, conn, data):
        address = str(data.get("address") or "").lower()
        if not re.fullmatch(r"0x[0-9a-f]{40}", address):
            return self.error("bad_req", 400)
        nonce = secrets.token_hex(16)
        message = (f"BitCloudVPS local demo\nAddress: {address}\nNonce: {nonce}\n"
                   "Sign this message to sign in. No funds are moved.")
        conn.execute("INSERT OR REPLACE INTO nonces(address,nonce,message,created) VALUES(?,?,?,?)",
                     (address, nonce, message, int(time.time())))
        return self.send_json({"nonce": nonce, "message": message})

    def api_wallet_login(self, conn, data):
        address = str(data.get("address") or "").lower()
        nonce = str(data.get("nonce") or "")
        stored = conn.execute("SELECT * FROM nonces WHERE address=?", (address,)).fetchone()
        if not stored or stored["nonce"] != nonce or int(time.time()) - stored["created"] > 600:
            return self.error("unknown", 401)
        acc = conn.execute("SELECT * FROM accounts WHERE wallet=?", (address,)).fetchone()
        if not acc:
            cur = conn.execute("INSERT INTO accounts(wallet,salt,pw_hash,created) VALUES(?,?,?,?)",
                               (address, secrets.token_hex(16), "", int(time.time())))
            acc = conn.execute("SELECT * FROM accounts WHERE id=?", (cur.lastrowid,)).fetchone()
        conn.execute("DELETE FROM nonces WHERE address=?", (address,))
        return self.send_json(account_json(acc), cookie=self.make_session(conn, acc["id"]))

    def api_activate(self, conn, acc, data):
        try:
            server_id = int(data.get("server_id") or 0)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        srv = conn.execute("SELECT * FROM servers WHERE id=? AND account_id=?",
                           (server_id, acc["id"])).fetchone()
        if not srv:
            return self.error("not_found", 404)
        if srv["status"] == "active":
            return self.send_json({"ok": True, "server": server_json(srv)})
        inv = conn.execute("SELECT * FROM invoices WHERE id=?", (srv["order_id"],)).fetchone()
        if not inv or inv["status"] != "paid":
            return self.send_json({"error": "unpaid"}, 402)
        if (acc["deposit_cents"] or 0) < int(round(DEPOSIT_MIN * 100)):
            left = round(max(0.0, DEPOSIT_MIN - (acc["deposit_cents"] or 0) / 100.0), 2)
            return self.send_json({"error": "deposit_low", "need": DEPOSIT_MIN,
                                   "deposit_left": left}, 402)
        if srv["status"] in ("paid_locked", "deposit_partial"):
            queue_server(conn, srv, int(time.time()))
        elif srv["status"] == "queued":
            queue_server(conn, srv, int(time.time()))
        srv = conn.execute("SELECT * FROM servers WHERE id=?", (server_id,)).fetchone()
        return self.send_json({"ok": True, "server": server_json(srv)})

    def api_instant(self, conn, acc, data):
        return self.send_json({"error": "deposit_only", "need": DEPOSIT_MIN}, 402)

    def api_cancel(self, conn, acc, data):
        try:
            server_id = int(data.get("server_id") or 0)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        srv = conn.execute("SELECT * FROM servers WHERE id=? AND account_id=?",
                           (server_id, acc["id"])).fetchone()
        if not srv:
            return self.error("not_found", 404)
        if srv["status"] not in ("paid_locked", "deposit_partial", "queued"):
            return self.error("bad_state", 400)
        conn.execute("UPDATE servers SET status='cancelled' WHERE id=?", (server_id,))
        srv = conn.execute("SELECT * FROM servers WHERE id=?", (server_id,)).fetchone()
        return self.send_json({"ok": True, "server": server_json(srv),
                               "deposit_usd": round((acc["deposit_cents"] or 0) / 100.0, 2)})

    def api_addon(self, conn, acc, data):
        addon = str(data.get("addon") or "")
        if addon not in ("relocate", "reinstall", "backup", "auto_renew", "recover"):
            return self.error("bad_req", 400)
        now = int(time.time())
        bal = acc["balance_cents"] or 0
        if addon == "recover":
            if bal < int(PRICE_RECOVER * 100):
                return self.send_json({"error": "balance_low", "need": PRICE_RECOVER}, 402)
            token = secrets.token_hex(16)
            conn.execute("UPDATE accounts SET balance_cents=balance_cents-?, token=? WHERE id=?",
                         (int(PRICE_RECOVER * 100), token, acc["id"]))
            return self.send_json({"ok": True, "account_token": token,
                                   "balance_usd": round((bal - PRICE_RECOVER * 100) / 100.0, 2)})
        try:
            server_id = int(data.get("server_id") or 0)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        srv = conn.execute("SELECT * FROM servers WHERE id=? AND account_id=?",
                           (server_id, acc["id"])).fetchone()
        if not srv:
            return self.error("not_found", 404)
        if addon == "auto_renew":
            conn.execute("UPDATE servers SET auto_renew=? WHERE id=?",
                         (0 if srv["auto_renew"] else 1, server_id))
            srv = conn.execute("SELECT * FROM servers WHERE id=?", (server_id,)).fetchone()
            return self.send_json({"ok": True, "server": server_json(srv)})
        if srv["status"] != "active":
            return self.send_json({"error": "not_active"}, 400)
        price = {"relocate": PRICE_RELOCATE, "reinstall": PRICE_REINSTALL,
                 "backup": PRICE_BACKUP}.get(addon, 0.0)
        cents = int(round(price * 100))
        if bal < cents:
            return self.send_json({"error": "balance_low", "need": price}, 402)
        if addon == "relocate":
            loc = str(data.get("loc") or "")
            if loc not in LOCS:
                return self.error("catalog", 400)
            ip = IP_POOL.get(loc, "185.104.187.") + str(10 + (srv["id"] * 3 + now) % 200)
            conn.execute("UPDATE accounts SET balance_cents=balance_cents-? WHERE id=?", (cents, acc["id"]))
            conn.execute("UPDATE servers SET loc=?, ip=? WHERE id=?", (loc, ip, server_id))
        elif addon == "reinstall":
            osname = str(data.get("os") or "").strip()[:60]
            if not osname:
                osname = srv["os"]
            conn.execute("UPDATE accounts SET balance_cents=balance_cents-? WHERE id=?", (cents, acc["id"]))
            conn.execute("UPDATE servers SET os=?, status='provisioning', power_state='off', "
                         "provision_at=? WHERE id=?", (osname, now + REINSTALL_DELAY, server_id))
        else:
            base = max(now, srv["backup_until"] or 0, srv["expires_at"] or 0)
            conn.execute("UPDATE accounts SET balance_cents=balance_cents-? WHERE id=?", (cents, acc["id"]))
            conn.execute("UPDATE servers SET backup=1, backup_until=? WHERE id=?",
                         (base + 30 * 86400, server_id))
        srv = conn.execute("SELECT * FROM servers WHERE id=?", (server_id,)).fetchone()
        return self.send_json({"ok": True, "server": server_json(srv),
                               "balance_usd": round((bal - cents) / 100.0, 2)})

    def api_withdraw(self, conn, acc, data):
        try:
            amount = round(float(data.get("amount") or 0), 2)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        address = str(data.get("address") or "").strip()[:160]
        if not data.get("close"):
            return self.send_json({"error": "close_only", "need": WITHDRAW_MIN}, 402)
        if not address:
            return self.error("fields", 400)
        if amount < WITHDRAW_MIN:
            return self.send_json({"error": "withdraw_min", "need": WITHDRAW_MIN}, 402)
        bal = acc["balance_cents"] or 0
        if int(round(amount * 100)) > bal:
            return self.send_json({"error": "balance_low", "need": round(bal / 100.0, 2)}, 402)
        conn.execute("UPDATE accounts SET balance_cents=balance_cents-? WHERE id=?",
                     (int(round(amount * 100)), acc["id"]))
        conn.execute("INSERT INTO tickets(account_id,subject,body,status,created) VALUES(?,?,?,?,?)",
                     (acc["id"], "Withdrawal request",
                      "Amount: $%.2f\nAddress: %s" % (amount, address), "open", int(time.time())))
        return self.send_json({"ok": True, "balance_usd": round((bal - amount * 100) / 100.0, 2)})

    def api_orders(self, conn, acc, data):
        kind = str(data.get("kind") or "vps")
        coin = str(data.get("coin") or "USDT-TRC20")
        if coin not in COINS:
            return self.error("bad_req", 400)
        qty = max(1, min(10, int(data.get("qty") or 1)))
        addons = [a for a in (data.get("addons") or []) if a in ADDONS]
        if kind in ("fund", "support"):
            try:
                usd = round(float(data.get("usd") or 0), 2)
            except (TypeError, ValueError):
                return self.error("bad_req", 400)
            if not FUND_MIN <= usd <= FUND_MAX:
                return self.error("fields", 400)
            bonus = 0.0
            for tier in FUND_BONUS:
                if usd >= tier["pay"]:
                    bonus = round(usd * tier["rate"], 2)
            inv_id = self.new_invoice(conn, acc["id"], None, kind, coin, usd, bonus)
            row = conn.execute("SELECT * FROM invoices WHERE id=?", (inv_id,)).fetchone()
            return self.send_json({"invoice_id": inv_id, "invoice_code": row["code"],
                                   "crypto_amt": row["crypto_amt"], "address": row["address"],
                                   "bonus_usd": bonus, "invoice": invoice_json(row)})
        catalog = PLANS.get(kind) or PLANS["vps"]
        plan = str(data.get("plan") or "nano")
        if plan not in catalog:
            return self.error("catalog", 400)
        name, price = catalog[plan]
        months = int(data.get("period") or 1)
        if months not in PERIOD_DISCOUNT:
            months = 1
        loc = str(data.get("location") or "netherlands")
        if loc not in LOCS:
            return self.error("catalog", 400)
        osname = str(data.get("os") or "Ubuntu 24.04")[:60]
        label = str(data.get("label") or "")[:60] or name
        sub = price * months * qty
        sub += sum(ADDONS[a] for a in addons) * months * qty
        discount = round(sub * PERIOD_DISCOUNT[months], 2)
        due = round(sub - discount, 2)
        ip = IP_POOL.get(loc, "185.104.187.") + str(10 + (acc["id"] * 7 + int(time.time())) % 200)
        srv_ids = []
        for i in range(qty):
            cur = conn.execute("INSERT INTO servers(account_id,plan,label,loc,os,status,power_state,"
                               "ip,created) VALUES(?,?,?,?,?,?,?,?,?)",
                               (acc["id"], plan, label if qty == 1 else f"{label} {i + 1}", loc, osname,
                                "pending_payment", "off",
                                ip if qty == 1 else ip.rsplit(".", 1)[0] + "." + str(int(ip.rsplit(".", 1)[1]) + i),
                                int(time.time())))
            srv_ids.append(cur.lastrowid)
        inv_id = self.new_invoice(conn, acc["id"], srv_ids[0], kind, coin, due, 0.0,
                                  location=loc, osname=osname, months=months, plan=plan)
        for sid in srv_ids:
            conn.execute("UPDATE servers SET order_id=? WHERE id=?", (inv_id, sid))
        row = conn.execute("SELECT * FROM invoices WHERE id=?", (inv_id,)).fetchone()
        srv = conn.execute("SELECT * FROM servers WHERE id=?", (srv_ids[0],)).fetchone()
        return self.send_json({"invoice_id": inv_id, "invoice_code": row["code"],
                               "crypto_amt": row["crypto_amt"], "address": row["address"],
                               "bonus_usd": 0.0, "invoice": invoice_json(row),
                               "server": server_json(srv)})

    def new_invoice(self, conn, account_id, order_id, kind, coin, usd, bonus,
                    location="", osname="", months=0, plan=""):
        code = "BCV-" + secrets.token_hex(4).upper()
        prefix = {"BTC": "bc1q", "XMR": "4", "TRX": "T", "USDT-TRC20": "T", "GRAM": "UQ",
                  "LTC": "ltc1q", "DOGE": "D", "DASH": "X", "SOL": "5", "ADA": "addr1"}.get(coin, "0x")
        address = (WALLETS.get(coin) or WALLETS.get("DEFAULT")
                   or prefix + secrets.token_hex(14))
        return conn.execute(
            "INSERT INTO invoices(account_id,order_id,kind,coin,usd,code,status,address,created,"
            "crypto_amt,location,os,months,plan,bonus_usd) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (account_id, order_id, kind, coin, usd, code, "pending", address, int(time.time()),
             crypto_amt(usd, coin), location, osname, months, plan, bonus)).lastrowid

    def api_pay_status(self, conn, acc, data):
        try:
            inv_id = int(data.get("invoice_id") or 0)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        inv = conn.execute("SELECT * FROM invoices WHERE id=? AND account_id=?",
                           (inv_id, acc["id"])).fetchone()
        if not inv:
            return self.error("not_found", 404)
        srv = None
        if inv["order_id"]:
            srv = conn.execute("SELECT * FROM servers WHERE id=?", (inv["order_id"],)).fetchone()
        confs = 0
        if inv["status"] == "processing":
            confs = min(2, 1 + (int(time.time()) - (inv["tx_at"] or 0)) // 5)
        elif inv["status"] == "paid":
            confs = 2
        pay = {"txid": inv["txid"] or "", "confirmations": confs, "required": 2,
               "phase": "paid" if inv["status"] == "paid" else ("confirming" if inv["txid"] else "pending")}
        return self.send_json({"invoice": invoice_json(inv),
                               "server": server_json(srv) if srv else None, "pay": pay})

    def api_pay_tx(self, conn, acc, data):
        try:
            inv_id = int(data.get("invoice_id") or 0)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        txid = str(data.get("txid") or "")[:120]
        inv = conn.execute("SELECT * FROM invoices WHERE id=? AND account_id=?",
                           (inv_id, acc["id"])).fetchone()
        if not inv:
            return self.error("not_found", 404)
        if inv["status"] in ("pending", "processing"):
            conn.execute("UPDATE invoices SET txid=?, status='processing', tx_at=? WHERE id=?",
                         (txid, int(time.time()), inv_id))
        return self.send_json({"ok": True})

    def api_pay_fail(self, conn, acc, data):
        try:
            inv_id = int(data.get("invoice_id") or 0)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        inv = conn.execute("SELECT * FROM invoices WHERE id=? AND account_id=?",
                           (inv_id, acc["id"])).fetchone()
        if inv and inv["status"] in ("pending", "processing"):
            conn.execute("UPDATE invoices SET status='cancelled' WHERE id=?", (inv_id,))
            if inv["order_id"]:
                conn.execute("UPDATE servers SET status='cancelled' WHERE id=?", (inv["order_id"],))
        return self.send_json({"ok": True})

    def api_command(self, conn, acc, data):
        try:
            server_id = int(data.get("server_id") or 0)
        except (TypeError, ValueError):
            return self.error("bad_req", 400)
        kind = str(data.get("kind") or "")
        if kind not in ("power_on", "power_off", "reboot", "reinstall", "console"):
            return self.error("bad_req", 400)
        srv = conn.execute("SELECT * FROM servers WHERE id=? AND account_id=?",
                           (server_id, acc["id"])).fetchone()
        if not srv:
            return self.error("not_found", 404)
        if kind == "reinstall":
            if srv["status"] != "active":
                return self.send_json({"error": "not_active"}, 400)
            cents = int(round(PRICE_REINSTALL * 100))
            if (acc["balance_cents"] or 0) < cents:
                return self.send_json({"error": "balance_low", "need": PRICE_REINSTALL}, 402)
            conn.execute("UPDATE accounts SET balance_cents=balance_cents-? WHERE id=?",
                         (cents, acc["id"]))
            conn.execute("UPDATE servers SET status='provisioning', power_state='off', provision_at=? "
                         "WHERE id=?", (int(time.time()) + REINSTALL_DELAY, server_id))
        public_id = uuid.uuid4().hex
        conn.execute("INSERT INTO commands(public_id,account_id,server_id,kind,params,status,created) "
                     "VALUES(?,?,?,?,?,?,?)",
                     (public_id, acc["id"], server_id, kind, json.dumps(data.get("params") or {}),
                      "queued", int(time.time())))
        return self.send_json({"command": {"public_id": public_id, "kind": kind, "status": "queued"}})


def main():
    init_db()
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    print(f"BitCloudVPS local copy: http://127.0.0.1:{port}/  (Ctrl+C to stop)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()


if __name__ == "__main__":
    main()
