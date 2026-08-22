export function requireAuth(req, res, next) {
  if (!req.session.salesforce) return res.status(401).json({ success: false, message: 'Salesforce authentication required' });
  next();
}
