import React, { useState, useEffect, useCallback } from 'react';
import {
  FaHeadset,
  FaCheckCircle,
  FaTimesCircle,
  FaReply,
  FaInbox,
  FaExclamationTriangle,
  FaTrash,
  FaSync,
} from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import Toast from './Toast';
import { AdminPage, AdminPageHeader, AdminStatTile, AdminEmptyState } from './ui';

interface SupportTicket {
  _id: string;
  name: string;
  email: string;
  role: string;
  type: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'closed';
  adminReply?: string;
  repliedBy?: string;
  repliedAt?: string;
  createdAt: string;
}

const statusClasses: Record<string, string> = {
  open: 'bg-amber-50 text-amber-700 border-amber-200',
  in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
  closed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const SupportManagement: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [summary, setSummary] = useState({ total: 0, open: 0, in_progress: 0, closed: 0 });
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'closed'>('all');
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' } | null>(null);

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getSupportTickets(filter);
      if (res.data?.success) {
        setTickets(res.data.data || []);
        if (res.data.summary) setSummary(res.data.summary);
      }
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to load support tickets', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleReply = async (id: string) => {
    if (!replyText.trim()) {
      setToast({ message: 'Reply cannot be empty', type: 'error' });
      return;
    }
    setBusyId(id);
    try {
      const res = await adminAPI.updateSupportTicket(id, {
        adminReply: replyText.trim(),
        status: 'closed',
      });
      if (res.data?.success) {
        setReplyText('');
        setReplyingId(null);
        setToast({ message: 'Reply saved & emailed to user', type: 'success' });
        await loadTickets();
      }
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to send reply', type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (id: string, status: 'open' | 'in_progress' | 'closed') => {
    setBusyId(id);
    try {
      await adminAPI.updateSupportTicket(id, { status });
      setToast({ message: `Ticket marked ${status.replace('_', ' ')}`, type: 'success' });
      await loadTickets();
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to update status', type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this support ticket permanently?')) return;
    setBusyId(id);
    try {
      await adminAPI.deleteSupportTicket(id);
      setToast({ message: 'Ticket deleted', type: 'success' });
      await loadTickets();
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to delete ticket', type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminPage>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <AdminPageHeader
        title="Support & Help Inbox"
        subtitle="Live tickets submitted from the Customer, Vendor & Delivery app Help screen"
        icon={<FaHeadset />}
        actions={
          <button
            onClick={loadTickets}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 shadow-sm"
          >
            <FaSync className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStatTile label="Total Tickets" value={summary.total} tone="slate" />
        <AdminStatTile label="Open" value={summary.open} tone="amber" sub="Needs reply" />
        <AdminStatTile label="In Progress" value={summary.in_progress} tone="blue" />
        <AdminStatTile label="Resolved" value={summary.closed} tone="emerald" />
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'open', 'in_progress', 'closed'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition capitalize ${
              filter === st
                ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500 text-sm">
          Loading real support tickets...
        </div>
      ) : tickets.length === 0 ? (
        <AdminEmptyState
          icon={<FaInbox />}
          title="No Support Tickets Found"
          description="Submissions from the mobile app Contact Admin form automatically appear here and are saved in MongoDB."
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-gray-900 text-sm">{t.subject}</span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${statusClasses[t.status] || statusClasses.open}`}>
                      {t.status.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {t.role || 'customer'}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700">
                      {t.type}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {t.name} • <a href={`mailto:${t.email}`} className="text-orange-600 hover:underline">{t.email}</a> •{' '}
                    {new Date(t.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {t.status !== 'closed' ? (
                    <button
                      disabled={busyId === t._id}
                      onClick={() => handleStatusChange(t._id, 'closed')}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
                    >
                      <FaCheckCircle /> Close
                    </button>
                  ) : (
                    <button
                      disabled={busyId === t._id}
                      onClick={() => handleStatusChange(t._id, 'open')}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                    >
                      <FaExclamationTriangle /> Reopen
                    </button>
                  )}
                  <button
                    disabled={busyId === t._id}
                    onClick={() => handleDelete(t._id)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                    title="Delete ticket"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 border border-gray-100 whitespace-pre-wrap">
                {t.message}
              </p>

              {t.adminReply ? (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <FaReply /> Admin Reply {t.repliedBy ? `(${t.repliedBy})` : ''}
                  </div>
                  <p className="whitespace-pre-wrap">{t.adminReply}</p>
                </div>
              ) : replyingId === t._id ? (
                <div className="space-y-2 pt-1">
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type reply (will be saved here & emailed to the user)..."
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      disabled={busyId === t._id}
                      onClick={() => handleReply(t._id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <FaReply /> Send Reply & Close
                    </button>
                    <button
                      onClick={() => { setReplyingId(null); setReplyText(''); }}
                      className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 flex items-center gap-1"
                    >
                      <FaTimesCircle /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => { setReplyingId(t._id); setReplyText(''); }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 text-xs font-bold hover:bg-orange-100"
                >
                  <FaReply /> Reply via Email
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
};

export default SupportManagement;
