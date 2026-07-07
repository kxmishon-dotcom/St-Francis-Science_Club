import React, { useState, useEffect } from 'react';
import { UserProfile, LearningCourse, Quiz, STEMExperiment, ScienceProject } from '../types';
import { getFromLS, saveToLS } from '../data';
import {
  BookOpen,
  CheckCircle,
  Clock,
  Play,
  Award,
  HelpCircle,
  AlertTriangle,
  Beaker,
  FolderKanban,
  ExternalLink,
  ChevronRight,
  Plus,
  Star,
  Sparkles,
  FileText
} from 'lucide-react';

interface LearningPortalProps {
  currentUser: UserProfile;
  onUpdatePoints: (points: number) => void;
}

export default function LearningPortal({ currentUser, onUpdatePoints }: LearningPortalProps) {
  // DB States
  const [courses, setCourses] = useState<LearningCourse[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [experiments, setExperiments] = useState<STEMExperiment[]>([]);
  const [projects, setProjects] = useState<ScienceProject[]>([]);

  // Section Selector Tab
  const [learningTab, setLearningTab] = useState<'lms' | 'quizzes' | 'experiments' | 'projects'>('lms');

  // LMS active state
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  // Quiz taking state
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [quizQuestionsAnswered, setQuizQuestionsAnswered] = useState<{ [qId: string]: string }>({});
  const [quizTimer, setQuizTimer] = useState<number>(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Experiment Observational states
  const [obsJournalText, setObsJournalText] = useState('');
  const [selectedExpId, setSelectedExpId] = useState<string | null>(null);
  const [expCompletedMap, setExpCompletedMap] = useState<{ [expId: string]: string }>({});

  // Science Project states
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState<'Physics' | 'Chemistry' | 'Biology' | 'Computer Science'>('Physics');
  const [projAbstract, setProjAbstract] = useState('');
  const [projTeam, setProjTeam] = useState('');
  const [projSupervisor, setProjSupervisor] = useState('');

  // EB Grading states for projects
  const [gradingScore, setGradingScore] = useState<number>(90);
  const [gradingFeedback, setGradingFeedback] = useState('');
  const [gradingProjId, setGradingProjId] = useState<string | null>(null);

  // Load database
  useEffect(() => {
    setCourses(getFromLS('sm_courses'));
    setQuizzes(getFromLS('sm_quizzes'));
    setExperiments(getFromLS('sm_experiments'));
    setProjects(getFromLS('sm_projects'));
  }, []);

  // Handle Quiz Timer
  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (activeQuizId && quizTimer > 0 && !isQuizCompleted) {
      timerId = setInterval(() => {
        setQuizTimer((prev) => {
          if (prev <= 1) {
            handleCompleteQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [activeQuizId, quizTimer, isQuizCompleted]);

  // LMS: Toggle Lesson Completion
  const markLessonCompleted = (courseId: string, lessonId: string) => {
    const updated = courses.map((c) => {
      if (c.id === courseId) {
        const completedUserIds = c.completedUserIds.includes(currentUser.id)
          ? c.completedUserIds
          : [...c.completedUserIds, currentUser.id];
        return {
          ...c,
          completedUserIds
        };
      }
      return c;
    });
    setCourses(updated);
    saveToLS('sm_courses', updated);

    // Update global progress percentage
    const profiles = getFromLS<UserProfile[]>('sm_profiles');
    const uIdx = profiles.findIndex((u) => u.id === currentUser.id);
    if (uIdx !== -1) {
      const totalLessons = courses.reduce((acc, crs) => acc + crs.lessons.length, 0);
      // Simulate increment progress
      profiles[uIdx].learningProgress = Math.min(100, profiles[uIdx].learningProgress + 15);
      profiles[uIdx].points += 20; // 20 points per lesson
      saveToLS('sm_profiles', profiles);
      onUpdatePoints(profiles[uIdx].points);

      // Trigger notification
      const notifs = getFromLS<any[]>('sm_notifications');
      notifs.push({
        id: `not-${Date.now()}`,
        userId: currentUser.id,
        title: 'Lesson Completed',
        content: 'You completed a lesson study and earned 20 points!',
        isRead: false,
        type: 'grade',
        timestamp: new Date().toISOString()
      });
      saveToLS('sm_notifications', notifs);
    }
  };

  // Quiz: Start
  const handleStartQuiz = (qId: string) => {
    const target = quizzes.find((q) => q.id === qId);
    if (!target) return;
    setActiveQuizId(qId);
    setQuizTimer(target.timeLimit);
    setQuizQuestionsAnswered({});
    setIsQuizCompleted(false);
    setQuizScore(0);
  };

  // Quiz: Submit
  const handleCompleteQuiz = () => {
    const target = quizzes.find((q) => q.id === activeQuizId);
    if (!target) return;

    let correct = 0;
    target.questions.forEach((q) => {
      const ans = quizQuestionsAnswered[q.id];
      if (ans && ans.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
        correct++;
      }
    });

    const finalPointsEarned = correct * 30; // 30 points per correct answer
    setIsQuizCompleted(true);
    setQuizScore(correct);

    // Update Profiles standing
    const profiles = getFromLS<UserProfile[]>('sm_profiles');
    const uIdx = profiles.findIndex((u) => u.id === currentUser.id);
    if (uIdx !== -1) {
      profiles[uIdx].quizScoreSum += correct;
      profiles[uIdx].points += finalPointsEarned;
      if (correct === target.questions.length) {
        profiles[uIdx].badges = Array.from(new Set([...profiles[uIdx].badges, 'Quiz Champion']));
      }
      saveToLS('sm_profiles', profiles);
      onUpdatePoints(profiles[uIdx].points);

      // Notification
      const notifs = getFromLS<any[]>('sm_notifications');
      notifs.push({
        id: `not-${Date.now()}`,
        userId: currentUser.id,
        title: `Quiz Standard Evaluated: ${correct}/${target.questions.length}`,
        content: `You earned ${finalPointsEarned} points for passing "${target.title}"!`,
        isRead: false,
        type: 'grade',
        timestamp: new Date().toISOString()
      });
      saveToLS('sm_notifications', notifs);
    }
  };

  // Experiment observation submit
  const handleSubmitObservation = (expId: string) => {
    if (!obsJournalText) return;
    setExpCompletedMap((prev) => ({
      ...prev,
      [expId]: obsJournalText
    }));

    // Update points
    const profiles = getFromLS<UserProfile[]>('sm_profiles');
    const uIdx = profiles.findIndex((u) => u.id === currentUser.id);
    if (uIdx !== -1) {
      profiles[uIdx].points += 50; // Experiment observation delivers 50 points
      profiles[uIdx].badges = Array.from(new Set([...profiles[uIdx].badges, 'Empirical Observer']));
      saveToLS('sm_profiles', profiles);
      onUpdatePoints(profiles[uIdx].points);
    }

    setObsJournalText('');
    setSelectedExpId(null);
  };

  // Project Create
  const handleProposeProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle || !projAbstract) return;

    const newProj: ScienceProject = {
      id: `prj-${Date.now()}`,
      title: projTitle,
      category: projCategory,
      abstract: projAbstract,
      teamMembers: projTeam.split(',').map((t) => t.trim()),
      supervisor: projSupervisor || 'Faculty Board',
      status: 'under_review',
      submittedBy: currentUser.name,
      submittedById: currentUser.id,
      createdAt: new Date().toISOString()
    };

    const updated = [newProj, ...projects];
    setProjects(updated);
    saveToLS('sm_projects', updated);

    setProjTitle('');
    setProjAbstract('');
    setProjTeam('');
    setProjSupervisor('');
  };

  // Project Grading Action (EB or Admin)
  const handleGradeProject = (projId: string) => {
    const updated = projects.map((p) => {
      if (p.id === projId) {
        // Points allocation upon approval
        const profiles = getFromLS<UserProfile[]>('sm_profiles');
        const authorIdx = profiles.findIndex((u) => u.id === p.submittedById);
        if (authorIdx !== -1) {
          profiles[authorIdx].points += 100; // Project evaluations grant 100 points
          profiles[authorIdx].badges = Array.from(new Set([...profiles[authorIdx].badges, 'Collaborative Modeler']));
          saveToLS('sm_profiles', profiles);

          // Notification
          const notifs = getFromLS<any[]>('sm_notifications');
          notifs.push({
            id: `not-${Date.now()}`,
            userId: p.submittedById,
            title: 'Science Project Evaluated & Approved',
            content: `Your project "${p.title}" was approved with a score of ${gradingScore}/100.`,
            isRead: false,
            type: 'grade',
            timestamp: new Date().toISOString()
          });
          saveToLS('sm_notifications', notifs);
        }

        return {
          ...p,
          status: 'approved' as const,
          score: gradingScore,
          feedback: gradingFeedback
        };
      }
      return p;
    });

    setProjects(updated);
    saveToLS('sm_projects', updated);
    setGradingProjId(null);
    setGradingFeedback('');
  };

  const isManager = currentUser.role === 'Administrator' || currentUser.role === 'Executive Board Member' || currentUser.role === 'Moderator';

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#050b14] text-slate-200" id="learning_viewport">
      {/* Upper Navigation and Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8" id="learning_header">
        <div>
          <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
            <BookOpen className="h-4 w-4" />
            ACADEMIC COLLABORATION CHAMBER
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Science Learning Portal</h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse science courseware, participate in timed validation quizzes, study experiments, and collaborate on team projects.
          </p>
        </div>

        {/* Portal section switch */}
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          {[
            { id: 'lms', label: 'STEM Courses', icon: BookOpen },
            { id: 'quizzes', label: 'Timed Quizzes', icon: HelpCircle },
            { id: 'experiments', label: 'Experiments', icon: Beaker },
            { id: 'projects', label: 'Science Projects', icon: FolderKanban }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = learningTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setLearningTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  active ? 'bg-cyan-500 text-[#050b14] font-extrabold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Viewport content */}
      <div className="max-w-6xl" id="learning_viewport_content">
        {/* Section: LMS */}
        {learningTab === 'lms' && (
          <div className="space-y-6" id="lms_section">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Left: course lists */}
              <div className="md:col-span-1 space-y-4">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Core Courseware</span>
                <div className="space-y-3">
                  {courses.map((crs) => {
                    const selected = selectedCourseId === crs.id;
                    const enrolled = crs.enrolledUserIds.includes(currentUser.id);

                    return (
                      <div
                        key={crs.id}
                        className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden ${
                          selected
                            ? 'bg-slate-900/60 border-indigo-500/50'
                            : 'bg-slate-900/10 border-slate-900 hover:border-slate-800'
                        }`}
                      >
                        <span className="text-[9px] font-mono font-bold text-slate-500 uppercase block tracking-wider mb-1">{crs.difficulty}</span>
                        <h4 className="font-bold text-xs text-white leading-snug">{crs.title}</h4>
                        <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">{crs.description}</p>
                        <button
                          onClick={() => {
                            setSelectedCourseId(crs.id);
                            if (crs.lessons.length > 0) setActiveLessonId(crs.lessons[0].id);
                          }}
                          className="mt-3.5 px-3 py-1 bg-slate-950 hover:bg-indigo-600 hover:text-white border border-slate-800 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-300 transition-colors w-full cursor-pointer"
                        >
                          Study Course
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: detailed lesson reader */}
              <div className="md:col-span-2">
                {selectedCourseId ? (
                  (() => {
                    const crs = courses.find((c) => c.id === selectedCourseId);
                    if (!crs) return null;

                    const lesson = crs.lessons.find((l) => l.id === activeLessonId) || crs.lessons[0];

                    return (
                      <div className="p-6 bg-slate-900/30 border border-slate-800 rounded-2xl space-y-6">
                        <div className="border-b border-slate-800 pb-4 flex justify-between items-start gap-4">
                          <div>
                            <span className="text-[9px] font-mono text-indigo-400 tracking-wider uppercase block">{crs.title}</span>
                            <h3 className="font-bold text-base text-white mt-1 leading-snug font-sans">{lesson.title}</h3>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono mt-1 shrink-0">
                            {lesson.readingTime} min study
                          </span>
                        </div>

                        {/* Lesson body text */}
                        <div className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line bg-slate-950 p-5 rounded-xl border border-slate-850">
                          {lesson.content}
                        </div>

                        {/* Complete action */}
                        <div className="flex justify-between items-center pt-4 border-t border-slate-850">
                          <span className="text-[10px] font-mono text-slate-500">Unlocks quiz checkmarks</span>
                          <button
                            onClick={() => markLessonCompleted(crs.id, lesson.id)}
                            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-600/10 cursor-pointer"
                          >
                            <CheckCircle className="h-4.5 w-4.5" />
                            Mark Lesson Completed
                          </button>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="p-12 bg-slate-900/20 border border-slate-900 border-dashed rounded-2xl text-center">
                    <BookOpen className="h-10 w-10 text-slate-700 mx-auto mb-2" />
                    <h4 className="font-bold text-slate-400">Select a STEM Course to Study</h4>
                    <p className="text-xs text-slate-500 mt-1">Gain deep scientific competence before drafting resolutions.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Section: QUIZZES */}
        {learningTab === 'quizzes' && (
          <div className="space-y-6" id="quizzes_section">
            {activeQuizId ? (
              /* Active timed quiz screen */
              (() => {
                const quiz = quizzes.find((q) => q.id === activeQuizId);
                if (!quiz) return null;

                return (
                  <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 font-mono text-indigo-400 font-bold bg-slate-950 rounded-bl-xl border-l border-b border-slate-800">
                      Timer: {quizTimer}s
                    </div>

                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">TIMED EVALUATION ROUND</span>
                      <h3 className="font-bold text-lg text-white font-sans mt-0.5">{quiz.title}</h3>
                      <p className="text-xs text-slate-400">{quiz.description}</p>
                    </div>

                    <div className="space-y-6 border-t border-slate-800/80 pt-6">
                      {quiz.questions.map((q, idx) => (
                        <div key={q.id} className="p-5 bg-slate-950/80 border border-slate-850 rounded-xl space-y-3">
                          <h4 className="font-bold text-xs text-white leading-snug">
                            Question {idx + 1}: {q.text}
                          </h4>

                          {q.type === 'mcq' && q.options && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {q.options.map((opt) => {
                                const selected = quizQuestionsAnswered[q.id] === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => setQuizQuestionsAnswered((prev) => ({ ...prev, [q.id]: opt }))}
                                    className={`p-3 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                      selected
                                        ? 'bg-indigo-950 border-indigo-500 text-indigo-400 font-bold'
                                        : 'bg-slate-900 border-slate-850 text-slate-400 hover:border-slate-700'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {q.type === 'tf' && (
                            <div className="flex gap-3">
                              {['True', 'False'].map((opt) => {
                                const selected = quizQuestionsAnswered[q.id] === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => setQuizQuestionsAnswered((prev) => ({ ...prev, [q.id]: opt }))}
                                    className={`px-4 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                                      selected
                                        ? 'bg-indigo-950 border-indigo-500 text-indigo-400'
                                        : 'bg-slate-900 border-slate-850 text-slate-400'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {q.type === 'blank' && (
                            <input
                              type="text"
                              required
                              placeholder="Type your single-word scientific answer..."
                              value={quizQuestionsAnswered[q.id] || ''}
                              onChange={(e) => setQuizQuestionsAnswered((prev) => ({ ...prev, [q.id]: e.target.value }))}
                              className="w-full bg-slate-900 border border-slate-850 rounded p-2 text-xs text-white"
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-6 border-t border-slate-800">
                      {isQuizCompleted ? (
                        <div className="p-4 bg-emerald-950 border border-emerald-900 text-emerald-400 rounded-xl w-full text-center">
                          <h4 className="font-extrabold text-sm uppercase tracking-widest font-mono">STANDARDS ACCOMPLISHED!</h4>
                          <p className="text-xs text-slate-300 mt-1">
                            Your final quiz evaluation yields {quizScore}/{quiz.questions.length} correct answers! 
                            Ecosystem standing points and achievements have updated in real time.
                          </p>
                          <button
                            onClick={() => setActiveQuizId(null)}
                            className="mt-3 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-[10px] uppercase cursor-pointer"
                          >
                            Return to Quizzes List
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={handleCompleteQuiz}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 py-2.5 rounded-lg text-xs font-bold text-white uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          Submit Standard Evaluation Answers
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()
            ) : (
              /* Lists of available quizzes */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {quizzes.map((qz) => (
                  <div key={qz.id} className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl relative space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                      <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-widest">
                        {qz.difficulty} standard
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">Limit: {qz.timeLimit}s</span>
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-white font-sans leading-snug">{qz.title}</h4>
                      <p className="text-xs text-slate-400 leading-normal mt-1">{qz.description}</p>
                    </div>

                    <button
                      onClick={() => handleStartQuiz(qz.id)}
                      className="w-full bg-slate-950 hover:bg-indigo-600 hover:text-white border border-slate-800 rounded-lg text-xs font-bold uppercase py-2 transition-colors cursor-pointer"
                    >
                      Start Validation Test
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section: EXPERIMENTS */}
        {learningTab === 'experiments' && (
          <div className="space-y-6" id="experiments_section">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experiments.map((exp) => {
                const hasCompleted = expCompletedMap[exp.id];
                return (
                  <div key={exp.id} className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                      <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                        {exp.category} empirical
                      </span>
                      {hasCompleted && (
                        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-900/40 text-[9px] font-mono uppercase font-bold">
                          Observation Saved
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-white font-sans leading-snug">{exp.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 font-mono leading-relaxed">Objective: {exp.objective}</p>
                    </div>

                    {/* Safety sheet details card */}
                    <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl space-y-1">
                      <h5 className="text-[10px] font-mono font-bold text-red-400 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        LAB SAFETY PROTOCOLS
                      </h5>
                      <ul className="list-disc pl-4 text-[10px] text-slate-400 space-y-0.5">
                        {exp.safety.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Step-by-step procedures */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Procedures Outline</span>
                      <ol className="list-decimal pl-4 text-xs text-slate-300 space-y-1">
                        {exp.procedure.slice(0, 3).map((proc, idx) => (
                          <li key={idx} className="leading-relaxed">{proc}</li>
                        ))}
                      </ol>
                    </div>

                    {/* Observational Log submit button */}
                    {selectedExpId === exp.id ? (
                      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3 mt-2">
                        <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider block">Observational Notebook</span>
                        <textarea
                          rows={3}
                          placeholder={exp.observationTemplate}
                          value={obsJournalText}
                          onChange={(e) => setObsJournalText(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white focus:outline-none"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSubmitObservation(exp.id)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold uppercase cursor-pointer"
                          >
                            Save Observational Log
                          </button>
                          <button
                            onClick={() => setSelectedExpId(null)}
                            className="px-3 py-1.5 bg-slate-900 text-slate-400 rounded text-[10px] font-bold uppercase cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      !hasCompleted && (
                        <button
                          onClick={() => setSelectedExpId(exp.id)}
                          className="w-full bg-slate-950 hover:bg-indigo-600 hover:text-white border border-slate-800 rounded-lg text-xs font-bold uppercase py-2 transition-all cursor-pointer"
                        >
                          Write Observation Journal (Gain 50pts)
                        </button>
                      )
                    )}

                    {hasCompleted && (
                      <div className="p-3 bg-slate-950 rounded-lg border border-slate-850 text-xs text-slate-400 mt-2 font-mono whitespace-pre-line">
                        <span className="font-bold text-[10px] text-slate-500 block mb-0.5">MY JOURNAL ENTRY:</span>
                        {hasCompleted}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Section: PROJECTS */}
        {learningTab === 'projects' && (
          <div className="space-y-6" id="projects_section">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Left 2 Columns: Lists and details of submitted projects */}
              <div className="md:col-span-2 space-y-4">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Project Showcases</span>
                <div className="space-y-4">
                  {projects.map((proj) => (
                    <div key={proj.id} className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl space-y-4">
                      <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                        <div>
                          <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-wider">{proj.category} sector</span>
                          <h4 className="font-bold text-sm text-white font-sans mt-0.5 leading-snug">{proj.title}</h4>
                          <p className="text-[10px] text-slate-400 mt-1 font-mono">
                            Team: <span className="text-slate-200">{proj.teamMembers.join(', ')}</span> &bull; 
                            Supervisor: <span className="text-indigo-400 font-semibold">{proj.supervisor}</span>
                          </p>
                        </div>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                          proj.status === 'approved' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' : 'bg-amber-950 text-amber-400 border border-amber-900/40'
                        }`}>
                          {proj.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed font-sans">{proj.abstract}</p>

                      {/* Display score & feedback if evaluated */}
                      {proj.status === 'approved' && proj.score && (
                        <div className="p-4 bg-indigo-950/20 border border-indigo-900/40 rounded-xl space-y-1.5">
                          <div className="flex justify-between text-[11px] font-mono">
                            <span className="text-indigo-400 font-bold uppercase">Supervisor Evaluation Verdict</span>
                            <span className="text-white font-bold">{proj.score}/100 Marks</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed font-sans italic">
                            &ldquo;{proj.feedback}&rdquo;
                          </p>
                        </div>
                      )}

                      {/* Evaluator Actions for EB / Admin */}
                      {isManager && proj.status === 'under_review' && (
                        <div className="pt-4 border-t border-slate-800/80">
                          {gradingProjId === proj.id ? (
                            <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
                              <span className="text-[10px] font-mono text-indigo-400 uppercase block">Supervisor Marks Register</span>
                              <div className="flex gap-2 items-center">
                                <label className="text-[10px] text-slate-500 font-mono">Marks Score (50-100):</label>
                                <input
                                  type="number"
                                  min={50}
                                  max={100}
                                  value={gradingScore}
                                  onChange={(e) => setGradingScore(Number(e.target.value))}
                                  className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white w-16"
                                />
                              </div>
                              <textarea
                                rows={2}
                                placeholder="Write direct supervisor feedback on atmospheric alignment benchmarks..."
                                value={gradingFeedback}
                                onChange={(e) => setGradingFeedback(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleGradeProject(proj.id)}
                                  className="px-3 py-1.5 bg-indigo-600 text-white rounded text-[10px] font-bold uppercase cursor-pointer"
                                >
                                  Submit Evaluation Report
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setGradingProjId(null)}
                                  className="px-3 py-1.5 bg-slate-900 text-slate-400 rounded text-[10px] font-bold uppercase cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setGradingProjId(proj.id)}
                              className="px-3.5 py-1.5 bg-indigo-950 text-indigo-400 border border-indigo-900/30 hover:bg-indigo-600 hover:text-white rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer"
                            >
                              Grade Project Proposal
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 1 Column: Propose Project Form */}
              <div className="md:col-span-1">
                <form onSubmit={handleProposeProject} className="p-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl space-y-4">
                  <span className="text-sm font-extrabold uppercase tracking-widest text-white block border-b border-slate-800 pb-3">
                    Propose Science Project
                  </span>
                  <p className="text-xs text-slate-400 leading-normal">
                    Submit structural modeling projects with supervisor alignments to showcase in the public assembly codes.
                  </p>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Project Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Pacemaker telemetry shielding"
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                    <select
                      value={projCategory}
                      onChange={(e) => setProjCategory(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Biology">Biology</option>
                      <option value="Computer Science">Computer Science</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Team Partners (comma separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. Marie Curie, Albert Einstein"
                      value={projTeam}
                      onChange={(e) => setProjTeam(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Assigned Supervisor Advisor</label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Helen Vance"
                      value={projSupervisor}
                      onChange={(e) => setProjSupervisor(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Abstract Text</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Describe the research objective, modeling simulations, and final mechanical conclusions..."
                      value={projAbstract}
                      onChange={(e) => setProjAbstract(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 py-2.5 rounded-lg text-xs font-bold text-white uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    File Project Proposal
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
