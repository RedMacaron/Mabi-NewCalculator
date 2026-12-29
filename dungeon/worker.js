// =========================================================
// 마비노기 던전 수익 조회 - Cloudflare Workers
// 방문자 본인의 넥슨 Open API 키로만 동작하며, 키는 서버에 저장하지 않음
// =========================================================

async function fetchPrice(itemName, apiKey) {
  const url = `https://open.api.nexon.com/mabinogi/v1/auction/list?item_name=${encodeURIComponent(itemName)}`;
  try {
    const res = await fetch(url, { headers: { "x-nxopen-api-key": apiKey, "accept": "application/json" } });
    if (!res.ok) return 0;
    const data = await res.json();
    const items = data.auction_item || [];
    if (!items.length) return 0;
    items.sort((a, b) => a.auction_price_per_unit - b.auction_price_per_unit);
    return items[0].auction_price_per_unit;
  } catch { return 0; }
}

const PAGE = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>⚔️ 마비노기 던전 수익 조회</title>
<style>
:root {
  --bg: #1a1c24; --card: #2d303d; --border: #4a4d5e;
  --text: #e0e0e0; --text2: #aaaaaa; --accent: #00ffc8;
  --red: #ff6b6b; --yellow: #ffd166;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--bg); color: var(--text); font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; font-size: 14px; line-height: 1.6; }
.container { max-width: 1100px; margin: 0 auto; padding: 20px 16px; }
h1 { font-size: 24px; color: #fff; margin-bottom: 16px; }
table { width: 100%; border-collapse: collapse; margin-top: 8px; }
th { background: #31333f; color: #fff; padding: 8px 12px; text-align: left; font-size: 13px; }
td { padding: 7px 12px; border-bottom: 1px solid var(--border); font-size: 13px; }
td.num { text-align: right; }
tr:hover td { background: rgba(255,255,255,0.03); }
.sim-details summary { padding: 8px 16px; cursor: pointer; font-size: 13px; color: var(--accent); background: rgba(0,0,0,0.2); user-select: none; }
.sim-details summary:hover { background: rgba(0,0,0,0.3); }
.rbtn-group { display: flex; flex-wrap: wrap; gap: 6px; }
.rbtn { display: inline-flex; align-items: center; gap: 4px; background: rgba(255,255,255,0.05); border: 1px solid var(--border); border-radius: 16px; padding: 4px 10px; cursor: pointer; font-size: 12px; }
.rbtn input { accent-color: var(--accent); }
.btn-primary { background: var(--accent); color: #000; border: none; padding: 8px 18px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 13px; }
.btn-primary:hover { opacity: 0.85; }
.btn-secondary { background: var(--card); border: 1px solid var(--border); color: var(--text); padding: 8px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; }
.metric-box { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 12px 18px; display: inline-block; margin-right: 10px; margin-bottom: 8px; }
.metric-box .m-label { font-size: 11px; color: var(--text2); }
.metric-box .m-val { font-size: 22px; font-weight: bold; color: var(--accent); }
select { background: #3f404d; border: 1px solid var(--border); color: #fff; padding: 8px 12px; border-radius: 6px; font-size: 13px; }
.dr-box { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 16px; }
.dr-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
.dr-input { flex: 1; min-width: 220px; background: #3f404d; border: 1px solid var(--border); color: #fff; padding: 8px 12px; border-radius: 6px; font-size: 13px; }
.dr-note { font-size: 12px; color: var(--text2); margin-bottom: 10px; }
.dr-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.dr-guide { padding: 10px 16px 6px 36px; font-size: 13px; color: var(--text2); }
.dr-guide li { margin-bottom: 4px; }
.dr-guide b { color: #fff; }
.dr-guide a { color: var(--accent); }
.dr-tables { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 8px; }
.dr-tables h4 { color: var(--accent); font-size: 14px; margin-top: 8px; }
@media (max-width: 700px) {
  .dr-tables { grid-template-columns: 1fr; }
}
</style>
</head>
<body>
<div class="container">
<h1>⚔️ 마비노기 던전 수익 조회</h1>
<div class="dr-box">
  <p class="dr-note">본인 넥슨 Open API 키로 본인 캐릭터의 던전 보상만 조회할 수 있어요. 키는 서버에 저장되지 않아요. 데이터는 2026-12-10부터 있어요.</p>
  <details class="sim-details" style="margin-bottom:12px;border:1px solid var(--border);border-radius:6px;">
    <summary>🔑 API 키 발급 방법</summary>
    <ol class="dr-guide">
      <li><a href="https://openapi.nexon.com/ko/my-application/create-app/" target="_blank" rel="noopener">넥슨 Open API</a>에 넥슨 ID로 로그인해요.</li>
      <li><b>내 애플리케이션</b>에서 <b>애플리케이션 등록하기</b>를 눌러요.</li>
      <li>게임은 <b>마비노기</b>, 애플리케이션 타입은 <b>개발 단계</b>를 고르고, 서비스명은 아무거나(예: 던전 수익 조회) 적은 뒤 약관에 동의하고 등록해요.</li>
      <li><b>내 애플리케이션</b> 목록에서 방금 만든 애플리케이션의 서비스명을 눌러 API 키를 복사해 위 칸에 붙여넣어요. 이미 마비노기 애플리케이션이 있다면 새로 만들지 않고 그 키를 써도 돼요.</li>
    </ol>
    <p class="dr-note" style="padding:0 16px;">· 키를 발급한 넥슨 ID에 연결된 캐릭터만 조회돼요. 캐릭터가 안 보이면 그 캐릭터로 게임에 한 번 접속한 뒤 다시 불러오세요.<br>· 개발 단계 키는 하루 1,000회까지 호출할 수 있어요. 조회 하루치마다 2회씩 쓰니 긴 기간을 처음 조회할 땐 횟수가 많이 들어요.<br>· 키는 비밀번호처럼 남에게 알려주지 마세요.</p>
  </details>
  <div class="dr-row">
    <input type="password" id="dr-key" class="dr-input" placeholder="넥슨 Open API 키" autocomplete="off">
    <label class="rbtn"><input type="checkbox" id="dr-remember"> 키 기억하기</label>
    <button class="btn-secondary" onclick="drLoadCharacters()">캐릭터 불러오기</button>
  </div>
  <div class="dr-row">
    <select id="dr-char" disabled><option>캐릭터를 먼저 불러오세요</option></select>
    <div class="rbtn-group">
      <label class="rbtn"><input type="radio" name="dr_period" value="1" checked> 1일</label>
      <label class="rbtn"><input type="radio" name="dr_period" value="7"> 7일</label>
      <label class="rbtn"><input type="radio" name="dr_period" value="30"> 30일</label>
      <label class="rbtn"><input type="radio" name="dr_period" value="180"> 6개월</label>
      <label class="rbtn"><input type="radio" name="dr_period" value="365"> 1년</label>
    </div>
    <button class="btn-primary dr-btn" id="dr-run" onclick="drRun()" disabled>조회</button>
  </div>
  <div id="dr-status" class="dr-note"></div>
  <div id="dr-result"></div>
</div>
<p style="color:var(--text2);font-size:12px;text-align:center;margin-top:28px;">Data based on NEXON Open API</p>
</div>

<script>
const fmt = n => Number(n).toLocaleString("ko-KR");

// ── 던전 수익 조회 ──
const DR_START = "2026-12-10";
const DR_KEY_STORE = "mabi_dr_api_key";
const drPriceCache = {};
let drRunning = false;
// 이름이 이렇게 시작하는 아이템은 시세가 의미 없어서 수익에서 제외
const DR_EXCLUDE_PREFIXES = [
  "켈틱", "페러시우스", "나이트브링어", "얼티밋 기아스", "리파인드",
  "스피릿 젬", "몰락자의 피에로 미니어처", "빛나는 구슬",
];
function drExcluded(name) { return DR_EXCLUDE_PREFIXES.some(p => String(name).startsWith(p)); }
// 수표 1장 가치는 던전마다 달라서 "던전명 (난이도)"에 들어있는 키워드로 정함 (1숲 = 1만 G, 공백 무시)
const DR_CHECK_ITEM = "수표";
const DR_CHECK_VALUES = [
  { keys: ["글렌", "태고의겨울"], sup: 100 },
  { keys: ["크롬바스", "일반"], sup: 60 },
  { keys: ["미이르"], sup: 130 },
  { keys: ["믿음의균열"], sup: 150 },
  { keys: ["탈라가흐"], sup: 170 },
];
function drCheckValue(dungeonKey) {
  const s = String(dungeonKey).replace(/\\s/g, "");
  const hit = DR_CHECK_VALUES.find(r => r.keys.every(k => s.includes(k)));
  return hit ? hit.sup * 10000 : 0;
}

function drEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function drStore(op, k, v) {
  try {
    if (op === "get") return localStorage.getItem(k);
    if (op === "set") localStorage.setItem(k, v);
    if (op === "del") localStorage.removeItem(k);
  } catch {}
  return null;
}
function drKey() { return document.getElementById("dr-key").value.trim(); }
function drStatus(msg, isErr) {
  const el = document.getElementById("dr-status");
  el.textContent = msg;
  el.style.color = isErr ? "var(--red)" : "var(--text2)";
}
function drKstDate(daysAgo) {
  return new Date(Date.now() + 9 * 3600000 - daysAgo * 86400000).toISOString().slice(0, 10);
}

async function drFetch(path, params) {
  const qs = new URLSearchParams(params || {}).toString();
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(path + (qs ? "?" + qs : ""), { headers: { "x-user-api-key": drKey() } });
    if (res.status === 429) { await new Promise(r => setTimeout(r, 1000 * (attempt + 1))); continue; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data.error && data.error.message) || ("요청 실패 (" + res.status + ")"));
    return data;
  }
  throw new Error("넥슨 API 호출량을 초과했어요. 잠시 후 다시 시도해주세요.");
}

async function drPool(tasks, limit) {
  const results = new Array(tasks.length);
  let next = 0;
  async function run() { while (next < tasks.length) { const i = next++; results[i] = await tasks[i](); } }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, run));
  return results;
}

async function drLoadCharacters() {
  if (!drKey()) { drStatus("API 키를 입력해주세요.", true); return; }
  if (document.getElementById("dr-remember").checked) drStore("set", DR_KEY_STORE, drKey());
  else drStore("del", DR_KEY_STORE);
  drStatus("캐릭터 목록을 불러오는 중...");
  try {
    const data = await drFetch("/api/dungeon/characters");
    const chars = (data.account_list || []).flatMap(a => a.character_list || []);
    if (!chars.length) { drStatus("조회된 캐릭터가 없어요. 조회할 캐릭터로 게임에 접속한 뒤 다시 시도해주세요.", true); return; }
    const sel = document.getElementById("dr-char");
    sel.innerHTML = chars.map(c => '<option value="' + drEsc(c.ocid) + '">' + drEsc(c.character_name) + " (" + drEsc(c.world_name) + ")</option>").join("");
    sel.disabled = false;
    document.getElementById("dr-run").disabled = false;
    drStatus("캐릭터 " + chars.length + "개를 불러왔어요.");
  } catch (e) { drStatus(e.message, true); }
}

// 하루치 보상 기록. 그저께 이전 날짜는 더 바뀌지 않으므로 브라우저에 저장해 재사용
async function drDay(ocid, kind, date, cacheable) {
  const ck = "mabi_dr:" + ocid + ":" + kind + ":" + date;
  if (cacheable) {
    const hit = drStore("get", ck);
    if (hit) { try { return JSON.parse(hit); } catch {} }
  }
  const listKey = kind === "shared" ? "dungeon_shared_reward_history" : "dungeon_reward_history";
  const rows = [];
  let cursor = null;
  for (let page = 0; page < 50; page++) {
    const params = { kind: kind, ocid: ocid };
    if (cursor) params.cursor = cursor; else params.date = date;
    const data = await drFetch("/api/dungeon/rewards", params);
    const list = data[listKey] || [];
    // 커서가 다른 날짜로 넘어가도 중복 집계되지 않도록 요청한 날짜만 남김
    const sameDay = list.filter(r => String(r.date_create || "").slice(0, 10) === date);
    rows.push(...sameDay);
    if (!data.next_cursor || !list.length || sameDay.length < list.length) break;
    cursor = data.next_cursor;
  }
  const compact = rows.map(r => ({
    n: r.dungeon_name, f: r.dungeon_difficulty,
    i: kind === "shared" ? [[r.item_name, r.item_count]] : (r.reward_info || []).map(x => [x.item_name, x.item_count]),
  }));
  if (cacheable) drStore("set", ck, JSON.stringify(compact));
  return compact;
}

async function drItemPrice(name) {
  if (name === "골드") return 1;
  if (name in drPriceCache) return drPriceCache[name];
  try {
    const data = await drFetch("/api/dungeon/price", { item: name });
    drPriceCache[name] = data.price || 0;
  } catch { drPriceCache[name] = 0; }
  return drPriceCache[name];
}

async function drRun() {
  if (drRunning) return;
  const ocid = document.getElementById("dr-char").value;
  const days = parseInt(document.querySelector('input[name="dr_period"]:checked').value);
  const yesterday = drKstDate(1);
  const dates = [];
  for (let i = 0; i < days; i++) { const d = drKstDate(i); if (d < DR_START) break; dates.push(d); }
  const resultEl = document.getElementById("dr-result");
  if (!dates.length) { drStatus("조회 가능한 날짜가 없어요.", true); return; }

  drRunning = true;
  document.getElementById("dr-run").disabled = true;
  resultEl.innerHTML = "";
  try {
    let done = 0;
    const total = dates.length * 2;
    const tasks = [];
    dates.forEach(d => ["personal", "shared"].forEach(kind => tasks.push(async () => {
      const rows = await drDay(ocid, kind, d, d < yesterday);
      done++;
      drStatus("보상 기록 조회 중... (" + done + "/" + total + ")");
      return { kind: kind, rows: rows };
    })));
    const parts = await drPool(tasks, 4);

    const itemCount = {};
    const dungeons = {};
    let runs = 0;
    parts.forEach(p => p.rows.forEach(r => {
      const dk = r.n + (r.f ? " (" + r.f + ")" : "");
      if (!dungeons[dk]) dungeons[dk] = { runs: 0, items: {} };
      if (p.kind === "personal") { dungeons[dk].runs++; runs++; }
      r.i.forEach(([name, cnt]) => {
        const c = Number(cnt) || 0;
        itemCount[name] = (itemCount[name] || 0) + c;
        dungeons[dk].items[name] = (dungeons[dk].items[name] || 0) + c;
      });
    }));

    const names = Object.keys(itemCount);
    const priced = names.filter(n => !drExcluded(n) && n !== DR_CHECK_ITEM);
    drStatus("아이템 시세 조회 중... (" + priced.length + "개)");
    const price = {};
    await drPool(priced.map(n => async () => { price[n] = await drItemPrice(n); }), 4);

    const unit = (n, dk) => n === DR_CHECK_ITEM ? drCheckValue(dk) : drExcluded(n) ? 0 : (price[n] || 0);
    const itemValue = {};
    const checkUnits = new Set();
    let unknownChecks = 0;
    Object.entries(dungeons).forEach(([dk, d]) => Object.entries(d.items).forEach(([n, c]) => {
      itemValue[n] = (itemValue[n] || 0) + unit(n, dk) * c;
      if (n === DR_CHECK_ITEM) { const u = drCheckValue(dk); if (u) checkUnits.add(u); else unknownChecks += c; }
    }));

    const itemRows = names.map(n => {
      const isCheck = n === DR_CHECK_ITEM;
      const p = isCheck ? (checkUnits.size === 1 && !unknownChecks ? [...checkUnits][0] : 0) : (price[n] || 0);
      return { n: n, c: itemCount[n], x: drExcluded(n), check: isCheck, p: p, v: itemValue[n] || 0 };
    }).sort((a, b) => (a.x - b.x) || (b.v - a.v));
    const dungeonRows = Object.entries(dungeons).map(([dk, d]) => ({
      dk: dk, runs: d.runs, v: Object.entries(d.items).reduce((s, [n, c]) => s + unit(n, dk) * c, 0),
    })).sort((a, b) => b.v - a.v);
    const totalGold = itemRows.reduce((s, r) => s + r.v, 0);
    const missing = itemRows.filter(r => !r.x && !r.check && !r.p).length;
    const excludedCount = itemRows.filter(r => r.x).length;
    const unitLabel = r => r.x ? "제외" : r.p ? fmt(r.p) + " G" : r.check ? (r.v ? "던전별" : "단가 미등록") : "매물없음";

    const range = dates.length > 1 ? dates[dates.length - 1] + " ~ " + dates[0] : dates[0];
    resultEl.innerHTML =
      '<div class="metric-box"><div class="m-label">총 수익 (경매장 최저가 기준)</div><div class="m-val">' + fmt(totalGold) + ' G</div></div>' +
      '<div class="metric-box"><div class="m-label">개인 보상 기록</div><div class="m-val">' + fmt(runs) + '회</div></div>' +
      '<div class="metric-box"><div class="m-label">획득 아이템 종류</div><div class="m-val">' + fmt(names.length) + '개</div></div>' +
      '<p class="dr-note">기간: ' + range + (missing ? " · 매물이 없어 0G로 계산한 아이템 " + missing + "개" : "") +
        (excludedCount ? " · 수익에서 뺀 아이템 " + excludedCount + "개 (단가 '제외' 표시)" : "") +
        (unknownChecks ? " · 단가가 등록되지 않은 던전의 수표 " + fmt(unknownChecks) + "장은 0G로 계산" : "") + '</p>' +
      '<div class="dr-tables"><div><h4>던전별 수익</h4><table><thead><tr><th>던전</th><th>기록</th><th>수익</th></tr></thead><tbody>' +
      (dungeonRows.map(r => '<tr><td>' + drEsc(r.dk) + '</td><td class="num">' + fmt(r.runs) + '회</td><td class="num">' + fmt(r.v) + ' G</td></tr>').join("") || '<tr><td colspan="3">기록이 없어요</td></tr>') +
      '</tbody></table></div><div><h4>아이템별 수익 <span style="font-size:11px;color:var(--text2);font-weight:normal;">· 현재 경매장 최저가로 계산해서, 과거에 실제로 판매한 가격과 다를 수 있어요</span></h4><table><thead><tr><th>아이템</th><th>수량</th><th>단가</th><th>합계</th></tr></thead><tbody>' +
      (itemRows.map(r => '<tr><td>' + drEsc(r.n) + '</td><td class="num">' + fmt(r.c) + '</td><td class="num">' + unitLabel(r) + '</td><td class="num">' + fmt(r.v) + ' G</td></tr>').join("") || '<tr><td colspan="4">기록이 없어요</td></tr>') +
      '</tbody></table></div></div>';
    drStatus("조회 완료");
  } catch (e) {
    drStatus(e.message, true);
  } finally {
    drRunning = false;
    document.getElementById("dr-run").disabled = false;
  }
}

document.getElementById("dr-remember").addEventListener("change", e => {
  if (!e.target.checked) drStore("del", DR_KEY_STORE);
  else if (drKey()) drStore("set", DR_KEY_STORE, drKey());
});
(function drInit() {
  const saved = drStore("get", DR_KEY_STORE);
  if (saved) { document.getElementById("dr-key").value = saved; document.getElementById("dr-remember").checked = true; }
})();
</script>
</body>
</html>`;

export default {
  async fetch(request) {
    const url = new URL(request.url);

if (url.pathname.startsWith("/api/dungeon/")) {
  const jsonRes = (body, status = 200) => new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status, headers: { "content-type": "application/json", "cache-control": "no-store" }
  });
  const userKey = request.headers.get("x-user-api-key");
  if (!userKey) return jsonRes({ error: { message: "API 키를 입력해주세요." } }, 400);

  const callNexon = async (path, params) => {
    const res = await fetch(`https://open.api.nexon.com/mabinogi/v1${path}?${new URLSearchParams(params)}`, {
      headers: { "x-nxopen-api-key": userKey, "accept": "application/json" }
    });
    return jsonRes(await res.text(), res.status);
  };

  if (url.pathname === "/api/dungeon/characters") return callNexon("/character/list", {});

  if (url.pathname === "/api/dungeon/rewards") {
    const kind = url.searchParams.get("kind");
    const path = kind === "personal" ? "/history/dungeon-reward" : kind === "shared" ? "/history/dungeon-shared-reward" : null;
    const ocid = url.searchParams.get("ocid");
    const date = url.searchParams.get("date");
    const cursor = url.searchParams.get("cursor");
    if (!path || !ocid || (!date && !cursor) || (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))) {
      return jsonRes({ error: { message: "잘못된 요청이에요." } }, 400);
    }
    const params = { ocid, count: "1000" };
    if (cursor) params.cursor = cursor; else params.date = date;
    return callNexon(path, params);
  }

  if (url.pathname === "/api/dungeon/price") {
    const item = url.searchParams.get("item");
    if (!item) return jsonRes({ price: 0 });
    return jsonRes({ price: await fetchPrice(item, userKey) });
  }

  return jsonRes({ error: { message: "Not found" } }, 404);
}

    return new Response(PAGE, { headers: { "content-type": "text/html;charset=UTF-8" } });
  },
};
