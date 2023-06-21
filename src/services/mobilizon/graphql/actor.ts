import { gql } from "graphql-request";

export const ActorFragment = gql`
  fragment ActorFragment on Actor {
    id
    avatar {
      id
      url
      __typename
    }
    type
    preferredUsername
    name
    domain
    summary
    url
    __typename
  }
`;
