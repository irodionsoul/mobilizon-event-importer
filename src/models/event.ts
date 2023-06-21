export enum EventStatus {
  SCHEDULED = "EventScheduled",
  RESCHEDULED = "EventRescheduled",
  POSTPONED = "EventPostponed",
  MOVED_ONLINE = "EventMovedOnline",
  CANCELLED = "EventCancelled",
}

export enum EventAttendanceMode {
  MIXED = "MixedEventAttendanceMode",
  OFFLINE = "OfflineEventAttendanceMode",
  ONLINE = "OnlineEventAttendanceMode",
}

export interface IEvent {
  name: string;
  url: string;
  description: string;
  startDate: Date;
  endDate: Date;
  eventStatus: EventStatus;
  image: string;
  eventAttendanceMode: EventAttendanceMode;
  location: {
    address: {
      addressLocality: string;
      addressRegion: string;
      addressCountry: string;
    } | null;
    name: string;
  };
  organizer: {
    type: "Organization" | "Person";
    name: string;
    url: string;
  };
  tags: string[];
}
