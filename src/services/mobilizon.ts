import fetch from "node-fetch";
import { graphQLQuery } from "./mobilizon/graphql/index.js";
import { loggedUserInfo } from "./mobilizon/graphql/user.js";
import { memberships } from "./mobilizon/graphql/events.js";
import { ILoggedUser } from './mobilizon/interfaces/loggedUser.js'

export interface Application {
  client_id: string;
  client_secret: string;
  name: string;
  redirect_uri: string[];
  scope: string;
  website: string;
}

export interface Error {
  error: "invalid_scope" | "server_error" | "slow_down";
  error_description: string;
}

export async function registerApplication(
  host: string,
  name: string,
  redirect_uris: string[],
  scopes: string,
  website: string | undefined = undefined
): Promise<Application | undefined> {
  const data = new URLSearchParams();
  data.append("name", name);
  redirect_uris.forEach((redirect_uri) => {
    data.append("redirect_uri", redirect_uri);
  });
  data.append("scope", scopes);
  if (website) {
    data.append("website", website);
  }
  console.debug("data", data.toString());

  try {
    const res = await fetch(`http://${host}/apps`, {
      method: "POST",
      body: data,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        // 'Accept': 'application/json'
      },
    });
    const result = (await res.json()) as Application | Error;
    if (result.hasOwnProperty("error")) {
      throw result;
    }
    return result as Application;
  } catch (error) {
    console.error(error);
  }
}

export async function userInfo(host: string, authToken: string) {
  return (await graphQLQuery<{
    loggedUser: ILoggedUser;
  }>(host, authToken, loggedUserInfo)).loggedUser;
}

export async function userMemberships(host: string, authToken: string) {
  return (await graphQLQuery<{
    loggedUser: Pick<ILoggedUser, 'id' | 'memberships'>;
  }>(host, authToken, memberships)).loggedUser.memberships;
}
