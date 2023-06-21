import { Router } from "express";
import { fetchEvents } from "../services/facebook.js";
import { downloadURL } from "../utils/http.js";
import { endpointUrl } from "../router.js";


const FacebookController = Router();

const appId = process.env.FB_APP_ID
const appSecret = process.env.FB_APP_SECRET
const configId = process.env.FB_CONFIG_ID
const pageId = process.env.FB_PAGE_ID

FacebookController.get("/login", async (req, res) => {
    res.redirect(302, `https://www.facebook.com/v17.0/dialog/oauth?client_id=${appId}&redirect_uri=${endpointUrl(req)}/facebook/login-callback&state=toto&config_id=${configId}`)
})

FacebookController.get('/login-callback', async (req, res) => {
    const code = req.query.code;
    // const state = req.query.state;
    console.log('Got access code', code);
    const accessTokens = await (await downloadURL(`https://graph.facebook.com/v17.0/oauth/access_token?client_id=${appId}&redirect_uri=${endpointUrl(req)}/facebook/login-callback&client_secret=${appSecret}&code=${code}`)).json() as { 'access_token': string, 'token_type': 'bearer', 'expires_in': number };
    console.log('Got short-lived access token', accessTokens.access_token);
    const longTokens = await (await downloadURL(`https://graph.facebook.com/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${accessTokens.access_token}`)).json() as { 'access_token': string, 'token_type': 'bearer', 'expires_in': number };
    console.log('Got long-lived access token', longTokens.access_token);
    const userAccessToken = longTokens.access_token;
    const profile = await (await downloadURL(`https://graph.facebook.com/me?fields=id,name,email&access_token=${userAccessToken}`)).json() as { 'id': string, 'name': string, 'email': string };
    console.log('Got profile', profile);
    req.session.fbUser = {
      ...profile,
      access_token: userAccessToken,
    }
    
    return res.redirect('/');
})

FacebookController.post('/page', async (req, res) => {
  const pageAccessToken = await (await downloadURL(`https://graph.facebook.com/${pageId}?fields=access_token&access_token=${req.session.fbUser?.access_token}`)).json() as { 'access_token': string };
    console.log('Got page access token', pageAccessToken);
    const events = await (await downloadURL(`https://graph.facebook.com/me/events?access_token=${pageAccessToken['access_token']}`)).json();
    console.log('Got page events', events);
    return res.json({ events })
})

FacebookController.get("/events", async (req, res) => {
  const events = await fetchEvents(req.query.pageId as string);
  return res.status(200).json(events);
});

export { FacebookController };
