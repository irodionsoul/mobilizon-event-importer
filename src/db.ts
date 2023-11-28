import { Sequelize } from "sequelize-typescript";
import {
    Destination,
    FacebookUser,
    MobilizonOAuthApplication,
    MobilizonOAuthApplicationToken,
    SyncRelation,
    SyncRelationAction,
    SyncSource,
    WebHook,
  } from "./models/index.js";
import { User } from "./models/user.js";

export const sequelize = new Sequelize({
    database: "import_mbz_dev",
    dialect: "sqlite",
    username: "root",
    password: "",
    storage: "db/import_mbz_dev.db",
    models: [
      Destination,
      FacebookUser,
      MobilizonOAuthApplication,
      MobilizonOAuthApplicationToken,
      SyncSource,
      SyncRelation,
      SyncRelationAction,
      User,
      WebHook,
    ],
  });
  