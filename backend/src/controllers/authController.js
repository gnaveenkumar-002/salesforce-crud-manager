import crypto from 'crypto';
import {
  buildAuthorizationUrl,
  exchangeCodeForTokens
} from '../services/salesforceAuthService.js';

export function login(req, res, next) {
  try {
    const state = crypto.randomBytes(24).toString('hex');

    req.session.oauthState = state;

    res.redirect(buildAuthorizationUrl(state));
  } catch (error) {
    next(error);
  }
}

export async function callback(req, res, next) {
  try {
    const {
      code,
      state,
      error,
      error_description
    } = req.query;

    // Salesforce returned an OAuth error
    if (error) {
      throw Object.assign(
        new Error(error_description || error),
        { status: 400 }
      );
    }

    // Validate authorization code + OAuth state
    if (
      !code ||
      !state ||
      state !== req.session.oauthState
    ) {
      throw Object.assign(
        new Error('Invalid OAuth state or authorization code'),
        { status: 400 }
      );
    }

    // Remove state after successful validation
    delete req.session.oauthState;

    // Exchange authorization code + PKCE verifier for tokens
    const tokens = await exchangeCodeForTokens(code, state);

    req.session.salesforce = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      instanceUrl: tokens.instance_url,
      userId: tokens.id
    };

    req.session.save((saveError) => {
      if (saveError) {
        return next(saveError);
      }

      res.redirect(
        `${process.env.FRONTEND_URL}/dashboard`
      );
    });
  } catch (error) {
    console.error('SALESFORCE CALLBACK ERROR:', error);
    console.error('SALESFORCE ERROR RESPONSE:', error.response?.data);
    console.error('SALESFORCE ERROR STATUS:', error.response?.status);

    next(error);
  }
}

export function status(req, res) {
  res.json({
    authenticated: Boolean(req.session.salesforce)
  });
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie('sfcrud.sid');

    res.json({
      success: true
    });
  });
}
export function debugInstance(req, res) {
  if (!req.session.salesforce) {
    return res.status(401).json({ authenticated: false });
  }

  try {
    const url = new URL(req.session.salesforce.instanceUrl);

    res.json({
      authenticated: true,
      instanceHost: url.host,
      protocol: url.protocol
    });
  } catch {
    res.status(500).json({ error: 'Invalid instance URL' });
  }
}