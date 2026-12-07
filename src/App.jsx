import { useEffect, useState } from 'react';
import { useStudy, StudyProvider } from './lib/store';
import { ToastProvider, useToast } from './components/ui/Toast';
import { generateWeekPlan } from './lib/planner';
import { seedState } from './lib/seed';
import Sidebar, { NAV_ITEMS } from './components/layout/Sidebar';
import MobileTopbar from './components/layout/MobileTopbar';
import MobileNav from './components/layout/MobileNav';
import TaskForm from './components/tasks/TaskForm';
import ConfirmDialog from './components/ui/ConfirmDialog';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Timetable from './pages/Timetable';
import Subjects from './pages/Subjects';
import Analytics from './pages/Analytics';

function Shell() {
  const { state, replaceGenerated, resetState } = useStudy();
  const toast = useToast();
  const [page, setPage] = useState('dashboard');
  const [editor, setEditor] = useState({ open: false, task: null });
  const [resetOpen, setResetOpen] = useState(false);
  const [planHint, setPlanHint] = useState(null);

  useEffect(() => {
    const label = NAV_ITEMS.find((item) => item.id === page)?.label || 'Dashboard';
    document.title = `StudyFlow AI — ${label}`;
  }, [page]);

  const navigate = (next) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTask = (task = null) => setEditor({ open: true, task });

  const autoPlan = () => {
    const pending = state.tasks.filter((task) => !task.completed).length;
    if (!pending) {
      toast('You have no active tasks to plan yet. Add a task first.', { tone: 'info' });
      return;
    }
    const generated = generateWeekPlan(state.tasks, state.blocks);
    if (!generated.length) {
      toast('No free evening slots left this week. Try clearing a session first.', {
        tone: 'info',
      });
      return;
    }
    replaceGenerated(generated);
    setPlanHint({ day: generated[0].day, token: Date.now() });
    toast(
      `${generated.length} study session${generated.length === 1 ? '' : 's'} added to your week.`,
      { tone: 'success' }
    );
    navigate('timetable');
  };

  const handleReset = () => {
    resetState(seedState());
    toast('Demo data restored.', { tone: 'info' });
    navigate('dashboard');
  };

  const pageProps = { onAddTask: openTask, onEditTask: openTask, onNavigate: navigate, onAutoPlan: autoPlan };

  return (
    <div className="relative min-h-screen">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="animate-float-slow absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-violet-600/[0.13] blur-[110px]" />
        <div className="absolute right-[-10%] top-[20%] h-[380px] w-[380px] rounded-full bg-cyan-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-[-15%] left-[35%] h-[400px] w-[400px] rounded-full bg-fuchsia-600/[0.06] blur-[130px]" />
      </div>

      <Sidebar
        active={page}
        onNavigate={navigate}
        onAutoPlan={autoPlan}
        onReset={() => setResetOpen(true)}
      />

      <div className="relative lg:pl-64">
        <MobileTopbar onAddTask={() => openTask()} onReset={() => setResetOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-9">
          <div key={page}>
            {page === 'dashboard' && <Dashboard {...pageProps} />}
            {page === 'tasks' && <Tasks {...pageProps} />}
            {page === 'timetable' && <Timetable {...pageProps} planHint={planHint} />}
            {page === 'subjects' && <Subjects {...pageProps} />}
            {page === 'analytics' && <Analytics {...pageProps} />}
          </div>

          <footer className="mt-8 flex flex-col items-center justify-between gap-1 border-t border-white/[0.05] pt-4 text-[10px] text-slate-600 sm:flex-row">
            <p>StudyFlow AI · a calm place to plan your learning.</p>
            <p>All data stays in your browser · no account, no API keys.</p>
          </footer>
        </main>
      </div>

      <MobileNav active={page} onNavigate={navigate} />

      <TaskForm
        open={editor.open}
        task={editor.task}
        onClose={() => setEditor({ open: false, task: null })}
      />

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Reset all data?"
        message="This removes every task, timetable session and focus log from this browser, then restores the demo data. This can't be undone."
        confirmLabel="Reset everything"
      />
    </div>
  );
}

export default function App() {
  return (
    <StudyProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </StudyProvider>
  );
}
