import { Destination } from "../models/destination.js";
import { IEvent } from "../models/event.js";
import { MobilizonOAuthApplication, MobilizonOAuthApplicationToken } from "../models/mobilizon_oauth_application.model.js";
import { DESTINATION_TYPES } from "../models/sync.js";
import { WebHook } from "../models/webhook.js";
import { EventVariables, createEvent, searchEventByUrl, updateEvent, userMemberships } from "./mobilizon.js";
import { convertStatus, eventOptions } from "./mobilizon/converter.js";
import { deduplicateMemberships } from "./mobilizon/interfaces/member.js";
import { publishWebhookEvent } from "./webhook.js";

export async function publishEvent(event: IEvent, destination: Destination, userId: number) {
  console.info(`Publishing event ${event.name} (${event.url}) to ${destination.name} (${destination.targetUrl})`)
    switch (destination?.type) {
        case DESTINATION_TYPES.MBZ_DESTINATION:
              const mobilizonOAuthAppToken = await getMobilizonTokens(userId)
              if (!mobilizonOAuthAppToken) {
                console.info(`Could not find mobilizonOAuthAppToken for user ${userId}`)
                return;
              }

              const hostname = mobilizonOAuthAppToken.app.hostname;

              const memberships = await userMemberships(
                hostname,
                mobilizonOAuthAppToken
              );

              console.debug('Current user memberships', memberships)

              if (!memberships) {
                console.info(`Could not find memberships for connected MBZ user`)
                return;
              }
              const deduplicatedMemberships = deduplicateMemberships(memberships);

              const membership = deduplicatedMemberships[destination.targetUrl];
              if (!membership) {
                console.info(`Could not identify matching membership for destination target URL`)
                return;
              }

              const variables: EventVariables = {
                ...event,
                organizerActorId: membership.actor.id,
                attributedToId: membership.parent.id,
                title: event.name,
                beginsOn: event.startDate,
                endsOn: event.endDate,
                status: convertStatus(event.eventStatus),
                options: eventOptions(event),
                externalParticipationUrl: event.url
              }

              if (event.location?.address?.geom) {
                variables.physicalAddress = {
                  street: event.location.address?.streetAddress,
                  locality: event.location.address?.addressLocality,
                  geom: event.location.address?.geom,
                  description: event.location.name,
                  country: event.location.address?.addressCountry,
                  region: event.location.address?.addressRegion
                  // postalCode: event.location.address.addressRegion
                }
              }
              
              const { createEvent: publishedEvent } = await createEvent(hostname, mobilizonOAuthAppToken, variables);
              console.info(`Event ${event.name} published`)
              return publishedEvent;

        case DESTINATION_TYPES.WEBHOOK_DESTINATION:
            const webhook = await WebHook.findOne({
                where: {
                    targetUrl: destination.targetUrl,
                    userId: userId
                }
            })
            if (!webhook) {
                throw "Webhook not found"
            }
            await publishWebhookEvent(event, webhook)
            break;
        default:
          break;
      }
}

export async function updatePublishedEvent(event: IEvent, publishedUrl: string, destination: Destination, userId: number) {
  console.info(`Updating event ${event.name} (${event.url}) to ${destination.name} (${destination.targetUrl})`)
    switch (destination?.type) {
        case DESTINATION_TYPES.MBZ_DESTINATION:
              const mobilizonOAuthAppToken = await getMobilizonTokens(userId)
              if (!mobilizonOAuthAppToken) {
                console.info(`Could not find mobilizonOAuthAppToken for user ${userId}`)
                return;
              }

              const hostname = mobilizonOAuthAppToken.app.hostname;

              const memberships = await userMemberships(
                hostname,
                mobilizonOAuthAppToken
              );

              console.debug('Current user memberships', memberships)

              if (!memberships) {
                console.info(`Could not find memberships for connected MBZ user`)
                return;
              }
              const deduplicatedMemberships = deduplicateMemberships(memberships);

              const membership = deduplicatedMemberships[destination.targetUrl];
              if (!membership) {
                console.info(`Could not identify matching membership for destination target URL`)
                return;
              }

              // search Event by URL in destination instance, and find it's ID
              const resultExistingEvent = await searchEventByUrl(hostname, mobilizonOAuthAppToken, publishedUrl);
              if (resultExistingEvent.interact.__typename !== 'Event') {
                console.info(`Could not find existing event to update`)
                return;
              }
              const existingEventId = resultExistingEvent.interact.id;

              const { updateEvent: updatedEvent } = await updateEvent(hostname, mobilizonOAuthAppToken, {
                ...event,
                organizerActorId: membership.actor.id,
                attributedToId: membership.parent.id,
                title: event.name,
                beginsOn: event.startDate,
                id: existingEventId
              });
              return updatedEvent;

        case DESTINATION_TYPES.WEBHOOK_DESTINATION:
            const webhook = await WebHook.findOne({
                where: {
                    targetUrl: destination.targetUrl,
                    userId: userId
                }
            })
            if (!webhook) {
                throw "Webhook not found"
            }
            await publishWebhookEvent(event, webhook)
            break;
        default:
          break;
      }
}

async function getMobilizonTokens(userId: number) {
  return MobilizonOAuthApplicationToken.findOne({
    where: {
      userId: userId,
    },
    order: [["createdAt", "DESC"]],
    limit: 1,
    group: "federatedIdentity",
    include: MobilizonOAuthApplication,
  });
}