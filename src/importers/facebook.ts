import { EventAttendanceMode, IEvent } from "../models/event.js";
import { EventStatus } from "../models/event.js";
import { downloadURL } from "../utils/http.js";
import { ImportResult, Importer } from "./importer.js";
// @ts-ignore
import { scrapeFbEvent } from "facebook-event-scraper";

export class Facebook implements Importer {
  async importEvent(url: string): Promise<ImportResult<IEvent>> {
    try {
      const eventData = await scrapeFbEvent(url);
      const startDate = new Date();
      startDate.setTime(eventData.startTimestamp * 1000);
      const endDate = new Date();
      endDate.setTime(eventData.endTimestamp * 1000);

      return {
        result: {
          name: eventData.name,
          description: eventData.description,
          image: (await this.directPhotoURL(eventData.photo.url)) ?? "",
          startDate,
          endDate,
          organizer: {
            type:
              eventData?.hosts[0].type === "User" ? "Person" : "Organization",
            name: eventData?.hosts[0].name,
            url: eventData?.hosts[0].url,
          },
          url: eventData.url,
          eventStatus: EventStatus.SCHEDULED,
          eventAttendanceMode:
            eventData?.isOnline === true
              ? EventAttendanceMode.ONLINE
              : EventAttendanceMode.OFFLINE,
          tags: [],
          location: {
            name: eventData.location.name,
            address: null,
          },
        },
        body: "",
      };
    } catch (err) {
      console.error(err);
    }

    return { result: null, body: "" };
  }

  private async directPhotoURL(photoURL: string): Promise<string | undefined> {
    const photoHTML = await (
      await downloadURL(photoURL, {
        headers: {
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/jxl,image/webp,*/*;q=0.8",
        },
      })
    ).text();
    // console.debug(photoHTML);
    const matches = photoHTML.match(/"image":{"uri":"(.+)","width":.+,"height":.+},"accessibility_caption"/);
    if (matches) {
      return matches[1].replace(/\\\//g, '/');
    }
    return undefined;
  }
}
