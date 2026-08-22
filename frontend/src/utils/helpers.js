export function displayValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

export function recordTitle(objectName, record) {
  if (objectName === 'Lead' || objectName === 'Contact') {
    return [record.FirstName, record.LastName].filter(Boolean).join(' ') || record.Id;
  }
  return record.Name || record.Subject || record.CaseNumber || record.Id;
}
