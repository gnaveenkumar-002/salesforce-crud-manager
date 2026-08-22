import { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ObjectSelector from '../components/ObjectSelector';
import RecordTable from '../components/RecordTable';
import Modal from '../components/Modal';
import RecordForm from '../components/RecordForm';
import DeleteConfirmation from '../components/DeleteConfirmation';
import Toast from '../components/Toast';
import { objectConfig } from '../config/objectConfig';
import { createRecord, deleteRecord, getRecord, listRecords, logout, updateRecord } from '../services/api';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { recordTitle } from '../utils/helpers';

export default function Dashboard({ onLoggedOut }) {
  const [objectName, setObjectName] = useState('Account');
  const [records, setRecords] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [modal, setModal] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [loadError, setLoadError] = useState('');

  const fields = useMemo(() => objectConfig[objectName].fields, [objectName]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const loadFirstPage = useCallback(async () => {
    setLoading(true); setLoadError(''); setNextUrl(null); setRecords([]);
    try {
      const response = await listRecords(objectName);
      setRecords(response.data || []);
      setNextUrl(response.nextUrl || null);
    } catch (error) {
      if (error.response?.status === 401) return onLoggedOut();
      setLoadError(error.response?.data?.message || 'Unable to load Salesforce records.');
    } finally { setLoading(false); }
  }, [objectName, onLoggedOut]);

  useEffect(() => { loadFirstPage(); }, [loadFirstPage]);

  const loadMore = useCallback(async () => {
    if (!nextUrl || loadingMore) return;
    setLoadingMore(true);
    try {
      const response = await listRecords(objectName, nextUrl);
      setRecords((current) => [...current, ...(response.data || [])]);
      setNextUrl(response.nextUrl || null);
    } catch (error) {
      if (error.response?.status === 401) return onLoggedOut();
      showToast(error.response?.data?.message || 'Unable to load more records.', 'error');
    } finally { setLoadingMore(false); }
  }, [nextUrl, loadingMore, objectName, onLoggedOut, showToast]);

  const sentinelRef = useInfiniteScroll({ enabled: Boolean(nextUrl), loading: loadingMore, onLoadMore: loadMore });

  async function handleView(record) {
    try {
      const response = await getRecord(objectName, record.Id);
      setSelectedRecord(response.data); setModal('view');
    } catch (error) { showToast(error.response?.data?.message || 'Unable to load record.', 'error'); }
  }

  async function handleCreate(values) {
    setSaving(true);
    try {
      await createRecord(objectName, values);
      setModal(null); showToast(`${objectName} created successfully.`); await loadFirstPage();
    } catch (error) { showToast(error.response?.data?.message || 'Unable to create record.', 'error'); }
    finally { setSaving(false); }
  }

  async function handleUpdate(values) {
    setSaving(true);
    try {
      await updateRecord(objectName, selectedRecord.Id, values);
      setModal(null); showToast(`${objectName} updated successfully.`); await loadFirstPage();
    } catch (error) { showToast(error.response?.data?.message || 'Unable to update record.', 'error'); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteRecord(objectName, selectedRecord.Id);
      setModal(null); showToast(`${objectName} deleted successfully.`); await loadFirstPage();
    } catch (error) { showToast(error.response?.data?.message || 'Unable to delete record.', 'error'); }
    finally { setDeleting(false); }
  }

  async function handleLogout() {
    try { await logout(); } finally { onLoggedOut(); }
  }

  return (
    <div className="app-shell">
      <Navbar onLogout={handleLogout} />
      <div className="app-body">
        <Sidebar selected={objectName} onSelect={setObjectName} />
        <main className="main-content">
          <div className="page-heading"><div><div className="eyebrow">SALESFORCE DATA</div><h1>{objectConfig[objectName].label}</h1><p>View and manage Salesforce {objectName} records.</p></div><button className="button button-primary" onClick={() => { setSelectedRecord(null); setModal('create'); }}>+ Create {objectName}</button></div>
          <div className="control-card"><ObjectSelector value={objectName} onChange={setObjectName} /><div className="field-info"><strong>{fields.length} fields</strong><span>•</span><span>20 records per page</span><span>•</span><span>Infinite scroll</span></div></div>
          {loadError ? <div className="error-state"><h3>Unable to load records</h3><p>{loadError}</p><button className="button button-secondary" onClick={loadFirstPage}>Try Again</button></div> : loading ? <div className="loading-state"><div className="spinner" />Loading {objectConfig[objectName].label.toLowerCase()}…</div> : <>
            <RecordTable objectName={objectName} fields={fields} records={records} onView={handleView} onEdit={(record) => { setSelectedRecord(record); setModal('edit'); }} onDelete={(record) => { setSelectedRecord(record); setModal('delete'); }} />
            <div ref={sentinelRef} className="scroll-sentinel">{loadingMore ? <><div className="spinner small" />Loading more records…</> : nextUrl ? 'Scroll to load more' : records.length ? 'All available records loaded' : ''}</div>
          </>}
        </main>
      </div>
      <Toast toast={toast} />

      {modal === 'view' && selectedRecord && <Modal title={`${objectName} Details`} onClose={() => setModal(null)}><div className="details-list">{['Id', ...fields.map((f) => f.name)].map((name) => <div className="detail-row" key={name}><span>{name === 'Id' ? 'Salesforce ID' : fields.find((f) => f.name === name)?.label}</span><strong>{selectedRecord[name] || '—'}</strong></div>)}</div><div className="modal-footer"><button className="button button-secondary" onClick={() => setModal(null)}>Close</button><button className="button button-primary" onClick={() => setModal('edit')}>Edit Record</button></div></Modal>}
      {modal === 'create' && <Modal title={`Create ${objectName}`} onClose={() => setModal(null)}><RecordForm fields={fields} submitLabel={`Create ${objectName}`} submitting={saving} onSubmit={handleCreate} onCancel={() => setModal(null)} /></Modal>}
      {modal === 'edit' && selectedRecord && <Modal title={`Edit ${objectName}`} onClose={() => setModal(null)}><RecordForm fields={fields} initialRecord={selectedRecord} submitLabel="Save Changes" submitting={saving} onSubmit={handleUpdate} onCancel={() => setModal(null)} /></Modal>}
      {modal === 'delete' && selectedRecord && <DeleteConfirmation objectName={objectName} record={selectedRecord} deleting={deleting} onCancel={() => setModal(null)} onConfirm={handleDelete} />}
    </div>
  );
}
