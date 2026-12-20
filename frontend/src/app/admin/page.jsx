'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../lib/api';
import AIAssistantModal from '../../components/AIAssistantModal';

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');

  const [auditLogs, setAuditLogs] = useState([]);
  const [payrollDrafts, setPayrollDrafts] = useState([]);

  const [loading, setLoading] = useState(false);

  const [stats, setStats] = useState({
    headcount: 0,
    payrollCost: 0,
    attritionRate: '0%',
    avgSalary: 0
  });

  // HR Creation States
  const [hrEmail, setHrEmail] = useState('');
  const [hrLoading, setHrLoading] = useState(false);
  const [hrError, setHrError] = useState('');
  const [hrCredentials, setHrCredentials] = useState(null);
  const [copied, setCopied] = useState(false);

  // Data fetching
  const fetchAdminData = async () => {
    setLoading(true);

    try {
      const [auditRes, payrollRes, dashboardRes] = await Promise.all([
        API.get('/audit/logs'),
        API.get('/payroll/runs'),
        API.get('/dashboard/admin')
      ]);

      setAuditLogs(auditRes.data || []);
      setPayrollDrafts(payrollRes.data || []);

      const dashboardStats = dashboardRes.data.stats;

      setStats({
        headcount: dashboardStats.headcount,
        payrollCost: dashboardStats.payrollCost,
        attritionRate: `${dashboardStats.attritionRate}%`,
        avgSalary: dashboardStats.avgSalary
      });

    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Create HR
  const handleCreateHR = async (e) => {
    e.preventDefault();

    setHrError('');
    setHrCredentials(null);
    setCopied(false);

    const email = hrEmail.trim().toLowerCase();

    if (!email) {
      setHrError('Please enter an HR email address.');
      return;
    }

    setHrLoading(true);

    try {
      const res = await API.post('/hr', { email });

      setHrCredentials(res.data.credentials);
      setHrEmail('');

    } catch (err) {
      console.error('CREATE HR ERROR:', err);
      console.error('SERVER RESPONSE:', err.response?.data);

      setHrError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to create HR account. Please try again.'
      );
    } finally {
      setHrLoading(false);
    }
  };

  // Copy HR credentials
  const handleCopyCredentials = async () => {
    if (!hrCredentials) return;

    const text = [
      `Email: ${hrCredentials.email}`,
      `Temporary Password: ${hrCredentials.temporaryPassword}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch (err) {
      console.error('Clipboard error:', err);
      setHrError('Unable to copy credentials. Please copy them manually.');
    }
  };

  // Finalize Payroll
  const handleFinalizePayroll = async (payrollId) => {
    if (
      !confirm(
        'Are you sure you want to finalize this payroll? It will be locked permanently.'
      )
    ) return;

    try {
      const res = await API.patch(
        `/payroll/${payrollId}/finalize`
      );

      setPayrollDrafts((prev) =>
        prev.map((run) =>
          run._id === payrollId ? res.data.run : run
        )
      );

      alert(res.data.message || 'Payroll finalized successfully!');

    } catch (err) {
      console.error('FINALIZE PAYROLL ERROR:', err);
      console.error('SERVER RESPONSE:', err.response?.data);
      console.error('STATUS CODE:', err.response?.status);

      alert(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Failed to finalize payroll'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Navigation & Header */}
        <header className="flex flex-wrap justify-between items-center bg-slate-800 p-4 rounded-2xl border border-slate-700 shadow-lg">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-red-500/20 text-red-400 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-red-500/30">
                Admin Control
              </span>

              <h1 className="text-xl font-bold text-white">
                HCM Lite Enterprise Admin
              </h1>
            </div>

            <p className="text-xs text-slate-400 mt-0.5">
              Logged in as {user?.email || 'admin@company.com'}
            </p>
          </div>

          <button
            onClick={logout}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-xs font-semibold rounded-lg text-slate-200 transition"
          >
            Sign Out
          </button>
        </header>

        {/* 4 Core Admin KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400">Total Headcount</p>
            <p className="text-2xl font-bold text-white mt-1">
              {stats.headcount}
            </p>
            <span className="text-[10px] text-emerald-400">
              Active & probation employees
            </span>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400">Total Payroll Cost</p>
            <p className="text-2xl font-bold text-white mt-1">
              PKR {stats.payrollCost.toLocaleString()}
            </p>
            <span className="text-[10px] text-slate-400">
              Latest finalized payroll
            </span>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400">Average Salary</p>
            <p className="text-2xl font-bold text-white mt-1">
              PKR {stats.avgSalary.toLocaleString()}
            </p>
            <span className="text-[10px] text-indigo-400">
              Average basic salary
            </span>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400">Attrition Rate (YTD)</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {stats.attritionRate}
            </p>
            <span className="text-[10px] text-emerald-400">
              Exited employees / total employees
            </span>
          </div>

        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-slate-700 gap-4 text-sm font-medium">

          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2 transition ${
              activeTab === 'overview'
                ? 'border-b-2 border-indigo-500 text-indigo-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Audit Trail
          </button>

          <button
            onClick={() => setActiveTab('payroll')}
            className={`pb-2 transition ${
              activeTab === 'payroll'
                ? 'border-b-2 border-indigo-500 text-indigo-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Payroll Finalization
          </button>

          <button
            onClick={() => setActiveTab('hr')}
            className={`pb-2 transition ${
              activeTab === 'hr'
                ? 'border-b-2 border-indigo-500 text-indigo-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            HR Management
          </button>

        </div>

        {/* Tab 1: Audit Log Table */}
        {activeTab === 'overview' && (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow">

            <div className="p-4 border-b border-slate-700 flex justify-between items-center">
              <h2 className="font-semibold text-sm text-white">
                System Security & Audit Log
              </h2>

              <button
                onClick={fetchAdminData}
                disabled={loading}
                className="text-xs text-indigo-400 hover:underline disabled:opacity-50"
              >
                {loading ? 'Refreshing...' : 'Refresh Logs'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">

                <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Actor</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Entity</th>
                    <th className="p-3">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-700">
                  {auditLogs.length > 0 ? (
                    auditLogs.map((log) => (
                      <tr key={log._id} className="hover:bg-slate-700/50">

                        <td className="p-3 text-slate-400">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>

                        <td className="p-3 font-semibold text-white">
                          {log.actor}
                        </td>

                        <td className="p-3">
                          <span className="bg-indigo-900/60 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
                            {log.action}
                          </span>
                        </td>

                        <td className="p-3 text-slate-300">
                          {log.entity}
                        </td>

                        <td className="p-3 font-mono text-[11px] text-slate-400 truncate max-w-xs">
                          {JSON.stringify(log.afterState || {})}
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-slate-500">
                        No audit events recorded yet. Perform actions to see logs here.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Payroll Finalization */}
        {activeTab === 'payroll' && (
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-4">

            <div>
              <h2 className="text-base font-bold text-white">
                Pending Payroll Runs to Finalize
              </h2>

              <p className="text-xs text-slate-400">
                As per rules, only Admin can permanently lock and finalize monthly payroll disbursements.
              </p>
            </div>

            {payrollDrafts.length > 0 ? (
              payrollDrafts.map((run) => (
                <div
                  key={run._id}
                  className="border border-slate-700 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 bg-slate-900/50"
                >

                  <div>
                    <p className="font-semibold text-sm text-white">
                      Month: {run.month}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      Total Gross: PKR {run.totalGross?.toLocaleString()}
                    </p>

                    <p className="text-xs text-slate-400">
                      Total Net: PKR {run.totalNet?.toLocaleString()}
                    </p>

                    <span className={`inline-block mt-2 text-[10px] px-2 py-1 rounded ${
                      run.status === 'finalized'
                        ? 'bg-emerald-900/50 text-emerald-400'
                        : 'bg-amber-900/50 text-amber-400'
                    }`}>
                      {run.status.toUpperCase()}
                    </span>
                  </div>

                  {run.status === 'draft' && (
                    <button
                      onClick={() => handleFinalizePayroll(run._id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow transition"
                    >
                      Finalize & Lock
                    </button>
                  )}

                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">
                No payroll runs available. Ask HR to create a payroll draft.
              </p>
            )}

          </div>
        )}

        {/* Tab 3: HR Management */}
        {activeTab === 'hr' && (
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-6">

            <div>
              <h2 className="text-lg font-bold text-white">
                Create HR Account
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                Create an HR account for your organization. A temporary password will be generated automatically.
              </p>
            </div>

            <form onSubmit={handleCreateHR} className="space-y-4">

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  HR Email Address
                </label>

                <input
                  type="email"
                  value={hrEmail}
                  onChange={(e) => {
                    setHrEmail(e.target.value);
                    setHrError('');
                  }}
                  placeholder="hr@company.com"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition"
                />
              </div>

              {hrError && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">
                  {hrError}
                </div>
              )}

              <button
                type="submit"
                disabled={hrLoading || !hrEmail.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-3 rounded-lg text-sm font-semibold transition"
              >
                {hrLoading ? 'Creating HR Account...' : 'Create HR Account'}
              </button>

            </form>

            {/* Generated Credentials */}
            {hrCredentials && (
              <div className="border border-emerald-500/30 bg-emerald-500/5 rounded-xl p-5 space-y-4">

                <div>
                  <h3 className="text-emerald-400 font-semibold">
                    HR Account Created Successfully!
                  </h3>

                  <p className="text-xs text-slate-400 mt-1">
                    Share these credentials securely with the HR. They must change their temporary password on first login.
                  </p>
                </div>

                <div className="space-y-3">

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Email Address
                    </label>

                    <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white break-all">
                      {hrCredentials.email}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Temporary Password
                    </label>

                    <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 font-mono text-sm text-emerald-300 break-all select-all">
                      {hrCredentials.temporaryPassword}
                    </div>
                  </div>

                </div>

                <button
                  type="button"
                  onClick={handleCopyCredentials}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg text-xs font-semibold transition"
                >
                  {copied ? 'Credentials Copied!' : 'Copy Credentials'}
                </button>

                <p className="text-xs text-amber-400">
                  Important: Save these credentials now. The temporary password should be shared securely.
                </p>

              </div>
            )}

          </div>
        )}

      </div>

      {/* AI Assistant Modal for Admin */}
      <AIAssistantModal />

    </div>
  );
}
