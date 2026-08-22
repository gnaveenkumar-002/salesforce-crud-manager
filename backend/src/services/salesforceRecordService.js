import axios from 'axios';
import https from 'https';
import { salesforceConfig } from '../config/salesforce.js';
import { assertObject, soqlFields } from '../config/objects.js';
import { refreshAccessToken } from './salesforceAuthService.js';

const salesforceHttpsAgent = new https.Agent({
  family: 4
});

function instanceApiUrl(session) {
  return `${session.instanceUrl}/services/data/${salesforceConfig.apiVersion}`;
}

async function request(session, config) {
  try {
    return await axios({
      ...config,
      httpsAgent: salesforceHttpsAgent,
      headers: {
        ...(config.headers || {}),
        Authorization: `Bearer ${session.accessToken}`
      }
    });
  } catch (error) {
    if (error.response?.status === 401 && session.refreshToken) {
      const refreshed = await refreshAccessToken(session.refreshToken);

      session.accessToken = refreshed.access_token;

      if (refreshed.instance_url) {
        session.instanceUrl = refreshed.instance_url;
      }

      return axios({
        ...config,
        httpsAgent: salesforceHttpsAgent,
        headers: {
          ...(config.headers || {}),
          Authorization: `Bearer ${session.accessToken}`
        }
      });
    }

    throw error;
  }
}

function normalizeSalesforceError(error) {
  const data = error.response?.data;

  if (Array.isArray(data)) {
    return data
      .map((x) => x.message || x.errorCode)
      .join('; ');
  }

  return data?.message ||
    data?.error_description ||
    error.message;
}

export async function listRecords(
  session,
  objectName,
  nextUrl = null
) {
  assertObject(objectName);

  const url =
    nextUrl ||
    `${instanceApiUrl(session)}/query?q=${encodeURIComponent(
      `SELECT ${soqlFields(objectName)} FROM ${objectName} ORDER BY CreatedDate DESC LIMIT 20`
    )}`;

  if (
    nextUrl &&
    !nextUrl.startsWith(
      `${session.instanceUrl}/services/data/`
    )
  ) {
    const err = new Error('Invalid pagination URL');
    err.status = 400;
    throw err;
  }

  try {
    const { data } = await request(session, {
      method: 'GET',
      url
    });

    return {
      records: data.records,
      nextUrl: data.nextRecordsUrl
        ? `${session.instanceUrl}${data.nextRecordsUrl}`
        : null,
      totalSize: data.totalSize
    };
  } catch (error) {
    const e = new Error(
      normalizeSalesforceError(error)
    );

    e.status = error.response?.status || 500;

    throw e;
  }
}

export async function getRecord(
  session,
  objectName,
  id
) {
  assertObject(objectName);

  try {
    const { data } = await request(session, {
      method: 'GET',
      url: `${instanceApiUrl(session)}/sobjects/${objectName}/${encodeURIComponent(id)}`
    });

    return data;
  } catch (error) {
    const e = new Error(
      normalizeSalesforceError(error)
    );

    e.status = error.response?.status || 500;

    throw e;
  }
}

export async function createRecord(
  session,
  objectName,
  payload
) {
  const config = assertObject(objectName);

  const allowed = new Set(
    config.fields.map((f) => f.name)
  );

  const body = Object.fromEntries(
    Object.entries(payload).filter(([key]) =>
      allowed.has(key)
    )
  );

  try {
    const { data } = await request(session, {
      method: 'POST',
      url: `${instanceApiUrl(session)}/sobjects/${objectName}/`,
      data: body,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    return data;
  } catch (error) {
    const e = new Error(
      normalizeSalesforceError(error)
    );

    e.status = error.response?.status || 500;

    throw e;
  }
}

export async function updateRecord(
  session,
  objectName,
  id,
  payload
) {
  const config = assertObject(objectName);

  const allowed = new Set(
    config.fields.map((f) => f.name)
  );

  const body = Object.fromEntries(
    Object.entries(payload).filter(([key]) =>
      allowed.has(key)
    )
  );

  try {
    await request(session, {
      method: 'PATCH',
      url: `${instanceApiUrl(session)}/sobjects/${objectName}/${encodeURIComponent(id)}`,
      data: body,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    return {
      success: true
    };
  } catch (error) {
    const e = new Error(
      normalizeSalesforceError(error)
    );

    e.status = error.response?.status || 500;

    throw e;
  }
}

export async function deleteRecord(
  session,
  objectName,
  id
) {
  assertObject(objectName);

  try {
    await request(session, {
      method: 'DELETE',
      url: `${instanceApiUrl(session)}/sobjects/${objectName}/${encodeURIComponent(id)}`
    });

    return {
      success: true
    };
  } catch (error) {
    const e = new Error(
      normalizeSalesforceError(error)
    );

    e.status = error.response?.status || 500;

    throw e;
  }
}