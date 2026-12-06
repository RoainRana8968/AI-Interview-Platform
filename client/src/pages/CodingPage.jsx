import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Panel, Group, Separator } from 'react-resizable-panels';
import { ChevronDown, Shuffle, Loader2 } from 'lucide-react';
import EditorPanel from './Editorpanel';
import ProblemPanel from './ProblemPanel';

export default function CodingPage() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [problemIndex, setProblemIndex] = useState(0);
  const [listOpen, setListOpen] = useState(false);

  useEffect(() => {
    async function fetchProblems() {
      let token = localStorage.getItem('token');
      try {
        setLoading(true);
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/questions/fetchquestions`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
         if (res.status === 401) {
                localStorage.removeItem("token");
                navigate("/login");
                return;
            }
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const data = await res.json();
        //setting all the problems fetched from the backend to the state
        setProblems(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchProblems();
  }, []);

  const problem = problems[problemIndex];

  const pickRandom = () => {
    // Pick a random problem index different from the current one and assign it to the state
    if (problems.length <= 1) return;
    let next;
    do {
      next = Math.floor(Math.random() * problems.length);
    } while (next === problemIndex);
    setProblemIndex(next);
    setListOpen(false);
  };

  const DIFF_COLOR = {
    Easy: 'text-emerald-400',
    Medium: 'text-amber-400',
    Hard: 'text-red-400',
  };

  // ── Loading state ──────────────────────────────────────────────────
  if (loading) {
    //it will work as a loading screen while the problems are being fetched from the backend
    // as fetching is an asynchronous operation and it may take some time to complete, 
    // so we need to show a loading screen to the user while the problems are being fetched from the backend
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 size={18} className="animate-spin" />
          Loading problems...
        </div>
      </div>
    );
  }

  // ── Error state ────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="text-red-400 text-sm">
          Failed to load problems: {error}
        </div>
      </div>
    );
  }

  // ── Empty state ────────────────────────────────────────────────────
  if (!problems.length) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-sm">No problems found.</div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      <header className="flex items-center justify-between px-4 h-11 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-primary font-bold text-lg tracking-tight">CodeArena</span>
          <span className="text-muted-foreground text-sm">|</span>

          <div className="relative">
            <button
              onClick={() => setListOpen(o => !o)}
              className="flex items-center gap-1.5 text-sm font-medium text-foreground/80 hover:text-foreground px-2 py-1 rounded-md hover:bg-accent transition-colors"
            >
              {problem.title}
              <ChevronDown size={13} className="text-muted-foreground" />
            </button>

            {listOpen && (
              <div
                className="absolute top-full left-0 mt-1 z-50 rounded-md border border-border shadow-xl py-1 min-w-[260px]"
                style={{ background: '#1a1d29' }}
              >
                {problems.map((p, i) => (
                  // When a problem is clicked, it sets the current problem index to the clicked problem's index and closes the list of problems
                  // . The button displays the problem title and its difficulty level, with the title color changing if it's the currently selected problem.
                  <button
                    key={p.id}
                    onClick={() => { setProblemIndex(i); setListOpen(false); }}
                    className="w-full text-left flex items-center justify-between px-3 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <span style={{ color: i === problemIndex ? 'hsl(var(--primary))' : '#E2E8F0' }}>
                      {p.title}
                    </span>
                    <span className={`text-xs font-medium ${DIFF_COLOR[p.difficulty]}`}>
                      {p.difficulty}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={pickRandom}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md hover:bg-accent transition-colors"
            title="Random problem"
          >
            <Shuffle size={13} />
            Random
          </button>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse inline-block" />
            Session Active
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <Group orientation="horizontal" className="h-full">
          <Panel defaultSize={42} minSize={28}>
            <ProblemPanel key={problem.id} problem={problem} />
          </Panel>
          <Separator className="w-1 bg-border hover:bg-primary/50 transition-colors duration-150 cursor-col-resize" />
          <Panel defaultSize={58} minSize={35}>
            <EditorPanel key={problem.id} problem={problem} />
          </Panel>
        </Group>
      </div>
    </div>
  );
}