import { useState, useEffect } from 'react';
import { getGroups, getGroupById, addGroup, editGroup, deleteGroup } from './services/groupService';

export default function App() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ group_id: null, group_name: '', active: 'yes' });
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [toast, setToast] = useState(null);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  // State filter
  const [filter, setFilter] = useState({ id: '', name: '', active: '' });

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const fetchGroups = async (currentPage = page, currentFilter = filter) => {
    setLoading(true);
    const result = await getGroups(currentPage, currentFilter);
    setLoading(false);

    if (result.success) {
      setGroups(result.data.data);
      setPagination(result.data.pagination);
    } else {
      showToast('error', result.messages[0]);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  
  const handleFilter = () => {
    setPage(1);
    fetchGroups(1, filter);
  };

  
  const handleResetFilter = () => {
    const empty = { id: '', name: '', active: '' };
    setFilter(empty);
    setPage(1);
    fetchGroups(1, empty);
  };

  
  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchGroups(newPage, filter);
  };

  const handleTambah = () => {
    setForm({ group_id: null, group_name: '', active: 'yes' });
    setIsEdit(false);
    setShowForm(true);
  };

  const handleEdit = async (id) => {
    const result = await getGroupById(id);
    if (result.success) {
      setForm(result.data.data);
      setIsEdit(true);
      setShowForm(true);
    } else {
      showToast('error', result.messages[0]);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus group ini?')) return;
    const result = await deleteGroup(id);
    showToast(result.success ? 'success' : 'error', result.messages[0]);
    if (result.success) fetchGroups();
  };

  const handleSubmit = async () => {
    if (!form.group_name.trim()) {
      showToast('error', 'Nama group tidak boleh kosong');
      return;
    }
    const result = isEdit
      ? await editGroup(form.group_id, form.group_name, form.active)
      : await addGroup(form.group_name, form.active);

    showToast(result.success ? 'success' : 'error', result.messages[0]);
    if (result.success) {
      setShowForm(false);
      fetchGroups();
    }
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">Group Management</h2>

      
      {toast && (
        <div className={`alert alert-${toast.type === 'success' ? 'success' : 'danger'} alert-dismissible`}>
          {toast.message}
        </div>
      )}

      
      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label">ID</label>
              <input
                className="form-control"
                placeholder="Cari ID..."
                value={filter.id}
                onChange={(e) => setFilter({ ...filter, id: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Nama Group</label>
              <input
                className="form-control"
                placeholder="Cari nama..."
                value={filter.name}
                onChange={(e) => setFilter({ ...filter, name: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={filter.active}
                onChange={(e) => setFilter({ ...filter, active: e.target.value })}
              >
                <option value="">Semua</option>
                <option value="yes">Active</option>
                <option value="no">Inactive</option>
              </select>
            </div>
            <div className="col-md-3 d-flex gap-2">
              <button className="btn btn-primary w-100" onClick={handleFilter}>
                Cari
              </button>
              <button className="btn btn-secondary w-100" onClick={handleResetFilter}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      
      <button className="btn btn-success mb-3" onClick={handleTambah}>
        + Tambah Group
      </button>

      
      {showForm && (
        <div className="card mb-3">
          <div className="card-header">
            <strong>{isEdit ? 'Edit Group' : 'Tambah Group'}</strong>
          </div>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label">Nama Group</label>
              <input
                className="form-control"
                value={form.group_name}
                onChange={(e) => setForm({ ...form, group_name: e.target.value })}
                placeholder="Masukkan nama group"
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.value })}
              >
                <option value="yes">Active</option>
                <option value="no">Inactive</option>
              </select>
            </div>
            <button className="btn btn-primary me-2" onClick={handleSubmit}>
              Simpan
            </button>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)}>
              Batal
            </button>
          </div>
        </div>
      )}

      
      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Nama Group</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center">Memuat data...</td>
              </tr>
            ) : groups.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center">Tidak ada data</td>
              </tr>
            ) : (
              groups.map((g) => (
                <tr key={g.group_id}>
                  <td>{g.group_id}</td>
                  <td>{g.group_name}</td>
                  <td>
                    <span className={`badge bg-${g.active === 'yes' ? 'success' : 'secondary'}`}>
                      {g.active === 'yes' ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-warning btn-sm me-2"
                      onClick={() => handleEdit(g.group_id)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(g.group_id)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      
      {pagination.total_pages > 1 && (
        <nav>
          <ul className="pagination">
            {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((p) => (
              <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                <button className="page-link" onClick={() => handlePageChange(p)}>
                  {p}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}