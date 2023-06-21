import { Router } from "express";
import { body, validationResult } from "express-validator";
import { SOURCE_TYPES, SyncSource } from "../models/sync.js";
import { MobilizonOAuthApplication, MobilizonOAuthApplicationToken } from "../models/mobilizon_oauth_application.model.js";
import { userMemberships } from "../services/mobilizon.js";
import { IMember } from "../services/mobilizon/interfaces/member.js";

const roles = {
  'ADMINISTRATOR': 10,
  'MODERATOR': 5,
  'MEMBER': 3
} as Record<string, number>

const DestinationController = Router();

DestinationController.get("/", async (req, res) => {
  const destinations = await SyncSource.findAll();
  return res.render("destinations/index", {
    destinations
  });
});

DestinationController.get("/new", async (req, res) => {
    const user = req.session.user;
    if (!user) return;
    console.debug('DestinationController new', user);
    const mobilizonOAuthAppToken = await MobilizonOAuthApplicationToken.findOne({
        where: {
            userId: user.id
        },
        order: [
          ['createdAt', 'DESC']
        ],
        limit: 1,
        group: 'federatedIdentity',
        include: MobilizonOAuthApplication
    });
    if (!mobilizonOAuthAppToken) {
      return res.redirect('/destinations');
    }
    const memberships = await userMemberships(mobilizonOAuthAppToken.app.hostname, mobilizonOAuthAppToken.accessToken);
    const deduplicatedMemberships = (memberships?.elements ?? []).reduce((acc, membership) => {
      const existing = acc[membership.parent.url];
      if (!existing || roles[existing.role] <= roles[membership.role]) {
        acc[membership.parent.url] = membership;
      }
      return acc;
    }, {} as Record<string, IMember>)

    return res.render("destinations/new", {
      total: memberships?.total,
      memberships: Object.values(deduplicatedMemberships)
    });
  });

DestinationController.post(
  "/new",
  body("url").isURL(),
  // body("name").isString().isEmpty(),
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
      sourceType: req.body.sourceType
    });
    syncRelation.save();
    return res.redirect('/sources')
  }
);

export { DestinationController };
