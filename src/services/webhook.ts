import { IEvent } from "../models/event.js";
import { WebHook } from "../models/webhook.js";
import { downloadURL } from "../utils/http.js";

export async function publishWebhookEvent(event: IEvent, webhook: WebHook) {
    await downloadURL(webhook.targetUrl, {
        method: 'POST',
        body: JSON.stringify(event)
    })
}