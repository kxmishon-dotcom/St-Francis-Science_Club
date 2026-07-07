import React, { useState, useEffect } from 'react';
import { UserProfile, ResearchPaper } from '../types';
import { getFromLS, saveToLS } from '../data';
import {
  FolderOpen,
  Search,
  Filter,
  Bookmark,
  TrendingUp,
  FileText,
  Plus,
  BookmarkCheck,
  CheckCircle,
  XCircle,
  ThumbsUp,
  Award,
  BookOpen
} from 'lucide-react';

interface ResearchCentreProps {
  currentUser: UserProfile;
}

export default function ResearchCentre({ currentUser }: ResearchCentreProps) {
  const [papers, setPapers] = useState<ResearchPaper[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  // Upload Form State
  const [paperTitle, setPaperTitle] = useState('');
  const [paperAuthors, setPaperAuthors] = useState('');
  const [paperAbstract, setPaperAbstract] = useState('');
  const [paperCategory, setPaperCategory] = useState<'Physics' | 'Chemistry' | 'Biology' | 'Computer Science' | 'General'>('Physics');
  const [paperTags, setPaperTags] = useState('');
  const [paperDoi, setPaperDoi] = useState('');

  // Selected Paper for Citation Generation Modal
  const [selectedPaper, setSelectedPaper] = useState<ResearchPaper | null>(null);
  const [citationFormat, setCitationFormat] = useState<'APA' | 'BibTeX'>('APA');

  // Load state
  useEffect(() => {
    setPapers(getFromLS('sm_research_papers'));
  }, []);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperTitle || !paperAbstract || !paperAuthors) return;

    const newPaper: ResearchPaper = {
      id: `res-${Date.now()}`,
      title: paperTitle,
      authors: paperAuthors.split(',').map((a) => a.trim()),
      abstract: paperAbstract,
      category: paperCategory,
      status: 'pending', // Pending approval by EB
      submittedBy: currentUser.name,
      submittedById: currentUser.id,
      tags: paperTags.split(',').map((t) => t.trim()),
      doi: paperDoi || `10.5186/scimun.${Math.floor(1000 + Math.random() * 9000)}`,
      citationsCount: 0,
      citations: [],
      ratingSum: 0,
      ratingCount: 0,
      createdAt: new Date().toISOString()
    };

    const updated = [...papers, newPaper];
    setPapers(updated);
    saveToLS('sm_research_papers', updated);

    // Save Audit Log
    const auditLogs = getFromLS<any[]>('sm_audit_logs');
    auditLogs.push({
      id: `log-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'RESEARCH_UPLOAD',
      details: `Uploaded research paper titled "${paperTitle}" for evaluation.`,
      timestamp: new Date().toISOString()
    });
    saveToLS('sm_audit_logs', auditLogs);

    // Clear form
    setPaperTitle('');
    setPaperAuthors('');
    setPaperAbstract('');
    setPaperTags('');
    setPaperDoi('');
  };

  // Saved / Bookmark Toggle
  const toggleBookmark = (id: string) => {
    // We can save bookmark state inside a local list in localStorage specific to the user
    const savedListKey = `sm_saved_papers_${currentUser.id}`;
    const currentSaved: string[] = getFromLS(savedListKey) || [];

    let updatedSaved: string[];
    if (currentSaved.includes(id)) {
      updatedSaved = currentSaved.filter((i) => i !== id);
    } else {
      updatedSaved = [...currentSaved, id];
    }
    saveToLS(savedListKey, updatedSaved);
    // Force rerender by resetting state trigger
    setPapers([...papers]);
  };

  const isPaperSaved = (id: string) => {
    const savedListKey = `sm_saved_papers_${currentUser.id}`;
    const currentSaved: string[] = getFromLS(savedListKey) || [];
    return currentSaved.includes(id);
  };

  // Approve / Reject Research Paper (EB or Admin)
  const handleReviewAction = (id: string, action: 'approved' | 'rejected') => {
    const updated = papers.map((p) => {
      if (p.id === id) {
        // Reward points to the delegate upon approval!
        if (action === 'approved') {
          const profiles = getFromLS<UserProfile[]>('sm_profiles');
          const authorIdx = profiles.findIndex((u) => u.id === p.submittedById);
          if (authorIdx !== -1) {
            profiles[authorIdx].points += 150; // Approving research adds 150 points
            profiles[authorIdx].badges = Array.from(new Set([...profiles[authorIdx].badges, 'Published Scholar']));
            saveToLS('sm_profiles', profiles);

            // Notify user
            const notifs = getFromLS<any[]>('sm_notifications');
            notifs.push({
              id: `not-${Date.now()}`,
              userId: p.submittedById,
              title: 'Research Paper Published!',
              content: `Your paper "${p.title}" was approved by the Executive Board. You received 150 points!`,
              isRead: false,
              type: 'research',
              timestamp: new Date().toISOString()
            });
            saveToLS('sm_notifications', notifs);
          }
        }
        return { ...p, status: action };
      }
      return p;
    });

    setPapers(updated);
    saveToLS('sm_research_papers', updated);
  };

  // Peer rating
  const ratePaper = (id: string, rating: number) => {
    const updated = papers.map((p) => {
      if (p.id === id) {
        return {
          ...p,
          ratingSum: p.ratingSum + rating,
          ratingCount: p.ratingCount + 1
        };
      }
      return p;
    });
    setPapers(updated);
    saveToLS('sm_research_papers', updated);
  };

  // Get dynamic citation text
  const generateCitation = (p: ResearchPaper, format: 'APA' | 'BibTeX') => {
    const year = new Date(p.createdAt).getFullYear();
    const authorsStr = p.authors.join(', ');
    if (format === 'APA') {
      return `${authorsStr}. (${year}). ${p.title}. ScienceMUN Journal of Academic Research, 12(4), 112-118. DOI:${p.doi}`;
    } else {
      const citeKey = `${p.authors[0].split(' ').pop()?.toLowerCase()}${year}`;
      return `@article{${citeKey},\n  author = {${p.authors.join(' and ')}},\n  title = {${p.title}},\n  journal = {ScienceMUN Journal of Academic Research},\n  year = {${year}},\n  volume = {12},\n  pages = {112-118},\n  doi = {${p.doi}}\n}`;
    }
  };

  const isManager = currentUser.role === 'Administrator' || currentUser.role === 'Executive Board Member' || currentUser.role === 'Moderator';

  // Filter logic
  const filteredPapers = papers.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.authors.some((a) => a.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSaved = !savedOnly || isPaperSaved(p.id);

    // Standard delegates can only see approved papers (unless they submitted it)
    const isVisible = p.status === 'approved' || p.submittedById === currentUser.id || isManager;

    return matchesSearch && matchesCategory && matchesSaved && isVisible;
  });

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#050b14] text-slate-200" id="research_viewport">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8" id="research_header">
        <div>
          <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
            <BookOpen className="h-4 w-4" />
            ScienceMUN SCHOLARLY ARCHIVE
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">STEM Research Centre</h1>
          <p className="text-xs text-slate-400 mt-1">
            Access and submit verified technical studies, generate academic citations, and conduct peer evaluations.
          </p>
        </div>
      </div>

      {/* Categories Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-8" id="research_toolbar">
        <div className="flex flex-wrap gap-2">
          {['All', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'General'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-[#050b14] font-extrabold'
                  : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Saved Search bookmark */}
          <button
            onClick={() => setSavedOnly(!savedOnly)}
            className={`p-2 rounded-lg border text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              savedOnly
                ? 'bg-pink-500/10 border-pink-500/40 text-pink-400 font-bold'
                : 'bg-[#0a0f1c]/40 border-white/10 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            <span>Saved Library</span>
          </button>

          {/* Search Bar */}
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by title, abstract, or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0a0f1c] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Lists of papers */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest block">Scholarly Papers ({filteredPapers.length})</h3>
          </div>

          {filteredPapers.length > 0 ? (
            <div className="space-y-4">
              {filteredPapers.map((paper) => {
                const saved = isPaperSaved(paper.id);
                const avgRating = paper.ratingCount > 0 ? (paper.ratingSum / paper.ratingCount).toFixed(1) : null;

                return (
                  <div
                    key={paper.id}
                    className="p-6 bg-[#0a0f1c] border border-white/10 rounded-2xl relative space-y-4 hover:border-cyan-500/30 transition-all"
                  >
                    {/* Upper row */}
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 rounded bg-[#050b14] border border-white/5 text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wide">
                            {paper.category}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">DOI: {paper.doi}</span>
                          {paper.status === 'pending' && (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-mono uppercase tracking-wide">
                              Under EB Evaluation
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-base text-white leading-snug font-sans">{paper.title}</h4>
                        <p className="text-xs text-cyan-400 font-semibold font-mono mt-1">Authors: {paper.authors.join(', ')}</p>
                      </div>

                      {/* Bookmark button */}
                      <button
                        onClick={() => toggleBookmark(paper.id)}
                        className={`p-2 rounded-lg border transition-all cursor-pointer ${
                          saved
                            ? 'bg-pink-950 border-pink-500/40 text-pink-400'
                            : 'bg-slate-950 border-slate-900 text-slate-600 hover:text-slate-300'
                        }`}
                        title={saved ? 'Remove from library' : 'Save to library'}
                      >
                        <Bookmark className="h-4.5 w-4.5" />
                      </button>
                    </div>

                    {/* Abstract text */}
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">{paper.abstract}</p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {paper.tags.map((tag, i) => (
                        <span key={i} className="text-[9px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Bottom stats & Action links */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
                      <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                        {avgRating && (
                          <span className="flex items-center gap-1 text-amber-400 font-bold">
                            <ThumbsUp className="h-3.5 w-3.5" />
                            {avgRating}/5.0 Rating
                          </span>
                        )}
                        <span>Submitted by {paper.submittedBy}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Rating buttons */}
                        {paper.submittedById !== currentUser.id && (
                          <div className="flex items-center gap-1.5 border-r border-slate-800 pr-3">
                            <span className="text-[9px] text-slate-500 font-mono">Rate Paper:</span>
                            {[5, 4, 3].map((num) => (
                              <button
                                key={num}
                                onClick={() => ratePaper(paper.id, num)}
                                className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 bg-slate-950 rounded border border-slate-900 cursor-pointer"
                              >
                                {num}★
                              </button>
                            ))}
                          </div>
                        )}

                        <button
                          onClick={() => setSelectedPaper(paper)}
                          className="px-3.5 py-1.5 bg-indigo-950 hover:bg-indigo-600 hover:text-white border border-indigo-900/30 text-indigo-400 font-bold text-[10px] uppercase rounded-lg tracking-wider transition-all cursor-pointer"
                        >
                          Generate Citations
                        </button>
                      </div>
                    </div>

                    {/* EB peer-review validation panel */}
                    {isManager && paper.status === 'pending' && (
                      <div className="mt-4 p-4 bg-slate-950 rounded-xl border border-slate-800/80 flex justify-between items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                          <span className="text-[10px] font-mono text-slate-400">EB RESTRUCTURING FLOW ACTIVE</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleReviewAction(paper.id, 'approved')}
                            className="px-3 py-1.5 bg-emerald-950 text-emerald-400 hover:bg-emerald-900 border border-emerald-900/40 rounded text-[10px] font-bold uppercase transition-colors cursor-pointer"
                          >
                            Approve & Publish
                          </button>
                          <button
                            onClick={() => handleReviewAction(paper.id, 'rejected')}
                            className="px-3 py-1.5 bg-red-950 text-red-400 hover:bg-red-900 border border-red-900/40 rounded text-[10px] font-bold uppercase transition-colors cursor-pointer"
                          >
                            Reject Abstract
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 bg-slate-900/20 border border-slate-900 border-dashed rounded-2xl text-center">
              <FolderOpen className="h-10 w-10 text-slate-700 mx-auto mb-2" />
              <h4 className="font-bold text-slate-400 text-sm">No research papers found</h4>
              <p className="text-xs text-slate-500 mt-1">Try resetting filters or uploading a paper to populate the archives.</p>
            </div>
          )}
        </div>

        {/* Right 1 Column: Submit / Upload and Citation Output modal */}
        <div className="space-y-6">
          {/* Paper submission upload form */}
          <form onSubmit={handleUpload} className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl space-y-4">
            <span className="text-sm font-extrabold uppercase tracking-widest text-white block border-b border-slate-800 pb-3">
              File New Publication
            </span>
            <p className="text-xs text-slate-400 leading-normal">
              Contribute verified STEM data models. Approved entries yield up to <span className="text-indigo-400 font-bold">150 points</span>.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Paper Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Coherence Limits of Bell States"
                value={paperTitle}
                onChange={(e) => setPaperTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Co-Authors (comma separated)</label>
              <input
                type="text"
                required
                placeholder="e.g. Marie Curie, Max Planck"
                value={paperAuthors}
                onChange={(e) => setPaperAuthors(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Field Category</label>
                <select
                  value={paperCategory}
                  onChange={(e) => setPaperCategory(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Optional DOI</label>
                <input
                  type="text"
                  placeholder="e.g. 10.1103/PhysRevB"
                  value={paperDoi}
                  onChange={(e) => setPaperDoi(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Abstract Text</label>
              <textarea
                required
                rows={4}
                placeholder="Briefly state the research objective, empirical methods, and quantitative findings..."
                value={paperAbstract}
                onChange={(e) => setPaperAbstract(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Search Tags (comma separated)</label>
              <input
                type="text"
                placeholder="e.g. quantum repeaters, QKD, coherence"
                value={paperTags}
                onChange={(e) => setPaperTags(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 py-2 rounded-lg text-xs font-bold text-white uppercase tracking-wider transition-colors cursor-pointer"
            >
              Upload Scholarly Paper
            </button>
          </form>

          {/* DOI / Citation view widget */}
          {selectedPaper && (
            <div className="p-6 bg-slate-900 border border-indigo-500/30 rounded-2xl space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Award className="h-4 w-4" />
                  Citation Output
                </span>
                <button
                  onClick={() => setSelectedPaper(null)}
                  className="text-slate-500 hover:text-white text-xs font-bold leading-none cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <div className="flex gap-2">
                {(['APA', 'BibTeX'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setCitationFormat(fmt)}
                    className={`px-3 py-1 rounded text-[10px] font-bold font-mono transition-colors cursor-pointer ${
                      citationFormat === fmt ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-[11px] font-mono leading-relaxed text-slate-300 whitespace-pre-line select-all select-none">
                {generateCitation(selectedPaper, citationFormat)}
              </div>
              <p className="text-[10px] text-slate-500 font-mono text-center">Click inside the terminal box above to select and copy.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
