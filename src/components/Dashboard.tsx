import React, { useState, useEffect } from 'react';
import { UserProfile, Committee, CommitteeSession, Notification, ResearchPaper, ScienceProject } from '../types';
import { getFromLS, saveToLS } from '../data';
import {
  TrendingUp,
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  ExternalLink,
  FileText,
  Bookmark,
  Bell,
  Sparkles,
  Search,
  MessageSquare,
  AlertCircle,
  Globe
} from 'lucide-react';

interface DashboardProps {
  currentUser: UserProfile;
  setActiveTab: (tab: string) => void;
  onClearNotification: (id: string) => void;
  onClearAllNotifications: () => void;
}

export default function Dashboard({ currentUser, setActiveTab, onClearNotification, onClearAllNotifications }: DashboardProps) {
  const [time, setTime] = useState(new Date().toISOString());
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [committees, setCommittees] = useState<Committee[]>([]);
  const [sessions, setSessions] = useState<CommitteeSession[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [papers, setPapers] = useState<ResearchPaper[]>([]);
  const [projects, setProjects] = useState<ScienceProject[]>([]);

  // Reload local states
  useEffect(() => {
    setProfiles(getFromLS('sm_profiles'));
    setCommittees(getFromLS('sm_committees'));
    setSessions(getFromLS('sm_sessions'));
    setNotifications(getFromLS('sm_notifications'));
    setPapers(getFromLS('sm_research_papers'));
    setProjects(getFromLS('sm_projects'));

    // Set interval for system clock
    const interval = setInterval(() => {
      setTime(new Date().toISOString());
    }, 1000);

    return () => clearInterval(interval);
  }, [currentUser]);

  // Derived Values
  const userNotifications = notifications.filter((n) => n.userId === currentUser.id);
  const userPapers = papers.filter((p) => p.submittedById === currentUser.id);
  const userProjects = projects.filter((p) => p.submittedById === currentUser.id);

  // Find user committee
  const userCommittee = committees.find((c) => c.id === currentUser.committeeId);

  // Calculate Leaderboard Rank
  const sortedProfilesByPoints = [...profiles].sort((a, b) => b.points - a.points);
  const userRankIndex = sortedProfilesByPoints.findIndex((p) => p.id === currentUser.id);
  const userRank = userRankIndex !== -1 ? userRankIndex + 1 : 99;

  // Active Sessions Count
  const activeSessions = sessions.filter((s) => s.status === 'active');

  // Format date time helper
  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Mock pending tasks based on role
  const getPendingTasks = () => {
    if (currentUser.role === 'Administrator') {
      return [
        { id: 't1', text: 'Approve pending research submissions (1)', importance: 'high' },
        { id: 't2', text: 'Verify newly registered delegates (3)', importance: 'medium' },
        { id: 't3', text: 'Prepare opening statements for Session II', importance: 'low' }
      ];
    }
    if (currentUser.role === 'Executive Board Member') {
      return [
        { id: 't1', text: 'Approve draft resolutions in CS-ACM committee', importance: 'high' },
        { id: 't2', text: 'Moderate speaking timers during the GSL', importance: 'high' },
        { id: 't3', text: 'Review amendment requests for Lattice Cryptography', importance: 'medium' }
      ];
    }
    return [
      { id: 't1', text: 'Submit position paper on Quantum Entanglement Protocols', importance: 'high' },
      { id: 't2', text: 'Review lattice cryptography course lessons', importance: 'medium' },
      { id: 't3', text: 'Complete the intermediate QKD science quiz', importance: 'medium' }
    ];
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#050b14] text-slate-200" id="dashboard_viewport">
      {/* Top Banner and Greeting */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8" id="dashboard_hero">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            VIRTUAL DEBATE CHAMBER ACTIVE
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Greetings, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">{currentUser.name}</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Role: <span className="text-white font-semibold">{currentUser.role}</span> &bull; 
            Affiliated to <span className="text-white font-semibold">{currentUser.school || 'ScienceMUN Global Association'}</span>
          </p>
        </div>

        {/* Global Assembly Clock & Telemetry */}
        <div className="flex items-center gap-4 bg-[#0a0f1c]/80 border border-white/10 p-4 rounded-2xl shadow-xl shadow-cyan-950/5" id="telemetry_clock">
          <div className="p-2.5 bg-cyan-950/50 text-cyan-400 rounded-xl border border-cyan-500/20">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase tracking-wider">CONFERENCE TIME (UTC)</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-mono font-bold text-white tracking-widest">{formatTime(time)}</span>
              <span className="text-[10px] text-slate-500 font-mono">UTC</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">{formatDate(time)}</span>
          </div>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="stats_row">
        {/* Metric 1 */}
        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-700 font-mono text-xs select-none">M_01</div>
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Ecosystem Standing</h4>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white">{currentUser.points}</span>
            <span className="text-[10px] text-cyan-400 font-mono">Points Accumulated</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5">
            <TrendingUp className="h-3 w-3 text-emerald-400" />
            Ranked <span className="text-cyan-400 font-bold">#{userRank}</span> globally out of {profiles.length}
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-700 font-mono text-xs select-none">M_02</div>
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Committees & Sessions</h4>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white">{activeSessions.length}</span>
            <span className="text-[10px] text-cyan-400 font-mono">Live Sessions</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 truncate">
            {userCommittee ? `Assigned: ${userCommittee.code}` : 'No active committee assignments'}
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-700 font-mono text-xs select-none">M_03</div>
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Research Publications</h4>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white">{userPapers.length}</span>
            <span className="text-[10px] text-purple-400 font-mono">Papers Filed</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5">
            <FileText className="h-3 w-3 text-purple-400" />
            {userPapers.filter(p => p.status === 'approved').length} verified & approved by EB
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-slate-700 font-mono text-xs select-none">M_04</div>
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">LMS Academic Progress</h4>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white">{currentUser.learningProgress}%</span>
            <span className="text-[10px] text-pink-400 font-mono">Completed</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-pink-400" />
            Awarded {currentUser.certificatesCount} digital certificates
          </p>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="dashboard_grid">
        {/* Left Columns - Detailed Information */}
        <div className="lg:col-span-2 space-y-8">
          {/* Committee / Portfolio Section */}
          <section className="bg-gradient-to-br from-[#0a0f1c] to-[#050b14] border border-white/10 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Globe className="h-40 w-40 text-cyan-400" />
            </div>

            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Globe className="h-5 w-5 text-cyan-400" />
                  Your Assigned Committee Chambers
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Real-time parameters, draft proposals, and GSL queue.</p>
              </div>
              <button
                onClick={() => setActiveTab('committees')}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                Enter Chamber <ExternalLink className="h-3 w-3" />
              </button>
            </div>

            {userCommittee ? (
              <div className="space-y-4">
                <div className="p-4 bg-[#050b14]/80 border border-white/10 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">{userCommittee.code}</span>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                      {userCommittee.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-white mb-1.5 leading-snug">{userCommittee.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{userCommittee.description}</p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                    <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-tight">Speaking limit</span>
                    <span className="text-xs font-bold font-mono text-cyan-400">{userCommittee.speakingTimeLimit} seconds</span>
                  </div>
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                    <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-tight">Assigned portfolio</span>
                    <span className="text-xs font-bold text-cyan-400 truncate block">{currentUser.portfolio || 'At Large'}</span>
                  </div>
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                    <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-tight">Chairperson</span>
                    <span className="text-xs font-bold text-slate-200 truncate block">{userCommittee.chair}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 bg-[#0a0f1c]/50 border border-white/10 border-dashed rounded-2xl text-center">
                <AlertCircle className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                <h5 className="font-bold text-sm text-slate-400">No Committee Assigned Yet</h5>
                <p className="text-xs text-slate-500 mt-1">Please register for a committee or wait for an administrator to authorize your credentials.</p>
                <button
                  onClick={() => setActiveTab('committees')}
                  className="mt-4 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-[#050b14] rounded-lg text-xs font-semibold shadow-lg shadow-cyan-500/20 transition-colors cursor-pointer"
                >
                  Browse Committees
                </button>
              </div>
            )}
          </section>

          {/* Badges and Credentials Portfolio */}
          <section className="bg-[#0a0f1c] border border-white/10 p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Award className="h-5 w-5 text-pink-400" />
              Earned Badges & Scientific Credentials
            </h3>
            <p className="text-xs text-slate-400 mb-4">Badges are awarded automatically based on debate score benchmarks and quiz performance.</p>

            {currentUser.badges && currentUser.badges.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {currentUser.badges.map((badge, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-[#050b14]/50 border border-white/5 px-3.5 py-2 rounded-xl transition-transform hover:-translate-y-0.5"
                  >
                    <div className="w-2 h-2 rounded-full bg-pink-500 shadow-lg shadow-pink-500/50" />
                    <span className="text-xs font-bold text-slate-200 font-sans">{badge}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-mono">No credentials earned yet. Join a committee or pass a quiz to start collecting!</p>
            )}
          </section>

          {/* Collaborative Publications & Research Projects */}
          <section className="bg-[#0a0f1c] border border-white/10 p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-cyan-400" />
                Your Submitted Contributions
              </h3>
              <button
                onClick={() => setActiveTab('research')}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
              >
                File New Submission
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Paper list */}
              <div className="p-4 bg-[#050b14]/60 border border-white/10 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Research Papers ({userPapers.length})</span>
                  <span className="text-[10px] text-cyan-400 font-mono">PDF Repository</span>
                </div>
                {userPapers.length > 0 ? (
                  <div className="space-y-2">
                    {userPapers.slice(0, 2).map((paper) => (
                      <div key={paper.id} className="text-xs flex justify-between items-center bg-white/5 p-2 rounded border border-white/5">
                        <span className="truncate max-w-[150px] font-semibold text-slate-300">{paper.title}</span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                          paper.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {paper.status.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 leading-normal">No scientific research papers submitted yet. Submit a paper to earn up to 250 points.</p>
                )}
              </div>

              {/* Project list */}
              <div className="p-4 bg-[#050b14]/60 border border-white/10 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Science Projects ({userProjects.length})</span>
                  <span className="text-[10px] text-cyan-400 font-mono">Team Pipelines</span>
                </div>
                {userProjects.length > 0 ? (
                  <div className="space-y-2">
                    {userProjects.slice(0, 2).map((project) => (
                      <div key={project.id} className="text-xs flex justify-between items-center bg-white/5 p-2 rounded border border-white/5">
                        <span className="truncate max-w-[150px] font-semibold text-slate-300">{project.title}</span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                          project.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {project.status.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 leading-normal">No team or individual projects submitted. Share your experimental models for EB evaluation.</p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column - Feeds & Actions */}
        <div className="space-y-8">
          {/* Notifications and Announcements Hub */}
          <section className="bg-[#0a0f1c] border border-white/10 p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white font-sans flex items-center gap-2">
                <Bell className="h-4 w-4 text-cyan-400 animate-pulse" />
                Live Assembly Feeds ({userNotifications.length})
              </h3>
              {userNotifications.length > 0 && (
                <button
                  onClick={onClearAllNotifications}
                  className="text-[10px] text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1" id="notifications_container">
              {userNotifications.length > 0 ? (
                userNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="p-3 bg-[#050b14]/80 border border-white/5 rounded-xl relative group"
                  >
                    <button
                      onClick={() => onClearNotification(notif.id)}
                      className="absolute top-2 right-2 text-slate-500 hover:text-white text-xs font-bold leading-none cursor-pointer"
                      title="Dismiss"
                    >
                      &times;
                    </button>
                    <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block mb-1">
                      {notif.type} &bull; {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <h5 className="text-xs font-bold text-white mb-0.5 leading-snug">{notif.title}</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed pr-3">{notif.content}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6">
                  <CheckCircle className="h-6 w-6 text-emerald-500/30 mx-auto mb-1.5" />
                  <p className="text-xs text-slate-500 font-mono">All feeds are clear!</p>
                </div>
              )}
            </div>
          </section>

          {/* Pending Tasks & Objectives Checklist */}
          <section className="bg-[#0a0f1c] border border-white/10 p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-sans flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-cyan-400" />
              Active Chamber Tasks
            </h3>
            <p className="text-xs text-slate-400 leading-normal">
              Keep your standing high by resolving action items suggested by advisors and eboards.
            </p>

            <div className="space-y-2.5">
              {getPendingTasks().map((task) => (
                <div key={task.id} className="flex items-start gap-3 p-3 bg-[#050b14]/60 border border-white/5 rounded-xl">
                  <input
                    type="checkbox"
                    className="mt-0.5 rounded border-white/10 bg-[#050b14] text-cyan-600 focus:ring-cyan-500/50 focus:ring-offset-[#0a0f1c]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-300 leading-snug">{task.text}</p>
                    <span className={`inline-block text-[8px] font-mono font-semibold px-1 py-0.5 rounded mt-1.5 ${
                      task.importance === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                      task.importance === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                      'bg-white/5 text-slate-500 border border-white/5'
                    }`}>
                      {task.importance.toUpperCase()} PRIORITY
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Saved Resources & Bookmarked Items */}
          <section className="bg-[#0a0f1c] border border-white/10 p-6 rounded-2xl space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-sans flex items-center gap-2">
              <Bookmark className="h-4.5 w-4.5 text-pink-400" />
              Saved Study Resources
            </h3>
            <p className="text-xs text-slate-400">Essential publications for your upcoming parliamentary sessions.</p>

            <div className="space-y-2">
              <a
                href="https://arxiv.org/pdf/1908.08221"
                target="_blank"
                rel="noreferrer"
                className="block p-3 bg-[#050b14]/60 border border-white/5 rounded-xl hover:border-cyan-500/50 transition-all group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono text-cyan-400">PHYS-STUDY</span>
                  <ExternalLink className="h-3 w-3 text-slate-500 group-hover:text-white transition-colors" />
                </div>
                <h5 className="text-xs font-bold text-white mt-1 group-hover:text-cyan-300 transition-colors">Quantum Repeaters: Standardizing Decoherence</h5>
              </a>

              <a
                href="https://www.who.int"
                target="_blank"
                rel="noreferrer"
                className="block p-3 bg-[#050b14]/60 border border-white/5 rounded-xl hover:border-cyan-500/50 transition-all group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono text-emerald-400">WHO-STUDY</span>
                  <ExternalLink className="h-3 w-3 text-slate-500 group-hover:text-white transition-colors" />
                </div>
                <h5 className="text-xs font-bold text-white mt-1 group-hover:text-cyan-300 transition-colors">Global Policies on Germline Biosafety Edits</h5>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
