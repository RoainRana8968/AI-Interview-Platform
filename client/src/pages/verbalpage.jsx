import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Verbalquiz = () => {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [problemIdx, setProblemIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchQuestions = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        setIsLoading(true);
        setError('');

        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/verbal/fetchquestions`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Axios stores the server response inside response.data.
        const fetchedQuestions = Array.isArray(response.data)
          ? response.data
          : response.data?.questions;

        if (!Array.isArray(fetchedQuestions) || fetchedQuestions.length === 0) {
          throw new Error('No verbal questions were returned by the server.');
        }

        if (isMounted) {
          setQuestions(fetchedQuestions);
        }
      } catch (requestError) {
        if (!isMounted) return;

        if (requestError.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login', { replace: true });
          return;
        }

        setError(
          requestError.response?.data?.message ||
            requestError.response?.data?.error ||
            requestError.message ||
            'Unable to load verbal questions.'
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchQuestions();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const currentQuestion = questions[problemIdx];
  const selectedOption = currentQuestion
    ? selectedAnswers[currentQuestion._id || currentQuestion.id || problemIdx]
    : undefined;

  const score = useMemo(() => {
    return questions.reduce((total, question, index) => {
      const questionKey = question._id || question.id || index;
      return total + (selectedAnswers[questionKey] === question.correctOption ? 1 : 0);
    }, 0);
  }, [questions, selectedAnswers]);

  const percentage = questions.length > 0
    ? Math.round((score / questions.length) * 100)
    : 0;

  const selectAnswer = optionIndex => {
    if (!currentQuestion || isFinished) return;

    const questionKey = currentQuestion._id || currentQuestion.id || problemIdx;

    setSelectedAnswers(previous => ({
      ...previous,
      [questionKey]: optionIndex,
    }));
  };

  const goToNext = () => {
    if (selectedOption === undefined) return;

    if (problemIdx === questions.length - 1) {
      setIsFinished(true);
      return;
    }

    setProblemIdx(previous => previous + 1);
  };

  const goToPrevious = () => {
    if (problemIdx > 0) {
      setProblemIdx(previous => previous - 1);
    }
  };

  const restartQuiz = () => {
    setProblemIdx(0);
    setSelectedAnswers({});
    setIsFinished(false);
  };

  const getDifficultyColor = difficulty => {
    switch (String(difficulty || '').toLowerCase()) {
      case 'easy':
        return 'bg-green-500/20 text-green-300 border-green-500/50';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
      case 'hard':
        return 'bg-red-500/20 text-red-300 border-red-500/50';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/50';
    }
  };

  const getScoreMessage = () => {
    if (percentage >= 80) return 'Excellent verbal reasoning performance.';
    if (percentage >= 60) return 'Good attempt. Review the explanations and practise the weaker topics.';
    return 'Keep practising. Review the explanations and try the quiz again.';
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
        <div className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500/30 border-t-blue-400" />
            <p className="text-slate-300">Loading verbal quiz...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-500/30 bg-red-950/30 p-6 text-center">
          <h1 className="mb-2 text-xl font-bold">Unable to load quiz</h1>
          <p className="mb-6 text-sm text-red-200">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold transition hover:bg-blue-500"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (isFinished) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-sm text-slate-300 transition hover:text-white"
            >
              ← Exit quiz
            </button>
            <span className="text-sm text-slate-400">Verbal Aptitude</span>
          </div>

          <section className="rounded-2xl border border-blue-500/30 bg-slate-900/80 p-6 text-center shadow-2xl sm:p-10">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-300">
              Quiz complete
            </p>
            <h1 className="mb-6 text-3xl font-bold sm:text-4xl">Your Result</h1>

            <div className="mx-auto mb-6 flex h-36 w-36 flex-col items-center justify-center rounded-full border-8 border-blue-500/50 bg-slate-950">
              <span className="text-4xl font-bold text-white">{percentage}%</span>
              <span className="text-xs text-slate-400">score</span>
            </div>

            <p className="mb-2 text-xl font-semibold">
              {score} out of {questions.length} correct
            </p>
            <p className="mb-8 text-slate-300">{getScoreMessage()}</p>

            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={restartQuiz}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="rounded-lg border border-slate-600 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                Back
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const questionKey = currentQuestion._id || currentQuestion.id || problemIdx;
  const progress = ((problemIdx + 1) / questions.length) * 100;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-white sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-300">
              Verbal Aptitude
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">B.Tech Verbal Quiz</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            Exit
          </button>
        </header>

        <section className="mb-5 rounded-2xl border border-blue-500/20 bg-slate-900/80 p-4 shadow-xl sm:p-6">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-300">
              Question {problemIdx + 1} of {questions.length}
            </span>
            <span className="text-slate-400">{Math.round(progress)}% complete</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-blue-500/30 bg-slate-900/80 p-5 shadow-2xl sm:p-8">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {currentQuestion.category && (
              <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-semibold capitalize text-blue-300">
                {currentQuestion.category}
              </span>
            )}
            {currentQuestion.topic && (
              <span className="rounded-full border border-slate-600 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
                {currentQuestion.topic}
              </span>
            )}
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getDifficultyColor(currentQuestion.difficulty)}`}>
              {currentQuestion.difficulty}
            </span>
          </div>

          {currentQuestion.passage && (
            <div className="mb-6 rounded-xl border-l-4 border-blue-500 bg-slate-950/70 p-4 text-sm leading-7 text-slate-300">
              {currentQuestion.passage}
            </div>
          )}

          <h2 className="mb-7 text-lg font-semibold leading-8 text-white sm:text-xl">
            {currentQuestion.questionText}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options?.map((option, optionIndex) => {
              const isSelected = selectedOption === optionIndex;
              const optionLabel = String.fromCharCode(65 + optionIndex);

              return (
                <button
                  key={`${questionKey}-${optionIndex}`}
                  type="button"
                  onClick={() => selectAnswer(optionIndex)}
                  className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-blue-400 bg-blue-500/20 text-white ring-1 ring-blue-400'
                      : 'border-slate-700 bg-slate-950/40 text-slate-300 hover:border-blue-500/60 hover:bg-slate-800'
                  }`}
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                    isSelected
                      ? 'border-blue-300 bg-blue-500 text-white'
                      : 'border-slate-600 bg-slate-800 text-slate-300'
                  }`}>
                    {optionLabel}
                  </span>
                  <span className="pt-1 leading-6">{option}</span>
                </button>
              );
            })}
          </div>

          {selectedOption === undefined && (
            <p className="mt-4 text-sm text-amber-300">Select an option to continue.</p>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-700 pt-5">
            <button
              type="button"
              onClick={goToPrevious}
              disabled={problemIdx === 0}
              className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={goToNext}
              disabled={selectedOption === undefined}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {problemIdx === questions.length - 1 ? 'Finish quiz' : 'Next question'}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Verbalquiz;
