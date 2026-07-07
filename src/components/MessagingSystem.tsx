import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, ChatMessage, Committee } from '../types';
import { getFromLS, saveToLS } from '../data';
import {
  Send,
  Users,
  User,
  Paperclip,
  CheckCheck,
  Search,
  Globe,
  Smile,
  FileText
} from 'lucide-react';

interface MessagingSystemProps {
  currentUser: UserProfile;
}

export default function MessagingSystem({ currentUser }: MessagingSystemProps) {
  // DB States
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [committees, setCommittees] = useState<Committee[]>([]);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);

  // Selection states
  const [activeChannelType, setActiveChannelType] = useState<'committee' | 'direct'>('committee');
  const [selectedCommitteeId, setSelectedCommitteeId] = useState<string>('');
  const [selectedUserId, setSelectedUserId] = useState<string>('');

  // Form states
  const [messageText, setMessageText] = useState('');
  const [attachedFileName, setAttachedFileName] = useState('');
  const [attachedFileType, setAttachedFileType] = useState('');

  // Typing indicator simulation
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Load database
  useEffect(() => {
    const loadedComs = getFromLS<Committee[]>('sm_committees');
    setCommittees(loadedComs);
    setProfiles(getFromLS<UserProfile[]>('sm_profiles'));
    setMessages(getFromLS<ChatMessage[]>('sm_chat_messages'));

    // Select default channel
    if (loadedComs.length > 0) {
      setSelectedCommitteeId(loadedComs[0].id);
    }
  }, []);

  // Auto-scroll to bottom of chats
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, selectedCommitteeId, selectedUserId, activeChannelType]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText && !attachedFileName) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      senderAvatar: currentUser.avatarUrl,
      committeeId: activeChannelType === 'committee' ? selectedCommitteeId : undefined,
      receiverId: activeChannelType === 'direct' ? selectedUserId : undefined,
      content: messageText,
      fileName: attachedFileName || undefined,
      fileType: attachedFileType || undefined,
      timestamp: new Date().toISOString()
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    saveToLS('sm_chat_messages', updated);

    // Reset forms
    setMessageText('');
    setAttachedFileName('');
    setAttachedFileType('');

    // Simulated peer typing response after a short delay
    if (activeChannelType === 'direct') {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const replyMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          senderId: selectedUserId,
          senderName: profiles.find((u) => u.id === selectedUserId)?.name || 'Peer Delegate',
          senderRole: 'Delegate',
          content: `Confirming receipt of your scientific parameters! Let us align our draft resolutions in the committees tab.`,
          timestamp: new Date().toISOString()
        };
        const doubleUpdated = [...updated, replyMsg];
        setMessages(doubleUpdated);
        saveToLS('sm_chat_messages', doubleUpdated);
      }, 2000);
    }
  };

  // Mock File Upload Action
  const handleSimulatedFileUpload = () => {
    const files = [
      { name: 'quantum_repeaters_study.pdf', type: 'PDF Document' },
      { name: 'lattice_cryptography_models.py', type: 'Python Script' },
      { name: 'biosecurity_declaration_draft.docx', type: 'Word Document' }
    ];
    const picked = files[Math.floor(Math.random() * files.length)];
    setAttachedFileName(picked.name);
    setAttachedFileType(picked.type);
  };

  // Filter messages based on active channel/direct
  const activeChatMessages = messages.filter((m) => {
    if (activeChannelType === 'committee') {
      return m.committeeId === selectedCommitteeId;
    } else {
      return (
        (m.senderId === currentUser.id && m.receiverId === selectedUserId) ||
        (m.senderId === selectedUserId && m.receiverId === currentUser.id)
      );
    }
  });

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-950 text-slate-100" id="messaging_viewport">
      {/* Sidebar: Channel / DM list */}
      <div className="w-80 border-r border-slate-900 bg-slate-950 flex flex-col h-full overflow-y-auto p-6 space-y-6 shrink-0">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 font-sans">Chamber Messenger</h2>
          <p className="text-[11px] text-slate-500 leading-normal mt-0.5">Secure messaging channels in the MUN chambers.</p>
        </div>

        {/* Channel Type Selector */}
        <div className="flex bg-slate-900/60 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              setActiveChannelType('committee');
              const coms = getFromLS<Committee[]>('sm_committees');
              if (coms.length > 0) setSelectedCommitteeId(coms[0].id);
            }}
            className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              activeChannelType === 'committee' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            Committee Rooms
          </button>
          <button
            onClick={() => {
              setActiveChannelType('direct');
              const users = getFromLS<UserProfile[]>('sm_profiles').filter((u) => u.id !== currentUser.id);
              if (users.length > 0) setSelectedUserId(users[0].id);
            }}
            className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              activeChannelType === 'direct' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            Direct Messages
          </button>
        </div>

        {/* Channels listing */}
        <div className="space-y-2 flex-1 overflow-y-auto">
          {activeChannelType === 'committee' ? (
            committees.map((comm) => {
              const selected = selectedCommitteeId === comm.id;
              return (
                <button
                  key={comm.id}
                  onClick={() => setSelectedCommitteeId(comm.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex items-center gap-3 relative cursor-pointer ${
                    selected
                      ? 'bg-slate-900/40 border-indigo-500/50 text-white'
                      : 'bg-slate-900/10 border-slate-900 text-slate-400'
                  }`}
                >
                  <Globe className="h-4.5 w-4.5 text-indigo-400" />
                  <div className="min-w-0">
                    <h4 className="font-bold text-white truncate">{comm.code} Chat</h4>
                    <p className="text-[10px] text-slate-500 truncate">{comm.field} agency</p>
                  </div>
                </button>
              );
            })
          ) : (
            profiles
              .filter((u) => u.id !== currentUser.id)
              .map((u) => {
                const selected = selectedUserId === u.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUserId(u.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex items-center gap-3 relative cursor-pointer ${
                      selected
                        ? 'bg-slate-900/40 border-indigo-500/50 text-white'
                        : 'bg-slate-900/10 border-slate-900 text-slate-400'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className="w-8 h-8 rounded-full border border-indigo-500/30 flex items-center justify-center font-bold font-mono text-indigo-400 bg-indigo-950/40 text-[10px] select-none">
                        {u.name ? u.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
                      </div>
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-slate-950 rounded-full" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-white truncate">{u.name}</h4>
                      <p className="text-[10px] text-slate-500 truncate">{u.role}</p>
                    </div>
                  </button>
                );
              })
          )}
        </div>
      </div>

      {/* Main Workspace Chatbox */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950" id="chat_workspace">
        {/* Chat Header */}
        <header className="p-6 border-b border-slate-900 bg-slate-900/20 flex justify-between items-center shrink-0">
          <div>
            <h3 className="font-bold text-white font-sans text-sm">
              {activeChannelType === 'committee'
                ? `${committees.find((c) => c.id === selectedCommitteeId)?.code || 'Committee'} Active Assembly Chat`
                : `${profiles.find((u) => u.id === selectedUserId)?.name || 'Delegate'} Chatroom`}
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">ENCRYPTED KEY DISTRIBUTION: VERIFIED</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-slate-400">CHAMBER_LIVE</span>
          </div>
        </header>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4" id="chat_stream">
          {activeChatMessages.map((msg) => {
            const isMe = msg.senderId === currentUser.id;
            return (
              <div key={msg.id} className={`flex gap-3 max-w-lg ${isMe ? 'ml-auto flex-row-reverse' : ''}`} id={`msg_card_${msg.id}`}>
                {!isMe && (
                  <div className="w-8 h-8 rounded-full border border-indigo-500/30 flex items-center justify-center font-bold font-mono text-indigo-400 bg-indigo-950/40 text-[10px] shrink-0 self-start select-none">
                    {msg.senderName ? msg.senderName.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
                  </div>
                )}
                <div className="space-y-1">
                  <div className={`text-[10px] font-mono text-slate-500 flex items-center gap-1.5 ${isMe ? 'justify-end' : ''}`}>
                    <span className="font-semibold text-slate-400">{msg.senderName}</span>
                    <span>&bull;</span>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                    isMe
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-slate-900/80 text-slate-300 border border-slate-800 rounded-tl-none'
                  }`}>
                    <p className="font-sans whitespace-pre-line">{msg.content}</p>

                    {/* Shared file widget */}
                    {msg.fileName && (
                      <div className="mt-2.5 p-2 bg-slate-950/80 border border-slate-850 rounded-lg flex items-center gap-2 text-[11px] font-mono text-slate-300">
                        <FileText className="h-4.5 w-4.5 text-indigo-400 shrink-0" />
                        <div className="min-w-0">
                          <span className="block font-bold truncate">{msg.fileName}</span>
                          <span className="block text-[9px] text-slate-500">{msg.fileType}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {isMe && (
                    <div className="flex justify-end text-[10px] font-mono text-slate-500 gap-1 mt-0.5">
                      <CheckCheck className="h-3.5 w-3.5 text-cyan-500" />
                      <span>Read</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex gap-2 text-xs font-mono text-slate-500 items-center">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              <span>Peer is typing technical feedback...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-900 bg-slate-900/20 space-y-3 shrink-0">
          {attachedFileName && (
            <div className="flex justify-between items-center p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-indigo-400">
              <span className="truncate">Attached: {attachedFileName} ({attachedFileType})</span>
              <button
                type="button"
                onClick={() => {
                  setAttachedFileName('');
                  setAttachedFileType('');
                }}
                className="text-slate-500 hover:text-white"
              >
                &times;
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSimulatedFileUpload}
              className="p-2.5 bg-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Attach study files"
            >
              <Paperclip className="h-4.5 w-4.5" />
            </button>

            <input
              type="text"
              placeholder="Type your formal statement to the assembly room..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-600"
            />

            {/* Quick emoji helper button */}
            <button
              type="button"
              onClick={() => setMessageText((prev) => prev + ' ⚛️')}
              className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-lg text-xs"
              title="Add Atom Emoji"
            >
              ⚛️
            </button>

            <button
              type="submit"
              className="p-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white transition-colors cursor-pointer shadow-lg shadow-indigo-600/20"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
