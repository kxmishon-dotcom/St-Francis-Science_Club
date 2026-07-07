import React, { useState, useEffect } from 'react';
import { UserProfile, Notification, ChatMessage } from './types';
import { initializeDB, getFromLS, saveToLS } from './data';
import Auth from './components/Auth';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Committees from './components/Committees';
import ResearchCentre from './components/ResearchCentre';
import DiscussionForum from './components/DiscussionForum';
import MessagingSystem from './components/MessagingSystem';
import LearningPortal from './components/LearningPortal';
import AdminPortal from './components/AdminPortal';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  // Counters for badges on sidebar
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(1);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);

  // Initialize DB and authenticate session
  useEffect(() => {
    initializeDB();
    const sessionUser = localStorage.getItem('sm_current_user');
    if (sessionUser) {
      setCurrentUser(JSON.parse(sessionUser));
    }
  }, []);

  // Poll for notifications and messages
  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(() => {
      // Direct message unread simulation
      const messages = getFromLS<ChatMessage[]>('sm_chat_messages');
      const unreadMsgs = messages.filter(
        (m) => m.receiverId === currentUser.id && new Date(m.timestamp).getTime() > Date.now() - 60000
      ).length;
      setUnreadMessagesCount(unreadMsgs || 1); // default 1 for immersive feel

      // General notification count
      const notifs = getFromLS<Notification[]>('sm_notifications');
      const unreadNotifs = notifs.filter((n) => n.userId === currentUser.id && !n.isRead).length;
      setUnreadNotificationsCount(unreadNotifs);
    }, 2000);

    return () => clearInterval(interval);
  }, [currentUser]);

  // Auth logins
  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('sm_current_user', JSON.stringify(user));
    setActiveTab('dashboard');

    // System audit log
    const auditLogs = getFromLS<any[]>('sm_audit_logs');
    auditLogs.push({
      id: `log-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      action: 'USER_LOGIN',
      details: `User authenticated via session console.`,
      timestamp: new Date().toISOString()
    });
    saveToLS('sm_audit_logs', auditLogs);
  };

  const handleLogout = () => {
    if (currentUser) {
      const auditLogs = getFromLS<any[]>('sm_audit_logs');
      auditLogs.push({
        id: `log-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'USER_LOGOUT',
        details: `User terminated session.`,
        timestamp: new Date().toISOString()
      });
      saveToLS('sm_audit_logs', auditLogs);
    }
    setCurrentUser(null);
    localStorage.removeItem('sm_current_user');
  };

  // Clear specific notification
  const handleClearNotification = (id: string) => {
    if (!currentUser) return;
    const notifs = getFromLS<Notification[]>('sm_notifications');
    const updated = notifs.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    saveToLS('sm_notifications', updated);
    setUnreadNotificationsCount(updated.filter((n) => n.userId === currentUser.id && !n.isRead).length);
  };

  // Clear all notifications
  const handleClearAllNotifications = () => {
    if (!currentUser) return;
    const notifs = getFromLS<Notification[]>('sm_notifications');
    const updated = notifs.map((n) => (n.userId === currentUser.id ? { ...n, isRead: true } : n));
    saveToLS('sm_notifications', updated);
    setUnreadNotificationsCount(0);
  };

  // Callback to update user points immediately in App state
  const handleUpdatePoints = (newPoints: number) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, points: newPoints };
    setCurrentUser(updatedUser);
    localStorage.setItem('sm_current_user', JSON.stringify(updatedUser));
  };

  if (!currentUser) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#050b14] text-slate-200 font-sans" id="app_root">
      {/* Platform Sidebar */}
      <Sidebar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        unreadMessagesCount={unreadMessagesCount}
        unreadNotificationsCount={unreadNotificationsCount}
        globalSearchQuery={globalSearchQuery}
        setGlobalSearchQuery={setGlobalSearchQuery}
      />

      {/* Main Tab Render Space */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#050b14]">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              <Dashboard
                currentUser={currentUser}
                setActiveTab={setActiveTab}
                onClearNotification={handleClearNotification}
                onClearAllNotifications={handleClearAllNotifications}
              />
            </motion.div>
          )}

          {activeTab === 'committees' && (
            <motion.div
              key="committees"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              <Committees currentUser={currentUser} />
            </motion.div>
          )}

          {activeTab === 'research' && (
            <motion.div
              key="research"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              <ResearchCentre currentUser={currentUser} />
            </motion.div>
          )}

          {activeTab === 'learning' && (
            <motion.div
              key="learning"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              <LearningPortal currentUser={currentUser} onUpdatePoints={handleUpdatePoints} />
            </motion.div>
          )}

          {activeTab === 'forum' && (
            <motion.div
              key="forum"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              <DiscussionForum currentUser={currentUser} />
            </motion.div>
          )}

          {activeTab === 'messages' && (
            <motion.div
              key="messages"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              <MessagingSystem currentUser={currentUser} />
            </motion.div>
          )}

          {activeTab === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              <AdminPortal currentUser={currentUser} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
