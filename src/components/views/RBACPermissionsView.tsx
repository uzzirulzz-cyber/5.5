import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Save,
  Key,
  Users,
  Check,
  X,
} from 'lucide-react';
import { RoleDefinition } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const RBACPermissionsView: React.FC = () => {
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const permissionModules = [
    {
      group: 'E-Commerce & Orders',
      permissions: [
        { id: 'orders.view', label: 'View Orders' },
        { id: 'orders.edit', label: 'Edit & Fulfill Orders' },
        { id: 'orders.delete', label: 'Cancel / Refund Orders' },
        { id: 'products.manage', label: 'Manage Products & Variants' },
        { id: 'coupons.manage', label: 'Create & Edit Promo Codes' },
      ],
    },
    {
      group: 'Digital Vault & IPTV',
      permissions: [
        { id: 'licenses.view', label: 'Inspect License Keys' },
        { id: 'licenses.upload', label: 'Batch Upload Raw Keys' },
        { id: 'licenses.revoke', label: 'Revoke License Keys' },
        { id: 'iptv.sync', label: 'Sync IPTV Edge Clusters' },
        { id: 'iptv.manage', label: 'Add/Remove Streaming Nodes' },
      ],
    },
    {
      group: 'Finance & Treasury',
      permissions: [
        { id: 'ledger.view', label: 'View Double-Entry Ledger' },
        { id: 'ledger.post', label: 'Post Manual Accounting Entries' },
        { id: 'gateways.manage', label: 'Configure Payment Gateways & API Keys' },
        { id: 'proofs.moderate', label: 'Approve / Reject Wire Slips' },
        { id: 'affiliates.payout', label: 'Disburse Partner Commissions' },
      ],
    },
    {
      group: 'Security & System Control',
      permissions: [
        { id: 'security.firewall', label: 'Manage Firewall IP Rules' },
        { id: 'security.audit', label: 'Export SOC2 Audit Logs' },
        { id: 'rbac.manage', label: 'Alter Staff Roles & Permissions' },
        { id: 'cms.builder', label: 'Modify Live Storefront CMS Theme' },
      ],
    },
  ];

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<RoleDefinition[]>('/api/roles');
      setRoles(data);
      if (!selectedRole && data.length > 0) {
        setSelectedRole(data[0]);
      } else if (selectedRole) {
        const updated = data.find(r => r.id === selectedRole.id);
        if (updated) setSelectedRole(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleTogglePerm = (permId: string) => {
    if (!selectedRole) return;
    const current = selectedRole.permissions;
    let next: string[];
    if (current.includes(permId)) {
      next = current.filter(p => p !== permId);
    } else {
      next = [...current, permId];
    }
    setSelectedRole({ ...selectedRole, permissions: next });
  };

  const handleSaveRole = async () => {
    if (!selectedRole) return;
    try {
      await apiFetch(`/api/roles/${selectedRole.id}`, {
        method: 'PATCH',
        body: JSON.stringify(selectedRole),
      });
      showToast(`Permissions updated for role: ${selectedRole.name}`);
      fetchRoles();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/roles', {
        method: 'POST',
        body: JSON.stringify({
          name: newRoleName,
          description: newRoleDesc,
          permissions: ['orders.view', 'products.manage'],
          usersCount: 0,
        }),
      });
      setShowCreateModal(false);
      setNewRoleName('');
      setNewRoleDesc('');
      showToast('New customized role created');
      fetchRoles();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">RBAC & Granular Staff Access Control</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Define role boundaries, security scopes, and administrative privileges across all 22 core modules.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Create Custom Role</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Role List (4 cols) */}
        <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            System Defined Roles
          </span>

          <div className="space-y-2">
            {roles.map(r => {
              const isSelected = selectedRole?.id === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedRole(r)}
                  className={`rounded-xl p-3.5 border transition-all cursor-pointer space-y-1 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-950/40'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{r.name}</span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                      {r.usersCount} Staff
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">{r.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Permissions Matrix (8 cols) */}
        <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-6">
          {selectedRole ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white">Privileges for {selectedRole.name}</h3>
                  <span className="text-xs text-indigo-400">
                    {selectedRole.permissions.length} active permissions granted
                  </span>
                </div>

                <button
                  onClick={handleSaveRole}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Role Permissions</span>
                </button>
              </div>

              <div className="space-y-6">
                {permissionModules.map((mod, i) => (
                  <div key={i} className="space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      {mod.group}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {mod.permissions.map(p => {
                        const checked = selectedRole.permissions.includes(p.id);
                        return (
                          <div
                            key={p.id}
                            onClick={() => handleTogglePerm(p.id)}
                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                              checked
                                ? 'bg-indigo-950/30 border-indigo-500/40 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <span className="text-xs font-medium">{p.label}</span>
                            <div
                              className={`h-4 w-4 rounded flex items-center justify-center border ${
                                checked
                                  ? 'bg-indigo-600 border-indigo-500 text-white'
                                  : 'border-slate-700 bg-slate-900'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-slate-500 text-xs">
              Select a role on the left to configure access control rules.
            </div>
          )}
        </div>
      </div>

      {/* Create Role Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateRole}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Create Custom Staff Role</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Role Title</label>
                <input
                  required
                  type="text"
                  value={newRoleName}
                  onChange={e => setNewRoleName(e.target.value)}
                  placeholder="e.g. VIP Concierge Manager"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={newRoleDesc}
                  onChange={e => setNewRoleDesc(e.target.value)}
                  placeholder="Describe operational responsibilities..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Create Role
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
