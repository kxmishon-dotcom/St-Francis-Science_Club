import React, { useState, useEffect } from 'react';
import { UserProfile, ForumPost, ForumReply } from '../types';
import { getFromLS, saveToLS } from '../data';
import {
  MessageSquareCode,
  Search,
  ThumbsUp,
  Bookmark,
  Pin,
  Lock,
  Unlock,
  CornerDownRight,
  Plus,
  Trash2,
  Check,
  Globe,
  AlertCircle,
  Vote,
  HelpCircle
} from 'lucide-react';

interface DiscussionForumProps {
  currentUser: UserProfile;
}

export default function DiscussionForum({ currentUser }: DiscussionForumProps) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [deletedPosts, setDeletedPosts] = useState<ForumPost[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // New Thread States
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<'Physics' | 'Chemistry' | 'Biology' | 'Computer Science' | 'General'>('Physics');
  const [anonymous, setAnonymous] = useState(false);

  // Poll state (Interactive simulation inside threads)
  const [pollVoted, setPollVoted] = useState<boolean>(false);
  const [pollYes, setPollYes] = useState<number>(14);
  const [pollNo, setPollNo] = useState<number>(6);

  // Active viewing post/replies
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    setPosts(getFromLS('sm_forum_posts'));
  }, []);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const authorName = anonymous ? 'Anonymous Scholar' : currentUser.name;
    const authorRole = anonymous ? 'Delegate' : currentUser.role;

    const newPost: ForumPost = {
      id: `frm-${Date.now()}`,
      title: newTitle,
      content: newContent,
      category: newCategory,
      authorId: currentUser.id,
      authorName,
      authorRole,
      likes: 0,
      likedBy: [],
      isLocked: false,
      isPinned: false,
      replies: [],
      createdAt: new Date().toISOString()
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    saveToLS('sm_forum_posts', updated);

    // Save Audit Log
    const auditLogs = getFromLS<any[]>('sm_audit_logs');
    auditLogs.push({
      id: `log-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'FORUM_POST_CREATE',
      details: `Created forum thread: "${newTitle}" in category ${newCategory}.`,
      timestamp: new Date().toISOString()
    });
    saveToLS('sm_audit_logs', auditLogs);

    setNewTitle('');
    setNewContent('');
    setAnonymous(false);
  };

  const handleLikePost = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        const liked = p.likedBy.includes(currentUser.id);
        const updatedLikedBy = liked
          ? p.likedBy.filter((id) => id !== currentUser.id)
          : [...p.likedBy, currentUser.id];
        return {
          ...p,
          likes: liked ? p.likes - 1 : p.likes + 1,
          likedBy: updatedLikedBy
        };
      }
      return p;
    });
    setPosts(updated);
    saveToLS('sm_forum_posts', updated);
  };

  const handleAddReply = (postId: string) => {
    if (!replyText) return;

    const updated = posts.map((p) => {
      if (p.id === postId) {
        const newReply: ForumReply = {
          id: `rep-${Date.now()}`,
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorRole: currentUser.role,
          content: replyText,
          createdAt: new Date().toISOString()
        };

        // Trigger notification to thread author
        if (p.authorId !== currentUser.id) {
          const notifs = getFromLS<any[]>(`sm_notifications`);
          notifs.push({
            id: `not-${Date.now()}`,
            userId: p.authorId,
            title: 'New Thread Reply',
            content: `${currentUser.name} replied to your discussion: "${p.title}"`,
            isRead: false,
            type: 'forum',
            timestamp: new Date().toISOString()
          });
          saveToLS('sm_notifications', notifs);
        }

        return {
          ...p,
          replies: [...p.replies, newReply]
        };
      }
      return p;
    });

    setPosts(updated);
    saveToLS('sm_forum_posts', updated);
    setReplyText('');
  };

  // Moderator Controls (Lock/Unlock, Pin/Unpin, Delete, Recover)
  const isMod = currentUser.role === 'Administrator' || currentUser.role === 'Executive Board Member' || currentUser.role === 'Moderator';

  const toggleLock = (postId: string) => {
    if (!isMod) return;
    const updated = posts.map((p) => (p.id === postId ? { ...p, isLocked: !p.isLocked } : p));
    setPosts(updated);
    saveToLS('sm_forum_posts', updated);
  };

  const togglePin = (postId: string) => {
    if (!isMod) return;
    const updated = posts.map((p) => (p.id === postId ? { ...p, isPinned: !p.isPinned } : p));
    setPosts(updated);
    saveToLS('sm_forum_posts', updated);
  };

  const deletePost = (postId: string) => {
    if (!isMod) return;
    const target = posts.find((p) => p.id === postId);
    if (target) {
      setDeletedPosts([target, ...deletedPosts]);
      const updated = posts.filter((p) => p.id !== postId);
      setPosts(updated);
      saveToLS('sm_forum_posts', updated);
    }
  };

  const recoverPost = (recovered: ForumPost) => {
    const updated = [recovered, ...posts];
    setPosts(updated);
    saveToLS('sm_forum_posts', updated);
    setDeletedPosts(deletedPosts.filter((d) => d.id !== recovered.id));
  };

  // Filter posts
  const filteredPosts = posts.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#050b14] text-slate-200 font-sans" id="forum_viewport">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8" id="forum_header">
        <div>
          <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
            <MessageSquareCode className="h-4 w-4" />
            COMMUNITY SCIENCE CHAMBERS
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-sans">Scientific Discussion Forum</h1>
          <p className="text-xs text-slate-400 mt-1">
            Debate biosecurity parameters, share algorithm benchmarks, or consult peer reviews.
          </p>
        </div>
      </div>

      {/* Categories Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-8" id="forum_toolbar">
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

        {/* Search Input */}
        <div className="relative flex-1 md:w-80 w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search discussions, topics, keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0a0f1c] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Lists and detail views */}
        <div className="lg:col-span-2 space-y-6">
          {activePostId ? (
            /* Detailed Thread View */
            (() => {
              const post = posts.find((p) => p.id === activePostId);
              if (!post) return null;

              return (
                <div className="space-y-6">
                  {/* Back button */}
                  <button
                    onClick={() => setActivePostId(null)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    &larr; Back to chambers list
                  </button>

                  <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 rounded bg-slate-950 text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wide">
                            {post.category}
                          </span>
                          {post.isPinned && <Pin className="h-3.5 w-3.5 text-indigo-400 fill-indigo-400" />}
                          {post.isLocked && <Lock className="h-3.5 w-3.5 text-red-400" />}
                        </div>
                        <h3 className="font-bold text-lg text-white font-sans leading-snug">{post.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">
                          By <span className="font-semibold text-slate-200">{post.authorName}</span> ({post.authorRole}) &bull;{' '}
                          {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Content */}
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line font-sans border-b border-slate-800/80 pb-4">
                      {post.content}
                    </p>

                    {/* Interactive Poll Component */}
                    <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl space-y-3">
                      <h5 className="text-[10px] font-mono font-bold text-slate-400 tracking-wider uppercase flex items-center gap-2">
                        <Vote className="h-4 w-4 text-indigo-400" />
                        Live Chamber Consultation Poll
                      </h5>
                      <p className="text-xs text-slate-300">Should we mandate biometric ID protocols on post-quantum networks?</p>
                      {pollVoted ? (
                        <div className="space-y-2 text-xs font-mono text-slate-400">
                          <div>
                            <div className="flex justify-between text-[11px] mb-1">
                              <span>YES, MANDATE SECURE PROTOCOLS</span>
                              <span className="text-white font-bold">{((pollYes / (pollYes + pollNo)) * 100).toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full" style={{ width: `${(pollYes / (pollYes + pollNo)) * 100}%` }} />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] mb-1">
                              <span>NO, RETAIN DECENTRALIZED COHESION</span>
                              <span className="text-white font-bold">{((pollNo / (pollYes + pollNo)) * 100).toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                              <div className="bg-slate-700 h-full" style={{ width: `${(pollNo / (pollYes + pollNo)) * 100}%` }} />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setPollYes(pollYes + 1);
                              setPollVoted(true);
                            }}
                            className="px-3 py-1.5 bg-indigo-950 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded text-xs font-bold uppercase transition-all cursor-pointer"
                          >
                            Support Mandate (Yes)
                          </button>
                          <button
                            onClick={() => {
                              setPollNo(pollNo + 1);
                              setPollVoted(true);
                            }}
                            className="px-3 py-1.5 bg-slate-900 text-slate-400 hover:bg-slate-800 rounded text-xs font-bold uppercase transition-all cursor-pointer"
                          >
                            Oppose Mandate (No)
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Replies list */}
                    <div className="space-y-4 pt-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Replies ({post.replies.length})</span>
                      {post.replies.map((rep) => (
                        <div key={rep.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl relative">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-bold text-xs text-white">{rep.authorName}</h5>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {rep.authorRole} &bull; {new Date(rep.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed font-sans">{rep.content}</p>
                        </div>
                      ))}
                    </div>

                    {/* Create reply form */}
                    {post.isLocked ? (
                      <div className="p-3.5 bg-slate-950 text-red-400 border border-red-900/30 rounded-xl text-xs flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        <span>This discussion thread has been locked by a Moderator.</span>
                      </div>
                    ) : (
                      <div className="pt-4 border-t border-slate-800/80 space-y-3">
                        <textarea
                          rows={3}
                          placeholder="Quote or type your response to this science thread... Use @username to mention peers."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white"
                        />
                        <button
                          onClick={() => handleAddReply(post.id)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors uppercase tracking-wider cursor-pointer"
                        >
                          Submit Reply
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()
          ) : (
            /* Threads Listing View */
            <div className="space-y-4">
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-5 bg-slate-900/30 border border-slate-800/80 rounded-2xl flex flex-col gap-3 relative hover:border-slate-700/80 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-950 text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wide">
                          {post.category}
                        </span>
                        {post.isPinned && <Pin className="h-3.5 w-3.5 text-indigo-400 fill-indigo-400" />}
                        {post.isLocked && <Lock className="h-3.5 w-3.5 text-red-400" />}
                      </div>

                      {/* Mod Controls toolbar */}
                      {isMod && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => togglePin(post.id)}
                            className="p-1.5 bg-slate-950 text-slate-500 hover:text-indigo-400 rounded-lg border border-slate-800 transition-colors cursor-pointer"
                            title="Toggle Pin"
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => toggleLock(post.id)}
                            className="p-1.5 bg-slate-950 text-slate-500 hover:text-red-400 rounded-lg border border-slate-800 transition-colors cursor-pointer"
                            title="Toggle Lock"
                          >
                            {post.isLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            onClick={() => deletePost(post.id)}
                            className="p-1.5 bg-slate-950 text-slate-500 hover:text-red-400 rounded-lg border border-slate-800 transition-colors cursor-pointer"
                            title="Delete thread"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <button
                        onClick={() => setActivePostId(post.id)}
                        className="font-bold text-sm text-white hover:text-indigo-300 font-sans transition-colors text-left leading-snug cursor-pointer block"
                      >
                        {post.title}
                      </button>
                      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 mt-1.5 font-sans">{post.content}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px] font-mono text-slate-500">
                      <div>
                        <span>By {post.authorName} &bull; {new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => handleLikePost(post.id)}
                          className="flex items-center gap-1.5 hover:text-indigo-400 cursor-pointer"
                        >
                          <ThumbsUp className={`h-3.5 w-3.5 ${post.likedBy.includes(currentUser.id) ? 'text-indigo-400 fill-indigo-400/20' : ''}`} />
                          <span>{post.likes} Likes</span>
                        </button>
                        <span>{post.replies.length} Replies</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 bg-slate-900/20 border border-slate-900 border-dashed rounded-2xl text-center">
                  <MessageSquareCode className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                  <h4 className="font-bold text-slate-400">No discussion threads found</h4>
                  <p className="text-xs text-slate-500 mt-1">Try resetting filters or launch a new thread on the right panel.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right 1 Column: Create Thread & Moderator recoveries */}
        <div className="space-y-6">
          <form onSubmit={handleCreatePost} className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl space-y-4">
            <span className="text-sm font-extrabold uppercase tracking-widest text-white block border-b border-slate-800 pb-3">
              Launch Discussion Thread
            </span>
            <p className="text-xs text-slate-400 leading-normal">
              Sparks debates, merges draft coalitions, and collaborates on scientific benchmarks.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Thread Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Evaluating Kyber error boundaries"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Scientific Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="Computer Science">Computer Science</option>
                <option value="General">General</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Thread Content Text</label>
              <textarea
                required
                rows={4}
                placeholder="Present your hypothesis, operational constraints, or parliamentary questions clearly..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600 font-sans"
              />
            </div>

            {/* Anonymous trigger */}
            <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-xs text-slate-400">Post anonymously</span>
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 py-2 rounded-lg text-xs font-bold text-white uppercase tracking-wider transition-colors cursor-pointer"
            >
              Broadcast Science Thread
            </button>
          </form>

          {/* Moderator recovery board */}
          {isMod && deletedPosts.length > 0 && (
            <div className="p-6 bg-slate-900/60 border border-amber-500/30 rounded-2xl space-y-4">
              <span className="text-[10px] font-mono text-amber-400 tracking-widest uppercase block border-b border-slate-800 pb-2">
                MODERATOR: Recovery Bin ({deletedPosts.length})
              </span>
              <p className="text-[11px] text-slate-500 leading-normal">
                Moderators can recover deleted threads or posts in accordance with ScienceMUN terms of service.
              </p>

              <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
                {deletedPosts.map((p) => (
                  <div key={p.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <h5 className="font-bold text-[11px] text-white truncate">{p.title}</h5>
                      <p className="text-[9px] text-slate-500 font-mono">Deleted from {p.category}</p>
                    </div>
                    <button
                      onClick={() => recoverPost(p)}
                      className="px-2 py-1 bg-amber-950/80 text-amber-400 hover:text-white border border-amber-900/30 text-[9px] rounded uppercase cursor-pointer"
                    >
                      Recover
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
