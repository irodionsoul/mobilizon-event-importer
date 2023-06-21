import { downloadURL } from "../utils/http.js";
import { ImportResult, Importer } from "./importer.js";
import { jsonLDBlocks, parseHTML } from "../parsers/html.js";
import { IEvent } from "../models/event.js";

export class Schema implements Importer {
  async importEvent(url: string): Promise<ImportResult<IEvent>> {
    const body = await (await downloadURL(url)).text();
    const event = this.convertEvent(jsonLDBlocks(parseHTML(body)));
    console.debug('Imported event', url)
    return { result: event, body };
  }

  protected convertEvent(data: Record<string, any>[]): IEvent | null {
    const element = data.find((elem) => this.isEvent(elem["@type"]));
    if (!element) return null;
    return {
      ...element,
      eventStatus: (element["eventStatus"] ?? "").slice(19),
      eventAttendanceMode: (element["eventAttendanceMode"] ?? "").slice(19),
      tags: [] as string[],
      image: Array.isArray(element.image) && element.image.length > 0 ? element.image[0] : element.image
    } as IEvent;
  }

  protected isEvent(type: string): boolean {
    return [
      "Event",
      "BusinessEvent",
      "ChildrensEvent",
      "ComedyEvent",
      "CourseInstance",
      "DanceEvent",
      "DeliveryEvent",
      "EducationEvent",
      "EventSeries",
      "ExhibitionEvent",
      "Festival",
      "FoodEvent",
      "Hackathon",
      "LiteraryEvent",
      "MusicEvent",
      "PublicationEvent",
      "SaleEvent",
      "ScreeningEvent",
      "SocialEvent",
      "SportsEvent",
      "TheaterEvent",
      "VisualArtsEvent",
    ].includes(type);
  }
}
