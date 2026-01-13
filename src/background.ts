import type { TodayEvent } from "./content-script.ts";

let todayEvents: TodayEvent[] = [];

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "SET_EVENTS") {
    todayEvents = msg.events;
    sendResponse({ ok: true });
    return true;
  }

  if (msg.type === "GET_EVENTS") {
    sendResponse({ events: todayEvents });
    return true;
  }
});
