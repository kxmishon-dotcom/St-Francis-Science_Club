import React, { useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { getFromLS, saveToLS } from '../data';
import { Shield, User, Globe, GraduationCap, Users, Key, Landmark, HelpCircle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  // Register Fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('Delegate');
  const [regCountry, setRegCountry] = useState('');
  const [regPortfolio, setRegPortfolio] = useState('');
  const [regCommittee, setRegCommittee] = useState('com-physics');
  const [regSchool, setRegSchool] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const profiles: UserProfile[] = getFromLS('sm_profiles');
    
    // Check custom credentials
    if (email === 'admin@scimun.org' && password === 'sciencemun2025') {
      const adminProfile = profiles.find((p) => p.email === 'admin@scimun.org');
      if (adminProfile) {
        if (adminProfile.suspended) {
          setError('This account has been suspended by system authorities.');
          return;
        }
        onLoginSuccess(adminProfile);
        return;
      }
    }

    // Try other credentials
    const found = profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
    if (found) {
      if (found.suspended) {
        setError('Your account is suspended.');
        return;
      }
      // Since this is a test/education platform, we accept password length > 4 or matching corresponding email prefix
      if (password.length >= 4) {
        onLoginSuccess(found);
        return;
      } else {
        setError('Invalid password. (Use at least 4 characters)');
        return;
      }
    }

    setError('Account not found. Try one of our Quick Login buttons below or register!');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regName || !regEmail || !regPassword) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    const profiles: UserProfile[] = getFromLS('sm_profiles');
    if (profiles.some((p) => p.email.toLowerCase() === regEmail.toLowerCase())) {
      setError('An account with this email already exists.');
      return;
    }

    const newProfile: UserProfile = {
      id: `usr-${Date.now()}`,
      email: regEmail,
      name: regName,
      role: regRole,
      avatarUrl: '',
      committeeId: regRole === 'Delegate' || regRole === 'Club Board Member' ? regCommittee : undefined,
      country: regRole === 'Delegate' ? regCountry || 'Observer Country' : undefined,
      portfolio: regRole === 'Delegate' ? regPortfolio || 'At Large' : undefined,
      badges: ['Newly Registered', regRole],
      certificatesCount: 0,
      learningProgress: 0,
      quizScoreSum: 0,
      points: 100,
      school: regSchool || 'Global Science Council',
      verified: false,
      suspended: false,
      createdAt: new Date().toISOString()
    };

    profiles.push(newProfile);
    saveToLS('sm_profiles', profiles);

    // Save Audit Log
    const auditLogs = getFromLS<any[]>('sm_audit_logs');
    auditLogs.push({
      id: `log-${Date.now()}`,
      userId: newProfile.id,
      userName: newProfile.name,
      action: 'REGISTRATION',
      details: `User registered as ${newProfile.role} representing ${newProfile.country || 'N/A'}.`,
      timestamp: new Date().toISOString()
    });
    saveToLS('sm_audit_logs', auditLogs);

    onLoginSuccess(newProfile);
  };

  // Quick Login Presets for Peers to test
  const quickLogins = [
    { email: 'admin@scimun.org', name: 'Administrator', role: 'Admin', icon: Shield, desc: 'Full configuration & audit logs', color: 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20' },
    { email: 'chair@scimun.org', name: 'Executive Board', role: 'Exec Board', icon: Landmark, desc: 'Manage sessions, voting, & resolutions', color: 'border-indigo-500/30 text-indigo-400 bg-indigo-950/20' },
    { email: 'moderator@scimun.org', name: 'Moderator', role: 'Moderator', icon: HelpCircle, desc: 'Monitor and moderate forum threads', color: 'border-slate-500/30 text-slate-400 bg-slate-800/40' }
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#050b14] text-slate-200 selection:bg-cyan-500 selection:text-[#050b14] overflow-x-hidden relative" id="auth_viewport">
      {/* Upper ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[300px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10"
        id="auth_header"
      >
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="p-2.5 bg-gradient-to-tr from-cyan-600 to-cyan-400 rounded-xl shadow-lg shadow-cyan-500/20"
          >
            <Activity className="h-6 w-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-sans flex items-center gap-2">
              Science<span className="text-cyan-400">MUN</span>
            </h1>
            <span className="text-xs text-slate-400 font-mono">STEM EDUCATION & DEBATE PLATFORM</span>
          </div>
        </div>
        <div className="text-xs text-slate-400 font-mono bg-[#0a0f1c] border border-white/10 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          ESTABLISHED 2026
        </div>
      </motion.header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 max-w-7xl mx-auto px-6 py-8 w-full z-10" id="auth_main">
        {/* Left Side: Brand Pitch */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
          className="flex-1 max-w-md space-y-6 text-center lg:text-left"
        >
          <div className="inline-block px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-xs font-semibold text-cyan-400 tracking-wider">
            CONFERENCE MANAGEMENT ECOSYSTEM
          </div>
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Where Science Meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-400">Diplomacy</span>.
          </h2>
          <p className="text-slate-400 leading-relaxed text-sm md:text-base">
            ScienceMUN bridges scientific rigor with parliamentary procedure. Explore quantum networks, biosecurity protocols, and green nanoscience through dynamic debate, collaborative research peer-reviews, and interactive STEM learning modules.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 text-left">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-4 rounded-xl bg-white/5 border border-white/10"
            >
              <h4 className="text-white font-semibold text-sm mb-1">Durable Relational State</h4>
              <p className="text-xs text-slate-500">Real-time voting, attendance, speaker queues & draft tracking.</p>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-4 rounded-xl bg-white/5 border border-white/10"
            >
              <h4 className="text-white font-semibold text-sm mb-1">Curated STEM Modules</h4>
              <p className="text-xs text-slate-500">Includes active courseware, timed quizzes & observational journals.</p>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Side: Auth Forms */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
          className="w-full max-w-md bg-[#0a0f1c] border border-white/10 rounded-2xl p-8 shadow-2xl relative"
          id="auth_card"
        >
          <div className="absolute top-0 right-0 p-3">
            <span className="text-[10px] font-mono text-slate-500 bg-[#050b14] px-2 py-0.5 rounded border border-white/10">
              {isRegistering ? 'REG_FLOW_01' : 'AUTH_FLOW_02'}
            </span>
          </div>

          <h3 className="text-2xl font-bold text-white mb-1 font-sans">
            {isRegistering ? 'Register Delegate Profile' : 'Authenticate Credentials'}
          </h3>
          <p className="text-slate-400 text-xs mb-6">
            {isRegistering ? 'Create your portfolio credentials to register for the ScienceMUN assembly.' : 'Enter your science credentials to enter the MUN chambers.'}
          </p>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 mb-4 flex items-center gap-2 overflow-hidden"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {isRegistering ? (
              <motion.form
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleRegister}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Marie Curie"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-[#050b14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email</label>
                    <input
                      type="email"
                      required
                      placeholder="name@scimun.org"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full bg-[#050b14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full bg-[#050b14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Platform Role</label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as UserRole)}
                      className="w-full bg-[#050b14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    >
                      <option value="Delegate">Delegate</option>
                      <option value="Faculty Advisor">Faculty Advisor</option>
                      <option value="Club Board Member">Club Board Member</option>
                      <option value="Registered User">Registered User</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Institution/School</label>
                    <input
                      type="text"
                      placeholder="e.g. Sorbonne University"
                      value={regSchool}
                      onChange={(e) => setRegSchool(e.target.value)}
                      className="w-full bg-[#050b14] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>

                {regRole === 'Delegate' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3 p-3 bg-[#050b14] rounded-xl border border-white/5"
                  >
                    <span className="text-[10px] font-mono text-cyan-400 tracking-wider uppercase">Delegate Assignment</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-0.5">Representing Country</label>
                        <input
                          type="text"
                          placeholder="e.g. France"
                          value={regCountry}
                          onChange={(e) => setRegCountry(e.target.value)}
                          className="w-full bg-[#0a0f1c] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-0.5">Scientific Portfolio</label>
                        <input
                          type="text"
                          placeholder="e.g. quantum entanglement"
                          value={regPortfolio}
                          onChange={(e) => setRegPortfolio(e.target.value)}
                          className="w-full bg-[#0a0f1c] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-0.5">Target Committee</label>
                      <select
                        value={regCommittee}
                        onChange={(e) => setRegCommittee(e.target.value)}
                        className="w-full bg-[#0a0f1c] border border-white/10 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                      >
                        <option value="com-physics">Physics (CODATA)</option>
                        <option value="com-chemistry">Chemistry (IUPAC)</option>
                        <option value="com-biology">Biology (WHO)</option>
                        <option value="com-cs">Computer Science (ACM)</option>
                      </select>
                    </div>
                  </motion.div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02, translateY: -1 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full mt-4 bg-cyan-500 hover:bg-cyan-400 transition-colors py-2 rounded-lg text-sm font-semibold text-[#050b14] shadow-lg shadow-cyan-500/20 cursor-pointer"
                >
                  Assemble Profile
                </motion.button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRegistering(false)}
                    className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Already have an account? Authenticate
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleLogin}
                className="space-y-4"
                id="login_form"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1" htmlFor="email_input">
                    Institutional Email
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                    <input
                      id="email_input"
                      type="email"
                      required
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#050b14] border border-white/10 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1" htmlFor="password_input">
                    Security Passkey
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                    <input
                      id="password_input"
                      type="password"
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#050b14] border border-white/10 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02, translateY: -1 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  id="login_btn"
                  className="w-full bg-cyan-500 hover:bg-cyan-400 transition-colors py-2 rounded-lg text-sm font-semibold text-[#050b14] shadow-lg shadow-cyan-500/20 cursor-pointer"
                >
                  Access Portal
                </motion.button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRegistering(true)}
                    className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Need a delegate portfolio? Register Profile
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Peer Quick-Access Panel */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
        className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-white/10 bg-[#0a0f1c]/30 z-10"
        id="quick_login_section"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-200 tracking-wider uppercase font-sans flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500" />
              Peer Quick-Access Panel
            </h4>
            <p className="text-xs text-slate-400">
              Click any committee role below to bypass authentication and instantly explore specialized viewports & dashboards.
            </p>
          </div>
          <div className="text-[10px] font-mono text-slate-500 bg-[#050b14] px-2 py-1 rounded border border-white/5">
            ADMIN_BYPASS: TRUE
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {quickLogins.map((login, idx) => {
            const Icon = login.icon;
            return (
              <motion.button
                key={login.email}
                whileHover={{ scale: 1.03, translateY: -2 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4 + idx * 0.05 }}
                onClick={() => {
                  const profiles: UserProfile[] = getFromLS('sm_profiles');
                  const found = profiles.find((p) => p.email === login.email);
                  if (found) {
                    onLoginSuccess(found);
                  }
                }}
                className={`p-3.5 rounded-xl border text-left transition-all group cursor-pointer ${login.color}`}
              >
                <div className="flex justify-between items-center mb-1">
                  <Icon className="h-4.5 w-4.5" />
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#050b14] font-semibold uppercase tracking-tight text-white/90">
                    {login.role}
                  </span>
                </div>
                <h5 className="font-bold text-xs text-white group-hover:text-cyan-300 transition-colors truncate">
                  {login.name}
                </h5>
                <p className="text-[10px] text-slate-400 leading-tight mt-0.5 line-clamp-1">
                  {login.desc}
                </p>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 bg-[#050b14] py-4 text-center z-10" id="auth_footer">
        <p className="text-xs text-slate-600 font-mono">
          &copy; 2026 Science Model United Nations. Developed for academic excellence & collaborative STEM debate research.
        </p>
      </footer>
    </div>
  );
}
