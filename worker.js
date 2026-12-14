// =========================================================
// 마비노기 물교 & 경매장 계산기 - Cloudflare Workers
// API 키는 wrangler secret put NEXON_API_KEY 로 설정
// =========================================================

// ── 데이터 정의 ────────────────────────────────────────────
const SHOPPING_LIST = {
  "탈틴 농장 블랙베리 주스": 3,
  "탈틴 농장 꽃무늬 원피스": 3,
  "탈틴 농장 강력 접착제": 3,
  "탈틴 농장 강화 섬유": 2,
  "탈틴 농장 황혼의 류트": 2,
  "월광 여울 이삭빵 박스": 4,
  "산딸기 크림 소스 박스": 2,
  "적철판": 2,
};

const CATEGORIES = {
  "기본 생산품": [
    "탈틴 농장 일반 블랙베리","탈틴 농장 고급 블랙베리","탈틴 농장 최고급 블랙베리",
    "탈틴 농장 일반 오크라","탈틴 농장 고급 오크라","탈틴 농장 최고급 오크라",
    "탈틴 농장 일반 재스민","탈틴 농장 고급 재스민","탈틴 농장 최고급 재스민",
    "탈틴 농장 일반 붉은 배","탈틴 농장 고급 붉은 배","탈틴 농장 최고급 붉은 배",
    "탈틴 농장 일반 고무","탈틴 농장 고급 고무","탈틴 농장 최고급 고무",
    "탈틴 농장 일반 마법 거미줄","탈틴 농장 고급 마법 거미줄","탈틴 농장 최고급 마법 거미줄",
    "탈틴 농장 일반 석영","탈틴 농장 고급 석영","탈틴 농장 최고급 석영",
  ],
  "풍요로운 마법의 솥": [
    "탈틴 농장 블랙베리 주스","탈틴 농장 달콤 케이크","탈틴 농장 붉은 배 잼",
    "탈틴 농장 별무늬 샐러드","탈틴 농장 재스민 향수",
  ],
  "부드러운 마법의 솥": [
    "탈틴 농장 자색 원단","탈틴 농장 꽃무늬 원피스","탈틴 농장 방수 원단",
    "탈틴 농장 강화 섬유","탈틴 농장 이브닝 드레스",
  ],
  "반짝이는 마법의 솥": [
    "탈틴 농장 레드문 귀걸이","탈틴 농장 퓨어 블러썸 머리핀","탈틴 농장 석영 파우더",
    "탈틴 농장 미드나잇 펄 페인트","탈틴 농장 장식용 크리스탈 검",
  ],
  "섬세한 마법의 솥": [
    "탈틴 농장 강력 접착제","탈틴 농장 천연 고무","탈틴 농장 누름꽃 공예 함",
    "탈틴 농장 황혼의 류트","탈틴 농장 새벽의 활",
  ],
};

const DELIVERY_QUESTS = [
  { name:"던바튼 학교 선생님의 주문",   limit:10, materials:{"탈틴 농장 일반 블랙베리":7,"탈틴 농장 일반 재스민":5}, upgOnly:true },
  { name:"드래곤 유적 고고학자의 주문", limit:10, materials:{"탈틴 농장 일반 오크라":4,"탈틴 농장 일반 마법 거미줄":2}, upgOnly:true },
  { name:"반호르 대장장이의 주문",      limit:10, materials:{"탈틴 농장 일반 붉은 배":2,"탈틴 농장 일반 석영":2}, upgOnly:true },
  { name:"티르 코네일 주민의 주문",     limit:10, materials:{"탈틴 농장 일반 고무":3,"탈틴 농장 일반 블랙베리":6}, upgOnly:true },
  { name:"탈틴 화가의 주문",            limit:3, materials:{"탈틴 농장 블랙베리 주스":2,"탈틴 농장 레드문 귀걸이":2}, keyOnly:true },
  { name:"코리브 계곡 여행 가이드의 주문", limit:3, materials:{"탈틴 농장 자색 원단":2,"탈틴 농장 강력 접착제":2}, keyOnly:true },
  { name:"블랙베리 집중 주문",          limit:10, materials:{"탈틴 농장 일반 블랙베리":18}, upgOnly:true },
  { name:"오크라 집중 주문",            limit:9, materials:{"탈틴 농장 일반 오크라":12}, upgOnly:true },
  { name:"재스민 집중 주문",            limit:9, materials:{"탈틴 농장 일반 재스민":9}, upgOnly:true },
  { name:"붉은 배 집중 주문",           limit:7, materials:{"탈틴 농장 일반 붉은 배":6}, keyOnly:true },
  { name:"고무 집중 주문",              limit:7, materials:{"탈틴 농장 일반 고무":6}, keyOnly:true },
  { name:"마법 거미줄 집중 주문",       limit:7, materials:{"탈틴 농장 일반 마법 거미줄":3}, keyOnly:true },
  { name:"석영 집중 주문",              limit:7, materials:{"탈틴 농장 일반 석영":3}, keyOnly:true },
  { name:"두갈드 아일 목수의 주문",      limit:7, materials:{"탈틴 농장 일반 블랙베리":1,"탈틴 농장 자색 원단":2,"탈틴 농장 붉은 배 잼":2} },
  { name:"슬리아브 퀼린 광부의 주문",    limit:7, materials:{"탈틴 농장 일반 오크라":1,"탈틴 농장 강력 접착제":1,"탈틴 농장 방수 원단":2} },
  { name:"레자르 양조장 관리인의 주문",  limit:7, materials:{"탈틴 농장 일반 재스민":2,"탈틴 농장 레드문 귀걸이":2,"탈틴 농장 달콤 케이크":1} },
  { name:"탈틴 괴짜 연금술사의 주문",   limit:7, materials:{"탈틴 농장 일반 붉은 배":1,"탈틴 농장 블랙베리 주스":1,"탈틴 농장 석영 파우더":2} },
  { name:"케안 항구 선원의 주문",        limit:7, materials:{"탈틴 농장 일반 고무":2,"탈틴 농장 천연 고무":1,"탈틴 농장 별무늬 샐러드":1} },
  { name:"센마이 상점가 점원의 주문",    limit:7, materials:{"탈틴 농장 일반 마법 거미줄":2,"탈틴 농장 꽃무늬 원피스":1,"탈틴 농장 누름꽃 공예 함":1} },
  { name:"반호르 시계 장인의 주문",      limit:7, materials:{"탈틴 농장 일반 석영":1,"탈틴 농장 퓨어 블러썸 머리핀":1,"탈틴 농장 강화 섬유":1} },
  { name:"이멘 마하 인테리어 전문가의 주문", limit:5, materials:{"탈틴 농장 자색 원단":1,"탈틴 농장 미드나잇 펄 페인트":2,"탈틴 농장 방수 원단":1}, rewardRange:[1,2] },
  { name:"음유시인 캠프 방랑자의 주문",  limit:5, materials:{"탈틴 농장 퓨어 블러썸 머리핀":2,"탈틴 농장 황혼의 류트":1,"탈틴 농장 석영 파우더":1}, rewardRange:[1,2] },
  { name:"던바튼 주민의 주문",           limit:5, materials:{"탈틴 농장 레드문 귀걸이":1,"탈틴 농장 새벽의 활":1,"탈틴 농장 누름꽃 공예 함":1}, rewardRange:[1,2] },
  { name:"오스나 사일 산지기의 주문",    limit:5, materials:{"탈틴 농장 달콤 케이크":1,"탈틴 농장 이브닝 드레스":2,"탈틴 농장 붉은 배 잼":2}, rewardRange:[1,2] },
  { name:"티르코네일 보부상의 주문",     limit:5, materials:{"탈틴 농장 강력 접착제":2,"탈틴 농장 장식용 크리스탈 검":1,"탈틴 농장 천연 고무":2}, rewardRange:[1,2] },
  { name:"카브 항구 의상 디자이너의 주문", limit:5, materials:{"탈틴 농장 블랙베리 주스":2,"탈틴 농장 재스민 향수":1,"탈틴 농장 꽃무늬 원피스":1}, rewardRange:[1,2] },
  { name:"케안 항구 무역 사무원의 주문", limit:5, materials:{"탈틴 농장 별무늬 샐러드":2,"탈틴 농장 새벽의 활":2,"탈틴 농장 이브닝 드레스":2}, rewardRange:[1,3] },
  { name:"아브네아 상점가 점원의 주문",  limit:5, materials:{"탈틴 농장 강화 섬유":2,"탈틴 농장 장식용 크리스탈 검":2,"탈틴 농장 황혼의 류트":2}, rewardRange:[1,3] },
  { name:"타라 '큰손'의 주문",           limit:5, materials:{"탈틴 농장 이브닝 드레스":2,"탈틴 농장 미드나잇 펄 페인트":2,"탈틴 농장 재스민 향수":2}, rewardRange:[1,3] },
  { name:"라흐 왕성 시종의 주문",        limit:5, materials:{"탈틴 농장 재스민 향수":2,"탈틴 농장 장식용 크리스탈 검":2,"탈틴 농장 새벽의 활":2}, rewardRange:[1,3] },
];

