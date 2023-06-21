import fetch, { RequestInit, Response } from 'node-fetch';


export async function downloadURL(url: string, options: RequestInit | undefined = undefined): Promise<Response> {
    console.debug(`downloading ${url}`)
    return await fetch(url, options);
}