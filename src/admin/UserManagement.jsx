import React, { useCallback, useEffect, useState } from 'react';
import { FaEye, FaSearch, FaToggleOff, FaToggleOn } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AdminLayout from '../components/AdminLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage } from '../services/api';
import recommendationService from '../services/recommendationService';

export function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await recommendationService.getAdminUsers({ search });
      setUsers(res.data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (u) => {
    const nextStatus = u.status === 'active' ? 'inactive' : 'active';
    try {
      await recommendationService.updateUserStatus(u._id, nextStatus);
      toast.success(`User ${u.email} marked as ${nextStatus}.`);
      await loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AdminLayout title="Customer Management" subtitle="Search customer accounts and manage active status">
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4">
        <div className="input-group" style={{ maxWidth: 420 }}>
          <span className="input-group-text bg-light"><FaSearch className="text-muted" /></span>
          <input
            type="search"
            className="form-control"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading customer accounts..." />
      ) : (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-4 text-muted">No users found.</td></tr>
                ) : (
                  users.map((u) => (
                    <tr key={u._id}>
                      <td className="fw-semibold">{u.firstName} {u.lastName}</td>
                      <td>{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'bg-primary' : 'bg-secondary'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.status === 'active' ? 'bg-success' : 'bg-danger'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="text-muted">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm me-1"
                          onClick={() => setSelectedUser(u)}
                          title="View customer details"
                        >
                          <FaEye />
                        </button>
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              u.status === 'active' ? 'btn-outline-danger' : 'btn-outline-success'
                            }`}
                            onClick={() => handleToggleStatus(u)}
                          >
                            {u.status === 'active' ? (
                              <><FaToggleOff className="me-1" /> Deactivate</>
                            ) : (
                              <><FaToggleOn className="me-1" /> Activate</>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="card border-0 shadow-sm rounded-4 p-4 mt-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">
              Customer Details: {selectedUser.firstName} {selectedUser.lastName}
            </h5>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>
          <div className="row g-3 small">
            <div className="col-md-4"><strong>User ID:</strong> <code>{selectedUser._id}</code></div>
            <div className="col-md-4"><strong>Email:</strong> {selectedUser.email}</div>
            <div className="col-md-4"><strong>Phone:</strong> {selectedUser.phone || '—'}</div>
            <div className="col-md-4"><strong>Role:</strong> {selectedUser.role}</div>
            <div className="col-md-4"><strong>Status:</strong> {selectedUser.status}</div>
            <div className="col-md-4">
              <strong>Created:</strong>{' '}
              {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : '—'}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default UserManagement;
