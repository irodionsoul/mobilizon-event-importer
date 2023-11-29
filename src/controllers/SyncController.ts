import { Router } from "express";
import { body, oneOf, validationResult } from "express-validator";
import { SyncRelation, SyncSource } from "../models/sync.js";
import { Destination } from "../models/destination.js";
import { UniqueConstraintError } from "sequelize";
import { checkLogin } from "../middlewares/auth.js";

const SyncController = Router();

SyncController.use(checkLogin());

SyncController.get("/new", async (req, res) => {
  const user = req.session.user;
  if (!user) return;
  const sources = await SyncSource.findAll({
    where: {
      userId: user.id,
    },
  });
  const destinations = await Destination.findAll({
    where: {
      userId: user.id,
    },
  });
  console.debug(sources);
  console.debug(destinations);

  return res.render("sync/new", {
    sources,
    destinations,
  });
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
          /^P(([0-9]+Y)?([0-9]+M)?([0-9]+W)?([0-9]+D)?(T([0-9]+H)?([0-9]+M)?([0-9]+(\.?[0-9]+)?S)?)?)?$/
        ) !== null
      );
    }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    if (!req.session.user?.id) {
      return res.status(401);
    }
    const source = await SyncSource.findOne({
      where: {
        id: req.body.sourceId,
        userId: req.session.user.id,
      },
    });
    const destination = await Destination.findOne({
      where: {
        id: req.body.destinationId,
        userId: req.session.user.id,
      },
    });
    if (!source || !destination) {
      return res.status(403).json({ errors: errors.array() });
    }

    try {
      const syncRelation = new SyncRelation({
        sourceId: req.body.sourceId,
        destinationId: req.body.destinationId,
        refreshRate: req.body.refreshRate,
      });
      await syncRelation.save();
    } catch (e) {
      if (e instanceof UniqueConstraintError) {
        console.info("Unique constraint when creating a relation");
      } else {
        throw e;
      }
    }
    return res.redirect("/");
  }
);

SyncController.post(
  "/delete",
  oneOf([body("syncs").isString().notEmpty(), body("syncs").isArray()]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    let syncIds = req.body.syncs;
    if (!Array.isArray(syncIds)) {
      syncIds = [syncIds];
    }
    const sessionUserId = req.session.user?.id;
    if (!sessionUserId) {
      return res.status(401);
    }

    for (let syncId of syncIds) {
      const sync = await SyncRelation.findOne({
        include: [
          {
            model: Destination,
            as: "destination",
            required: true,
          },
          {
            model: SyncSource,
            as: "source",
            required: true,
          },
        ],
        where: {
          id: syncId,
          "$destination.userId$": sessionUserId,
          "$source.userId$": sessionUserId,
        },
      });
      if (!sync) {
        return res.status(403);
      }
      sync.destroy();
    }
    return res.redirect("/");
  }
);

export { SyncController };
