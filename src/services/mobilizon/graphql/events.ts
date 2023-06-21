import { gql } from "graphql-request";
import { ActorFragment } from "./actor.js";

export const memberships = gql`
  query LoggedUserMemberships(
    $membershipName: String
    $page: Int
    $limit: Int
  ) {
    loggedUser {
      id
      memberships(name: $membershipName, page: $page, limit: $limit) {
        total
        elements {
          id
          role
          actor {
            ...ActorFragment
            __typename
          }
          parent {
            ...ActorFragment
            organizedEvents {
              elements {
                id
                title
                picture {
                  id
                  url
                  __typename
                }
                __typename
              }
              total
              __typename
            }
            __typename
          }
          invitedBy {
            ...ActorFragment
            __typename
          }
          __typename
        }
        __typename
      }
      __typename
    }
  }
  ${ActorFragment}
`;