const UPGRADE_ITEMS = { "벽돌":10000, "철판":20000, "도료":30000, "유리":40000 };
const KEY_VALUE = 25000;

const SPECIAL_ITEMS = [
  "노랑망태버섯","설련화","브리움 우유","카넬리안","여울 이삭",
  "아벤츄린","밀키쿼츠","남동석","악마의 손가락","산딸기",
  "적철석","신비한 깃털","루멘 플랜트","힐웬 광정","실리엔 응축핵",
  "월광 당근","백연석","마력 심재핵","빛나는 양털"
];

// SHOPPING_LIST 품목 중 CATEGORIES/SPECIAL_ITEMS에 없는 것들 (cron에서 별도로 시세 추적)
const SHOPPING_EXTRA_ITEMS = ["월광 여울 이삭빵 박스", "산딸기 크림 소스 박스", "적철판"];

// ── API 헬퍼 ───────────────────────────────────────────────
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

async function fetchAutoPrices(apiKey, kv, db) {
  let price_map = {};
  let last_sold_map = {};

  // KV 캐시 확인 (TTL 5분) — 현재가만
  if (kv) {
    try {
      const cached = await kv.get("all_prices");
      if (cached) price_map = JSON.parse(cached);
    } catch {}
  }

  // KV 캐시 없을 때만 API 직접 조회
  if (Object.keys(price_map).length === 0) {
    const autoItems = new Set();
    for (const items of Object.values(CATEGORIES)) items.forEach(i => autoItems.add(i));
    for (const q of DELIVERY_QUESTS) Object.keys(q.materials).forEach(i => autoItems.add(i));
    Object.keys(SHOPPING_LIST).forEach(i => { if (!SPECIAL_ITEMS.includes(i)) autoItems.add(i); });

    const items = [...autoItems];
    const chunkSize = 5;
    for (let i = 0; i < items.length; i += chunkSize) {
      const chunk = items.slice(i, i + chunkSize);
      const results = await Promise.all(chunk.map(async item => [item, await fetchPrice(item, apiKey)]));
      results.forEach(([item, price]) => { if (price > 0 || !price_map[item]) price_map[item] = price; });
    }

    // KV에 5분 TTL로 저장
    if (kv) {
      try { await kv.put("all_prices", JSON.stringify(price_map), { expirationTtl: 180 }); } catch {}
    }
  }

  // last_sold는 KV 없이 매번 D1에서 직접 읽기 (60행이라 부하 없음)
  if (db) {
    try {
      const rows = await db.prepare("SELECT item_name, price FROM last_sold").all();
      rows.results.forEach(r => { last_sold_map[r.item_name] = r.price; });
    } catch {}
  }

  return { prices: price_map, lastSold: last_sold_map };
}

async function refreshSpecialPrices(apiKey, kv) {
  let price_map = {};
  if (kv) {
    try {
      const cached = await kv.get("all_prices");
      if (cached) price_map = JSON.parse(cached);
    } catch {}
  }

  const chunkSize = 5;
  for (let i = 0; i < SPECIAL_ITEMS.length; i += chunkSize) {
    const chunk = SPECIAL_ITEMS.slice(i, i + chunkSize);
    const results = await Promise.all(chunk.map(async item => [item, await fetchPrice(item, apiKey)]));
    results.forEach(([item, price]) => { if (price > 0 || !price_map[item]) price_map[item] = price; });
  }

  if (kv) {
    try { await kv.put("all_prices", JSON.stringify(price_map)); } catch {}
  }
  return price_map;
}

// ── 유틸 ───────────────────────────────────────────────────
async function fetchLastSold(itemName, apiKey) {
  const url = `https://open.api.nexon.com/mabinogi/v1/auction/history?item_name=${encodeURIComponent(itemName)}`;
  try {
    const res = await fetch(url, { headers: { "x-nxopen-api-key": apiKey, "accept": "application/json" } });
    if (!res.ok) return 0;
    const data = await res.json();
    const history = data.auction_history || [];
    if (!history.length) return 0;
    // 가장 최근 거래 낙찰가 반환
    return history[0].auction_price_per_unit || 0;
  } catch { return 0; }
}
const fmt = n => Number(n).toLocaleString("ko-KR");

