import axios from 'axios';
import crypto from 'crypto';
import { salesforceConfig, requireSalesforceConfig } from '../config/salesforce.js';

// Temporary in-memory storage for PKCE verifiers.
// Good for local development / assignment.
// For production, use a database or server-side session store.
const pkceStore = new Map();

function generateCodeVerifier() {
  return crypto.randomBytes(64).toString('base64url');
}

function generateCodeChallenge(codeVerifier) {
  return crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
}

export function buildAuthorizationUrl(state) {
  requireSalesforceConfig();

  const codeVerifier = generateCodeVerifier();

  const codeChallenge = generateCodeChallenge(codeVerifier);

  pkceStore.set(state, codeVerifier);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: salesforceConfig.clientId,
    redirect_uri: salesforceConfig.redirectUri,
    scope: 'api refresh_token',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });

  return `${salesforceConfig.loginUrl}/services/oauth2/authorize?${params.toString()}`;
}

export async function exchangeCodeForTokens(code, state) {
  requireSalesforceConfig();

  const codeVerifier = pkceStore.get(state);

  if (!codeVerifier) {
    throw new Error('PKCE code verifier not found or expired');
  }

  pkceStore.delete(state);

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    client_id: salesforceConfig.clientId,
    client_secret: salesforceConfig.clientSecret,
    redirect_uri: salesforceConfig.redirectUri,
    code_verifier: codeVerifier
  });

  const { data } = await axios.post(
    `${salesforceConfig.loginUrl}/services/oauth2/token`,
    body,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  return data;
}

export async function refreshAccessToken(refreshToken) {
  requireSalesforceConfig();

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: salesforceConfig.clientId,
    client_secret: salesforceConfig.clientSecret
  });

  const { data } = await axios.post(
    `${salesforceConfig.loginUrl}/services/oauth2/token`,
    body,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  return data;
}