import { TodayEvent } from "./content-script";

const container = document.getElementById("events")!;

// 初期状態を表示
container.textContent = "読み込み中...";

// Google Calendar タブから直接イベントを取得
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const activeTab = tabs[0];

  if (!activeTab?.id) {
    container.textContent = "アクティブなタブが見つかりません";
    return;
  }

  // Google Calendar のページかチェック
  if (!activeTab.url?.includes("calendar.google.com")) {
    container.textContent = "Google Calendar を開いてください";
    return;
  }

  // Content script にメッセージ送信
  chrome.tabs.sendMessage(
    activeTab.id,
    { type: "GET_TODAY_EVENTS" },
    (response) => {
      if (chrome.runtime.lastError) {
        console.warn("Tab message error:", chrome.runtime.lastError.message);
        container.textContent = "Google Calendar ページを再読み込みしてください";
        return;
      }

      // レスポンスを処理
      displayEvents(response?.events || []);
    }
  );
});

function displayEvents(events: TodayEvent[]) {
  container.innerHTML = "";

  if (!events || events.length === 0) {
    container.textContent = "本日の予定はありません";
    return;
  }

  for (const ev of events) {
    const div = document.createElement("div");
    div.className = "event";

    const title = document.createElement("div");
    title.className = "event-title";
    title.textContent = ev.title;
    div.appendChild(title);

    if (ev.meetUrl) {
      const a = document.createElement("a");
      a.href = ev.meetUrl;
      a.textContent = "Google Meet に参加";
      a.target = "_blank";
      a.className = "meet";
      div.appendChild(a);
    } else {
      const noMeet = document.createElement("div");
      noMeet.className = "no-meet";
      noMeet.textContent = "Google Meet なし";
      div.appendChild(noMeet);
    }

    container.appendChild(div);
  }
}
