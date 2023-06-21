import { downloadURL } from "../utils/http.js";

export async function finger(federatedIdentity: string) {
    const domain = federatedIdentity.split('@')[1];
    const endpoint = `http://${domain}/.well-known/webfinger?resource=acct:${federatedIdentity}`;
    const res = await downloadURL(endpoint)
    return await res.json();
}