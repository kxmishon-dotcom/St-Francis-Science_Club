import React from 'react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Award,
  BookOpen,
  FolderOpen,
  Globe,
  LogOut,
  Mail,
  MessageSquareCode,
  ShieldAlert,
  Search,
  Bell,
  CheckCircle,
  Menu,
  FileCheck
} from 'lucide-react';

interface SidebarProps {
  currentUser: UserProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
}

export default function Sidebar({
  currentUser,
  activeTab,
  setActiveTab,
  onLogout,
  unreadMessagesCount,
  unreadNotificationsCount,
  globalSearchQuery,
  setGlobalSearchQuery
}: SidebarProps) {
  const isDelegate = currentUser.role === 'Delegate';
  const isAdmin = currentUser.role === 'Administrator';
  const isEboard = currentUser.role === 'Executive Board Member';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [] },
    { id: 'committees', label: 'Committees & Debate', icon: Globe, roles: [] },
    { id: 'research', label: 'Research Centre', icon: FolderOpen, roles: [] },
    { id: 'learning', label: 'Learning & LMS', icon: BookOpen, roles: [] },
    { id: 'forum', label: 'Discussion Forum', icon: MessageSquareCode, roles: [] },
    { id: 'messages', label: 'Chamber Chats', icon: Mail, roles: [], badge: unreadMessagesCount },
    { id: 'admin', label: 'Administration', icon: ShieldAlert, roles: ['Administrator', 'Executive Board Member'] }
  ];

  return (
    <aside className="w-80 bg-[#0a0f1c] border-r border-white/10 flex flex-col h-screen overflow-hidden shrink-0" id="sidebar_viewport">
      {/* Top Brand Logo */}
      <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0a0f1c]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(34,211,238,0.4)]">
            Σ
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-white leading-none">
              Science<span className="text-cyan-400">MUN</span>
            </span>
            <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase block mt-1">Global STEM Ecosystem</span>
          </div>
        </div>
        <div className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/20 shadow-[0_0_8px_rgba(34,211,238,0.2)]">
          V1.0.4
        </div>
      </div>

      {/* Global Search Component */}
      <div className="px-4 py-3 border-b border-white/5 bg-[#050b14]/50">
        <div className="relative">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search papers, rooms, users..."
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
          {globalSearchQuery && (
            <button
              onClick={() => setGlobalSearchQuery('')}
              className="absolute right-2.5 top-2 text-[10px] text-slate-500 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Active User Mini Profile Card */}
      <div className="p-4 mx-4 my-3 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden" id="user_profile_pill">
        <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-cyan-400 to-blue-600" />
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-cyan-500/30 flex items-center justify-center font-bold font-mono text-cyan-400 bg-cyan-950/40 text-xs shadow-[0_0_10px_rgba(34,211,238,0.15)] shrink-0 select-none">
            {currentUser.name ? currentUser.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-white truncate flex items-center gap-1.5">
              {currentUser.name}
              {currentUser.verified && (
                <CheckCircle className="h-3 w-3 text-cyan-400 fill-cyan-950/40" />
              )}
            </h4>
            <span className="text-[10px] font-mono text-slate-400 block tracking-wide truncate">
              {currentUser.role}
            </span>
          </div>
        </div>

        {/* Dynamic metadata metrics based on role */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/5 text-[10px] font-mono">
          <div>
            <span className="text-slate-500 block uppercase tracking-tight">Ecosystem score</span>
            <span className="text-cyan-400 font-bold">{currentUser.points} pts</span>
          </div>
          <div>
            {isDelegate ? (
              <>
                <span className="text-slate-500 block uppercase tracking-tight">Representing</span>
                <span className="text-cyan-400 font-bold truncate block">{currentUser.country}</span>
              </>
            ) : (
              <>
                <span className="text-slate-500 block uppercase tracking-tight">Affiliation</span>
                <span className="text-emerald-400 font-bold truncate block">{currentUser.school || 'Faculty'}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tab Links */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto pt-2" id="sidebar_nav">
        {menuItems.map((item) => {
          // Check role restrictions
          if (item.roles.length > 0 && !item.roles.includes(currentUser.role)) {
            return null;
          }

          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 6, backgroundColor: isActive ? 'rgba(34, 211, 238, 0.12)' : 'rgba(255, 255, 255, 0.05)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all group cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/10 to-transparent text-white border border-cyan-500/30 ring-1 ring-cyan-400/30 font-extrabold shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`h-4.5 w-4.5 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold font-mono bg-cyan-500 text-[#050b14] shadow-sm animate-pulse">
                  {item.badge}
                </span>
              ) : null}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom Control / Log Out */}
      <div className="p-4 border-t border-white/10 bg-[#0a0f1c]/50" id="sidebar_footer">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-white/10 hover:border-red-500/30 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Exit Chamber</span>
        </motion.button>
      </div>
    </aside>
  );
}
