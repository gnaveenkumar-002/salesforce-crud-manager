import dotenv from 'dotenv';
dotenv.config();

export const salesforceConfig = {
  loginUrl: process.env.SALESFORCE_LOGIN_URL || 'https://login.salesforce.com',
  clientId: process.env.SALESFORCE_CLIENT_ID,
  clientSecret: process.env.SALESFORCE_CLIENT_SECRET,
  redirectUri: process.env.SALESFORCE_REDIRECT_URI,
  apiVersion: process.env.SALESFORCE_API_VERSION || 'v65.0'
};

export function requireSalesforceConfig() {
  const missing = Object.entries({
    SALESFORCE_CLIENT_ID: salesforceConfig.clientId,
    SALESFORCE_CLIENT_SECRET: salesforceConfig.clientSecret,
    SALESFORCE_REDIRECT_URI: salesforceConfig.redirectUri
  }).filter(([, value]) => !value).map(([key]) => key);
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`);
}
