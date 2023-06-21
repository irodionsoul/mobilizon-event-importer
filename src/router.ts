import { Request } from "express"
import { config } from "./config.js";

export const endpointUrl = (req: Request) => `${req.protocol}://${req.hostname}:${config.API_PORT}`