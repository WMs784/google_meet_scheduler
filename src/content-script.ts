// ==============================
// 型定義
// ==============================

export type TodayEvent = {
  title: string;
  eventId: string;
  meetUrl?: string;
  startTimestamp?: number;
};

// ==============================
// ユーティリティ
// ==============================

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toTodayTimestamp(startTime: string): number {
  const [h, m] = startTime.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

// ==============================
// Meet URL をモーダルから取得
// ==============================

function extractMeetUrlFromModal(): string | undefined {
  // ① data-details から取得（最優先）
  const videoSection = document.querySelector<HTMLElement>("#xDetDlgVideo");
  const details = videoSection?.dataset.details;

  if (details) {
    const match = details.match(/https:\/\/meet\.google\.com\/[a-z-]+/);
    if (match) return match[0];
  }

  // ② anchor から取得（フォールバック）
  const link = document.querySelector<HTMLAnchorElement>(
    '#xDetDlgVideo a[href*="meet.google.com"]'
  );

  return link?.href;
}

function extractEventTimeFromModal(): string | undefined {
  // イベント詳細モーダルから開始時刻を抽出
  const timeElements = document.querySelectorAll(
    '#xDetDlg [role="heading"] + div, #xDetDlg .kO001e, #xDetDlg .EP7lqf'
  );

  for (const element of Array.from(timeElements)) {
    const text = element.textContent?.trim();
    if (!text) continue;

    const jpMatch = text.match(/(午前|午後)(\d{1,2}):(\d{2})/);
    if (jpMatch) {
      const [, meridiem, h, m] = jpMatch;
      let hour = Number(h);
      if (meridiem === "午後" && hour !== 12) hour += 12;
      if (meridiem === "午前" && hour === 12) hour = 0;
      return `${hour.toString().padStart(2, "0")}:${m}`;
    }
  }

  return undefined;
}

// ==============================
// 今日の予定を取得するメイン関数
// ==============================

async function getTodayEvents(): Promise<TodayEvent[]> {
  const todayHeader = document.querySelector<HTMLElement>(
    '[role="columnheader"] [aria-label*="今日"]'
  );

  if (!todayHeader) {
    console.warn("[content-script] 今日のヘッダーが見つかりません");
    return [];
  }

  const dateKey = todayHeader.querySelector<HTMLElement>("button[data-datekey]")
    ?.dataset.datekey;

  if (!dateKey) {
    console.warn("[content-script] data-datekey が取得できません");
    return [];
  }

  const todayCells = document.querySelectorAll<HTMLElement>(
    `[role="gridcell"][data-datekey="${dateKey}"]`
  );

  const events: TodayEvent[] = [];

  for (const cell of Array.from(todayCells)) {
    const chips = cell.querySelectorAll<HTMLElement>("[data-eventchip]");

    for (const chip of Array.from(chips)) {
      const title =
        chip.innerText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)[0] ?? "(no title)";

      // ① 予定をクリック
      chip.click();

      // ② モーダル描画待ち
      await sleep(300);

      // ③ Meet URL と開始時刻を抽出
      const meetUrl = extractMeetUrlFromModal();
      const startTime = extractEventTimeFromModal();

      events.push({
        title,
        eventId: chip.dataset.eventid ?? "",
        meetUrl,
        startTime,
      });

      // ④ モーダルを閉じる（Esc）
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

      await sleep(200);
    }
  }

  console.log("[content-script] Today events with Meet:", events);
  return events;
}

// ==============================
// popup / background との通信
// ==============================

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GET_TODAY_EVENTS") {
    getTodayEvents().then((events) => {
      // Background scriptにイベント情報を送信して自動リマインダーを設定
      chrome.runtime.sendMessage({ type: "SET_EVENTS", events });

      sendResponse({ events });
    });
    return true; // async
  }
});

const startTime = extractEventTimeFromModal();
const startTimestamp = startTime ? toTodayTimestamp(startTime) : undefined;

events.push({
  title,
  eventId: chip.dataset.eventid ?? "",
  meetUrl,
  startTimestamp,
});
