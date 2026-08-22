import { displayValue, recordTitle } from '../utils/helpers';

export default function RecordTable({ objectName, fields, records, onView, onEdit, onDelete }) {
  if (!records.length) return <div className="empty-state"><div className="empty-icon">∅</div><h3>No {objectName} records found</h3><p>Create the first record using the button above.</p></div>;
  return (
    <div className="table-shell">
      <div className="table-scroll">
        <table>
          <thead><tr>{fields.map((field) => <th key={field.name}>{field.label}</th>)}<th className="actions-col">Actions</th></tr></thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.Id}>
                {fields.map((field) => <td key={field.name} title={displayValue(record[field.name])}>{displayValue(record[field.name])}</td>)}
                <td className="actions-col">
                  <div className="row-actions">
                    <button className="action-button" title={`View ${recordTitle(objectName, record)}`} onClick={() => onView(record)}>View</button>
                    <button className="action-button" title="Edit" onClick={() => onEdit(record)}>Edit</button>
                    <button className="action-button danger" title="Delete" onClick={() => onDelete(record)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
