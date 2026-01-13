export type TodayEvent = {
  title: string;
  eventId: string;
  meetUrl?: string;
  startTime?: string; // "HH:mm"
};

// ==============================
// 状態
// ==============================

let todayEvents: TodayEvent[] = [];

// ==============================
// アラーム管理
// ==============================

function clearAllMeetAlarms() {
  chrome.alarms.getAll((alarms) => {
    alarms
      .filter((a) => a.name.startsWith("meetReminder_"))
      .forEach((a) => chrome.alarms.clear(a.name));
  });
}

// ==============================
// Meet 起動スケジューリング
// ==============================

function scheduleEventReminders(events: TodayEvent[]) {
  clearAllMeetAlarms();

  const now = new Date();

  events.forEach((event) => {
    if (!event.meetUrl || !event.startTime) return;

    const [hour, minute] = event.startTime.split(":").map(Number);

    // 「今日の開始時刻」として Date を構築
    const eventDate = new Date();
    eventDate.setHours(hour, minute, 0, 0);

    const diffMs = eventDate.getTime() - now.getTime();
    const diffMin = Math.floor(diffMs / 60000);

    console.log(`[background] "${event.title}" starts in ${diffMin} min`);

    // すでに開始〜5分以内 → 即起動
    if (diffMin <= 1 && diffMin >= -5) {
      chrome.tabs.create({ url: event.meetUrl });
      console.log(`[background] Opened immediately: ${event.meetUrl}`);
      return;
    }

    // 1分前にアラーム
    const alarmTime = eventDate.getTime() - 60_000;

    if (alarmTime > now.getTime()) {
      chrome.alarms.create(`meetReminder_${event.eventId}`, {
        when: alarmTime,
      });

      console.log(
        `[background] Alarm set for "${event.title}" at ${new Date(
          alarmTime
        ).toLocaleTimeString()}`
      );
    }
  });
}

// ==============================
// アラーム発火
// ==============================

chrome.alarms.onAlarm.addListener((alarm) => {
  if (!alarm.name.startsWith("meetReminder_")) return;

  const eventId = alarm.name.replace("meetReminder_", "");
  const event = todayEvents.find((e) => e.eventId === eventId);

  if (event?.meetUrl) {
    chrome.tabs.create({ url: event.meetUrl });
    console.log(`[background] Opened Meet: ${event.title}`);
  }
});

// ==============================
// メッセージ
// ==============================

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "SET_EVENTS") {
    todayEvents = msg.events;
    scheduleEventReminders(todayEvents);
    sendResponse({ ok: true });
    return true;
  }

  if (msg.type === "GET_EVENTS") {
    sendResponse({ events: todayEvents });
    return true;
  }
});
