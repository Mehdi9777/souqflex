// Vercel serverless catch-all for SouqFlex. Every /api/* request is delegated
// to the framework-agnostic core in server/api-core.mjs.
import handleRequest from '../server/api-core.mjs';

export default async function handler(req, res) {
  return handleRequest(req, res);
}
