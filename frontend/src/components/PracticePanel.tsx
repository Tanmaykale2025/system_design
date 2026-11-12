import React, { useState } from 'react';
import {
  ClipboardList,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Circle,
  RotateCcw,
  Trophy,
  Clock,
} from 'lucide-react';
import { api } from '../services/api';
import { triggerCompletionConfetti, levelBadgeClass } from '../utils/formatters';
import type { HomeworkItem, QuizInfo, QuizResult } from '../types';

interface PracticePanelProps {
  dayNumber: number;
  level: string;
  homework: HomeworkItem[];
  quiz: QuizInfo | null;
}

const TYPE_STYLE: Record<string, string> = {
  Practice: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
  Design: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
  Coding: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  Reflection: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
};

export const PracticePanel: React.FC<PracticePanelProps> = ({ dayNumber, level, homework, quiz }) => {
  const [tab, setTab] = useState<'homework' | 'quiz'>('homework');
  const [items, setItems] = useState<HomeworkItem[]>(homework);
  const [quizInfo, setQuizInfo] = useState<QuizInfo | null>(quiz);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doneCount = items.filter((h) => h.is_completed).length;
  const totalMinutes = items.reduce((sum, h) => sum + h.est_minutes, 0);

  const toggleHomework = async (hw: HomeworkItem) => {
    const next = !hw.is_completed;
    setItems((prev) => prev.map((h) => (h.id === hw.id ? { ...h, is_completed: next } : h)));
    try {
      const updated = await api.updateHomeworkProgress(hw.id, next);
      setItems((prev) => prev.map((h) => (h.id === hw.id ? updated : h)));
      if (next && items.every((h) => h.id === hw.id || h.is_completed)) triggerCompletionConfetti();
    } catch {
      setItems((prev) => prev.map((h) => (h.id === hw.id ? { ...h, is_completed: !next } : h)));
      setError('Could not save homework progress. Please try again.');
    }
  };

  const questions = quizInfo?.questions ?? [];
  const allAnswered = questions.length > 0 && questions.every((q) => answers[q.id] !== undefined);

  const submitQuiz = async () => {
    if (!allAnswered) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.submitQuiz(dayNumber, answers);
      setResult(res);
      setQuizInfo((prev) =>
        prev
          ? {
              ...prev,
              attempts: prev.attempts + 1,
              best_score: res.best_score,
              last_attempt: { score: res.score, total: res.total, created_at: new Date().toISOString() },
            }
          : prev
      );
      if (res.passed) triggerCompletionConfetti();
    } catch {
      setError('Could not submit the quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const retake = () => {
    setAnswers({});
    setResult(null);
  };

  const tabBtn = (id: 'homework' | 'quiz', label: string, Icon: React.ComponentType<{ className?: string }>, badge: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors ${
        tab === id ? 'bg-card text-foreground shadow-subtle border border-border' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{badge}</span>
    </button>
  );

  return (
    <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-foreground tracking-tight">Homework &amp; Quiz</h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Lock in today's learning: finish the tasks, then test yourself.
          </p>
        </div>
        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${levelBadgeClass(level)}`}>{level}</span>
      </div>

      <div role="tablist" className="flex gap-1 p-1 rounded-lg bg-muted/50 border border-border/60">
        {tabBtn('homework', 'Homework', ClipboardList, `${doneCount}/${items.length}`)}
        {tabBtn(
          'quiz',
          'Quiz',
          HelpCircle,
          quizInfo?.best_score != null ? `best ${quizInfo.best_score}/${questions.length}` : `${questions.length} Qs`
        )}
      </div>

      {error && (
        <div role="alert" className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      {/* ---------------- HOMEWORK ---------------- */}
      {tab === 'homework' && (
        <div className="space-y-2.5">
          {items.length === 0 && <p className="text-xs text-muted-foreground">No homework for this day.</p>}
          {items.map((hw) => (
            <div
              key={hw.id}
              className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                hw.is_completed ? 'bg-[#16845B]/5 border-[#16845B]/20' : 'bg-card border-border'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleHomework(hw)}
                aria-label={hw.is_completed ? `Mark "${hw.title}" as not done` : `Mark "${hw.title}" as done`}
                aria-pressed={hw.is_completed}
                className="mt-0.5 shrink-0"
              >
                {hw.is_completed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#16845B] dark:text-[#2EA072]" />
                ) : (
                  <Circle className="w-5 h-5 text-muted-foreground hover:text-primary" />
                )}
              </button>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`text-xs font-semibold ${hw.is_completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {hw.title}
                  </h3>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${TYPE_STYLE[hw.task_type] ?? TYPE_STYLE.Practice}`}>
                    {hw.task_type}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-muted-foreground">
                    <Clock className="w-3 h-3" />~{hw.est_minutes}m
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{hw.description}</p>
              </div>
            </div>
          ))}
          {items.length > 0 && (
            <p className="text-[11px] font-mono text-muted-foreground pt-1">
              {doneCount}/{items.length} done · ~{totalMinutes} min total
            </p>
          )}
        </div>
      )}

      {/* ---------------- QUIZ ---------------- */}
      {tab === 'quiz' && (
        <div className="space-y-4">
          {questions.length === 0 && <p className="text-xs text-muted-foreground">No quiz for this day.</p>}

          {result && (
            <div
              className={`p-3.5 rounded-lg border flex items-center justify-between gap-3 ${
                result.passed ? 'bg-[#16845B]/8 border-[#16845B]/25' : 'bg-amber-500/8 border-amber-500/25'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Trophy className={`w-5 h-5 ${result.passed ? 'text-[#16845B] dark:text-[#2EA072]' : 'text-amber-500'}`} />
                <div>
                  <div className="text-sm font-bold text-foreground">
                    {result.score}/{result.total} · {result.percentage.toFixed(0)}%
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {result.passed ? 'Great work - concept locked in!' : 'Review the explanations below and retake (70% to pass).'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={retake}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-border bg-card hover:bg-muted text-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake
              </button>
            </div>
          )}

          {!result && quizInfo?.last_attempt && (
            <p className="text-[11px] font-mono text-muted-foreground">
              Last attempt {quizInfo.last_attempt.score}/{quizInfo.last_attempt.total} · {quizInfo.attempts} attempt
              {quizInfo.attempts === 1 ? '' : 's'}
            </p>
          )}

          {questions.map((q, qi) => {
            const graded = result?.results.find((r) => r.question_id === q.id);
            return (
              <fieldset key={q.id} className="space-y-2">
                <legend className="text-xs font-semibold text-foreground leading-snug">
                  <span className="font-mono text-muted-foreground mr-1.5">{qi + 1}.</span>
                  {q.question}
                </legend>
                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => {
                    const selected = answers[q.id] === oi;
                    const isCorrect = graded && graded.correct_index === oi;
                    const isWrongPick = graded && graded.chosen_index === oi && !graded.is_correct;
                    return (
                      <label
                        key={oi}
                        className={`flex items-start gap-2.5 p-2.5 rounded-md border text-xs cursor-pointer transition-colors ${
                          isCorrect
                            ? 'border-[#16845B]/50 bg-[#16845B]/10'
                            : isWrongPick
                            ? 'border-red-500/50 bg-red-500/10'
                            : selected
                            ? 'border-primary/60 bg-primary/5'
                            : 'border-border hover:bg-muted/40'
                        } ${graded ? 'cursor-default' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          checked={selected}
                          disabled={!!graded}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                          className="mt-0.5 accent-primary"
                        />
                        <span className="flex-1 text-foreground">{opt}</span>
                        {isCorrect && <CheckCircle2 className="w-4 h-4 text-[#16845B] dark:text-[#2EA072] shrink-0" />}
                        {isWrongPick && <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
                      </label>
                    );
                  })}
                </div>
                {graded && (
                  <p className="text-[11px] leading-relaxed text-muted-foreground pl-1">
                    <span className="font-semibold text-foreground">Why: </span>
                    {graded.explanation}
                  </p>
                )}
              </fieldset>
            );
          })}

          {questions.length > 0 && !result && (
            <button
              type="button"
              onClick={submitQuiz}
              disabled={!allAnswered || submitting}
              className="w-full py-2 rounded-lg bg-primary text-white font-medium text-xs hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting
                ? 'Checking...'
                : allAnswered
                ? 'Submit answers'
                : `Answer all questions (${Object.keys(answers).length}/${questions.length})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
