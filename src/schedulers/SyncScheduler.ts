import { Destination } from "../models/destination.js";
import { SyncRelation, SyncSource } from "../models/sync.js";
import { Op } from "sequelize";
import { performEventSync } from "../services/syncher.js";

export class SyncScheduler {
  protected schedulerIntervalMs = 5 * 60 * 1000; // 5 min

  private static instance: SyncScheduler;

  // @ts-ignore
  private interval: NodeJS.Timeout;
  private isRunning = false;

  enable() {
    if (!this.schedulerIntervalMs)
      throw new Error("Interval is not correctly set.");

    this.interval = setInterval(() => this.execute(), this.schedulerIntervalMs);
  }

  disable() {
    clearInterval(this.interval);
  }

  async execute() {
    if (this.isRunning === true) {
      console.info(
        "Do not run scheduler %s because the process is already running.",
        this.constructor.name,
      );
      return;
    }

    this.isRunning = true;
    console.info("Starting SyncScheduler");

    try {
      await this.doPerformSync();
    } catch (err) {
      console.error(err, "Cannot execute %s scheduler.", this.constructor.name);
    } finally {
      this.isRunning = false;
    }
  }

  private async doPerformSync() {
    const syncs = await SyncRelation.findAll({
      include: [Destination, SyncSource],
      where: {
        lastSyncedAt: {
          [Op.or]: {
            [Op.eq]: null,
            [Op.lt]: new Date(new Date().getTime() - 6 * 1000),
          },
        },
      },
    });
    console.debug(`Found ${syncs.length} syncs to perform`);
    syncs.forEach(this.handleSync);
  }

  async handleSync(sync: SyncRelation) {
    try {
      await performEventSync(sync);
      SyncRelation.update(
        {
          lastSyncedAt: new Date(),
          lastSyncErrorMessage: null,
        },
        {
          where: {
            [Op.and]: {
              sourceId: sync.sourceId,
              destinationId: sync.destinationId,
            },
          },
        },
      );
    } catch (e) {
      console.error(e);
      SyncRelation.update(
        {
          lastSyncedAt: new Date(),
          // @ts-ignore
          lastSyncErrorMessage: e.toString(),
        },
        {
          where: {
            [Op.and]: {
              sourceId: sync.sourceId,
              destinationId: sync.destinationId,
            },
          },
        },
      );
    }
  }

  static get Instance() {
    return this.instance || (this.instance = new this());
  }
}
