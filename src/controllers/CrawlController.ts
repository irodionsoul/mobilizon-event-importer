import { Router } from "express";
import { body, validationResult } from "express-validator";
import { Meetup } from "../importers/meetup.js";
import { EventBrite } from "../importers/eventbrite.js";
import { Schema } from "../importers/schema.js";
import { Facebook } from "../importers/facebook.js";
import { SOURCE_TYPES } from "../models/sync.js";

const CrawlController = Router();

CrawlController.get("/", (req, res) => {
  return res.render("crawl", { title: "Hey", message: "Hello there!" });
});

CrawlController.post("/", body("url").isURL(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const url = req.body.url;
  let event;
  let title;
  if (url.match(/^https:\/\/www.meetup.com\/(fr-FR\/)?([\w-]+)\/events\/(\d+)/)) {
    const meetup = new Meetup();
    event = (await meetup.importEvent(url)).result;
    title = event?.name
  } else if (url.match(/^https:\/\/www.meetup.com\/(fr-FR\/)?([\w-]+)\/?/)) {
    const meetup = new Meetup();
    const result = (await meetup.importEvents(url)).result;
    if (result) {
      return res.render("crawl/organizer", { organizer: result, title: 'Events for page ' + result.name, originUrl: url, sourceType: SOURCE_TYPES.MEETUP_SOURCE });
    }
  } else if (url.match(/^https:\/\/www\.eventbrite\.(\w\.?)+\/e\//)) {
    const eventBrite = new EventBrite();
    event = (await eventBrite.importEvent(url)).result;
    title = event?.name
  } else if (url.match(/^https:\/\/www\.eventbrite\.(\w\.?)+\/o\//)) {
    const eventBrite = new EventBrite();
    const result = (await eventBrite.importEvents(url)).result;
    if (result) {
      return res.render("crawl/organizer", { organizer: result, title: 'Events for page ' + result.name, originUrl: url, sourceType: SOURCE_TYPES.EVENTBRITE_SOURCE });
    }
  } else if (url.startsWith('https://www.facebook.com/')) {
    const fb = new Facebook();
    event = (await fb.importEvent(url)).result;
    title = event?.name
  } else {
    const schema = new Schema();
    event = (await schema.importEvent(url)).result;
    title = event?.name
  }
  // return res.status(200).json(response);
  return res.render("crawl/event", { event, title, originUrl: url });
});

export { CrawlController };
