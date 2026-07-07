import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, Committee, CommitteeSession, GSLSpeaker, Resolution, Amendment, VoteRecord, AttendanceRecord } from '../types';
import { getFromLS, saveToLS } from '../data';
import {
  Globe,
  Clock,
  Play,
  Pause,
  RotateCcw,
  UserPlus,
  Trash2,
  ChevronRight,
  Sparkles,
  FileText,
  Vote,
  Users,
  CheckCircle,
  Megaphone,
  Plus,
  Send,
  AlertCircle,
  FileSignature
} from 'lucide-react';

interface CommitteesProps {
  currentUser: UserProfile;
}

export default function Committees({ currentUser }: CommitteesProps) {
  // Database States
  const [committees, setCommittees] = useState<Committee[]>([]);
  const [sessions, setSessions] = useState<CommitteeSession[]>([]);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [gslList, setGslList] = useState<{ [committeeId: string]: GSLSpeaker[] }>({});
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  // Selected state
  const [selectedCommitteeId, setSelectedCommitteeId] = useState<string | null>(null);
  const [committeeTab, setCommitteeTab] = useState<'sessions' | 'gsl' | 'resolutions' | 'voting' | 'attendance' | 'announcements'>('sessions');

  // GSL Speak States
  const [activeSpeakerTimer, setActiveSpeakerTimer] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Resolution Form States
  const [resTitle, setResTitle] = useState('');
  const [resSponsors, setResSponsors] = useState('');
  const [resCosponsors, setResCosponsors] = useState('');
  const [resContent, setResContent] = useState('');
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);

  // Propose Amendment
  const [amendText, setAmendText] = useState('');
  const [selectedResId, setSelectedResId] = useState<string | null>(null);

  // Propose New Session Form (Admin / EB)
  const [newSessionTitle, setNewSessionTitle] = useState('');
  const [newSessionTime, setNewSessionTime] = useState('');

  // Propose New Announcement Form
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');

  // Load database
  useEffect(() => {
    setCommittees(getFromLS('sm_committees'));
    setSessions(getFromLS('sm_sessions'));
    setProfiles(getFromLS('sm_profiles'));
    setGslList(getFromLS('sm_gsl'));
    setResolutions(getFromLS('sm_resolutions'));
    setVotes(getFromLS('sm_votes'));
    setAttendance(getFromLS('sm_attendance'));

    // If delegate is already assigned, auto-select their committee
    if (currentUser.committeeId) {
      setSelectedCommitteeId(currentUser.committeeId);
    }
  }, [currentUser]);

  // Handle active speaker timer
  useEffect(() => {
    if (isTimerRunning && activeSpeakerTimer > 0) {
      timerRef.current = setInterval(() => {
        setActiveSpeakerTimer((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, activeSpeakerTimer]);

  const selectedCommittee = committees.find((c) => c.id === selectedCommitteeId);
  const currentGsl = selectedCommitteeId ? gslList[selectedCommitteeId] || [] : [];
  const currentSessions = sessions.filter((s) => s.committeeId === selectedCommitteeId);
  const currentResolutions = resolutions.filter((r) => r.committeeId === selectedCommitteeId);
  const currentVotes = votes.filter((v) => v.committeeId === selectedCommitteeId);

  // Role checks
  const isAdminOrEboard = currentUser.role === 'Administrator' || currentUser.role === 'Executive Board Member';

  // Quick Action: Add delegate to GSL List
  const addToGsl = (delegateId: string, name: string, country: string, portfolio: string) => {
    if (!selectedCommitteeId) return;

    const listCopy = { ...gslList };
    if (!listCopy[selectedCommitteeId]) {
      listCopy[selectedCommitteeId] = [];
    }

    // Check if already in queue
    if (listCopy[selectedCommitteeId].some((s) => s.id === delegateId)) {
      return;
    }

    listCopy[selectedCommitteeId].push({
      id: delegateId,
      name,
      country,
      portfolio,
      speakingTimeLeft: selectedCommittee?.speakingTimeLimit || 90
    });

    setGslList(listCopy);
    saveToLS('sm_gsl', listCopy);

    // If first speaker added, initialize timer
    if (listCopy[selectedCommitteeId].length === 1) {
      setActiveSpeakerTimer(selectedCommittee?.speakingTimeLimit || 90);
    }
  };

  // Self Join GSL (For Delegates)
  const handleDelegateGslJoin = () => {
    if (!currentUser.id || !selectedCommitteeId) return;
    addToGsl(
      currentUser.id,
      currentUser.name,
      currentUser.country || 'Observer Country',
      currentUser.portfolio || 'Scientific Observer'
    );
  };

  // Skip / Next GSL speaker
  const skipGslSpeaker = () => {
    if (!selectedCommitteeId) return;
    const listCopy = { ...gslList };
    if (!listCopy[selectedCommitteeId] || listCopy[selectedCommitteeId].length === 0) return;

    // Shift first out
    const completed = listCopy[selectedCommitteeId].shift();

    // Reward points for GSL delivery
    if (completed) {
      const pCopy = [...profiles];
      const speakerIdx = pCopy.findIndex((u) => u.id === completed.id);
      if (speakerIdx !== -1) {
        pCopy[speakerIdx].points += 40; // GSL speech delivers 40 pts
        pCopy[speakerIdx].badges = Array.from(new Set([...pCopy[speakerIdx].badges, 'Eloquent GSL Orator']));
        setProfiles(pCopy);
        saveToLS('sm_profiles', pCopy);

        // Notify user
        const notifs = getFromLS<any[]>('sm_notifications');
        notifs.push({
          id: `not-${Date.now()}`,
          userId: completed.id,
          title: 'GSL Points Awarded',
          content: 'You earned 40 ecosystem points for your GSL contribution on quantum networks.',
          isRead: false,
          type: 'badge',
          timestamp: new Date().toISOString()
        });
        saveToLS('sm_notifications', notifs);
      }
    }

    setGslList(listCopy);
    saveToLS('sm_gsl', listCopy);

    // Initialize timer for next
    if (listCopy[selectedCommitteeId].length > 0) {
      setActiveSpeakerTimer(selectedCommittee?.speakingTimeLimit || 90);
    } else {
      setActiveSpeakerTimer(0);
    }
    setIsTimerRunning(false);
  };

  // Draft Resolution Submit
  const handleProposeResolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle || !resContent || !selectedCommitteeId) return;

    const newRes: Resolution = {
      id: `res-${Date.now()}`,
      committeeId: selectedCommitteeId,
      title: resTitle,
      sponsors: resSponsors.split(',').map((s) => s.trim()),
      cosponsors: resCosponsors.split(',').map((s) => s.trim()),
      content: resContent,
      status: 'under_review',
      amendments: [],
      versionHistory: ['Original submission detailing cooperative safety limits.']
    };

    const resCopy = [...resolutions, newRes];
    setResolutions(resCopy);
    saveToLS('sm_resolutions', resCopy);

    // Audit logs
    const auditLogs = getFromLS<any[]>('sm_audit_logs');
    auditLogs.push({
      id: `log-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'PROPOSE_RESOLUTION',
      details: `Proposed draft resolution: "${resTitle}" in ${selectedCommittee?.code}.`,
      timestamp: new Date().toISOString()
    });
    saveToLS('sm_audit_logs', auditLogs);

    // Clear form
    setResTitle('');
    setResSponsors('');
    setResCosponsors('');
    setResContent('');
    setAiAnalysisResult(null);
  };

  // Simulate AI Verification Check (Scientific checks)
  const runAiVerification = () => {
    if (!resContent) return;
    setAiAnalysisResult('Analyzing Draft through ScienceMUN Parser...');
    setTimeout(() => {
      let analysis = '';
      if (resContent.length < 50) {
        analysis = '❌ DRAFT REJECTED: Content body is too brief. Please detail explicit operational parameters and mathematical protocols.';
      } else if (!resContent.toLowerCase().includes('quantum') && selectedCommitteeId === 'com-physics') {
        analysis = '⚠️ CITATION SUMMARY: Missing central references to quantum entanglement vectors or repeater coherence boundaries.';
      } else if (resSponsors.length === 0) {
        analysis = '❌ RULE EXCEPTION: A draft resolution must carry at least 1 sponsoring Delegate signature.';
      } else {
        analysis = '✅ PARLIAMENTARY READY: High technical density detected. Valid references found (coherence bounds and error correction schemas conform to IUPAC/NIST conventions). Ready to submit for EB review!';
      }
      setAiAnalysisResult(analysis);
    }, 1500);
  };

  // Propose Amendment
  const handleProposeAmendment = (resId: string) => {
    if (!amendText) return;

    const resCopy = resolutions.map((res) => {
      if (res.id === resId) {
        return {
          ...res,
          amendments: [
            ...res.amendments,
            {
              id: `am-${Date.now()}`,
              proposedBy: currentUser.name,
              proposedByCountry: currentUser.country || 'France',
              content: amendText,
              status: 'pending' as const
            }
          ]
        };
      }
      return res;
    });

    setResolutions(resCopy);
    saveToLS('sm_resolutions', resCopy);
    setAmendText('');
    setSelectedResId(null);
  };

  // Accept / Reject Amendment (EB / Admin)
  const handleAmendmentAction = (resId: string, amendId: string, action: 'accepted' | 'rejected') => {
    const resCopy = resolutions.map((res) => {
      if (res.id === resId) {
        const updatedAmends = res.amendments.map((am) => {
          if (am.id === amendId) {
            return { ...am, status: action };
          }
          return am;
        });

        // If accepted, we append the amendment content directly to the resolution text
        let updatedContent = res.content;
        if (action === 'accepted') {
          const amObj = res.amendments.find(a => a.id === amendId);
          if (amObj) {
            updatedContent += `\n\n[Amendment Accepted]: ${amObj.content} (Proposed by ${amObj.proposedBy}, representing ${amObj.proposedByCountry})`;
          }
        }

        return {
          ...res,
          content: updatedContent,
          amendments: updatedAmends,
          versionHistory: [...res.versionHistory, `Amendment ${amendId} was ${action}.`]
        };
      }
      return res;
    });

    setResolutions(resCopy);
    saveToLS('sm_resolutions', resCopy);
  };

  // Accept / Reject Resolution completely
  const handleResolutionStatus = (resId: string, status: 'approved' | 'rejected') => {
    const resCopy = resolutions.map((res) => {
      if (res.id === resId) {
        return { ...res, status };
      }
      return res;
    });
    setResolutions(resCopy);
    saveToLS('sm_resolutions', resCopy);
  };

  // Initialize Parliamentary Voting Session (EB / Admin)
  const initVotingSession = (resId: string, type: 'resolution' | 'amendment') => {
    if (!selectedCommitteeId) return;

    const targetRes = resolutions.find((r) => r.id === resId);
    if (!targetRes) return;

    const newVote: VoteRecord = {
      id: `vt-${Date.now()}`,
      committeeId: selectedCommitteeId,
      targetId: resId,
      targetTitle: targetRes.title,
      type,
      votes: {},
      quorumRequired: 2, // simulated minimal quorum
      status: 'open',
      createdAt: new Date().toISOString()
    };

    const votesCopy = [...votes, newVote];
    setVotes(votesCopy);
    saveToLS('sm_votes', votesCopy);
    setCommitteeTab('voting');
  };

  // Delegate Cast Vote
  const handleCastVote = (voteId: string, choice: 'yes' | 'no' | 'abstain') => {
    const votesCopy = votes.map((v) => {
      if (v.id === voteId) {
        return {
          ...v,
          votes: {
            ...v.votes,
            [currentUser.id]: choice
          }
        };
      }
      return v;
    });
    setVotes(votesCopy);
    saveToLS('sm_votes', votesCopy);
  };

  // Close Voting Session and tabulate (EB / Admin)
  const closeVotingSession = (voteId: string) => {
    const votesCopy = votes.map((v) => {
      if (v.id === voteId) {
        // Tabulate
        let yesCount = 0;
        let noCount = 0;
        Object.values(v.votes).forEach((val) => {
          if (val === 'yes') yesCount++;
          if (val === 'no') noCount++;
        });

        const passed = yesCount > noCount;

        // Update corresponding resolution if it was a resolution vote
        if (v.type === 'resolution') {
          handleResolutionStatus(v.targetId, passed ? 'approved' : 'rejected');
        }

        return {
          ...v,
          status: 'closed' as const,
          result: passed ? 'passed' : 'failed'
        };
      }
      return v;
    });
    setVotes(votesCopy);
    saveToLS('sm_votes', votesCopy);
  };

  // Roll Call Attendance Checks (EB / Admin)
  const handleAttendanceChange = (userId: string, status: 'present' | 'present_and_voting' | 'absent') => {
    if (!selectedCommitteeId) return;

    // We keep a single active attendance register for today's session
    let attRecord = attendance.find((a) => a.committeeId === selectedCommitteeId);

    if (!attRecord) {
      attRecord = {
        id: `att-${Date.now()}`,
        committeeId: selectedCommitteeId,
        sessionId: currentSessions.find(s => s.status === 'active')?.id || 'ses-1',
        timestamp: new Date().toISOString(),
        status: {}
      };
    }

    const updatedStatus = {
      ...attRecord.status,
      [userId]: status
    };

    const newRecord = { ...attRecord, status: updatedStatus };
    const filtered = attendance.filter((a) => a.committeeId !== selectedCommitteeId);
    const attCopy = [...filtered, newRecord];

    setAttendance(attCopy);
    saveToLS('sm_attendance', attCopy);
  };

  // Publish Committee Announcements (EB / Admin)
  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent || !selectedCommitteeId) return;

    const commCopy = committees.map((c) => {
      if (c.id === selectedCommitteeId) {
        return {
          ...c,
          announcements: [
            ...c.announcements,
            {
              id: `ann-${Date.now()}`,
              title: annTitle,
              content: annContent,
              publishedAt: new Date().toISOString(),
              isPinned: false
            }
          ]
        };
      }
      return c;
    });

    setCommittees(commCopy);
    saveToLS('sm_committees', commCopy);

    // Notification broadcast to all committee members
    const committeeUsers = profiles.filter((u) => u.committeeId === selectedCommitteeId);
    const notifs = getFromLS<any[]>('sm_notifications');
    committeeUsers.forEach((u) => {
      notifs.push({
        id: `not-${Date.now()}-${u.id}`,
        userId: u.id,
        title: `Committee Announcement: ${annTitle}`,
        content: annContent,
        isRead: false,
        type: 'announcement',
        timestamp: new Date().toISOString()
      });
    });
    saveToLS('sm_notifications', notifs);

    setAnnTitle('');
    setAnnContent('');
  };

  // Add Session (EB / Admin)
  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionTitle || !newSessionTime || !selectedCommitteeId) return;

    const newSes: CommitteeSession = {
      id: `ses-${Date.now()}`,
      committeeId: selectedCommitteeId,
      title: newSessionTitle,
      scheduledAt: new Date(newSessionTime).toISOString(),
      status: 'upcoming'
    };

    const sesCopy = [...sessions, newSes];
    setSessions(sesCopy);
    saveToLS('sm_sessions', sesCopy);

    setNewSessionTitle('');
    setNewSessionTime('');
  };

  // Set Session active
  const activateSession = (sesId: string) => {
    const sesCopy = sessions.map((s) => {
      if (s.id === sesId) return { ...s, status: 'active' as const };
      if (s.committeeId === selectedCommitteeId && s.status === 'active') return { ...s, status: 'completed' as const };
      return s;
    });
    setSessions(sesCopy);
    saveToLS('sm_sessions', sesCopy);
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-[#050b14] text-slate-200" id="committees_viewport">
      {/* Left panel: list of committees */}
      <div className="w-80 border-r border-white/10 bg-[#0a0f1c]/50 flex flex-col h-full overflow-y-auto p-6 space-y-4 shrink-0">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 font-sans">Active Committees</h2>
          <p className="text-[11px] text-slate-500 leading-normal mt-0.5">Select a committee to engage in parliamentary debate.</p>
        </div>

        <div className="space-y-2">
          {committees.map((comm) => {
            const isSelected = selectedCommitteeId === comm.id;
            const isAssigned = currentUser.committeeId === comm.id;
            return (
              <button
                key={comm.id}
                onClick={() => {
                  setSelectedCommitteeId(comm.id);
                  setCommitteeTab('sessions');
                }}
                className={`w-full text-left p-4 rounded-xl border transition-all text-xs flex flex-col gap-1.5 relative cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-tr from-[#0a0f1c] to-[#050b14] border-cyan-500/30 text-white ring-1 ring-cyan-400/30'
                    : 'bg-white/5 border-white/5 hover:border-white/10 text-slate-300'
                }`}
              >
                {isAssigned && (
                  <span className="absolute top-2 right-2 text-[8px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded uppercase tracking-wide">
                    My Port
                  </span>
                )}
                <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase block">{comm.code}</span>
                <h3 className="font-bold font-sans text-xs text-white line-clamp-2 leading-snug">{comm.name}</h3>
                <span className="text-[10px] text-cyan-400 block font-mono font-semibold">{comm.field} Module</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right panel: detailed committee workspace */}
      {selectedCommittee ? (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#050b14]" id="committee_workspace">
          {/* Workspace Header */}
          <header className="p-6 border-b border-white/10 bg-[#0a0f1c]/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
            <div>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/20 uppercase">
                {selectedCommittee.code}
              </span>
              <h2 className="text-lg font-bold text-white mt-1.5 leading-snug font-sans">{selectedCommittee.name}</h2>
              <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{selectedCommittee.description}</p>
            </div>

            {/* Inner Tabs navigation */}
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
              {(['sessions', 'gsl', 'resolutions', 'voting', 'attendance', 'announcements'] as const).map((tab) => {
                const isActive = committeeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setCommitteeTab(tab)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      isActive ? 'bg-cyan-500 text-[#050b14] font-extrabold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </header>

          {/* Tab Viewports */}
          <div className="flex-1 overflow-y-auto p-8" id="committee_tab_viewport">
            {/* Tab: SESSIONS */}
            {committeeTab === 'sessions' && (
              <div className="space-y-6 max-w-4xl" id="sessions_tab">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Clock className="h-5 w-5 text-indigo-400" />
                    Chamber Session Chronology
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Active & Upcoming Rounds</span>
                    {currentSessions.length > 0 ? (
                      currentSessions.map((ses) => (
                        <div
                          key={ses.id}
                          className={`p-5 rounded-2xl border flex flex-col gap-3 relative overflow-hidden ${
                            ses.status === 'active'
                              ? 'bg-gradient-to-tr from-slate-900 to-slate-950 border-indigo-500/40 shadow-xl'
                              : 'bg-slate-900/20 border-slate-900'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                              ses.status === 'active' ? 'bg-indigo-950 text-indigo-400' : 'bg-slate-950 text-slate-500'
                            }`}>
                              {ses.status}
                            </span>
                            <span className="text-xs text-slate-500 font-mono">
                              {new Date(ses.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <div>
                            <h4 className="font-bold text-sm text-white leading-snug">{ses.title}</h4>
                            {ses.chairNotes && (
                              <p className="text-[11px] text-indigo-300 mt-2 p-2 bg-indigo-950/20 border border-indigo-900/30 rounded-lg font-mono">
                                <span className="font-semibold uppercase tracking-tight block text-[9px] text-indigo-400 mb-0.5">CHAIR_LOG:</span>
                                {ses.chairNotes}
                              </p>
                            )}
                          </div>

                          {isAdminOrEboard && ses.status === 'upcoming' && (
                            <button
                              onClick={() => activateSession(ses.id)}
                              className="self-start px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold transition-colors uppercase tracking-wider cursor-pointer"
                            >
                              Activate Session
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 font-mono">No sessions configured for this committee.</p>
                    )}
                  </div>

                  {/* Add Session Form (EB / Admin) */}
                  {isAdminOrEboard && (
                    <form onSubmit={handleAddSession} className="p-6 bg-slate-900/40 border border-slate-900 rounded-2xl space-y-4 h-fit">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block border-b border-slate-800 pb-2">
                        CHAIR_ACTION: Schedule Session
                      </span>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Session Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Session II: Formal Debate on Repeaters"
                          value={newSessionTitle}
                          onChange={(e) => setNewSessionTitle(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Schedule Time</label>
                        <input
                          type="datetime-local"
                          required
                          value={newSessionTime}
                          onChange={(e) => setNewSessionTime(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 rounded transition-colors uppercase cursor-pointer"
                      >
                        Publish Session
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* Tab: GSL */}
            {committeeTab === 'gsl' && (
              <div className="space-y-6 max-w-4xl" id="gsl_tab">
                <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                  <div>
                    <h3 className="text-md font-bold text-white flex items-center gap-2">
                      <Clock className="h-5 w-5 text-indigo-400" />
                      General Speakers List (GSL)
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Continuous debate timeline. Speakers have a speaking limit of{' '}
                      <span className="text-white font-bold">{selectedCommittee.speakingTimeLimit} seconds</span>.
                    </p>
                  </div>

                  {!isAdminOrEboard && (
                    <button
                      onClick={handleDelegateGslJoin}
                      className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
                    >
                      Request to Speak
                    </button>
                  )}
                </div>

                {/* Speaker Timer View */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    {currentGsl.length > 0 ? (
                      <div className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl flex flex-col items-center justify-center text-center space-y-6">
                        <span className="text-[10px] font-mono text-indigo-400 tracking-widest uppercase">ACTIVE SPEAKER DELIBERATING</span>
                        <div>
                          <h4 className="text-xl font-bold text-white">{currentGsl[0].name}</h4>
                          <p className="text-xs text-slate-400 font-mono mt-1">
                            Representing {currentGsl[0].country} &bull; {currentGsl[0].portfolio}
                          </p>
                        </div>

                        {/* Speaking Count Down */}
                        <div className="text-6xl font-mono font-bold text-white tracking-widest p-4 bg-slate-950 border border-slate-800/80 rounded-2xl shadow-inner select-none">
                          {activeSpeakerTimer}
                          <span className="text-xs text-slate-500 font-mono">s</span>
                        </div>

                        {/* Speaking Controls for Eboard */}
                        {isAdminOrEboard && (
                          <div className="flex items-center gap-4 bg-slate-950 p-2 rounded-2xl border border-slate-800/60">
                            <button
                              onClick={() => setIsTimerRunning(!isTimerRunning)}
                              className={`p-3 rounded-xl transition-all cursor-pointer ${
                                isTimerRunning ? 'bg-amber-950 text-amber-400' : 'bg-emerald-950 text-emerald-400'
                              }`}
                            >
                              {isTimerRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                            </button>
                            <button
                              onClick={() => setActiveSpeakerTimer(selectedCommittee.speakingTimeLimit)}
                              className="p-3 bg-slate-900 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
                              title="Reset Timer"
                            >
                              <RotateCcw className="h-5 w-5" />
                            </button>
                            <button
                              onClick={skipGslSpeaker}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors uppercase tracking-wider cursor-pointer"
                            >
                              Speech Completed
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-8 bg-slate-900/20 border border-slate-900 border-dashed rounded-2xl text-center">
                        <Users className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                        <h4 className="font-bold text-xs text-slate-400">GSL Speaker Queue is Empty</h4>
                        <p className="text-[11px] text-slate-500 mt-1">Click the speaking request button to register your spot.</p>
                      </div>
                    )}

                    {/* Queued list */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Speaker Queue ({currentGsl.length})</span>
                      {currentGsl.map((sp, index) => (
                        <div
                          key={sp.id}
                          className="p-3.5 bg-slate-900/40 border border-slate-800/60 rounded-xl flex justify-between items-center"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono font-bold text-indigo-400 w-5">#{index + 1}</span>
                            <div>
                              <h5 className="font-bold text-xs text-white">{sp.name}</h5>
                              <p className="text-[10px] text-slate-400 font-mono">{sp.country} ({sp.portfolio})</p>
                            </div>
                          </div>

                          {isAdminOrEboard && (
                            <button
                              onClick={() => {
                                const listCopy = { ...gslList };
                                listCopy[selectedCommitteeId] = listCopy[selectedCommitteeId].filter((item) => item.id !== sp.id);
                                setGslList(listCopy);
                                saveToLS('sm_gsl', listCopy);
                              }}
                              className="p-1.5 bg-slate-950 text-slate-500 hover:text-red-400 rounded-lg border border-slate-800 transition-colors cursor-pointer"
                              title="Remove speaker"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right side: list of all registered delegates for quick GSL adding (EB Only) */}
                  {isAdminOrEboard && (
                    <div className="p-5 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-4">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-2">
                        Delegate Directory
                      </span>
                      <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                        {profiles
                          .filter((u) => u.committeeId === selectedCommitteeId && u.role === 'Delegate')
                          .map((u) => (
                            <div
                              key={u.id}
                              className="p-2.5 bg-slate-950/80 border border-slate-800/60 rounded-xl flex justify-between items-center"
                            >
                              <div className="min-w-0">
                                <h5 className="font-bold text-[11px] text-white truncate">{u.name}</h5>
                                <p className="text-[9px] text-slate-500 font-mono truncate">{u.country}</p>
                              </div>
                              <button
                                onClick={() => addToGsl(u.id, u.name, u.country || 'N/A', u.portfolio || 'N/A')}
                                className="p-1.5 bg-indigo-950/80 text-indigo-400 hover:text-white rounded border border-indigo-900/30 hover:bg-indigo-600 transition-colors cursor-pointer"
                                title="Add to queue"
                              >
                                <UserPlus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab: RESOLUTIONS */}
            {committeeTab === 'resolutions' && (
              <div className="space-y-8 max-w-4xl" id="resolutions_tab">
                {/* Submit resolution form */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-6">
                    <div>
                      <h3 className="text-md font-bold text-white flex items-center gap-2">
                        <FileSignature className="h-5 w-5 text-indigo-400" />
                        Resolution Drafting Workspace
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Collaborative draft resolutions require technical rigor. Use the simulated AI checklist to verify scientific parameters.
                      </p>
                    </div>

                    <form onSubmit={handleProposeResolution} className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Proposal Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Global Quantum Key Distribution Protection Act"
                          value={resTitle}
                          onChange={(e) => setResTitle(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Sponsors (Semicolon split)</label>
                          <input
                            type="text"
                            required
                            placeholder="Marie Curie; Ada Lovelace"
                            value={resSponsors}
                            onChange={(e) => setResSponsors(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Cosponsors (Semicolon split)</label>
                          <input
                            type="text"
                            placeholder="Thomas Edison; Robert Oppenheimer"
                            value={resCosponsors}
                            onChange={(e) => setResCosponsors(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Operative Clauses (Resolution Content)</label>
                        <textarea
                          required
                          rows={6}
                          placeholder="Detail the technical specifications, cryptographic benchmarks, and multilateral scientific guidelines..."
                          value={resContent}
                          onChange={(e) => setResContent(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                        />
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={runAiVerification}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-bold text-indigo-400 flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                          Simulated AI Checker
                        </button>
                        <button
                          type="submit"
                          className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-2 rounded-lg text-xs font-bold text-white transition-colors uppercase tracking-wider cursor-pointer"
                        >
                          Submit Draft to Eboard
                        </button>
                      </div>

                      {aiAnalysisResult && (
                        <div className="p-3 bg-slate-950/80 border border-slate-800/80 rounded-xl text-xs text-indigo-300 font-mono leading-relaxed">
                          <span className="font-bold text-[10px] text-indigo-400 block mb-1">SCI_AI ANALYSIS FEEDBACK:</span>
                          {aiAnalysisResult}
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Rules Sidebar info */}
                  <div className="p-5 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-4 h-fit">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-2">
                      Parliamentary Guide
                    </span>
                    <ul className="space-y-3">
                      {selectedCommittee.rules.map((rule, idx) => (
                        <li key={idx} className="text-xs text-slate-400 flex items-start gap-2 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Drafts lists */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono text-slate-500 uppercase tracking-widest block">Proposed Draft Resolutions ({currentResolutions.length})</h4>
                  {currentResolutions.map((res) => (
                    <div key={res.id} className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl space-y-4">
                      <div className="flex justify-between items-start border-b border-slate-800/80 pb-3">
                        <div>
                          <h5 className="font-bold text-sm text-white font-sans">{res.title}</h5>
                          <p className="text-[10px] text-slate-400 mt-1 font-mono">
                            Sponsors: <span className="text-indigo-400 font-semibold">{res.sponsors.join(', ')}</span> &bull; 
                            Cosponsors: <span className="text-slate-200">{res.cosponsors.join(', ') || 'None'}</span>
                          </p>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                          res.status === 'approved' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' : 
                          res.status === 'rejected' ? 'bg-red-950 text-red-400 border border-red-900/40' : 
                          'bg-amber-950 text-amber-400 border border-amber-900/40'
                        }`}>
                          {res.status}
                        </span>
                      </div>

                      <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/60 text-xs text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                        {res.content}
                      </div>

                      {/* Display Amendments */}
                      {res.amendments && res.amendments.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Proposed Amendments ({res.amendments.length})</span>
                          {res.amendments.map((am) => (
                            <div key={am.id} className="p-3 bg-slate-950/40 border border-slate-800/60 rounded-xl flex justify-between items-start gap-4">
                              <div>
                                <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-wider block mb-0.5">
                                  Proposed by {am.proposedBy} ({am.proposedByCountry})
                                </span>
                                <p className="text-xs text-slate-300 font-sans leading-relaxed">{am.content}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                {isAdminOrEboard && am.status === 'pending' ? (
                                  <>
                                    <button
                                      onClick={() => handleAmendmentAction(res.id, am.id, 'accepted')}
                                      className="px-2 py-1 bg-emerald-950 text-emerald-400 hover:bg-emerald-900 border border-emerald-900/40 rounded text-[9px] font-bold uppercase cursor-pointer"
                                    >
                                      Accept
                                    </button>
                                    <button
                                      onClick={() => handleAmendmentAction(res.id, am.id, 'rejected')}
                                      className="px-2 py-1 bg-red-950 text-red-400 hover:bg-red-900 border border-red-900/40 rounded text-[9px] font-bold uppercase cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                  </>
                                ) : (
                                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                                    am.status === 'accepted' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                                  }`}>
                                    {am.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Sponsor / Delegate Propose Amendment */}
                      {selectedResId === res.id ? (
                        <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
                          <textarea
                            rows={2}
                            placeholder="Propose specific clause change or insertion..."
                            value={amendText}
                            onChange={(e) => setAmendText(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded p-2.5 text-xs text-white"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleProposeAmendment(res.id)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                            >
                              Submit Amendment
                            </button>
                            <button
                              onClick={() => setSelectedResId(null)}
                              className="px-3 py-1.5 bg-slate-900 text-slate-400 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <button
                            onClick={() => setSelectedResId(res.id)}
                            className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 flex items-center gap-1.5 uppercase cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Propose Amendment
                          </button>

                          {isAdminOrEboard && res.status === 'under_review' && (
                            <>
                              <button
                                onClick={() => initVotingSession(res.id, 'resolution')}
                                className="px-3.5 py-1.5 bg-indigo-950 text-indigo-400 border border-indigo-900/40 hover:bg-indigo-600 hover:text-white rounded-lg text-[10px] font-bold flex items-center gap-1.5 uppercase transition-colors cursor-pointer"
                              >
                                <Vote className="h-3.5 w-3.5" />
                                Initiate Voting Session
                              </button>
                              <button
                                onClick={() => handleResolutionStatus(res.id, 'rejected')}
                                className="px-3.5 py-1.5 bg-red-950 text-red-400 border border-red-900/40 hover:bg-red-900 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer"
                              >
                                Reject Draft
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: VOTING */}
            {committeeTab === 'voting' && (
              <div className="space-y-6 max-w-4xl" id="voting_tab">
                <div className="border-b border-slate-900 pb-4">
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Vote className="h-5 w-5 text-indigo-400" />
                    Chamber Parliamentary Voting System
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Live active voting rosters. Results are permanently stored in the committee archives.</p>
                </div>

                {currentVotes.length > 0 ? (
                  currentVotes.map((v) => {
                    const totalSponsors = profiles.filter((p) => p.committeeId === selectedCommitteeId).length;
                    const votesCast = Object.keys(v.votes).length;
                    const yesVotes = Object.values(v.votes).filter((val) => val === 'yes').length;
                    const noVotes = Object.values(v.votes).filter((val) => val === 'no').length;
                    const abstainVotes = Object.values(v.votes).filter((val) => val === 'abstain').length;

                    const delegateVoted = v.votes[currentUser.id];

                    return (
                      <div key={v.id} className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl space-y-6">
                        <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                          <div>
                            <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest block">Active ballot roll</span>
                            <h4 className="font-bold text-sm text-white font-sans mt-0.5">{v.targetTitle}</h4>
                          </div>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                            v.status === 'open' ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/40 animate-pulse' : 'bg-slate-950 text-slate-500'
                          }`}>
                            Voting {v.status}
                          </span>
                        </div>

                        {/* Delegate Ballot casting */}
                        {v.status === 'open' && (
                          <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
                            <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Cast Your Institutional Ballot</h5>
                            <p className="text-[11px] text-slate-400 leading-normal">
                              As the representative of your delegation, verify your instructions before choosing a final stance.
                            </p>
                            <div className="flex gap-3">
                              {(['yes', 'no', 'abstain'] as const).map((choice) => {
                                const selected = delegateVoted === choice;
                                return (
                                  <button
                                    key={choice}
                                    onClick={() => handleCastVote(v.id, choice)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                                      selected
                                        ? choice === 'yes' ? 'bg-emerald-950 border-emerald-500 text-emerald-400' :
                                          choice === 'no' ? 'bg-red-950 border-red-500 text-red-400' :
                                          'bg-slate-800 border-slate-500 text-slate-300'
                                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-400'
                                    }`}
                                  >
                                    Vote {choice}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Live standings bars */}
                        <div className="space-y-3">
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Live Standings Tabulations</span>
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/60">
                              <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-tight">Yes Votes</span>
                              <span className="text-sm font-bold text-emerald-400 font-mono">{yesVotes}</span>
                            </div>
                            <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/60">
                              <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-tight">No Votes</span>
                              <span className="text-sm font-bold text-red-400 font-mono">{noVotes}</span>
                            </div>
                            <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/60">
                              <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-tight">Abstentions</span>
                              <span className="text-sm font-bold text-slate-400 font-mono">{abstainVotes}</span>
                            </div>
                          </div>
                        </div>

                        {/* Admin Action: Close Vote */}
                        {isAdminOrEboard && v.status === 'open' && (
                          <button
                            onClick={() => closeVotingSession(v.id)}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl uppercase tracking-wider cursor-pointer"
                          >
                            Close Voting Session & Publish
                          </button>
                        )}

                        {v.status === 'closed' && (
                          <div className={`p-4 rounded-xl border text-center ${
                            v.result === 'passed' ? 'bg-emerald-950/30 border-emerald-900/50 text-emerald-400' : 'bg-red-950/30 border-red-900/50 text-red-400'
                          }`}>
                            <h5 className="font-bold text-xs uppercase tracking-widest font-mono">Ballot Conclusion: {v.result?.toUpperCase()}</h5>
                            <p className="text-[11px] text-slate-400 leading-normal mt-1">
                              This resolution has {v.result === 'passed' ? 'successfully entered scientific code protocols' : 'been rejected by quorum bounds'}.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="p-8 bg-slate-900/20 border border-slate-900 border-dashed rounded-2xl text-center">
                    <Vote className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                    <h4 className="font-bold text-xs text-slate-400">No Active Ballots</h4>
                    <p className="text-[11px] text-slate-500 mt-1">EBoard chairs have not initialized any resolution voting registers yet.</p>
                  </div>
                )}
              </div>
            )}

            {/* Tab: ATTENDANCE */}
            {committeeTab === 'attendance' && (
              <div className="space-y-6 max-w-4xl" id="attendance_tab">
                <div className="border-b border-slate-900 pb-4">
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Users className="h-5 w-5 text-indigo-400" />
                    Roll Call & Quorum Registers
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Verifying active delegations. Quorum is dynamic based on registered user profiles.
                  </p>
                </div>

                <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">Active Delegation Roster</span>
                    <span className="text-[10px] text-slate-500 font-mono">CHAIR REGISTER: PRESENT</span>
                  </div>

                  <div className="space-y-2.5">
                    {profiles
                      .filter((u) => u.committeeId === selectedCommitteeId && u.role === 'Delegate')
                      .map((u) => {
                        // Find current attendance record
                        const currentRecord = attendance.find((a) => a.committeeId === selectedCommitteeId);
                        const statusVal = currentRecord?.status[u.id] || 'absent';

                        return (
                          <div
                            key={u.id}
                            className="p-3 bg-slate-950/80 border border-slate-800/60 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div>
                              <h5 className="font-bold text-xs text-white">{u.name}</h5>
                              <p className="text-[10px] text-slate-400 font-mono">Representing {u.country || 'Observer'}</p>
                            </div>

                            {/* Attendance Controls */}
                            {isAdminOrEboard ? (
                              <div className="flex items-center gap-2">
                                {(['present', 'present_and_voting', 'absent'] as const).map((opt) => {
                                  const active = statusVal === opt;
                                  return (
                                    <button
                                      key={opt}
                                      onClick={() => handleAttendanceChange(u.id, opt)}
                                      className={`px-2 py-1 rounded text-[9px] font-bold uppercase border transition-colors cursor-pointer ${
                                        active
                                          ? opt === 'present' ? 'bg-indigo-950 border-indigo-500 text-indigo-400' :
                                            opt === 'present_and_voting' ? 'bg-cyan-950 border-cyan-500 text-cyan-400' :
                                            'bg-red-950 border-red-500 text-red-400'
                                          : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-500'
                                      }`}
                                    >
                                      {opt.replace(/_/g, ' ')}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold self-start sm:self-auto ${
                                statusVal === 'present' ? 'bg-indigo-950 border-indigo-900 text-indigo-400' :
                                statusVal === 'present_and_voting' ? 'bg-cyan-950 border-cyan-900 text-cyan-400' :
                                'bg-red-950 border-red-900 text-red-400'
                              }`}>
                                {statusVal.replace(/_/g, ' ')}
                              </span>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: ANNOUNCEMENTS */}
            {committeeTab === 'announcements' && (
              <div className="space-y-6 max-w-4xl" id="announcements_tab">
                <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                  <div>
                    <h3 className="text-md font-bold text-white flex items-center gap-2">
                      <Megaphone className="h-5 w-5 text-indigo-400" />
                      Committee Notice Board
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Official bulletins, timeline shifts, and draft submission details published by chairs.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Announcement List */}
                  <div className="md:col-span-2 space-y-4">
                    {selectedCommittee.announcements && selectedCommittee.announcements.length > 0 ? (
                      selectedCommittee.announcements.map((ann) => (
                        <div
                          key={ann.id}
                          className="p-5 bg-slate-900/30 border border-slate-800/80 rounded-2xl relative"
                        >
                          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1">
                            Published at {new Date(ann.publishedAt).toLocaleDateString()}
                          </span>
                          <h4 className="font-bold text-sm text-white font-sans leading-snug">{ann.title}</h4>
                          <p className="text-xs text-slate-400 leading-relaxed mt-2 whitespace-pre-line">{ann.content}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 font-mono">No announcements published yet.</p>
                    )}
                  </div>

                  {/* Publish Form (EB / Admin Only) */}
                  {isAdminOrEboard && (
                    <form onSubmit={handleAddAnnouncement} className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-4 h-fit">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-2">
                        CHAIR_ACTION: Broadcast announcement
                      </span>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Schedule Update Session III"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Content Text</label>
                        <textarea
                          required
                          rows={4}
                          placeholder="Broadcast direct bulletin updates..."
                          value={annContent}
                          onChange={(e) => setAnnContent(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 rounded transition-colors uppercase cursor-pointer"
                      >
                        Broadcast Notice
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <Globe className="h-12 w-12 text-slate-700 animate-pulse mb-3" />
          <h3 className="font-bold text-slate-400">Select an Active Committee Chamber</h3>
          <p className="text-xs text-slate-500 mt-1">Choose an agency on the left panel to join live speech timers and resolution drafts.</p>
        </div>
      )}
    </div>
  );
}
