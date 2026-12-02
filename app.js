// 방첵 체크리스트 데이터 (참고용 일반 안내)
const SECTIONS = [
  {
    title: "1️⃣ 방 보러 가기 전",
    items: [
      "매물 정보(주소·층·월세/보증금)를 중개사에게 정확히 확인했다",
      "건축물대장에서 불법 건축물(위반건축물) 표시가 없는지 확인했다",
      "주변 시세를 2~3곳 이상 비교해 보았다",
      "건물에 근저당(대출)이 많이 설정되어 있는지 알아볼 준비를 했다",
    ],
  },
  {
    title: "2️⃣ 현장 방문할 때",
    items: [
      "곰팡이, 습기, 결로 흔적이 없는지 벽·천장·창가를 확인했다",
      "수압과 온수가 잘 나오는지, 배수가 잘 되는지 확인했다",
      "창문을 열고 닫아보고 방음과 채광 상태를 확인했다",
      "보일러·에어컨·인덕션 등 옵션이 정상 작동하는지 확인했다",
      "밤에도 가 보거나 골목 분위기, 가로등, 소음을 확인했다",
      "하자(벽지·장판·수전)를 사진·영상으로 기록했다",
    ],
  },
  {
    title: "3️⃣ 계약 전 서류 확인",
    items: [
      "등기부등본을 직접 발급받아 확인했다 (계약 당일에도 다시 확인)",
      "등기부 '갑구'에서 계약하는 사람이 실제 소유자인지 확인했다",
      "등기부 '을구'의 근저당·전세권 등 선순위 권리를 확인했다",
      "보증금과 선순위 대출을 합친 금액이 집값에 비해 과하지 않은지 따져봤다",
      "임대인의 국세·지방세 체납 여부 확인(납세증명 등)을 요청했다",
      "대리인이 나온다면 위임장·인감증명서·본인 확인을 거쳤다",
    ],
  },
  {
    title: "4️⃣ 계약서 쓸 때",
    items: [
      "계약서의 임대인 정보가 등기부상 소유자와 일치한다",
      "계약금은 임대인 본인 명의 계좌로만 보냈다",
      "수리·옵션·원상복구 범위를 특약에 구체적으로 적었다",
      "계약 해지 조건과 위약금 내용을 이해하고 확인했다",
      "중개사가 설명한 '중개대상물 확인·설명서'를 받고 읽어보았다",
    ],
  },
  {
    title: "5️⃣ 이사한 후 바로",
    items: [
      "전입신고를 했다",
      "확정일자를 받았다 (전입신고와 함께 가능한 경우가 많아요)",
      "이사 전 집 상태를 사진·영상으로 남겼다",
      "보증금 보호를 위한 보증보험 가입이 가능한지 알아봤다",
      "관리비 항목과 공과금 정산 방법을 확인했다",
    ],
  },
];

const KEY = "bangchek-checked-v1";
let checked = {};
try { checked = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { checked = {}; }

const root = document.getElementById("checklist");
const total = SECTIONS.reduce((n, s) => n + s.items.length, 0);

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(checked)); } catch (e) {}
}

function updateProgress() {
  const done = Object.values(checked).filter(Boolean).length;
  document.getElementById("progress-label").textContent = done + " / " + total + " 완료";
  document.getElementById("bar-fill").style.width = (done / total * 100) + "%";
}

function render() {
  root.innerHTML = "";
  SECTIONS.forEach((sec, si) => {
    const box = document.createElement("section");
    box.className = "group";
    const h = document.createElement("h2");
    h.textContent = sec.title;
    box.appendChild(h);
    sec.items.forEach((text, ii) => {
      const id = si + "-" + ii;
      const label = document.createElement("label");
      label.className = "item";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!checked[id];
      cb.addEventListener("change", () => {
        checked[id] = cb.checked;
        save();
        updateProgress();
      });
      const span = document.createElement("span");
      span.textContent = text;
      label.append(cb, span);
      box.appendChild(label);
    });
    root.appendChild(box);
  });
  updateProgress();
}

document.getElementById("reset").addEventListener("click", () => {
  if (confirm("체크한 내용을 모두 지울까요?")) {
    checked = {};
    save();
    render();
  }
});

render();

// ---- 보증금 위험도 계산기 ----
// 기준(보수적 기본값): 50% 미만 안전 / 50~60% 주의 / 60% 초과 위험
const WARN = 50, DANGER = 60;
const ids = ["c-price", "c-loan", "c-other", "c-deposit"];
const resultBox = document.getElementById("c-result");
let lastSummary = "";
const num = (id) => Math.max(0, Number(document.getElementById(id).value) || 0);
const fmt = (n) => n.toLocaleString("ko-KR");

