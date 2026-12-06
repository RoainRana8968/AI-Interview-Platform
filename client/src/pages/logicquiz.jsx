import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const LogicQuiz = () => {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [problemIdx, setProblemIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchQuestions = async () => {
      const token = localStorage.getItem("token");

      try {
        setIsLoading(true);
        setError("");

        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/logic/fetchquestions`,
          {
            headers: token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {},
          }
        );

        const fetchedQuestions = Array.isArray(response.data)
          ? response.data
          : response.data?.questions;

        if (
          !Array.isArray(fetchedQuestions) ||
          fetchedQuestions.length === 0
        ) {
          throw new Error("No logic quiz questions were returned.");
        }

        if (isMounted) {
          setQuestions(fetchedQuestions);
        }
      } catch (requestError) {
        if (!isMounted) return;

        setError(
          requestError.response?.data?.message ||
            requestError.response?.data?.error ||
            requestError.message ||
            "Unable to load logic quiz questions."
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
  }, []);

  const currentQuestion = questions[problemIdx];

  const getQuestionKey = (question, index) => {
    return question?._id || question?.id || index;
  };

  const currentQuestionKey = getQuestionKey(currentQuestion, problemIdx);

  const selectedOption = currentQuestion
    ? selectedAnswers[currentQuestionKey]
    : undefined;

  const getCorrectOption = (question) => {
    if (question.correctOption !== undefined) {
      return question.correctOption;
    }

    if (question.correctAnswer !== undefined) {
      return question.correctAnswer;
    }

    if (question.answer !== undefined) {
      return question.answer;
    }

    return undefined;
  };

  const isAnswerCorrect = (question, selectedAnswer) => {
    const correctAnswer = getCorrectOption(question);

    if (correctAnswer === undefined || selectedAnswer === undefined) {
      return false;
    }

    if (typeof correctAnswer === "number") {
      return selectedAnswer === correctAnswer;
    }

    if (typeof correctAnswer === "string") {
      const normalizedAnswer = correctAnswer.trim().toLowerCase();

      const optionIndex = Number(normalizedAnswer);

      if (!Number.isNaN(optionIndex)) {
        return selectedAnswer === optionIndex;
      }

      const optionLetter = String.fromCharCode(65 + selectedAnswer);

      if (normalizedAnswer === optionLetter.toLowerCase()) {
        return true;
      }

      const selectedText = String(
        question.options?.[selectedAnswer] || ""
      ).trim().toLowerCase();

      return normalizedAnswer === selectedText;
    }

    return false;
  };

  const score = useMemo(() => {
    return questions.reduce((total, question, index) => {
      const questionKey = getQuestionKey(question, index);
      const selectedAnswer = selectedAnswers[questionKey];

      return total + (isAnswerCorrect(question, selectedAnswer) ? 1 : 0);
    }, 0);
  }, [questions, selectedAnswers]);

  const percentage =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const progress =
    questions.length > 0
      ? ((problemIdx + 1) / questions.length) * 100
      : 0;

  const selectAnswer = (optionIndex) => {
    if (!currentQuestion || isFinished) return;

    setSelectedAnswers((previousAnswers) => ({
      ...previousAnswers,
      [currentQuestionKey]: optionIndex,
    }));
  };

  const goToNext = () => {
    if (selectedOption === undefined) return;

    if (problemIdx === questions.length - 1) {
      setIsFinished(true);
      return;
    }

    setProblemIdx((previousIndex) => previousIndex + 1);
  };

  const goToPrevious = () => {
    if (problemIdx > 0) {
      setProblemIdx((previousIndex) => previousIndex - 1);
    }
  };

  const restartQuiz = () => {
    setProblemIdx(0);
    setSelectedAnswers({});
    setIsFinished(false);
  };

  const getDifficultyStyles = (difficulty) => {
    switch (String(difficulty || "").toLowerCase()) {
      case "easy":
        return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";

      case "medium":
        return "border-amber-400/30 bg-amber-400/10 text-amber-300";

      case "hard":
        return "border-rose-400/30 bg-rose-400/10 text-rose-300";

      default:
        return "border-cyan-400/30 bg-cyan-400/10 text-cyan-300";
    }
  };

  const getScoreMessage = () => {
    if (percentage >= 80) {
      return "Excellent logical reasoning. You have a strong ability to identify patterns and solve problems.";
    }

    if (percentage >= 60) {
      return "Good attempt. Keep practising patterns, sequences, and analytical reasoning.";
    }

    return "Keep practising. Review the questions carefully and try the quiz again.";
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 text-white">
        <div className="text-center">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />

          <p className="text-sm font-medium text-slate-300">
            Loading logic quiz...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 text-white">
        <section className="w-full max-w-md rounded-3xl border border-rose-400/20 bg-[#0d1b2d] p-8 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-400/10 text-2xl">
            !
          </div>

          <h1 className="mb-3 text-2xl font-bold">
            Unable to load quiz
          </h1>

          <p className="mb-7 text-sm leading-6 text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 active:scale-95"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (isFinished) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <header className="mb-8 flex items-center justify-between">
            <button
              type="button"
              //navigate(-1) will take the user back to the previous page in their browser history. This is useful for allowing users to exit the quiz and return to where they came from, whether it's a dashboard, a list of quizzes, or any other page.
              onClick={() => navigate(-1)}
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              ← Exit quiz
            </button>

            <span className="text-sm font-semibold text-cyan-300">
              Logic Aptitude
            </span>
          </header>

          <section className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-[#0d1b2d] p-7 text-center shadow-2xl sm:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
                Quiz complete
              </p>

              <h1 className="mb-8 text-3xl font-bold sm:text-4xl">
                Your Result
              </h1>

              <div className="mx-auto mb-7 flex h-40 w-40 flex-col items-center justify-center rounded-full border-[10px] border-cyan-400/30 bg-[#07111f] shadow-[0_0_50px_rgba(34,211,238,0.12)]">
                <span className="text-5xl font-bold text-white">
                  {percentage}%
                </span>

                <span className="mt-1 text-xs uppercase tracking-widest text-slate-500">
                  score
                </span>
              </div>

              <p className="mb-2 text-xl font-bold">
                {score} out of {questions.length} correct
              </p>

              <p className="mx-auto mb-8 max-w-lg text-sm leading-6 text-slate-400">
                {getScoreMessage()}
              </p>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-300 active:scale-95"
                >
                  Try again
                </button>

                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 active:scale-95"
                >
                  Back
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (!currentQuestion) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 text-white">
        <p className="text-slate-400">No questions available.</p>
      </main>
    );
  }

  const questionText =
    currentQuestion.questionText ||
    currentQuestion.question ||
    currentQuestion.text ||
    "Solve the following logic problem.";

  const options = Array.isArray(currentQuestion.options)
    ? currentQuestion.options
    : [];

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-6 text-white sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400 font-black text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
              IQ
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                Logic Aptitude
              </p>

              <h1 className="mt-1 text-xl font-bold sm:text-2xl">
                B.Tech Logic Quiz
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
          >
            Exit
          </button>
        </header>

        <section className="mb-6 rounded-2xl border border-cyan-400/10 bg-[#0d1b2d] p-5 shadow-xl">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-300">
              Question {problemIdx + 1} of {questions.length}
            </span>

            <span className="text-slate-500">
              {Math.round(progress)}% complete
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-cyan-400/15 bg-[#0d1b2d] p-5 shadow-2xl sm:p-8">
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {currentQuestion.category && (
              <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-bold capitalize text-cyan-300">
                {currentQuestion.category}
              </span>
            )}

            {currentQuestion.topic && (
              <span className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs font-semibold capitalize text-slate-400">
                {currentQuestion.topic}
              </span>
            )}

            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${getDifficultyStyles(
                currentQuestion.difficulty
              )}`}
            >
              {currentQuestion.difficulty || "Medium"}
            </span>
          </div>

          {currentQuestion.passage && (
            <div className="mb-7 rounded-2xl border-l-4 border-cyan-400 bg-[#07111f] p-5 text-sm leading-7 text-slate-400">
              {currentQuestion.passage}
            </div>
          )}

          <h2 className="mb-8 max-w-3xl text-xl font-bold leading-8 text-white sm:text-2xl">
            {questionText}
          </h2>

          <div className="space-y-3">
            {options.map((option, optionIndex) => {
              const isSelected = selectedOption === optionIndex;
              const optionLabel = String.fromCharCode(65 + optionIndex);

              return (
                <button
                  key={`${currentQuestionKey}-${optionIndex}`}
                  type="button"
                  onClick={() => selectAnswer(optionIndex)}
                  className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition duration-200 active:scale-[0.99] ${
                    isSelected
                      ? "border-cyan-300 bg-cyan-400/15 text-white ring-1 ring-cyan-300/60"
                      : "border-slate-700 bg-[#07111f]/50 text-slate-300 hover:border-cyan-400/50 hover:bg-slate-800/80"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-black transition ${
                      isSelected
                        ? "border-cyan-300 bg-cyan-400 text-slate-950"
                        : "border-slate-700 bg-slate-800 text-slate-400 group-hover:border-cyan-400/50 group-hover:text-cyan-300"
                    }`}
                  >
                    {optionLabel}
                  </span>

                  <span className="pt-1 text-sm leading-6 sm:text-base">
                    {option}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedOption === undefined && (
            <p className="mt-4 text-sm text-amber-300">
              Select an option to continue.
            </p>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={goToPrevious}
              disabled={problemIdx === 0}
              className="rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
            >
              ← Previous
            </button>

            <button
              type="button"
              onClick={goToNext}
              disabled={selectedOption === undefined}
              className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
            >
              {problemIdx === questions.length - 1
                ? "Finish quiz"
                : "Next question →"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LogicQuiz;
