// import { downloadURL } from "../utils/http.js";

import { Page, FacebookAdsApi, Event } from "facebook-nodejs-business-sdk";

export async function fetchEvents(pageId: string) {
  FacebookAdsApi.init("");

  const page = new Page(pageId);
  const eventsCursor = await page.getEvents([
    Event.Fields.name,
    Event.Fields.description,
    Event.Fields.place,
    Event.Fields.start_time,
    Event.Fields.id,
  ]);
  const events: Event[] = [];
  eventsCursor.forEach((event) => {
    events.push(event as Event);
  });
  return events;
}

// export async function fetchEvents(pageId: string, accessToken: string) {
//     return await (await downloadURL(`https://graph.facebook.com/v17.0/${pageId}/events?access_token=${accessToken}`)).json()
// }
