import { Router } from "express";
import { body, validationResult } from "express-validator";
import { SyncRelation } from "../models/sync.js";

const SyncController = Router();

SyncController.get("/", async (req, res) => {
  const syncs = await SyncRelation.findAll();
  return res.render("sync/index", { syncs });
});

SyncController.post(
  "/new",
  body("sourceId").isNumeric(),
  body("destinationId").isNumeric(),
  body("refreshRate")
    .notEmpty()
    .custom((input: string) => {
      return (
        input.match(
          /^P(([0-9]+Y)?([0-9]+M)?([0-9]+W)?([0-9]+D)?(T([0-9]+H)?([0-9]+M)?([0-9]+(\.?[0-9]+)?S)?))?$/
        ) !== null
      );
    }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const syncRelation = new SyncRelation({
      sourceId: req.body.sourceId,
      destinationType: req.body.destinationType,
      destinationId: req.body.destinationId,
      refreshRate: req.body.refreshRate,
    });
    syncRelation.save();
  }
);



export { SyncController };
