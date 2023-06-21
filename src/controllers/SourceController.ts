import { Router } from "express";
import { body, validationResult } from "express-validator";
import { SOURCE_TYPES, SyncSource } from "../models/sync.js";

const SourceController = Router();

SourceController.get("/", async (req, res) => {
  const sources = await SyncSource.findAll();
  return res.render("sources/index", {
    sources
  });
});

SourceController.post(
  "/new",
  body("url").isURL(),
  body("name").isString().optional(),
  body('image').isURL().optional(),
  body('sourceType').isString().custom((input: string) => {
    return input in SOURCE_TYPES;
  }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const syncRelation = new SyncSource({
      url: req.body.url,
      name: req.body.name,
      sourceType: req.body.sourceType,
      image: req.body.image
    });
    syncRelation.save();
    return res.redirect('/sources')
  }
);

export { SourceController };
