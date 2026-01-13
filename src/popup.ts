import { TodayEvent } from "./content-script";

const container = document.getElementById("events")!;
const refreshBtn = document.getElementById("refresh-btn") as HTMLButtonElement;

let isLoading = false;

// イベント読み込み関数
function loadEvents() {
  if (isLoading) return;

  isLoading = true;
  refreshBtn.disabled = true;
  refreshBtn.textContent = "読み込み中...";
  container.textContent = "読み込み中...";

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs[0];

    if (!activeTab?.id) {
      showError("アクティブなタブが見つかりません");
      return;
    }

    // Google Calendar のページかチェック
    if (!activeTab.url?.includes("calendar.google.com")) {
      showError("Google Calendar を開いてください");
      return;
    }

    // Content script にメッセージ送信
    chrome.tabs.sendMessage(
      activeTab.id,
      { type: "GET_TODAY_EVENTS" },
      (response) => {
        isLoading = false;
        refreshBtn.disabled = false;
        refreshBtn.textContent = "更新";

        if (chrome.runtime.lastError) {
          console.warn("Tab message error:", chrome.runtime.lastError.message);
          showError("Google Calendar ページを再読み込みしてください");
          return;
        }

        // レスポンスを処理
        displayEvents(response?.events || []);
      }
    );
  });
}

function showError(message: string) {
  isLoading = false;
  refreshBtn.disabled = false;
  refreshBtn.textContent = "更新";
  container.textContent = message;
}

// 更新ボタンのイベントリスナー
refreshBtn.addEventListener("click", loadEvents);

// 初回読み込み
loadEvents();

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

    if (ev.startTime) {
      const time = document.createElement("div");
      time.className = "event-time";

      // 開始時刻までの分数を計算
      const now = new Date();
      const [hours, minutes] = ev.startTime.split(':').map(Number);
      const eventDate = new Date();
      eventDate.setHours(hours, minutes, 0, 0);
      const minutesUntilEvent = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60));

      if (minutesUntilEvent <= 1 && minutesUntilEvent >= -5) {
        time.textContent = `開始時刻: ${ev.startTime} (進行中/開始済み)`;
        time.style.color = "#d93025";
        time.style.fontWeight = "600";
      } else {
        time.textContent = `開始時刻: ${ev.startTime}`;
      }
      div.appendChild(time);
    }

    if (ev.meetUrl) {
      const a = document.createElement("a");
      a.href = ev.meetUrl;
      a.textContent = "Google Meet に参加";
      a.target = "_blank";
      a.className = "meet";
      div.appendChild(a);

      if (ev.startTime) {
        const reminder = document.createElement("div");
        reminder.className = "reminder-info";

        // 開始時刻までの分数を再計算
        const now = new Date();
        const [hours, minutes] = ev.startTime.split(':').map(Number);
        const eventDate = new Date();
        eventDate.setHours(hours, minutes, 0, 0);
        const minutesUntilEvent = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60));

        if (minutesUntilEvent <= 1 && minutesUntilEvent >= -5) {
          reminder.textContent = "※ Meet URLが自動で開かれました";
          reminder.style.color = "#d93025";
        } else {
          reminder.textContent = "※ 開始1分前に自動で開きます";
        }
        div.appendChild(reminder);
      }
    } else {
      const noMeet = document.createElement("div");
      noMeet.className = "no-meet";
      noMeet.textContent = "Google Meet なし";
      div.appendChild(noMeet);
    }

    container.appendChild(div);
  }
}
