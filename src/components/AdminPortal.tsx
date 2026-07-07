import React, { useState, useEffect } from 'react';
import { UserProfile, Committee } from '../types';
import { getFromLS, saveToLS } from '../data';
import {
  ShieldAlert,
  Users,
  Terminal,
  Sliders,
  TrendingUp,
  Search,
  UserCheck,
  UserX,
  Award,
  Zap,
  Globe,
  Settings,
  RefreshCw,
  Clock
} from 'lucide-react';

interface AdminPortalProps {
  currentUser: UserProfile;
}

export default function AdminPortal({ currentUser }: AdminPortalProps) {
  // DB States
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [committees, setCommittees] = useState<Committee[]>([]);

  // Search/Filters
  const [userQuery, setUserQuery] = useState('');
  const [logQuery, setLogQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // Manual Bonus Points State
  const [bonusPointsAmt, setBonusPointsAmt] = useState<number>(50);
  const [selectedUserForBonus, setSelectedUserForBonus] = useState<string>('');

  // Global Conference settings
  const [conferenceStage, setConferenceStage] = useState<string>('Debate Phase');
  const [allowRegistration, setAllowRegistration] = useState<boolean>(true);
  const [globalPointsMultiplier, setGlobalPointsMultiplier] = useState<number>(1);

  // Load state
  useEffect(() => {
    setUsers(getFromLS('sm_profiles'));
    setAuditLogs(getFromLS('sm_audit_logs'));
    setCommittees(getFromLS('sm_committees'));

    // Select default user
    const uList = getFromLS<UserProfile[]>('sm_profiles');
    if (uList.length > 0) {
      setSelectedUserForBonus(uList[0].id);
    }
  }, []);

  // Update State & Persistent Store
  const syncUsers = (updatedList: UserProfile[]) => {
    setUsers(updatedList);
    saveToLS('sm_profiles', updatedList);
  };

  // Toggle user Suspension State
  const toggleUserSuspension = (userId: string, isSuspended: boolean) => {
    const updated = users.map((u) => {
      if (u.id === userId) {
        return { ...u, isSuspended: !isSuspended };
      }
      return u;
    });
    syncUsers(updated);

    // Save Audit log
    const updatedLogs = [
      {
        id: `log-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: isSuspended ? 'USER_RESTORE' : 'USER_SUSPEND',
        details: `${isSuspended ? 'Restored' : 'Suspended'} user with ID: ${userId}`,
        timestamp: new Date().toISOString()
      },
      ...auditLogs
    ];
    setAuditLogs(updatedLogs);
    saveToLS('sm_audit_logs', updatedLogs);
  };

  // Update user role
  const updateUserRole = (userId: string, newRole: string) => {
    const updated = users.map((u) => (u.id === userId ? { ...u, role: newRole as any } : u));
    syncUsers(updated);

    // Save Audit log
    const updatedLogs = [
      {
        id: `log-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'USER_ROLE_UPDATE',
        details: `Updated user ID: ${userId} role to ${newRole}`,
        timestamp: new Date().toISOString()
      },
      ...auditLogs
    ];
    setAuditLogs(updatedLogs);
    saveToLS('sm_audit_logs', updatedLogs);
  };

  // Manual Bonus Points award
  const handleAwardBonusPoints = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForBonus) return;

    const updated = users.map((u) => {
      if (u.id === selectedUserForBonus) {
        // Increment user points
        return {
          ...u,
          points: u.points + bonusPointsAmt
        };
      }
      return u;
    });
    syncUsers(updated);

    const targetUserName = users.find((u) => u.id === selectedUserForBonus)?.name || 'Delegate';

    // Add notification to target user
    const notifs = getFromLS<any[]>('sm_notifications');
    notifs.push({
      id: `not-${Date.now()}`,
      userId: selectedUserForBonus,
      title: 'Administrator Points Allocation',
      content: `You received a manual merit score allocation of ${bonusPointsAmt} points from ${currentUser.name}!`,
      isRead: false,
      type: 'system',
      timestamp: new Date().toISOString()
    });
    saveToLS('sm_notifications', notifs);

    // Save Audit log
    const updatedLogs = [
      {
        id: `log-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'BONUS_POINTS_AWARD',
        details: `Awarded ${bonusPointsAmt} bonus points to ${targetUserName}`,
        timestamp: new Date().toISOString()
      },
      ...auditLogs
    ];
    setAuditLogs(updatedLogs);
    saveToLS('sm_audit_logs', updatedLogs);
  };

  // Reset entire system to default seeds (useful if database gets messed up during testing)
  const handleHardReset = () => {
    if (!window.confirm('WARNING: This will restore the database to seed values. Do you wish to continue?')) return;
    localStorage.clear();
    window.location.reload();
  };

  // Search filter logic
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(userQuery.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredLogs = auditLogs.filter((log) => {
    return (
      log.userName.toLowerCase().includes(logQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(logQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(logQuery.toLowerCase())
    );
  });

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-slate-950 text-slate-100" id="admin_viewport">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-slate-900 pb-6" id="admin_header">
        <div>
          <div className="flex items-center gap-1.5 text-red-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
            <ShieldAlert className="h-4 w-4" />
            ADMINISTRATIVE COMMAND TERMINAL
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Executive Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Toggle platform suspensions, alter credentials, view security audit trials, or apply system variables.
          </p>
        </div>

        <button
          onClick={handleHardReset}
          className="px-4 py-2 bg-red-950 hover:bg-red-900 border border-red-900/40 text-red-400 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          Factory Reset Database
        </button>
      </div>

      {/* KPI Stats widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8" id="admin_kpis">
        <div className="p-5 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center gap-4">
          <Users className="h-8 w-8 text-indigo-400" />
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Total Enrolled</span>
            <span className="text-xl font-extrabold text-white block mt-0.5">{users.length} Registrants</span>
          </div>
        </div>

        <div className="p-5 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center gap-4">
          <Globe className="h-8 w-8 text-emerald-400" />
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Active Committees</span>
            <span className="text-xl font-extrabold text-white block mt-0.5">{committees.length} Rooms</span>
          </div>
        </div>

        <div className="p-5 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center gap-4">
          <Terminal className="h-8 w-8 text-amber-400" />
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Audit Trail Depth</span>
            <span className="text-xl font-extrabold text-white block mt-0.5">{auditLogs.length} Events</span>
          </div>
        </div>

        <div className="p-5 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center gap-4">
          <Sliders className="h-8 w-8 text-indigo-400" />
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Global Multiplier</span>
            <span className="text-xl font-extrabold text-white block mt-0.5">{globalPointsMultiplier}x Score</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: User Roster and Log trail */}
        <div className="lg:col-span-2 space-y-8">
          {/* Section: User management roster */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-widest block">Registrar User Roster ({filteredUsers.length})</span>

              {/* Filtering user row */}
              <div className="flex items-center gap-3 w-full md:w-auto">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-400"
                >
                  <option value="All">All Roles</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Executive Board Member">Executive Board Member</option>
                  <option value="Delegate">Delegate</option>
                </select>

                <div className="relative flex-1 md:w-56">
                  <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search name/email..."
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            {/* User Grid Card list */}
            <div className="space-y-3">
              {filteredUsers.map((u) => (
                <div
                  key={u.id}
                  className={`p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-4 transition-all ${
                    u.isSuspended ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full border border-indigo-500/30 flex items-center justify-center font-bold font-mono text-indigo-400 bg-indigo-950/40 text-xs shrink-0 select-none">
                      {u.name ? u.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-white flex items-center gap-1.5 truncate">
                        {u.name}
                        {u.isSuspended && (
                          <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-400 text-[8px] font-mono uppercase tracking-wide">
                            Suspended
                          </span>
                        )}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate">{u.email} &bull; {u.points} Points</p>
                    </div>
                  </div>

                  {/* Actions to Alter user properties */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Role update select */}
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u.id, e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[10px] text-indigo-400 font-bold uppercase tracking-wider"
                    >
                      <option value="Administrator">Administrator</option>
                      <option value="Executive Board Member">EB Director</option>
                      <option value="Delegate">Delegate</option>
                    </select>

                    {/* Suspension trigger */}
                    <button
                      onClick={() => toggleUserSuspension(u.id, u.isSuspended || false)}
                      className={`p-1.5 border rounded-lg transition-colors cursor-pointer ${
                        u.isSuspended
                          ? 'bg-emerald-950 border-emerald-900/40 text-emerald-400 hover:bg-emerald-900'
                          : 'bg-red-950 border-red-900/40 text-red-400 hover:bg-red-900'
                      }`}
                      title={u.isSuspended ? 'Reactivate Account' : 'Suspend Account'}
                    >
                      {u.isSuspended ? <UserCheck className="h-4.5 w-4.5" /> : <UserX className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Audit Trail logs */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-widest block">System Security Logs Trail</span>
              <div className="relative w-56">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter by action or peer..."
                  value={logQuery}
                  onChange={(e) => setLogQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-2xl max-h-[350px] overflow-y-auto space-y-2">
              {filteredLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-red-400 font-bold uppercase">{log.action}</span>
                    <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-300 font-sans">{log.details}</p>
                  <p className="text-[10px] text-slate-500 font-mono">Operator: {log.userName}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Global configuration settings / Points allocation */}
        <div className="space-y-6">
          {/* Settings panel card */}
          <div className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl space-y-4">
            <span className="text-sm font-extrabold uppercase tracking-widest text-white block border-b border-slate-800 pb-3">
              Conference Controls
            </span>
            <p className="text-xs text-slate-400 leading-normal">
              Directly influence live conference phases, registration variables, and award parameters.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Conference Phase</label>
              <select
                value={conferenceStage}
                onChange={(e) => setConferenceStage(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="Preparatory Phase">Preparatory Phase</option>
                <option value="Lobbying Phase">Lobbying Phase</option>
                <option value="Debate Phase">Debate Phase</option>
                <option value="Resolution Phase">Resolution Phase</option>
                <option value="Finished">Finished</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-xs">
              <span className="text-slate-400">Allow self registration</span>
              <input
                type="checkbox"
                checked={allowRegistration}
                onChange={(e) => setAllowRegistration(e.target.checked)}
                className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Score Multiplier</label>
              <select
                value={globalPointsMultiplier}
                onChange={(e) => setGlobalPointsMultiplier(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value={1}>1.0x (Standard Marks)</option>
                <option value={2}>2.0x (Double Points!)</option>
                <option value={3}>3.0x (Triple Points!)</option>
              </select>
            </div>
          </div>

          {/* Allocation of Manual points */}
          <form onSubmit={handleAwardBonusPoints} className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl space-y-4">
            <span className="text-sm font-extrabold uppercase tracking-widest text-white block border-b border-slate-800 pb-3">
              Award Bonus Points
            </span>
            <p className="text-xs text-slate-400 leading-normal">
              Directly bestow point increments upon delegates as formal rewards for spectacular debate defense.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Target Delegate</label>
              <select
                value={selectedUserForBonus}
                onChange={(e) => setSelectedUserForBonus(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Points amount</label>
              <input
                type="number"
                min={10}
                max={500}
                required
                value={bonusPointsAmt}
                onChange={(e) => setBonusPointsAmt(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 py-2.5 rounded-lg text-xs font-bold text-white uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Zap className="h-4 w-4" />
              Allocate Merit Points
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
