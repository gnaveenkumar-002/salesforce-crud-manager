import { OBJECT_CONFIG, assertObject } from '../config/objects.js';
import * as service from '../services/salesforceRecordService.js';

function requireSession(req) {
  if (!req.session.salesforce) {
    const error = new Error('Not authenticated with Salesforce'); error.status = 401; throw error;
  }
  return req.session.salesforce;
}

export function objects(req, res) {
  res.json({ success: true, data: Object.entries(OBJECT_CONFIG).map(([name, config]) => ({ name, label: config.label, fields: config.fields })) });
}

export async function list(req, res, next) {
  try {
    const session = requireSession(req);
    const { records, nextUrl, totalSize } = await service.listRecords(session, req.params.object, req.query.nextUrl || null);
    res.json({ success: true, data: records, nextUrl, totalSize });
  } catch (error) { next(error); }
}

export async function get(req, res, next) {
  try {
    const record = await service.getRecord(requireSession(req), req.params.object, req.params.id);
    res.json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function create(req, res, next) {
  try {
    assertObject(req.params.object);
    const result = await service.createRecord(requireSession(req), req.params.object, req.body || {});
    res.status(201).json({ success: true, data: result });
  } catch (error) { next(error); }
}

export async function update(req, res, next) {
  try {
    const result = await service.updateRecord(requireSession(req), req.params.object, req.params.id, req.body || {});
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}

export async function remove(req, res, next) {
  try {
    const result = await service.deleteRecord(requireSession(req), req.params.object, req.params.id);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}
