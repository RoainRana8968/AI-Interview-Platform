import { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Clock, BarChart2 } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';

const DIFF_STYLE = {
  Easy:   'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20',
  Medium: 'bg-amber-500/15   text-amber-400   border-amber-500/30   hover:bg-amber-500/20',
  Hard:   'bg-red-500/15     text-red-400     border-red-500/30     hover:bg-red-500/20',
};

export default function ProblemPanel({ problem }) {
  const [hintsOpen, setHintsOpen] = useState(false);
  const [revealedHints, setRevealedHints] = useState([]);

  const revealHint = (i) => {
    if (!revealedHints.includes(i)) setRevealedHints(prev => [...prev, i]);
  };

  return (
    <div className="h-full overflow-y-auto flex flex-col" style={{ background: 'hsl(var(--background))' }}>
      {/* Tabs */}
      <div className="flex items-center gap-0 border-b border-border px-4 pt-3 shrink-0">
        <button className="text-sm font-medium text-primary border-b-2 border-primary pb-2 pr-4 transition-colors">
          Description
        </button>
        <button className="text-sm font-medium text-muted-foreground hover:text-foreground pb-2 px-4 border-b-2 border-transparent transition-colors">
          Submissions
        </button>
        <button className="text-sm font-medium text-muted-foreground hover:text-foreground pb-2 px-4 border-b-2 border-transparent transition-colors">
          Solutions
        </button>
      </div>

      <div className="flex-1 p-5 space-y-5">
        {/* Title + difficulty */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-foreground">{problem.title}</h1>
            <Badge className={`text-xs font-semibold ${DIFF_STYLE[problem.difficulty]}`}>
              {problem.difficulty}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 size={12} className="text-emerald-400" />
              Acceptance: <span className="text-foreground/70 ml-1">{problem.acceptance}</span>
            </span>
            <span className="flex items-center gap-1">
              <BarChart2 size={12} />
              Tags: <span className="text-foreground/70 ml-1">{problem.tags.join(', ')}</span>
            </span>
          </div>
        </div>

        <Separator className="bg-border" />

        {/* Description — HTML strings rendered safely */}
        <div className="space-y-3 text-sm text-foreground/85 leading-relaxed">
          {problem.description.map((para, i) => (
            <p key={i} dangerouslySetInnerHTML={{ __html: para }} />
          ))}
        </div>

        <Separator className="bg-border" />

        {/* Examples */}
        <div className="space-y-4">
          {problem.examples.map(ex => (
            <div key={ex.id} className="space-y-2">
              <p className="text-sm font-semibold text-foreground">Example {ex.id}:</p>
              <div
                className="rounded-md p-3 text-sm font-mono space-y-1"
                style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
              >
                <div><span className="text-muted-foreground">Input: </span><span className="text-foreground">{ex.input}</span></div>
                <div><span className="text-muted-foreground">Output: </span><span className="text-emerald-400">{ex.output}</span></div>
                {ex.explanation && (
                  <div><span className="text-muted-foreground">Explanation: </span><span className="text-foreground/75">{ex.explanation}</span></div>
                )}
              </div>
            </div>
          ))}
        </div>

        <Separator className="bg-border" />

        {/* Constraints */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Constraints:</p>
          <ul className="space-y-1 text-sm text-foreground/80">
            {problem.constraints.map(c => (
              <li key={c} className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <code className="text-xs bg-card border border-border rounded px-1 py-0.5">{c}</code>
              </li>
            ))}
          </ul>
        </div>

        {/* Hints */}
        {problem.hints?.length > 0 && (
          <>
            <Separator className="bg-border" />
            <div className="space-y-2">
              <button
                onClick={() => setHintsOpen(o => !o)}
                className="flex items-center justify-between w-full text-sm font-semibold text-foreground hover:text-primary transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Clock size={14} className="text-amber-400" />
                  Hints ({problem.hints.length})
                </span>
                {hintsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {hintsOpen && (
                <div className="space-y-2 pt-1">
                  {problem.hints.map((hint, i) => (
                    <div key={i}>
                      {revealedHints.includes(i) ? (
                        <div
                          className="text-sm text-foreground/80 rounded-md p-3 leading-relaxed"
                          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                        >
                          <span className="text-amber-400 font-medium mr-2">Hint {i + 1}:</span>
                          {hint}
                        </div>
                      ) : (
                        <button
                          onClick={() => revealHint(i)}
                          className="text-sm text-amber-400/70 hover:text-amber-400 underline underline-offset-2 transition-colors"
                        >
                          Reveal Hint {i + 1}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* Tags */}
        <Separator className="bg-border" />
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Related Topics</p>
          <div className="flex flex-wrap gap-2">
            {problem.tags.map(tag => (
              <span
                key={tag}
                className="text-xs px-2 py-1 rounded-full font-medium"
                style={{ background: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))', border: '1px solid hsl(var(--border))' }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
