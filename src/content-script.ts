// ==============================
// 型定義
// ==============================

export type TodayEvent = {
  title: string;
  eventId: string;
  meetUrl?: string;
};

// ==============================
// 今日の予定を取得するメイン関数
// ==============================

function getTodayEvents(): TodayEvent[] {
  /**
   * Google カレンダー（週表示・日本語UI）では
   * 今日の columnheader の aria-label に「今日」が含まれる
   */
  const todayHeader = document.querySelector<HTMLElement>(
    '[role="columnheader"] [aria-label*="今日"]'
  );

  if (!todayHeader) {
    console.warn("[content-script] 今日のヘッダーが見つかりません");
    return [];
  }

  /**
   * 今日を表す内部キー（例: 28717）を取得
   */
  const dateKey = todayHeader.querySelector<HTMLElement>("button[data-datekey]")
    ?.dataset.datekey;

  if (!dateKey) {
    console.warn("[content-script] data-datekey が取得できません");
    return [];
  }

  /**
   * 同じ dateKey を持つ gridcell が今日の枠
   */
  const todayCells = document.querySelectorAll<HTMLElement>(
    `[role="gridcell"][data-datekey="${dateKey}"]`
  );

  if (todayCells.length === 0) {
    console.warn("[content-script] 今日の gridcell が見つかりません");
    return [];
  }

  /**
   * 各 cell の中にある event chip を回収
   */
  const events: TodayEvent[] = [];

  todayCells.forEach((cell) => {
    const eventChips = cell.querySelectorAll<HTMLElement>("[data-eventchip]");

    eventChips.forEach((chip) => {
      const title =
        chip.innerText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)[0] ?? "(no title)";

      events.push({
        title,
        eventId: chip.dataset.eventid ?? "",
      });
    });
  });

  console.log("[content-script] Today events:", events);
  return events;
}

// ==============================
// popup / background との通信
// ==============================

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GET_TODAY_EVENTS") {
    const events = getTodayEvents();
    sendResponse({ events });
    return true;
  }
});
