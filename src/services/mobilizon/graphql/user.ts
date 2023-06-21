import { gql } from "graphql-request";
export const loggedUserInfo = gql`
  query LoggedUser {
    loggedUser {
      id
      email
      defaultActor {
        avatar {
          url
        }
        preferredUsername
        name
      }
    }
  }
`;
