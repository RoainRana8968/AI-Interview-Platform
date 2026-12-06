import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  ChevronDown,
  Clock,
  RotateCcw,
  Pause,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  'https://ai-interview-platform-cypi.onrender.com'
).replace(/\/$/, '');

const LANGUAGES = [
  { label: 'Java', value: 'java' },
  { label: 'Python', value: 'python' },
  { label: 'C++', value: 'cpp' },
  { label: 'JavaScript', value: 'javascript' },
  { label: 'Go', value: 'go' },
];

export default function EditorPanel({ problem }) {
  const defaultLanguage = 'java';
  const initialCode = problem?.starterCode?.[defaultLanguage] ?? '';

  const [language, setLanguage] = useState(defaultLanguage);
  const [code, setCode] = useState(initialCode);
  const [langOpen, setLangOpen] = useState(false); 
  const [elapsed, setElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [outputData, setOutputData] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!timerRunning) return undefined;

    const id = setInterval(() => {
      setElapsed(seconds => seconds + 1);
    }, 1000);

    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    const handler = event => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setLangOpen(false);
      }
    };

    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const formatTime = seconds => (
    `${Math.floor(seconds / 60).toString().padStart(2, '0')}:` +
    `${(seconds % 60).toString().padStart(2, '0')}`
  );

  const selectLanguage = selectedLanguage => {
    setLanguage(selectedLanguage);
    setCode(problem?.starterCode?.[selectedLanguage] ?? '');
    setLangOpen(false);
    setOutputData(null);
  };

  const execute = async mode => {
    setIsExecuting(true);
    setOutputData(null);

    try {
      const allCases = Array.isArray(problem?.testCases)
        ? problem.testCases
        : [];

      const testCases = mode === 'run'
        ? allCases.slice(0, 2)
        : allCases;

      if (!problem?.slug) {
        throw new Error('This problem does not have a slug.');
      }

      if (testCases.length === 0) {
        throw new Error('No test cases available for this problem.');
      }

      const response = await fetch(`${API_BASE_URL}/code/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          problemSlug: problem.slug,
          language,
          code,
          stdin:problem.examples[0].input,
          testCases,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Backend execution failed.');
      } 
      setOutputData({ ...result, mode });
    } catch (error) {
      setOutputData({
        success: false,
        results: [],
        error: error.message || 'Code execution failed.',
        mode,
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleReset = () => {
    setCode(problem?.starterCode?.[language] ?? '');
    setOutputData(null);
  };

  const results = outputData?.results ?? [];
  const passCount = results.filter(result => result.passed).length;
  const totalCount = results.length;
  const currentLang = LANGUAGES.find(item => item.value === language)?.label ?? language;

  return (
    <div className="h-full flex flex-col bg-background">
      <div
        className="flex items-center justify-between px-3 py-2 border-b border-border shrink-0"
        style={{ background: 'hsl(var(--card))' }}
      >
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setLangOpen(open => !open)}
            className="flex items-center gap-1.5 text-sm font-medium text-foreground/90 hover:text-foreground px-2 py-1 rounded-md transition-colors"
            style={{ background: langOpen ? 'hsl(var(--accent))' : 'transparent' }}
          >
            {currentLang}
            <ChevronDown size={13} className="text-muted-foreground" />
          </button>

          {langOpen && (
            <div
              className="absolute top-full left-0 mt-1 z-50 rounded-md border border-border shadow-lg py-1 min-w-[130px]"
              style={{ background: 'hsl(var(--popover))' }}
            >
              {LANGUAGES.map(item => (
                <button
                  type="button"
                  key={item.value}
                  onClick={() => selectLanguage(item.value)}
                  className="w-full text-left px-3 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                  style={{
                    color: item.value === language
                      ? 'hsl(var(--primary))'
                      : 'hsl(var(--foreground))',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTimerRunning(running => !running)}
            title={timerRunning ? 'Pause timer' : 'Start timer'}
            className="flex items-center gap-1.5 text-xs font-mono px-2 py-1 rounded-md transition-colors hover:bg-accent"
            style={{ color: timerRunning ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))' }}
          >
            {timerRunning ? <Pause size={11} className="text-amber-400" /> : <Clock size={11} />}
            <span className={timerRunning ? 'text-amber-400' : ''}>{formatTime(elapsed)}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
            title="Reset to starter code"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language === 'cpp' ? 'cpp' : language}
          value={code}
          onChange={value => setCode(value ?? '')}
          theme="vs-dark"
          options={{
            fontSize: 13,
            fontFamily: '"JetBrains Mono","Fira Code",Menlo,monospace',
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>

      {outputData && (
        <div
          className="border-t border-border shrink-0 max-h-52 overflow-y-auto"
          style={{ background: 'hsl(var(--card))' }}
        >
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {outputData.mode === 'run' ? 'Run Output' : 'Submission Result'}
            </span>

            {outputData.error ? (
              <span className="text-xs font-semibold text-red-400">Error</span>
            ) : (
              <span className={`text-xs font-bold ${outputData.success ? 'text-emerald-400' : 'text-red-400'}`}>
                {outputData.success && outputData.mode === 'submit'
                  ? 'Accepted'
                  : `${passCount} / ${totalCount} Passed`}
              </span>
            )}
          </div>

          {outputData.error && (
            <pre className="px-4 pb-3 text-xs font-mono text-red-400 whitespace-pre-wrap leading-relaxed">
              {outputData.error}
            </pre>
          )}

          {results.map(result => (
            <div
              key={result.index}
              className="flex items-start gap-2 px-4 py-2 border-t border-border/50 text-xs font-mono"
            >
              {result.passed ? (
                <CheckCircle2 size={13} className="text-emerald-400 mt-0.5 shrink-0" />
              ) : (
                <XCircle size={13} className="text-red-400 mt-0.5 shrink-0" />
              )}

              <div className="space-y-0.5 min-w-0">
                <div className="text-muted-foreground truncate">
                  Case {result.index}
                </div>
                {!result.passed && (
                  <div className="text-red-400 whitespace-pre-wrap">
                    Expected {JSON.stringify(result.expected)} — got {result.got || result.error || '(no output)'}
                  </div>
                )}
              </div>
            </div>
          ))}

          {outputData.success && outputData.mode === 'submit' && (
            <div className="px-4 py-2 text-xs text-muted-foreground border-t border-border/50">
              All {totalCount} test cases passed.
            </div>
          )}
        </div>
      )}

      <div
        className="flex items-center justify-between px-4 py-2 border-t border-border shrink-0"
        style={{ background: 'hsl(var(--card))' }}
      >
        <span className="text-xs text-muted-foreground">Auto-saved</span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => execute('run')}
            disabled={isExecuting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md border border-border text-foreground/80 hover:text-foreground hover:bg-accent transition-colors disabled:opacity-50"
          >
            {isExecuting ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
            {isExecuting ? 'Running…' : 'Run'}
          </button>

          <button
            type="button"
            onClick={() => execute('submit')}
            disabled={isExecuting}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold rounded-md text-white transition-all disabled:opacity-50 hover:opacity-90 active:scale-95"
            style={{ background: 'hsl(var(--primary))', boxShadow: '0 0 12px 0 hsl(160 60% 42% / 0.35)' }}
          >
            <Send size={13} />
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