function calc() {
  const price = num("c-price");
  const deposit = num("c-deposit");
  if (!price || !deposit) { resultBox.hidden = true; lastSummary = ""; return; }
  const debt = num("c-loan") + num("c-other") + deposit;
  const ratio = debt / price * 100;
  let level, cls, msg;
  if (ratio > DANGER) {
    level = "🔴 위험"; cls = "danger";
    msg = "경매 시 보증금을 다 못 돌려받을 가능성이 있어요. 계약을 다시 고민하거나 보증보험 가입 가능 여부를 꼭 확인하세요.";
  } else if (ratio >= WARN) {
    level = "🟡 주의"; cls = "warn";
    msg = "여유가 크지 않아요. 시세가 정확한지 다시 확인하고, 전입신고·확정일자를 이사 당일 바로 하세요. 보증보험도 알아보세요.";
  } else {
    level = "🟢 비교적 안전"; cls = "safe";
    msg = "비율은 양호해요. 그래도 등기부등본을 계약 당일 다시 확인하세요.";
  }
  lastSummary = "[방첵 보증금 위험도]\n" +
    "집 시세: " + fmt(price) + "만원\n" +
    "선순위 대출+보증금: " + fmt(num("c-loan") + num("c-other")) + "만원\n" +
    "내 보증금: " + fmt(deposit) + "만원\n" +
    "비율: " + ratio.toFixed(1) + "% (" + level.replace(/^\S+\s/, "") + ")\n" +
    "이 집에 대해 확인받고 싶어요.";
  resultBox.className = "result " + cls;
  resultBox.hidden = false;
  resultBox.innerHTML =
    '<div class="r-level">' + level + '</div>' +
    '<div class="r-ratio">' + ratio.toFixed(1) + '%</div>' +
    '<div class="r-detail">(선순위 ' + fmt(num("c-loan") + num("c-other")) + ' + 내 보증금 ' + fmt(deposit) + ') ÷ 시세 ' + fmt(price) + ' (만원)</div>' +
    '<p>' + msg + '</p>' +
    '<p><a href="#contact" class="r-link">👉 전문가에게 확인받기</a></p>' +
    '<p class="r-note">※ 시세는 실거래가·공시가격 등으로 직접 확인하세요. 기준(50%·60%)은 참고용이며 안전을 보장하지 않아요.</p>';
}
ids.forEach((id) => document.getElementById(id).addEventListener("input", calc));

// ---- 문의 버튼 ----
(function () {
  const kakao = document.getElementById("btn-kakao");
  const tel = document.getElementById("btn-tel");
  const empty = document.getElementById("contact-empty");
  const cfg = (typeof CONTACT !== "undefined") ? CONTACT : {};
  if (cfg.kakaoUrl) { kakao.href = cfg.kakaoUrl; kakao.hidden = false; }
  if (cfg.phone) { tel.href = "tel:" + String(cfg.phone).replace(/\D/g, ""); tel.hidden = false; }
  if (!cfg.kakaoUrl && !cfg.phone) empty.hidden = false;

  const msg = document.getElementById("copy-msg");
  document.getElementById("btn-copy").addEventListener("click", async () => {
    const text = lastSummary || "[방첵] 계산기에 금액을 먼저 입력하면 결과가 복사돼요.";
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {}
    msg.hidden = false;
    msg.textContent = !lastSummary ? "먼저 위 계산기에 금액을 입력해 주세요."
      : ok ? "복사됐어요! 문의할 때 붙여넣기 해주세요." : "복사에 실패했어요. 결과 화면을 캡처해서 보내주세요.";
  });
})();

// ---- 사무소 표시 ----
(function () {
  const o = (typeof OFFICE !== "undefined") ? OFFICE : null;
  const el = document.getElementById("office-line");
  if (!o || !el) return;
  const parts = [];
  if (o.name) parts.push(o.name);
  if (o.ceo) parts.push("대표 " + o.ceo);
  if (o.address) parts.push(o.address);
  if (o.regNo) parts.push("중개사무소 등록번호 " + o.regNo);
  el.textContent = parts.join(" · ");
})();

// ---- 읽을거리 검색 ----
(function () {
  const box = document.getElementById("post-search");
  if (!box) return;
  const items = Array.from(document.querySelectorAll(".reads a"));
  const heads = Array.from(document.querySelectorAll(".reads h3"));
  const empty = document.getElementById("post-empty");
  box.addEventListener("input", () => {
    const q = box.value.trim().toLowerCase();
    let shown = 0;
    items.forEach((a) => {
      const hit = !q || (a.textContent + " " + (a.dataset.kw || "")).toLowerCase().includes(q);
      a.hidden = !hit;
      if (hit) shown++;
    });
    heads.forEach((h) => {
      let n = h.nextElementSibling, any = false;
      while (n && n.tagName === "A") { if (!n.hidden) any = true; n = n.nextElementSibling; }
      h.hidden = !any;
    });
    empty.hidden = shown > 0;
  });
})();
