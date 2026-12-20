'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../lib/api';
import AIAssistantModal from '../../components/AIAssistantModal';

export default function HRDashboard() {
  const { user, logout } = useAuth();

  const [tab, setTab] = useState('attendance');
  const [attendanceBoard, setAttendanceBoard] = useState([]);
  const [loading, setLoading] = useState(false);

  // Employee Form
  const [empForm, setEmpForm] = useState({
    employeeCode: '',
    firstName: '',
    lastName: '',
    email: '',
    department: 'Engineering',
    designation: 'Junior',
    basicSalary: '',
    joiningDate: new Date().toISOString().split('T')[0]
  });

  const [registering, setRegistering] = useState(false);

  // Payroll
  const [payrollMonth, setPayrollMonth] = useState('2026-10');
  const [payrollResult, setPayrollResult] = useState(null);

  // Leave Management
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveStatus, setLeaveStatus] = useState('pending');
  const [leaveLoading, setLeaveLoading] = useState(false);
  const [leaveError, setLeaveError] = useState('');

  const [selectedLeave, setSelectedLeave] = useState(null);
  const [decision, setDecision] = useState('');
  const [comment, setComment] = useState('');
  const [decisionLoading, setDecisionLoading] = useState(false);

  // Fetch Attendance
  const fetchHRData = async () => {
    setLoading(true);

    try {
      const attRes = await API.get('/attendance/board');
      setAttendanceBoard(attRes.data || []);
    } catch (err) {
      console.error('Error fetching HR data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHRData();
  }, []);

  // Fetch Leave Requests
  const fetchLeaveRequests = async () => {
    setLeaveLoading(true);
    setLeaveError('');

    try {
      const res = await API.get(
        `/leave?status=${leaveStatus}`
      );

      setLeaveRequests(res.data || []);
    } catch (err) {
      setLeaveError(
        err.response?.data?.error ||
        'Failed to fetch leave requests.'
      );
    } finally {
      setLeaveLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'leave') {
      fetchLeaveRequests();
    }
  }, [tab, leaveStatus]);

  // Register Employee
  const handleRegisterEmployee = async (e) => {
    e.preventDefault();
    setRegistering(true);

    try {
      const res = await API.post('/employees', {
        ...empForm,
        basicSalary: Number(empForm.basicSalary)
      });

      const { employee, credentials } = res.data;

      alert(
        `Employee registered successfully!\n\n` +
        `Name: ${employee.firstName} ${employee.lastName}\n` +
        `Email: ${credentials.email}\n` +
        `Temporary Password: ${credentials.temporaryPassword}\n\n` +
        `Please securely share these credentials with the employee.`
      );

      setEmpForm({
        employeeCode: '',
        firstName: '',
        lastName: '',
        email: '',
        department: 'Engineering',
        designation: 'Junior',
        basicSalary: '',
        joiningDate: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      alert(
        err.response?.data?.error ||
        'Registration failed. Please try again.'
      );
    } finally {
      setRegistering(false);
    }
  };

  // Payroll Draft
  const handleRunPayrollDraft = async () => {
    try {
      const res = await API.post('/payroll/draft', {
        month: payrollMonth
      });

      setPayrollResult(res.data.run);

      alert(`Payroll draft calculated for ${payrollMonth}!`);
    } catch (err) {
      alert(
        err.response?.data?.error ||
        'Error calculating payroll draft'
      );
    }
  };

  // Open Decision Modal
  const openDecisionModal = (leave, action) => {
    setSelectedLeave(leave);
    setDecision(action);
    setComment('');
  };

  const closeDecisionModal = () => {
    if (decisionLoading) return;

    setSelectedLeave(null);
    setDecision('');
    setComment('');
  };

  // Approve / Reject Leave
  const handleLeaveDecision = async (e) => {
    e.preventDefault();

    if (!comment.trim()) {
      alert('HR comment is mandatory.');
      return;
    }

    setDecisionLoading(true);

    try {
      await API.patch(
        `/leave/${selectedLeave._id}/decision`,
        {
          action: decision,
          comment: comment.trim()
        }
      );

      alert(
        `Leave request ${decision} successfully!`
      );

      setSelectedLeave(null);
      setDecision('');
      setComment('');

      await fetchLeaveRequests();
    } catch (err) {
      alert(
        err.response?.data?.error ||
        'Failed to process leave request.'
      );
    } finally {
      setDecisionLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );
  };

  const statusStyle = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800',
      approved: 'bg-emerald-100 text-emerald-800',
      rejected: 'bg-rose-100 text-rose-800',
      cancelled: 'bg-gray-100 text-gray-700'
    };

    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  const tabs = [
    { id: 'attendance', label: 'Daily Attendance Board' },
    { id: 'register', label: 'Register Employee' },
    { id: 'payroll', label: 'Monthly Payroll Run' },
    { id: 'leave', label: 'Leave Management' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <header className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-indigo-200">
                People Operations
              </span>

              <h1 className="text-xl font-bold text-gray-900">
                HCM Lite HR Portal
              </h1>
            </div>

            <p className="text-xs text-gray-500 mt-0.5">
              Welcome, {user?.email || 'hr@company.com'}
            </p>
          </div>

          <button
            onClick={logout}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-xs font-semibold rounded-lg text-gray-700 transition"
          >
            Sign Out
          </button>
        </header>

        {/* Tabs */}
        <div className="flex flex-wrap border-b border-gray-200 gap-6 text-sm font-medium">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`pb-2.5 transition ${
                tab === item.id
                  ? 'border-b-2 border-indigo-600 text-indigo-600 font-semibold'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Attendance */}
        {tab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="font-semibold text-sm text-gray-900">
                  Today's Attendance Status
                </h2>

                <p className="text-xs text-gray-500">
                  Live checks, late-arrivals & half-days
                </p>
              </div>

              <button
                onClick={fetchHRData}
                disabled={loading}
                className="text-xs text-indigo-600 hover:underline disabled:opacity-50"
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Employee</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Check In</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Source</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {attendanceBoard.length > 0 ? (
                    attendanceBoard.map((row) => (
                      <tr key={row._id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium text-gray-900">
                          {row.employeeId?.firstName || 'Employee'}{' '}
                          {row.employeeId?.lastName || ''}
                        </td>

                        <td className="p-3 text-gray-600">
                          {row.date}
                        </td>

                        <td className="p-3 text-gray-600">
                          {row.checkIn
                            ? new Date(row.checkIn).toLocaleTimeString()
                            : '-'}
                        </td>

                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${statusStyle(row.status)}`}>
                            {row.status}
                          </span>
                        </td>

                        <td className="p-3 uppercase text-[10px] text-gray-400 font-semibold">
                          {row.source}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-400">
                        No attendance records marked for today yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Register Employee */}
        {tab === 'register' && (
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm max-w-2xl">
            <h2 className="text-base font-bold text-gray-900 mb-1">
              Onboard New Employee
            </h2>

            <p className="text-xs text-gray-500 mb-4">
              Registering an employee automatically provisions login credentials with a temporary password.
            </p>

            <form
              onSubmit={handleRegisterEmployee}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {[
                {
                  label: 'Employee Code',
                  key: 'employeeCode',
                  placeholder: 'EMP-001'
                },
                {
                  label: 'Work Email',
                  key: 'email',
                  placeholder: 'name@company.com',
                  type: 'email'
                },
                {
                  label: 'First Name',
                  key: 'firstName'
                },
                {
                  label: 'Last Name',
                  key: 'lastName'
                }
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    {field.label}
                  </label>

                  <input
                    type={field.type || 'text'}
                    required
                    placeholder={field.placeholder || ''}
                    value={empForm[field.key]}
                    onChange={(e) =>
                      setEmpForm({
                        ...empForm,
                        [field.key]: e.target.value
                      })
                    }
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Department
                </label>

                <select
                  value={empForm.department}
                  onChange={(e) =>
                    setEmpForm({
                      ...empForm,
                      department: e.target.value
                    })
                  }
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="HR">HR</option>
                  <option value="Operations">Operations</option>
                  <option value="Sales">Sales</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Basic Monthly Salary (PKR)
                </label>

                <input
                  type="number"
                  min="0"
                  required
                  placeholder="e.g. 80000"
                  value={empForm.basicSalary}
                  onChange={(e) =>
                    setEmpForm({
                      ...empForm,
                      basicSalary: e.target.value
                    })
                  }
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Joining Date
                </label>

                <input
                  type="date"
                  value={empForm.joiningDate}
                  onChange={(e) =>
                    setEmpForm({
                      ...empForm,
                      joiningDate: e.target.value
                    })
                  }
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={registering}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow transition disabled:opacity-50"
                >
                  {registering
                    ? 'Registering Employee...'
                    : 'Create Employee & Login'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Payroll */}
        {tab === 'payroll' && (
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-xl">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Run Monthly Payroll Draft
              </h2>

              <p className="text-xs text-gray-500">
                Rule: Gross = 1.5x Basic (HRA 40%, Medical 10%). Deductions calculate absent, unpaid leaves and half-days.
              </p>
            </div>

            <div className="flex gap-3">
              <input
                type="month"
                value={payrollMonth}
                onChange={(e) => setPayrollMonth(e.target.value)}
                className="text-xs border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-600"
              />

              <button
                onClick={handleRunPayrollDraft}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow transition"
              >
                Compute Draft Payroll
              </button>
            </div>

            {payrollResult && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1 mt-4">
                <p className="font-bold text-emerald-800">
                  Payroll Draft Created for {payrollResult.month}
                </p>

                <p className="text-emerald-700">
                  Total Gross: PKR {payrollResult.totalGross?.toLocaleString()}
                </p>

                <p className="text-emerald-700">
                  Total Net Disbursed: PKR {payrollResult.totalNet?.toLocaleString()}
                </p>

                <p className="text-[11px] text-gray-500 italic mt-2">
                  Status: Draft. Notify Admin to review and finalize.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Leave Management */}
        {tab === 'leave' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
              <div>
                <h2 className="font-bold text-gray-900">
                  Leave Management
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Review and manage employee leave applications.
                </p>
              </div>

              <button
                onClick={fetchLeaveRequests}
                disabled={leaveLoading}
                className="text-xs bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-semibold hover:bg-indigo-100 disabled:opacity-50"
              >
                {leaveLoading ? 'Refreshing...' : 'Refresh Requests'}
              </button>
            </div>

            {/* Filters */}
            <div className="p-4 flex flex-wrap gap-2 border-b border-gray-100">
              {['pending', 'approved', 'rejected'].map((status) => (
                <button
                  key={status}
                  onClick={() => setLeaveStatus(status)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition ${
                    leaveStatus === status
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            {/* Error */}
            {leaveError && (
              <div className="m-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {leaveError}
              </div>
            )}

            {/* Requests Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Employee</th>
                    <th className="p-4">Leave Type</th>
                    <th className="p-4">Dates</th>
                    <th className="p-4">Days</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {leaveLoading ? (
                    <tr>
                      <td colSpan="7" className="p-10 text-center text-gray-400">
                        Loading leave requests...
                      </td>
                    </tr>
                  ) : leaveRequests.length > 0 ? (
                    leaveRequests.map((leave) => (
                      <tr key={leave._id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <p className="font-semibold text-gray-900">
                            {leave.employeeId?.firstName || 'Employee'}{' '}
                            {leave.employeeId?.lastName || ''}
                          </p>

                          <p className="text-gray-400 mt-1">
                            {leave.employeeId?.email || '-'}
                          </p>
                        </td>

                        <td className="p-4 capitalize font-medium">
                          {leave.leaveType}
                        </td>

                        <td className="p-4 whitespace-nowrap text-gray-600">
                          {formatDate(leave.startDate)}
                          <span className="mx-1">–</span>
                          {formatDate(leave.endDate)}
                        </td>

                        <td className="p-4 text-gray-600">
                          {leave.daysCount}
                        </td>

                        <td className="p-4 min-w-40 max-w-52 text-gray-600">
                          {leave.reason}
                        </td>

                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-[10px] font-semibold capitalize ${statusStyle(leave.status)}`}>
                            {leave.status}
                          </span>

                          {leave.comment && (
                            <p className="mt-2 text-gray-500 max-w-40">
                              Comment: {leave.comment}
                            </p>
                          )}
                        </td>

                        <td className="p-4">
                          {leave.status === 'pending' ? (
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() =>
                                  openDecisionModal(leave, 'approved')
                                }
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-md text-[10px] font-semibold"
                              >
                                Approve
                              </button>

                              <button
                                onClick={() =>
                                  openDecisionModal(leave, 'rejected')
                                }
                                className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-md text-[10px] font-semibold"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-gray-400">
                              Processed
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="p-10 text-center text-gray-400">
                        No {leaveStatus} leave requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Leave Decision Modal */}
      {selectedLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">

            <div className="flex justify-between items-start mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {decision === 'approved'
                    ? 'Approve Leave Request'
                    : 'Reject Leave Request'}
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  {selectedLeave.employeeId?.firstName}{' '}
                  {selectedLeave.employeeId?.lastName}
                </p>
              </div>

              <button
                onClick={closeDecisionModal}
                disabled={decisionLoading}
                className="text-gray-400 hover:text-gray-700 text-xl disabled:opacity-50"
              >
                &times;
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs space-y-1">
              <p>
                <strong>Leave:</strong>{' '}
                <span className="capitalize">
                  {selectedLeave.leaveType}
                </span>
              </p>

              <p>
                <strong>Dates:</strong>{' '}
                {formatDate(selectedLeave.startDate)} –{' '}
                {formatDate(selectedLeave.endDate)}
              </p>

              <p>
                <strong>Days:</strong> {selectedLeave.daysCount}
              </p>
            </div>

            <form onSubmit={handleLeaveDecision}>
              <label className="block text-xs font-semibold text-gray-700 mb-2">
                HR Comment <span className="text-rose-600">*</span>
              </label>

              <textarea
                required
                minLength={2}
                maxLength={500}
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  decision === 'approved'
                    ? 'Enter reason or approval remarks...'
                    : 'Enter reason for rejecting this leave...'
                }
                className="w-full border border-gray-300 rounded-lg p-3 text-xs outline-none focus:border-indigo-600 resize-none"
              />

              <p className="text-[10px] text-gray-400 mt-1">
                Mandatory. Minimum 2 characters, maximum 500.
              </p>

              <div className="flex gap-3 mt-5">
                <button
                  type="button"
                  onClick={closeDecisionModal}
                  disabled={decisionLoading}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={decisionLoading || !comment.trim()}
                  className={`flex-1 text-white py-2.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${
                    decision === 'approved'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {decisionLoading
                    ? 'Processing...'
                    : decision === 'approved'
                      ? 'Confirm Approval'
                      : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AIAssistantModal />
    </div>
  );
}
