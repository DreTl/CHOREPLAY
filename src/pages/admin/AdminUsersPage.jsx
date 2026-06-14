import { useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/layout/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useGlobalSearch, matchesSearch } from '../../hooks/useGlobalSearch';

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const { users, deleteUser, loading } = useApp();
  const globalSearch = useGlobalSearch();
  const [confirmId, setConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = users.filter((u) =>
    matchesSearch(globalSearch, u.fullName, u.email, u.username, u.role)
  );

  const handleDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    try {
      await deleteUser(confirmId);
      setConfirmId(null);
    } catch (err) {
      alert(err.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="User Management" subtitle="Manage all registered users on the platform" />

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-muted">
                <th className="pb-3 pr-4 font-medium">User</th>
                <th className="pb-3 pr-4 font-medium">Email</th>
                <th className="pb-3 pr-4 font-medium">Role</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-white/10">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt="" className="h-9 w-9 rounded-xl object-cover" />
                      <div>
                        <p className="font-medium text-white">{u.fullName}</p>
                        <p className="text-xs text-text-muted">@{u.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-text-muted">{u.email}</td>
                  <td className="py-4 pr-4">
                    <Badge variant={u.role === 'admin' ? 'danger' : u.role === 'parent' ? 'primary' : 'success'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-4 pr-4">
                    <Badge variant="success">Active</Badge>
                  </td>
                  <td className="py-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="!text-red-400"
                      disabled={u.id === currentUser?.id || u.role === 'admin'}
                      onClick={() => setConfirmId(u.id)}
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-text-muted">No users match your search.</p>
          )}
        </div>
      </Card>

      <Modal isOpen={!!confirmId} onClose={() => setConfirmId(null)} title="Delete User">
        <p className="mb-6 text-sm text-text-muted">This action cannot be undone. All user data will be permanently removed.</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setConfirmId(null)}>Cancel</Button>
          <Button variant="primary" className="!bg-red-500 hover:!bg-red-600" loading={deleting} onClick={handleDelete}>
            Delete User
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminUsersPage;
