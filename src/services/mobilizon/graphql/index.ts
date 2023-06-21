import { GraphQLClient } from "graphql-request";

export async function graphQLQuery<T>(host: string, authToken: string, query: string) {
    const endpoint = `http://${host}/api`;
    const client = new GraphQLClient(endpoint, {
        headers: {
            authorization: `Bearer ${authToken}`,
        }
    });

    return await client.request<T>(query);
}