// ── HTML 빌더 ──────────────────────────────────────────────
function buildPage(prices, lastSold, fetchedAt) {
  const questCards = DELIVERY_QUESTS.map(q => {
    const cost = Object.entries(q.materials).reduce((s,[k,v]) => s + (prices[k]||0)*v, 0);
    const missing = Object.keys(q.materials).filter(k => !prices[k]);
    const range = q.rewardRange || [1,1];
    const isFixed = range[0] === range[1];
    const keyOnly = !!q.keyOnly;   // 열쇠만 보상
    const upgOnly = !!q.upgOnly;   // 업그레이드 템만 보상

    let rangeLabel = "";
    if (keyOnly) rangeLabel = "열쇠 1개 고정";
    else if (upgOnly) rangeLabel = "업그레이드 템 1개";
    else if (isFixed) rangeLabel = "열쇠·업템 각 1개 고정";
    else rangeLabel = `열쇠 ${range[0]} ~ ${range[1]}개 / 업템 ${range[0]} ~ ${range[1]}개`;

    const missingHtml = missing.length ? `<div class="warn">⚠️ 매물없음: ${missing.map(m=>m.replace("탈틴 농장 ","")).join(", ")}</div>` : "";

    const safeId = q.name.replace(/[^a-zA-Z0-9가-힣]/g, "_");
    const countOpts = (namePrefix) => Array.from({ length: range[1] - range[0] + 1 }, (_, i) => range[0] + i)
      .map(n => `<label class="rbtn"><input type="radio" name="${namePrefix}_${safeId}" value="${n}" ${n===range[0]?"checked":""}> ${n}개</label>`).join("");

    // 열쇠 섹션 — 범위가 고정(1개 등)이면 뱃지, 범위가 있으면(예: 1~2개) 선택 가능
    const keyCountHtml = (keyOnly || isFixed) ? `<span class="fixed-badge">1개 고정</span>` : countOpts("key");
    const keySection = keyOnly || (!upgOnly)
      ? `<div class="sim-col">
          <div class="sim-label">🗝️ 열쇠 개수</div>
          <div class="rbtn-group">${keyCountHtml}</div>
        </div>`
      : "";

    // 업그레이드 템 섹션
    const upgTypeOpts = Object.entries(UPGRADE_ITEMS)
      .map(([k,v]) => `<label class="rbtn"><input type="radio" name="upg_type_${safeId}" value="${v}" ${k==="벽돌"?"checked":""}> ${k}(${v/10000}만G)</label>`).join("");
    const upgCountHtml = (upgOnly || isFixed) ? `<span class="fixed-badge">1개 고정</span>` : countOpts("upg_cnt");
    const upgSection = upgOnly || (!keyOnly)
      ? `<div class="sim-col wide">
          <div class="sim-label">🧱 업그레이드 템 종류</div>
          <div class="rbtn-group">${upgTypeOpts}</div>
          <div class="sim-label" style="margin-top:8px">🔢 업그레이드 템 개수</div>
          <div class="rbtn-group">${upgCountHtml}</div>
        </div>`
      : "";

    return `
<div class="quest-card">
  <div class="quest-header">
    <div class="quest-name">
      <strong>${q.name}</strong>
      <div class="mat-tags" style="margin-top:5px;">${Object.entries(q.materials).map(([k,v]) => `<span class="mat-tag">${k.replace("탈틴 농장 ","")} <b>${v}개</b></span>`).join("")}</div>
      ${missingHtml}
    </div>
    <div class="quest-meta"><span class="meta-label">납품 횟수</span><strong>${q.limit}회</strong></div>
    <div class="quest-meta"><span class="meta-label">1회 재료비</span><strong>${fmt(cost)} G</strong></div>
    <div class="quest-meta"><span class="meta-label">보상 범위</span><strong>${rangeLabel}</strong></div>
  </div>
  <details class="sim-details">
    <summary>🎲 보상 시뮬레이터</summary>
    <div class="sim-body" id="sim_${safeId}" data-cost="${cost}" data-key-only="${keyOnly}" data-upg-only="${upgOnly}">
      ${keySection}
      ${upgSection}
      <div class="sim-col result-col" id="result_${safeId}">
        <div class="sim-label">📊 결과</div>
        <div>재료비 <strong>${fmt(cost)} G</strong></div>
        <div id="reward_${safeId}">보상 합계 <strong>—</strong></div>
        <div id="profit_${safeId}" class="profit-big">—</div>
      </div>
    </div>
  </details>
</div>`;
  }).join("");

  const shoppingRows = Object.entries(SHOPPING_LIST).map(([name, cnt]) => {
    const p = prices[name] || 0;
    return `<tr><td>${name}</td><td class="num">${p ? fmt(p)+" G" : "매물없음"}</td><td class="num">${cnt}개</td><td class="num">${fmt(p*cnt)} G</td></tr>`;
  }).join("");
  const shoppingTotal = Object.entries(SHOPPING_LIST).reduce((s,[k,v]) => s+(prices[k]||0)*v, 0);

  const IMG_BASE = "https://raw.githubusercontent.com/RedMacaron/Mabi-NewCalculator/main/images/";
  const itemImg = (name) => {
    const encoded = encodeURIComponent(name + ".png");
    return `<img src="${IMG_BASE}${encoded}" onerror="this.style.display='none'" style="width:28px;height:28px;object-fit:contain;margin-right:8px;vertical-align:middle;">`;
  };

  const farmBasic = CATEGORIES["기본 생산품"].map(item => {
    const p = prices[item] || 0;
    const ls = lastSold[item] || 0;
    const lsHtml = ls ? `<span style="font-size:11px;color:#aaa;margin-left:6px;">| 거래 ${fmt(ls)}G</span>` : "";
    return `<div class="item-row">${itemImg(item)}<span>${item.replace("탈틴 농장 ","")}</span><div class="item-price"><strong>${fmt(p)} G</strong>${lsHtml}</div></div>`;
  }).join("");

  const makeCatHtml = (catName) => CATEGORIES[catName].map(item => {
    const p = prices[item] || 0;
    const ls = lastSold[item] || 0;
    const lsHtml = ls ? `<span style="font-size:11px;color:#aaa;margin-left:6px;">| 거래 ${fmt(ls)}G</span>` : "";
    return `<div class="item-row">${itemImg(item)}<span>${item.replace("탈틴 농장 ","")}</span><div class="item-price"><strong>${fmt(p)} G</strong>${lsHtml}</div></div>`;
  }).join("");

  const specialHtml = SPECIAL_ITEMS.map(item => {
    const p = prices[item] || 0;
    const ls = lastSold[item] || 0;
    const safeItemName = item.replace(/[^a-zA-Z0-9가-힣]/g, "_");
    const lsHtml = ls ? `<span style="font-size:11px;color:#aaa;margin-left:6px;">| 거래 ${fmt(ls)}G</span>` : "";
    return `<div class="item-row" id="spec_row_${safeItemName}">${itemImg(item)}<span>${item}</span><div class="item-price"><strong id="spec_price_${safeItemName}">${p ? fmt(p)+" G" : "매물없음"}</strong>${lsHtml}</div></div>`;
  }).join("");

  // 그래프용 체크박스 옵션 생성
  const farmCats = ["기본 생산품","풍요로운 마법의 솥","부드러운 마법의 솥","반짝이는 마법의 솥","섬세한 마법의 솥"];
  const farmGraphItems = farmCats.flatMap(c => CATEGORIES[c]);
  const graphFarmOpts = farmGraphItems.map(item =>
    `<label class="graph-chk"><input type="checkbox" name="graph_item" value="${item}"> ${item.replace("탈틴 농장 ","")}</label>`
  ).join("");
  const graphSpecialOpts = SPECIAL_ITEMS.map(item =>
    `<label class="graph-chk"><input type="checkbox" name="graph_item" value="${item}"> ${item}</label>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>💰 마비노기 물교 &amp; 경매장 계산기</title>
<style>
:root {
  --bg: #1a1c24; --card: #2d303d; --border: #4a4d5e;
  --text: #e0e0e0; --text2: #aaaaaa; --accent: #00ffc8;
  --red: #ff6b6b; --yellow: #ffd166;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--bg); color: var(--text); font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; font-size: 14px; line-height: 1.6; }
.container { max-width: 1200px; margin: 0 auto; padding: 20px 16px; }
h1 { font-size: 24px; color: #fff; margin-bottom: 24px; }
h2 { font-size: 18px; color: #fff; margin: 32px 0 12px; padding-bottom: 6px; border-bottom: 1px solid var(--border); }
h3 { font-size: 15px; color: var(--accent); margin: 16px 0 8px; }
.info-bar { display:flex; align-items:center; gap:12px; margin-bottom:12px; font-size:12px; color:var(--text2); flex-wrap:wrap; }
.refresh-btn { background: var(--card); border: 1px solid var(--border); color: var(--text); padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; }
.refresh-btn:hover { background: var(--border); }
hr { border: none; border-top: 1px solid var(--border); margin: 28px 0; }
.quest-card { background: var(--card); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 10px; overflow: hidden; }
.quest-header { display: grid; grid-template-columns: 3fr 1fr 1.5fr 1.5fr; gap: 12px; padding: 12px 16px; align-items: start; }
.quest-name strong { font-size: 14px; color: #fff; }
.warn { font-size: 11px; color: var(--red); margin-top: 2px; }
.meta-label { display: block; font-size: 11px; color: var(--text2); margin-bottom: 2px; }
.quest-meta strong { font-size: 14px; color: #fff; }
.sim-details summary { padding: 8px 16px; cursor: pointer; font-size: 13px; color: var(--accent); background: rgba(0,0,0,0.2); user-select: none; }
.sim-details summary:hover { background: rgba(0,0,0,0.3); }
.sim-body { display: flex; gap: 16px; padding: 14px 16px; flex-wrap: wrap; }
.sim-col { min-width: 120px; }
.sim-col.wide { flex: 1; min-width: 200px; }
.sim-col.result-col { min-width: 160px; background: rgba(0,0,0,0.2); border-radius: 6px; padding: 10px; }
.sim-label { font-size: 12px; color: var(--text2); margin-bottom: 6px; }
.rbtn-group { display: flex; flex-wrap: wrap; gap: 6px; }
.rbtn { display: inline-flex; align-items: center; gap: 4px; background: rgba(255,255,255,0.05); border: 1px solid var(--border); border-radius: 16px; padding: 4px 10px; cursor: pointer; font-size: 12px; }
.rbtn input { accent-color: var(--accent); }
.fixed-badge { font-size: 12px; color: var(--text2); padding: 4px 8px; }
.profit-big { font-size: 18px; font-weight: bold; margin-top: 8px; }
table { width: 100%; border-collapse: collapse; margin-top: 8px; }
th { background: #31333f; color: #fff; padding: 8px 12px; text-align: left; font-size: 13px; }
td { padding: 7px 12px; border-bottom: 1px solid var(--border); font-size: 13px; }
td.num { text-align: right; }
tr:hover td { background: rgba(255,255,255,0.03); }
.total-row { background: rgba(0,255,200,0.05); font-weight: bold; }
.item-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 12px; border-radius: 6px; background: rgba(150,150,150,0.08); margin-bottom: 4px; }
.item-row span { flex: 1; }
.item-row strong { color: #fff; white-space: nowrap; }
.item-price { display: flex; align-items: center; gap: 0; white-space: nowrap; }
.grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.cat-block { margin-bottom: 16px; }
.tab-btns { display: flex; gap: 8px; margin-bottom: 16px; }
.tab-btn { padding: 8px 18px; border: 1px solid var(--border); border-radius: 6px; background: var(--card); color: var(--text); cursor: pointer; font-size: 13px; }
.tab-btn.active { background: var(--accent); color: #000; border-color: var(--accent); font-weight: bold; }
.tab-content { display: none; }
.tab-content.active { display: block; }
.ref-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.ref-section h4 { color: var(--accent); margin-bottom: 8px; font-size: 14px; }
.ref-section p { color: var(--text2); font-size: 13px; margin-bottom: 2px; }
.ref-section strong { color: #fff; }
.btn-primary { background: var(--accent); color: #000; border: none; padding: 8px 18px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 13px; }
.btn-primary:hover { opacity: 0.85; }
.btn-secondary { background: var(--card); border: 1px solid var(--border); color: var(--text); padding: 8px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; }
.metric-box { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 12px 18px; display: inline-block; margin-right: 10px; margin-bottom: 8px; }
.metric-box .m-label { font-size: 11px; color: var(--text2); }
.metric-box .m-val { font-size: 22px; font-weight: bold; color: var(--accent); }
.quest-check-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.quest-check-card { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; }
.quest-check-card label { cursor: pointer; font-size: 14px; color: #fff; }
.mat-tags { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 4px; }
.mat-tag { background: rgba(150,150,150,0.1); border: 1px solid rgba(150,150,150,0.2); border-radius: 12px; padding: 3px 10px; font-size: 12px; color: #aaa; }
.multiplier-row { display: flex; align-items: center; gap: 10px; margin: 12px 0; }
.multiplier-row label { font-size: 13px; }
.multiplier-row input { width: 80px; background: #3f404d; border: 1px solid var(--border); color: #fff; padding: 6px 10px; border-radius: 6px; font-size: 13px; }
.graph-chk { display:inline-flex; align-items:center; gap:4px; background:rgba(255,255,255,0.05); border:1px solid var(--border); border-radius:12px; padding:3px 10px; cursor:pointer; font-size:12px; white-space:nowrap; }
.graph-chk input { accent-color:var(--accent); }
.graph-chk:has(input:checked) { background:rgba(0,255,200,0.12); border-color:var(--accent); color:var(--accent); }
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
  .quest-header { grid-template-columns: 1fr 1fr; }
  .ref-grid, .quest-check-grid { grid-template-columns: 1fr; }
  .grid-3, .grid-4 { grid-template-columns: 1fr 1fr; }
  .grid-2 { grid-template-columns: 1fr; }
}
</style>
</head>
<body>
<div class="container">
<h1>💰 마비노기 물교 &amp; 경매장 계산기</h1>

<!-- 던전 수익 조회 -->
<h2>⚔️ 던전 수익 조회</h2>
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

<!-- 섹션 0: 납품 손익 분석 -->
<h2>🏆 납품 퀘스트 손익 분석</h2>
<div class="info-bar">
  <button class="refresh-btn" onclick="location.reload()">🔄 탈농템 새로고침</button>
  <span>조회: ${fetchedAt} | 열쇠 25,000G / 업템: 벽돌 1만·철판 2만·도료 3만·유리 4만</span>
</div>
${questCards}

<hr>

<!-- 섹션 1: 6티어 재료 -->
<h2>📅 이번 주 물교 6티어 재료</h2>
<table>
  <thead><tr><th>아이템</th><th class="num">최저가</th><th class="num">수량</th><th class="num">합계</th></tr></thead>
  <tbody>
    ${shoppingRows}
    <tr class="total-row"><td colspan="3">총 합계</td><td class="num">${fmt(shoppingTotal)} G</td></tr>
  </tbody>
</table>

<hr>

<!-- 섹션 3: 물물교환 참고표 -->
<h2>📚 물물교환 재료 참고표</h2>
<p style="color:var(--text2);font-size:13px;margin-bottom:12px;">
  💡 6티어는 본인 특화는 자급, 나머지는 경매장 구매 추천!<br>
  그랜마 상인 + 윌리엄or교역파트너 부유선(6티어탈농만루트) + 임프의 고급 보증서(필수!) → 탈틴 or 티르코네일 판매
</p>
<div class="tab-btns">
  <button class="tab-btn active" onclick="switchTab('tab2',this)">🛠️ 6티어 탈농만 루트</button>
  <button class="tab-btn" onclick="switchTab('tab1',this)">📚 기존 표준 루트</button>
</div>
<div id="tab2" class="tab-content active">
  <div class="ref-grid">
    <div class="ref-section">
      <h4>🧪 포션 &amp; 목공</h4>
      <p>생명력 500 포션 <strong>14개</strong></p><p>정령의 리큐르 <strong>7개</strong></p>
      <p>최고급 나무장작 <strong>9개</strong></p><p>특급 나무장작 <strong>9개</strong></p><p>중급 나무장작 <strong>35개</strong></p>
      <p>건초더미 <strong>9개</strong></p><p>독묻은 와이번 볼트 <strong>9개</strong></p>
      <br><p style="color:var(--accent);font-size:12px;">🛒 윌리엄or교역파트너 + 부유선 (페라→칼리다→오아시스→카루)</p>
      <table style="margin-top:6px;font-size:12px;">
        <tr><th>교역소</th><th>4T</th><th>5T</th><th>6T</th></tr>
        <tr><td>페라</td><td>7개</td><td>3개</td><td>-</td></tr>
        <tr><td>칼리다</td><td>7개</td><td>3개</td><td>-</td></tr>
        <tr><td>오아시스</td><td>7개</td><td>3개</td><td>2개</td></tr>
        <tr><td>카루</td><td>7개</td><td>3개</td><td>3개</td></tr>
      </table>
    </div>
    <div class="ref-section">
      <h4>🧵 방직 &amp; 공학</h4>
      <p>고급 옷감 <strong>28개</strong></p><p>최고급 옷감 <strong>35개</strong></p>
      <p>튼튼한 고리 <strong>3개</strong></p><p>고급 실크 <strong>28개</strong></p><p>고급 가죽 끈 <strong>35개</strong></p>
      <p>마력이 깃든 나무장작 <strong>15개</strong></p><p>뮤턴트 <strong>3개</strong></p>
      <p>에너지 증폭 장치 <strong>6개</strong></p><p>스핀 기어 <strong>7개</strong></p><p>에메랄드 퓨즈 <strong>7개</strong></p>
    </div>
    <div class="ref-section">
      <h4>💎 제련 &amp; 기타</h4>
      <p>은판 <strong>14개</strong></p><p>미스릴 대못 <strong>9개</strong></p>
      <p>빤짝이 종이 <strong>35개</strong></p><p>마법의 깃털펜 <strong>15개</strong></p>
      <p>조화의 코스모스 퍼퓸 <strong>6개</strong></p><p>펫 놀이세트 <strong>3개</strong></p><p>인조 잔디 <strong>7개</strong></p>
      <br><p style="color:var(--accent);font-size:12px;">[희귀 재료]</p>
      <p>탈틴 농장 블랙베리 주스 <strong>3개</strong></p><p>탈틴 농장 꽃무늬 원피스 <strong>3개</strong></p>
      <p>탈틴 농장 강력 접착제 <strong>3개</strong></p><p>탈틴 농장 강화 섬유 <strong>2개</strong></p>
      <p>탈틴 농장 황혼의 류트 <strong>2개</strong></p>
    </div>
  </div>
</div>
<div id="tab1" class="tab-content">
  <div class="ref-grid">
    <div class="ref-section">
      <h4>🧪 포션 &amp; 목공</h4>
      <p>생명력 500 포션 <strong>14개</strong></p><p>정령의 리큐르 <strong>7개</strong></p>
      <p>최고급 나무장작 <strong>9개</strong></p><p>특급 나무장작 <strong>9개</strong></p><p>중급 나무장작 <strong>35개</strong></p>
      <p>건초더미 <strong>9개</strong></p><p>독묻은 와이번 볼트 <strong>9개</strong></p>
      <br><p style="color:var(--accent);font-size:12px;">🛒 구매순서: 페라→칼리다→오아시스→카루</p>
      <table style="margin-top:6px;font-size:12px;">
        <tr><th>교역소</th><th>4T</th><th>5T</th><th>6T</th></tr>
        <tr><td>페라</td><td>7개</td><td>3개</td><td>2개</td></tr>
        <tr><td>칼리다</td><td>-</td><td>3개</td><td>2개</td></tr>
        <tr><td>오아시스</td><td>7개</td><td>3개</td><td>2개</td></tr>
        <tr><td>카루</td><td>7개</td><td>3개</td><td>3개</td></tr>
      </table>
    </div>
    <div class="ref-section">
      <h4>🧵 방직 &amp; 공학</h4>
      <p>고급 옷감 <strong>28개</strong></p><p>최고급 옷감 <strong>35개</strong></p>
      <p>튼튼한 고리 <strong>3개</strong></p><p>고급 실크 <strong>28개</strong></p>
      <p>마력이 깃든 나무장작 <strong>15개</strong></p><p>뮤턴트 <strong>3개</strong></p>
      <p>에너지 증폭 장치 <strong>6개</strong></p><p>스핀 기어 <strong>7개</strong></p>
    </div>
    <div class="ref-section">
      <h4>💎 제련 &amp; 기타</h4>
      <p>은판 <strong>14개</strong></p><p>미스릴 대못 <strong>9개</strong></p>
      <p>빤짝이 종이 <strong>35개</strong></p><p>마법의 깃털펜 <strong>15개</strong></p>
      <p>조화의 코스모스 퍼퓸 <strong>6개</strong></p><p>펫 놀이세트 <strong>3개</strong></p>
      <br><p style="color:var(--accent);font-size:12px;">[희귀 재료]</p>
      <p>탈틴 농장 블랙베리 주스 <strong>3개</strong></p><p>탈틴 농장 꽃무늬 원피스 <strong>3개</strong></p>
      <p>탈틴 농장 강력 접착제 <strong>3개</strong></p><p>탈틴 농장 강화 섬유 <strong>2개</strong></p>
      <p>탈틴 농장 황혼의 류트 <strong>2개</strong></p>
      <p>월광 여울 이삭빵 박스 <strong>4개</strong></p><p>산딸기 크림 소스 박스 <strong>2개</strong></p>
      <p>적철판 <strong>2개</strong></p>
    </div>
  </div>
</div>

<hr>

<!-- 섹션 5: 탈농 시세 -->
<h2>📈 탈틴 농장 실시간 시세</h2>
<div class="info-bar"><span>경매장 최저가 기준 | 조회: ${fetchedAt}</span></div>
<h3>기본 생산품</h3>
<div class="grid-3">${farmBasic}</div>
<div class="grid-2" style="margin-top:16px;">
  <div>
    <div class="cat-block"><h3>풍요로운 마법의 솥</h3>${makeCatHtml("풍요로운 마법의 솥")}</div>
    <div class="cat-block"><h3>반짝이는 마법의 솥</h3>${makeCatHtml("반짝이는 마법의 솥")}</div>
  </div>
  <div>
    <div class="cat-block"><h3>부드러운 마법의 솥</h3>${makeCatHtml("부드러운 마법의 솥")}</div>
    <div class="cat-block"><h3>섬세한 마법의 솥</h3>${makeCatHtml("섬세한 마법의 솥")}</div>
  </div>
</div>

<hr>

<!-- 섹션 6: 특화 채집 -->
<h2>💎 특화 채집 실시간 시세</h2>
<div class="grid-4">${specialHtml}</div>

<hr>

<!-- 섹션 7: 납품 퀘스트 계산기 -->
<h2>📦 생활 협회 납품 퀘스트 계산기</h2>
<p style="color:var(--text2);font-size:13px;margin-bottom:10px;">진행하려는 퀘스트를 체크하고 견적을 확인하세요.</p>
<div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center;">
  <button class="btn-primary" onclick="checkAll(true)">전체 선택</button>
  <button class="btn-secondary" onclick="checkAll(false)">전체 해제</button>
  <label class="rbtn"><input type="checkbox" id="chk-no-raw" onchange="checkAllExceptRaw(this.checked)"> 탈틴 농장 원자재 납품 빼고 전체 선택</label>
</div>
<div class="quest-check-grid" id="quest-check-grid"></div>
<div class="multiplier-row">
  <label>계산 배수:</label>
  <input type="number" id="multiplier" value="1" min="1">
</div>
<button class="btn-primary" onclick="calcQuests()">🚀 견적 확인하기</button>
<div id="quest-result" style="margin-top:14px;"></div>

<hr>

<!-- 섹션 8: 시세 변동 그래프 -->
<h2>📊 시세 변동 추이</h2>
<p style="color:var(--text2);font-size:13px;margin-bottom:12px;">1분마다 수집 | 최대 14일치 조회 가능 (데이터는 배포 후 1분부터 쌓임)</p>
<div style="display:flex;gap:10px;margin-bottom:10px;align-items:center;flex-wrap:wrap;">
  <select id="graph-hours">
    <option value="3">최근 3시간</option>
    <option value="6">최근 6시간</option>
    <option value="24" selected>최근 24시간</option>
    <option value="72">최근 3일</option>
    <option value="168">최근 7일</option>
    <option value="336">최근 14일</option>
  </select>
  <button class="btn-primary" onclick="loadGraph()">📈 조회</button>
  <button class="btn-secondary" onclick="graphCheckAll(true)">전체 선택</button>
  <button class="btn-secondary" onclick="graphCheckAll(false)">전체 해제</button>
</div>
<div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px;">
  <div>
    <div style="font-size:12px;color:var(--accent);margin-bottom:6px;">🌾 탈틴 농장 (가공품)</div>
    <div class="graph-check-group" id="graph-checks-farm" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;max-width:600px;">${graphFarmOpts}</div>
  </div>
  <div>
    <div style="font-size:12px;color:var(--accent);margin-bottom:6px;">💎 특화 채집</div>
    <div class="graph-check-group" id="graph-checks-special" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">${graphSpecialOpts}</div>
  </div>
</div>
<div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:16px;">
  <canvas id="priceChart" height="80"></canvas>
  <p id="graph-empty" style="text-align:center;color:var(--text2);padding:20px;display:none;">데이터가 없습니다. 아이템을 선택하고 조회해보세요.</p>
</div>

<hr>
<p style="color:var(--text2);font-size:12px;text-align:center;">Data based on NEXON Open API</p>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
<script>
const PRICES = ${JSON.stringify(prices)};
const QUESTS = ${JSON.stringify(DELIVERY_QUESTS)};
const UPGRADE_ITEMS = ${JSON.stringify(UPGRADE_ITEMS)};
const KEY_VALUE = ${KEY_VALUE};
const fmt = n => Number(n).toLocaleString("ko-KR");

// ── 탭 전환 ──
function switchTab(id, btn) {
  document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  btn.classList.add("active");
}

// ── 보상 시뮬레이터 ──
document.addEventListener("change", function(e) {
  if (!e.target.matches("input[type=radio]")) return;
  const simBody = e.target.closest(".sim-body");
  if (simBody) updateSim(simBody);
});
function updateSim(simBody) {
  const cost = parseInt(simBody.dataset.cost) || 0;
  const keyOnly = simBody.dataset.keyOnly === "true";
  const upgOnly = simBody.dataset.upgOnly === "true";

  let reward = 0;
  if (keyOnly) {
    reward = KEY_VALUE;
  } else if (upgOnly) {
    const upgTypeVal = parseInt(simBody.querySelector('input[name^="upg_type_"]:checked')?.value || 10000);
    reward = upgTypeVal;
  } else {
    const keyVal = parseInt(simBody.querySelector('input[name^="key_"]:checked')?.value || 1);
    const upgTypeVal = parseInt(simBody.querySelector('input[name^="upg_type_"]:checked')?.value || 10000);
    const upgCntVal = parseInt(simBody.querySelector('input[name^="upg_cnt_"]:checked')?.value || 1);
    reward = KEY_VALUE * keyVal + upgTypeVal * upgCntVal;
  }

  const profit = reward - cost;
  const color = profit > 0 ? "#00ffc8" : profit < 0 ? "#ff6b6b" : "#ffd166";
  const label = profit > 0 ? "🟢 +" + fmt(profit) + " G" : profit < 0 ? "🔴 " + fmt(profit) + " G" : "⚪ 0 G";
  const rewardEl = simBody.querySelector('[id^="reward_"]');
  const profitEl = simBody.querySelector('[id^="profit_"]');
  if (rewardEl) rewardEl.innerHTML = "보상 합계 <strong>" + fmt(reward) + " G</strong>";
  if (profitEl) { profitEl.textContent = label; profitEl.style.color = color; }
}
document.querySelectorAll(".sim-body").forEach(updateSim);

// ── 납품 퀘스트 계산기 ──
function safeId(name) { return name.replace(/[^a-zA-Z0-9가-힣]/g, "_"); }
function buildQuestChecks() {
  const grid = document.getElementById("quest-check-grid");
  grid.innerHTML = QUESTS.map(q => {
    const tags = Object.entries(q.materials).map(([k,v]) =>
      \`<span class="mat-tag">\${k.replace("탈틴 농장 ","")} \${v}개</span>\`).join("");
    return \`<div class="quest-check-card">
      <label><input type="checkbox" id="chk_\${safeId(q.name)}" checked> \${q.name} (납품 \${q.limit}회)</label>
      <div class="mat-tags">\${tags}</div></div>\`;
  }).join("");
}
function checkAll(val) {
  QUESTS.forEach(q => { const el = document.getElementById("chk_"+safeId(q.name)); if(el) el.checked = val; });
  document.getElementById("chk-no-raw").checked = false;
}
const RAW_MATERIAL_QUESTS = [
  "던바튼 학교 선생님의 주문", "드래곤 유적 고고학자의 주문", "반호르 대장장이의 주문", "티르 코네일 주민의 주문",
  "탈틴 화가의 주문", "코리브 계곡 여행 가이드의 주문", "블랙베리 집중 주문", "오크라 집중 주문", "재스민 집중 주문",
  "붉은 배 집중 주문", "고무 집중 주문", "마법 거미줄 집중 주문", "석영 집중 주문",
];
function checkAllExceptRaw(on) {
  QUESTS.forEach(q => {
    const el = document.getElementById("chk_"+safeId(q.name));
    if (el) el.checked = on && !RAW_MATERIAL_QUESTS.includes(q.name);
  });
}
async function calcQuests() {
  const multiplier = parseInt(document.getElementById("multiplier").value) || 1;
  const selected = QUESTS.filter(q => document.getElementById("chk_"+safeId(q.name))?.checked);
  if (!selected.length) { alert("퀘스트를 선택해주세요!"); return; }
  const agg = {};
  selected.forEach(q => Object.entries(q.materials).forEach(([mat, cnt]) => { agg[mat] = (agg[mat]||0) + cnt * q.limit * multiplier; }));
  const res = document.getElementById("quest-result");
  res.innerHTML = "<p style='color:var(--text2)'>조회 중...</p>";
  const rows = await Promise.all(Object.entries(agg).map(async ([name, cnt]) => {
    const p = PRICES[name] || await fetchPriceClient(name);
    return { name, cnt, price: p };
  }));
  const total = rows.reduce((s,r) => s + r.price * r.cnt, 0);
  res.innerHTML = \`<div class="metric-box"><div class="m-label">총 예상 구매 비용</div><div class="m-val">\${fmt(total)} G</div></div>
    <table><thead><tr><th>재료명</th><th class="num">최저가</th><th class="num">필요 수량</th><th class="num">합계</th></tr></thead>
    <tbody>\${rows.map(r => \`<tr><td>\${r.name}</td><td class="num">\${r.price?fmt(r.price)+" G":"매물없음"}</td><td class="num">\${r.cnt}개</td><td class="num">\${fmt(r.price*r.cnt)} G</td></tr>\`).join("")}</tbody></table>\`;
}

// ── 그래프 ──
const CHART_COLORS = [
  "#00ffc8","#ff6b6b","#ffd166","#74b9ff","#a29bfe",
  "#fd79a8","#55efc4","#fdcb6e","#e17055","#81ecec",
  "#6c5ce7","#fab1a0","#00cec9","#ff7675","#dfe6e9"
];
let chartInstance = null;

function graphCheckAll(val) {
  document.querySelectorAll('input[name="graph_item"]').forEach(el => el.checked = val);
}

async function loadGraph() {
  const selected = [...document.querySelectorAll('input[name="graph_item"]:checked')].map(el => el.value);
  const hours = document.getElementById("graph-hours").value;
  const emptyEl = document.getElementById("graph-empty");
  const canvas = document.getElementById("priceChart");

  if (!selected.length) { alert("아이템을 하나 이상 선택해주세요!"); return; }

  emptyEl.style.display = "none";
  canvas.style.display = "block";

  // 배치 API로 한 번에 조회 (서브리퀘스트 1회만 사용)
  let grouped = {};
  try {
    const res = await fetch("/api/history/batch", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: selected, hours })
    });
    grouped = await res.json();
  } catch { emptyEl.style.display = "block"; canvas.style.display = "none"; return; }

  const allData = selected.map(item => ({ item, rows: grouped[item] || [] }));

  if (allData.every(d => !d.rows.length)) {
    emptyEl.style.display = "block"; canvas.style.display = "none"; return;
  }

  const fmtDateTime = (ms) => new Date(ms).toLocaleString("ko-KR", { month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", timeZone:"Asia/Seoul" });

  // 각 아이템 데이터셋 생성 — {x: 실제 시각(ms), y: 가격} 좌표로 만들어서
  // 아이템마다 데이터 개수/시각이 달라도 항상 정확한 실제 시간 위치에 표시되게 함
  // (예전엔 "가장 데이터 많은 아이템" 하나의 순번을 공통 x축으로 삼아서, 그 아이템 데이터가
  //  중간에 끊기면 다른 아이템에 최신 데이터가 있어도 그래프가 통째로 잘려보이는 문제가 있었음)
  const datasets = allData.filter(d => d.rows.length > 0).map((d, i) => ({
    label: d.item.replace("탈틴 농장 ",""),
    data: d.rows.map(r => ({ x: new Date(r.recorded_at + "Z").getTime(), y: r.price })),
    borderColor: CHART_COLORS[i % CHART_COLORS.length],
    backgroundColor: "transparent",
    borderWidth: 2,
    pointRadius: d.rows.length > 200 ? 0 : 2,
    tension: 0.3,
  }));

  // 고정 툴팁 패널 (차트 아래 고정, 스크롤 가능)
  let tooltipEl = document.getElementById("chart-tooltip");
  if (!tooltipEl) {
    tooltipEl = document.createElement("div");
    tooltipEl.id = "chart-tooltip";
    tooltipEl.style.cssText = "display:none;background:#1e2130;border:1px solid #4a4d5e;border-radius:8px;padding:10px 14px;font-size:12px;color:#e0e0e0;max-height:400px;overflow-y:auto;min-width:220px;scrollbar-width:thin;scrollbar-color:#4a4d5e #1e2130;margin-top:8px;";
    canvas.parentNode.insertAdjacentElement("afterend", tooltipEl);
  }

  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(canvas, {
    type: "line",
    data: { datasets },
    options: {
      responsive: true,
      parsing: false,
      interaction: { mode: "x", intersect: false },
      plugins: {
        legend: { labels: { color:"#e0e0e0", boxWidth:12 } },
        tooltip: {
          enabled: false,
          external(context) {
            const { tooltip } = context;
            if (tooltip.opacity === 0) return;
            const points = tooltip.dataPoints || [];
            if (!points.length) return;
            const title = fmtDateTime(points[0].parsed.x);
            const lines = points.map(p => {
              const val = p.parsed.y;
              if (val === undefined || val === null) return "";
              return \`<div style="display:flex;justify-content:space-between;gap:16px;padding:2px 0;">
                <span style="color:\${p.dataset.borderColor}">● \${p.dataset.label}</span>
                <span style="font-weight:bold;">\${val.toLocaleString("ko-KR")} G</span>
              </div>\`;
            }).filter(Boolean).join("");
            tooltipEl.style.display = "block";
            tooltipEl.innerHTML = \`<div style="font-size:11px;color:#aaa;margin-bottom:6px;font-weight:bold;">\${title}</div>\${lines}\`;
          }
        }
      },
      scales: {
        x: { type: "linear", bounds: "data", ticks: { color:"#aaa", maxTicksLimit:12, callback: fmtDateTime }, grid: { color:"rgba(255,255,255,0.05)" } },
        y: { ticks: { color:"#aaa", callback: v => v.toLocaleString("ko-KR")+" G" }, grid: { color:"rgba(255,255,255,0.05)" } }
      }
    }
  });
}

// ── 단건 조회 ──
async function fetchPriceClient(itemName) {
  try {
    const res = await fetch("/api/price?item=" + encodeURIComponent(itemName));
    const data = await res.json();
    return data.price || 0;
  } catch { return 0; }
}

// ── 3분마다 가격 자동 갱신 ──
async function autoRefreshPrices() {
  try {
    const res = await fetch("/api/prices/all");
    const newPrices = await res.json();
    if (!Object.keys(newPrices).length) return;
    Object.assign(PRICES, newPrices);

    // 탈농 시세 카드 업데이트
    document.querySelectorAll(".item-row").forEach(row => {
      const nameEl = row.querySelector("span");
      if (!nameEl) return;
      const fullName = "탈틴 농장 " + nameEl.textContent.trim();
      const price = newPrices[fullName] || newPrices[nameEl.textContent.trim()];
      if (price) {
        const strongEl = row.querySelector("strong");
        if (strongEl) strongEl.textContent = Number(price).toLocaleString("ko-KR") + " G";
      }
    });
  } catch {}
}

setInterval(autoRefreshPrices, 2 * 60 * 1000);

// ── 던전 수익 조회 ──
const DR_START = "2026-12-10";
const DR_KEY_STORE = "mabi_dr_api_key";
const drPriceCache = {};
let drRunning = false;
// 이름이 이렇게 시작하는 장비는 시세가 의미 없어서 수익에서 제외
const DR_EXCLUDE_PREFIXES = ["켈틱", "페러시우스", "나이트브링어", "얼티밋 기아스", "리파인드"];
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
  if (PRICES[name]) return PRICES[name];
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
        (excludedCount ? " · 수익에서 뺀 장비 " + excludedCount + "개 (" + DR_EXCLUDE_PREFIXES.join(", ") + ")" : "") +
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

// ── 초기화 ──
buildQuestChecks();
</script>
</body>
</html>`;
}

// ── API 라우터 ─────────────────────────────────────────────
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const apiKey = env.NEXON_API_KEY;

    // 던전 보상 조회: 방문자 본인의 API 키로만 호출 (사이트 키로 대체하지 않음, 키는 저장·기록하지 않음)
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

    // 거래내역 API 테스트 (디버그용)
    if (url.pathname === "/api/debug-history") {
      const item = url.searchParams.get("item") || "탈틴 농장 달콤 케이크";
      const apiUrl = `https://open.api.nexon.com/mabinogi/v1/auction/history?item_name=${encodeURIComponent(item)}`;
      try {
        const res = await fetch(apiUrl, { headers: { "x-nxopen-api-key": apiKey, "accept": "application/json" } });
        const data = await res.json();
        return new Response(JSON.stringify(data, null, 2), {
          headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch(e) {
        return new Response(JSON.stringify({ error: e.message }), { headers: { "content-type": "application/json" } });
      }
    }

    // 전체 현재가 배치 반환 (클라이언트 주기적 갱신용)
    if (url.pathname === "/api/prices/all") {
      try {
        const cached = await env.MABI_CACHE.get("all_prices");
        const prices = cached ? JSON.parse(cached) : {};
        return new Response(JSON.stringify(prices), {
          headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch {
        return new Response(JSON.stringify({}), { headers: { "content-type": "application/json" } });
      }
    }

    // 특화 채집 수동 갱신
    if (url.pathname === "/api/refresh-special") {
      const prices = await refreshSpecialPrices(apiKey, env.MABI_CACHE);
      return new Response(JSON.stringify(prices), {
        headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    // 단건 가격 조회
    if (url.pathname === "/api/price") {
      const item = url.searchParams.get("item");
      if (!item) return new Response(JSON.stringify({ price: 0 }), { headers: { "content-type": "application/json" } });
      const price = await fetchPrice(item, apiKey);
      return new Response(JSON.stringify({ price }), {
        headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    // 그래프용 시계열 조회
    if (url.pathname === "/api/history") {
      const item = url.searchParams.get("item");
      const hours = parseInt(url.searchParams.get("hours") || "24");
      if (!item || !env.MABI_DB) return new Response(JSON.stringify([]), { headers: { "content-type": "application/json" } });
      try {
        const rows = await env.MABI_DB.prepare(
          `SELECT recorded_at, price FROM prices WHERE item_name = ? AND recorded_at >= datetime('now', '-${hours} hours') ORDER BY recorded_at ASC`
        ).bind(item).all();
        return new Response(JSON.stringify(rows.results), {
          headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch { return new Response(JSON.stringify([]), { headers: { "content-type": "application/json" } }); }
    }

    // 그래프용 배치 시계열 조회 (아이템 여러 개를 D1 쿼리 한 번으로 처리)
    if (url.pathname === "/api/history/batch") {
      if (!env.MABI_DB) return new Response(JSON.stringify({}), { headers: { "content-type": "application/json" } });
      try {
        const body = await request.json();
        const items = body.items || [];
        const hours = parseInt(body.hours || "24");
        if (!items.length) return new Response(JSON.stringify({}), { headers: { "content-type": "application/json" } });

        // 기간별 샘플링 간격 (읽기 행 수 절감)
        // 기본/가공품은 0분(5분주기), 특화채집은 1분(5분주기)에 기록되어 "분"이 서로 다르므로,
        // 절대 시각(clock minute) 기준 필터링 대신 아이템별 기록 순번(row_number) 기준으로 N개마다 1개씩 뽑는다.
        // 순번은 "최신순(recorded_at DESC)"으로 매겨서, 과거에 쌓인 데이터가 아무리 많아도
        // 오늘/최근 데이터가 나눗셈에서 잘려나가지 않고 항상 포함되도록 한다.
        let interval = 3; // 기본: 매 3번째 기록
        if (hours >= 336) interval = 60;
        else if (hours >= 168) interval = 30;
        else if (hours >= 72) interval = 15;
        else if (hours >= 24) interval = 6;

        const placeholders = items.map(() => "?").join(",");
        const rows = await env.MABI_DB.prepare(
          `WITH ranked AS (
             SELECT item_name, recorded_at, price,
                    ROW_NUMBER() OVER (PARTITION BY item_name ORDER BY recorded_at DESC) AS rn
             FROM prices
             WHERE item_name IN (${placeholders})
               AND recorded_at >= datetime('now', '-${hours} hours')
           )
           SELECT item_name, recorded_at, price
           FROM ranked
           WHERE (rn - 1) % ${interval} = 0
           ORDER BY item_name, recorded_at ASC`
        ).bind(...items).all();

        const grouped = {};
        items.forEach(item => { grouped[item] = []; });
        rows.results.forEach(r => { if (grouped[r.item_name]) grouped[r.item_name].push({ recorded_at: r.recorded_at, price: r.price }); });

        return new Response(JSON.stringify(grouped), {
          headers: { "content-type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch(e) { return new Response(JSON.stringify({}), { headers: { "content-type": "application/json" } }); }
    }

    // 메인 페이지
    const { prices, lastSold } = await fetchAutoPrices(apiKey, env.MABI_CACHE, env.MABI_DB);
    const now = new Date().toLocaleTimeString("ko-KR", { hour:"2-digit", minute:"2-digit", second:"2-digit", timeZone:"Asia/Seoul" });
    const html = buildPage(prices, lastSold, now);
    return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
  },

  // ── Cron Trigger: 1분마다 실행, 5분 순환 ──
  // 0분: 현재가 43개 (기본생산품21 + 가공품19 + 물교전용3) → D1 + KV 머지
  // 1분: 현재가 20개 (가공품1 + 특화19) + 거래내역 21개 (기본생산품) → D1 + KV 머지
  // 2분: 거래내역 39개 (가공품20 + 특화19) → D1 + KV 머지
  // 3분, 4분: 휴식 (최대 서브리퀘스트 44회 → 50회 제한 내)
  async scheduled(event, env) {
    const apiKey = env.NEXON_API_KEY;
    if (!apiKey || !env.MABI_DB) return;

    const basicItems = [...CATEGORIES["기본 생산품"]]; // 21개
    const potItems = [
      ...CATEGORIES["풍요로운 마법의 솥"],
      ...CATEGORIES["부드러운 마법의 솥"],
      ...CATEGORIES["반짝이는 마법의 솥"],
      ...CATEGORIES["섬세한 마법의 솥"],
    ]; // 20개
    const specialItems = [...SPECIAL_ITEMS]; // 19개

    const minute = new Date().getUTCMinutes();
    const slot = minute % 5;

    // 3,4분은 휴식
    if (slot === 3 || slot === 4) return;

    let tasks = [];
    if (slot === 0) {
      // 현재가: 기본생산품21 + 가공품19 + 물교전용3 = 43개
      tasks = [
        ...basicItems.map(item => ({ item, type: "price" })),
        ...potItems.slice(0, 19).map(item => ({ item, type: "price" })),
        ...SHOPPING_EXTRA_ITEMS.map(item => ({ item, type: "price" })),
      ];
    } else if (slot === 1) {
      // 현재가: 가공품1 + 특화19 = 20개
      // 거래내역: 기본생산품21 = 21개 → 합계 41개
      tasks = [
        ...potItems.slice(19).map(item => ({ item, type: "price" })),
        ...specialItems.map(item => ({ item, type: "price" })),
        ...basicItems.map(item => ({ item, type: "lastSold" })),
      ];
    } else {
      // 거래내역: 가공품20 + 특화19 = 39개
      tasks = [
        ...potItems.map(item => ({ item, type: "lastSold" })),
        ...specialItems.map(item => ({ item, type: "lastSold" })),
      ];
    }

    // 병렬 조회
    const priceMap = {};
    const lastSoldMap = {};
    await Promise.all(tasks.map(async ({ item, type }) => {
      if (type === "price") {
        priceMap[item] = await fetchPrice(item, apiKey);
      } else {
        const val = await fetchLastSold(item, apiKey);
        if (val > 0) lastSoldMap[item] = val;
      }
    }));

    // D1 저장
    if (Object.keys(priceMap).length > 0) {
      const stmt = env.MABI_DB.prepare("INSERT INTO prices (item_name, price) VALUES (?, ?)");
      const batch = Object.entries(priceMap).map(([item, price]) => stmt.bind(item, price));
      await env.MABI_DB.batch(batch);
    }
    if (Object.keys(lastSoldMap).length > 0) {
      await env.MABI_DB.exec(`CREATE TABLE IF NOT EXISTS last_sold (item_name TEXT PRIMARY KEY, price INTEGER NOT NULL, recorded_at DATETIME DEFAULT (datetime('now')))`);
      const stmt = env.MABI_DB.prepare("INSERT OR REPLACE INTO last_sold (item_name, price, recorded_at) VALUES (?, ?, datetime('now'))");
      const batch = Object.entries(lastSoldMap).map(([item, price]) => stmt.bind(item, price));
      await env.MABI_DB.batch(batch);
    }

    // KV 머지 저장 (0,1,2분 모두)
    if (env.MABI_CACHE) {
      try {
        const existing = await env.MABI_CACHE.get("all_prices");
        const merged = existing ? { ...JSON.parse(existing), ...priceMap } : priceMap;
        await env.MABI_CACHE.put("all_prices", JSON.stringify(merged), { expirationTtl: 180 });
      } catch {}
    }

    // 14일 이상 된 데이터 자동 삭제 — 매일 자정(UTC 0시)에만 실행
    const utcHour = new Date().getUTCHours();
    if (utcHour === 0 && minute < 3) {
      await env.MABI_DB.exec("DELETE FROM prices WHERE recorded_at < datetime('now', '-14 days')");
    }
  }
};
