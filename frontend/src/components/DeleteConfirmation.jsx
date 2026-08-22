import Modal from './Modal';
import { recordTitle } from '../utils/helpers';

export default function DeleteConfirmation({ objectName, record, deleting, onCancel, onConfirm }) {
  return (
    <Modal title={`Delete ${objectName}`} onClose={onCancel}>
      <div className="confirm-content"><div className="warning-icon">!</div><h3>Are you sure?</h3><p>You are about to permanently delete <strong>{recordTitle(objectName, record)}</strong>.</p><p className="muted">This action cannot be undone from this application.</p></div>
      <div className="modal-footer"><button className="button button-secondary" onClick={onCancel}>Cancel</button><button className="button button-danger" onClick={onConfirm} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete Record'}</button></div>
    </Modal>
  );
}
