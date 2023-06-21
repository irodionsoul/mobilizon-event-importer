import "dotenv/config";
import cors from "cors";
import express, { Application, Request, Response } from "express";
import { config } from "./config.js";
import { ExceptionsHandler } from "./middlewares/exceptions.handler.js";
import { UnknownRoutesHandler } from "./middlewares/unknownRoutes.handler.js";
import {
  CrawlController,
  DestinationController,
  FacebookController,
  MobilizonOAuthController,
  SourceController,
  SyncController,
} from "./controllers/index.js";
import path from "path";
import bodyParser from "body-parser";
import { fileURLToPath } from "url";
import { Sequelize } from "sequelize-typescript";
import {
  Destination,
  FacebookUser,
  MobilizonOAuthApplication,
  MobilizonOAuthApplicationToken,
  SyncRelation,
  SyncSource,
  WebHook,
} from "./models/index.js";
import session from "express-session";
import { IUser, User } from "./models/user.js";
import pug from "pug";
import clip from "text-clipper";

const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);

const sequelize = new Sequelize({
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
    User,
    WebHook,
  ], // or [Player, Team],
});

declare module "express-session" {
  interface SessionData {
    user: IUser;
    fbUser: {
      id: string;
      name: string;
      email: string;
      access_token: string;
    };
  }
}

/**
 * On créé une nouvelle "application" express
 */
const app: Application = express();

app.use(express.static(path.join(__dirname, "../dist")));

app.use(
  session({
    resave: false,
    saveUninitialized: true,
    secret: "yolo",
  })
);

/**
 * On dit à Express que l'on souhaite parser le body des requêtes en JSON
 *
 * @example app.post('/', (req) => req.body.prop)
 */
//app.use(express.json())

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.locals.dateFormat = (text: string): string | null => {
  try {
    return Intl.DateTimeFormat("default", {
      hour: "numeric",
      minute: "numeric",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(text));
  } catch {
    return null;
  }
};

app.locals.timeFormat = (text: string): string | null => {
  try {
    return Intl.DateTimeFormat("default", {
      hour: "numeric",
      minute: "numeric",
    }).format(new Date(text));
  } catch {
    return null;
  }
};

app.locals.dayFormat = (text: string): string | null => {
  try {
    return Intl.DateTimeFormat("default", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(text));
  } catch {
    return null;
  }
};

app.locals.sameDay = (day1: string, day2: string): boolean => {
  const date1 = new Date(day1);
  const date2 = new Date(day2);
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

app.locals.clip = (text: string, length = 140): string => {
  return clip.default(text, length, { html: true });
};

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug");
app.engine("pug", pug.renderFile);

/**
 * On dit à Express que l'on souhaite autoriser tous les noms de domaines
 * à faire des requêtes sur notre API.
 */
app.use(cors());

app.use("/crawl", CrawlController);
app.use("/mobilizon/oauth", MobilizonOAuthController);
app.use("/facebook", FacebookController);
app.use("/syncs", SyncController);
app.use("/sources", SourceController);
app.use("/destinations", DestinationController);

/**
 * Homepage (uniquement necessaire pour cette demo)
 */
app.get("/", (req: Request, res: Response) =>
  res.render("home", {
    title: "Mobilizon importer service",
    message: "Hello there!",
    user: req.session.user,
    connections: [req.session.fbUser],
  })
);

/**
 * Pour toutes les autres routes non définies, on retourne une erreur
 */
app.all("*", UnknownRoutesHandler);

/**
 * Gestion des erreurs
 * /!\ Cela doit être le dernier `app.use`
 */
app.use(ExceptionsHandler);

/**
 * On demande à Express d'ecouter les requêtes sur le port défini dans la config
 */
app.listen(config.API_PORT, () => console.log("Silence, ça tourne."));
