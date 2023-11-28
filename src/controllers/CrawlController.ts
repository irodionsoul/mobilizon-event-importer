import { Router } from "express";
import { body, validationResult } from "express-validator";
import { Destination } from "../models/destination.js";
import { crawlURL } from "../services/crawl.js";
import { crawlResultIsCrawlOrganizerType } from "../models/crawl_result.js";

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

  console.debug('Ready to proceed, crawling URL')
  const result = await crawlURL(url)
  if (crawlResultIsCrawlOrganizerType(result)) {
    return res.render("crawl/organizer", result)
  }
  let destinations;

  const user = req.session.user;
  if (user) {
    destinations = await Destination.findAll({
      where: {
        userId: user.id,
      },
    });
  }

  return res.render("crawl/event", { ...result, destinations });
});

export { CrawlController };
