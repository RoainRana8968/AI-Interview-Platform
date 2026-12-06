import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

const AptitudeRound = () => {
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [results, setResults] = useState(null);
    const timerRef = useRef(null);

    // Difficulty-based time limits (in seconds)
    const timeLimits = {
        easy: 60,
        medium: 90,
        hard: 120,
    };

    // Fetch questions from backend
    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/aptitude/questions`);
            const data = await response.json();

            if (data.success) {
                setQuestions(data.questions);
                // Set initial timer based on first question difficulty
                if (data.questions.length > 0) {
                    const difficulty = data.questions[0].difficulty;
                    setTimeRemaining(timeLimits[difficulty] || 60);
                }
            } else {
                setError('Failed to fetch questions');
            }
        } catch (err) {
            console.error('Error fetching questions:', err);
            setError('Could not connect to server');
        } finally {
            setLoading(false);
        }
    };

    // Timer effect
    useEffect(() => {
        if (quizSubmitted || !questions.length) return;

        timerRef.current = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    handleNextQuestion();
                    return timeLimits[questions[currentQuestionIndex + 1]?.difficulty] || 60;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [currentQuestionIndex, questions, quizSubmitted]);

    // Update timer when question changes
    useEffect(() => {
        if (questions.length > 0 && !quizSubmitted) {
            const currentQuestion = questions[currentQuestionIndex];
            const difficulty = currentQuestion?.difficulty || 'medium';
            setTimeRemaining(timeLimits[difficulty] || 60);
        }
    }, [currentQuestionIndex, questions]);

    const handleSelectOption = (optionIndex) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [currentQuestionIndex]: optionIndex,
        });
    };

    const handleNextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePreviousQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

 const handleSubmitQuiz = async () => {
  try {
    const answers = questions.map((q, index) => ({
      questionId: q._id, // ✅ use the real Mongo _id from the fetched question
      selectedOption: selectedAnswers[index] !== undefined ? selectedAnswers[index] : -1,
    }));

    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/aptitude/submit-quiz`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    });

    const data = await response.json();

    if (data.success) {
      setResults(data);
      setQuizSubmitted(true);
      clearInterval(timerRef.current);
    } else {
      setError(data.error || 'Failed to submit quiz'); // 👈 also surface backend errors instead of failing silently
    }
  } catch (err) {
    console.error('Error submitting quiz:', err);
    setError('Failed to submit quiz');
  }
};

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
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

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center px-4">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
                    <p className="text-blue-300 text-base sm:text-lg">Loading questions...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center px-4">
                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 sm:p-6 w-full max-w-md">
                    <div className="flex items-center gap-3 mb-2">
                        <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 flex-shrink-0" />
                        <h2 className="text-red-300 font-semibold text-sm sm:text-base">Error</h2>
                    </div>
                    <p className="text-red-200 text-sm sm:text-base">{error}</p>
                </div>
            </div>
        );
    }

    if (quizSubmitted && results) {
        return <ResultsScreen results={results} questions={questions} />;
    }

    if (!questions.length) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center px-4">
                <p className="text-blue-300 text-base sm:text-lg text-center">No questions available</p>
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const selectedOption = selectedAnswers[currentQuestionIndex];
    const isAnswered = selectedOption !== undefined;
    const answeredCount = Object.keys(selectedAnswers).length;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 sm:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-blue-300">Aptitude Round</h1>
                    <div className="flex items-center gap-2 sm:gap-3 bg-blue-500/10 border border-blue-500/50 rounded-lg px-3 py-2 sm:px-4 sm:py-2 self-start sm:self-auto">
                        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0" />
                        <span className={`text-lg sm:text-2xl font-bold ${timeRemaining < 20 ? 'text-red-400' : 'text-blue-300'}`}>
                            {formatTime(timeRemaining)}
                        </span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-6 sm:mb-8">
                    <div className="flex justify-between items-center mb-2 gap-2">
                        <span className="text-blue-300 text-xs sm:text-sm">
                            Question {currentQuestionIndex + 1} of {questions.length}
                        </span>
                        <span className="text-blue-300 text-xs sm:text-sm">
                            {answeredCount} answered
                        </span>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-2">
                        <div
                            className="bg-gradient-to-r from-blue-500 to-cyan-400 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                        ></div>
                    </div>
                </div>

                {/* Question Card */}
                <div className="bg-slate-800/50 border border-blue-500/30 rounded-lg p-4 sm:p-8 mb-6 sm:mb-8 backdrop-blur-sm">
                    {/* Difficulty Badge */}
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                        <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold border ${getDifficultyColor(currentQuestion.difficulty)}`}>
                            {currentQuestion.difficulty.charAt(0).toUpperCase() + currentQuestion.difficulty.slice(1)}
                        </span>
                        <span className="text-slate-400 text-xs sm:text-sm">{currentQuestion.topic}</span>
                    </div>

                    {/* Question Text */}
                    <h2 className="text-lg sm:text-xl font-semibold text-blue-100 mb-6 sm:mb-8 leading-relaxed">
                        {currentQuestion.questionText}
                    </h2>

                    {/* Options */}
                    <div className="space-y-3">
                        {currentQuestion.options.map((option, index) => (
                            <button
                                key={index}
                                onClick={() => handleSelectOption(index)}
                                className={`w-full p-3 sm:p-4 rounded-lg border-2 transition-all duration-200 text-left font-medium ${selectedOption === index
                                        ? 'bg-blue-500/30 border-blue-400 text-blue-100'
                                        : 'bg-slate-700/30 border-slate-600/50 text-slate-300 hover:bg-slate-700/50 hover:border-slate-500'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedOption === index
                                                ? 'bg-blue-500 border-blue-400'
                                                : 'border-slate-500'
                                            }`}
                                    >
                                        {selectedOption === index && (
                                            <div className="w-2 h-2 bg-white rounded-full"></div>
                                        )}
                                    </div>
                                    <span className="text-sm sm:text-base">{option}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <button
                        onClick={handlePreviousQuestion}
                        disabled={currentQuestionIndex === 0}
                        className="order-2 sm:order-1 w-full sm:w-auto px-6 py-3 bg-slate-700/50 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-blue-300 rounded-lg font-semibold transition-colors border border-slate-600/50"
                    >
                        ← Previous
                    </button>

                    <div className="order-1 sm:order-2 flex flex-wrap justify-center gap-2 max-w-full overflow-x-auto py-1">
                        {questions.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentQuestionIndex(index)}
                                className={`w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0 rounded-lg text-sm sm:text-base font-semibold transition-all ${index === currentQuestionIndex
                                        ? 'bg-blue-500 text-white'
                                        : selectedAnswers[index] !== undefined
                                            ? 'bg-green-500/30 text-green-300 border border-green-500/50'
                                            : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                                    }`}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>

                    {currentQuestionIndex === questions.length - 1 ? (
                        <button
                            onClick={handleSubmitQuiz}
                            className="order-3 w-full sm:w-auto px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
                        >
                            Submit Quiz
                        </button>
                    ) : (
                        <button
                            onClick={handleNextQuestion}
                            className="order-3 w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                        >
                            Next →
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// Results Screen Component
const ResultsScreen = ({ results, questions }) => {
    const [expandedResult, setExpandedResult] = useState(null);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 sm:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Results Summary */}
                <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/50 rounded-lg p-4 sm:p-8 mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-blue-300 mb-4 sm:mb-6">Quiz Completed!</h1>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-2 sm:mb-8">
                        <div className="bg-slate-800/50 rounded-lg p-3 sm:p-4 text-center">
                            <p className="text-slate-400 text-xs sm:text-sm mb-1 sm:mb-2">Total Questions</p>
                            <p className="text-2xl sm:text-3xl font-bold text-blue-300">{results.totalQuestions}</p>
                        </div>
                        <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-3 sm:p-4 text-center">
                            <p className="text-green-300 text-xs sm:text-sm mb-1 sm:mb-2">Correct</p>
                            <p className="text-2xl sm:text-3xl font-bold text-green-300">{results.correctCount}</p>
                        </div>
                        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 sm:p-4 text-center">
                            <p className="text-red-300 text-xs sm:text-sm mb-1 sm:mb-2">Wrong</p>
                            <p className="text-2xl sm:text-3xl font-bold text-red-300">{results.wrongCount}</p>
                        </div>
                        <div className="bg-blue-500/10 border border-blue-500/50 rounded-lg p-3 sm:p-4 text-center">
                            <p className="text-blue-300 text-xs sm:text-sm mb-1 sm:mb-2">Score</p>
                            <p className="text-2xl sm:text-3xl font-bold text-blue-300">{results.score}</p>
                        </div>
                    </div>
                </div>

                {/* Detailed Results */}
                <div className="space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-blue-300 mb-4 sm:mb-6">Review Answers</h2>

                    {results.results.map((result, index) => (
                        <div
                            key={index}
                            className={`border rounded-lg p-3 sm:p-4 cursor-pointer transition-all ${result.isCorrect
                                    ? 'bg-green-500/10 border-green-500/50'
                                    : 'bg-red-500/10 border-red-500/50'
                                }`}
                            onClick={() => setExpandedResult(expandedResult === index ? null : index)}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 sm:gap-3 mb-2">
                                        {result.isCorrect ? (
                                            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                                        ) : (
                                            <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                                        )}
                                        <span className="text-blue-300 font-semibold text-sm sm:text-base">Question {index + 1}</span>
                                    </div>
                                    <p className="text-slate-300 text-sm sm:text-base mb-2 break-words">{result.question}</p>
                                </div>
                            </div>

                            {expandedResult === index && (
                                <div className="mt-4 pt-4 border-t border-slate-700">
                                    <div className="space-y-2 text-xs sm:text-sm">
                                        <p className="text-slate-300 break-words">
                                            <span className="text-slate-400">Your Answer:</span>{' '}
                                            <span className={result.isCorrect ? 'text-green-300' : 'text-red-300'}>
                                                {result.selectedOption >= 0
                                                    ? questions[index].options[result.selectedOption]
                                                    : 'Not answered'}
                                            </span>
                                        </p>
                                        {!result.isCorrect && (
                                            <p className="text-slate-300 break-words">
                                                <span className="text-slate-400">Correct Answer:</span>{' '}
                                                <span className="text-green-300">
                                                    {questions[index].options[result.correctOption]}
                                                </span>
                                            </p>
                                        )}
                                        <p className="text-slate-400 mt-3 italic break-words">{result.explanation}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AptitudeRound;