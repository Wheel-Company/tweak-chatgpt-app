import "./main.css";
import { useState, useCallback } from "react";
import { useToolResult, useToolMeta, useCallTool } from "./hooks";

interface QuizQuestion {
  id: number;
  questionText: string;
  answer: string;
  category: string;
  difficulty: string;
}

interface QuizStartData {
  type: "quiz-start";
  difficulty: string;
  category: string;
  totalQuestions: number;
  currentIndex: number;
  currentQuestion: {
    id: number;
    questionText: string;
    category: string;
    difficulty: string;
  } | null;
}

interface AnswerResultData {
  type: "answer-result";
  questionId: number;
  questionText: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

type ToolData = QuizStartData | AnswerResultData | null;

const difficultyColors: Record<string, string> = {
  Beginner: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Intermediate: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  Advanced: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  Expert: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export function QuizWidget() {
  const toolData = useToolResult<ToolData>();
  const meta = useToolMeta<{ questions?: QuizQuestion[] }>();
  const callTool = useCallTool();

  const [userAnswer, setUserAnswer] = useState("");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [results, setResults] = useState<AnswerResultData[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [lastResult, setLastResult] = useState<AnswerResultData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);

  const questions = meta?.questions ?? [];
  const currentQuestion = questions[currentIdx];
  const totalQuestions = questions.length;

  const handleSubmit = useCallback(async () => {
    if (!currentQuestion || !userAnswer.trim() || isSubmitting) return;
    setIsSubmitting(true);

    try {
      await callTool("submit-answer", {
        questionId: currentQuestion.id,
        userAnswer: userAnswer.trim(),
        correctAnswer: currentQuestion.answer,
        questionText: currentQuestion.questionText,
      });

      const isCorrect =
        userAnswer.trim().toLowerCase() ===
        currentQuestion.answer.trim().toLowerCase();

      const result: AnswerResultData = {
        type: "answer-result",
        questionId: currentQuestion.id,
        questionText: currentQuestion.questionText,
        userAnswer: userAnswer.trim(),
        correctAnswer: currentQuestion.answer,
        isCorrect,
      };

      setLastResult(result);
      setResults((prev) => [...prev, result]);
      setShowResult(true);
    } finally {
      setIsSubmitting(false);
    }
  }, [currentQuestion, userAnswer, isSubmitting, callTool]);

  const handleNext = useCallback(() => {
    setShowResult(false);
    setLastResult(null);
    setUserAnswer("");
    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setQuizComplete(true);
    }
  }, [currentIdx, totalQuestions]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (showResult) {
          handleNext();
        } else {
          handleSubmit();
        }
      }
    },
    [showResult, handleNext, handleSubmit]
  );

  // Loading state
  if (!toolData && questions.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center text-secondary">
          <p className="text-lg font-medium">Loading quiz...</p>
        </div>
      </div>
    );
  }

  // Quiz complete
  if (quizComplete) {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    return (
      <div className="p-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">
            {accuracy >= 80 ? "🎉" : accuracy >= 50 ? "👍" : "💪"}
          </div>
          <h2 className="text-xl font-bold text-primary">퀴즈 완료!</h2>
          <p className="text-secondary mt-1">
            {totalQuestions}문제 중 {correctCount}문제 정답
          </p>
        </div>

        <div className="flex justify-center gap-4 mb-6">
          <div className="text-center px-6 py-3 rounded-xl bg-green-50 dark:bg-green-950">
            <div className="text-2xl font-bold text-green-600">{correctCount}</div>
            <div className="text-xs text-green-600">정답</div>
          </div>
          <div className="text-center px-6 py-3 rounded-xl bg-red-50 dark:bg-red-950">
            <div className="text-2xl font-bold text-red-600">
              {totalQuestions - correctCount}
            </div>
            <div className="text-xs text-red-600">오답</div>
          </div>
          <div className="text-center px-6 py-3 rounded-xl bg-blue-50 dark:bg-blue-950">
            <div className="text-2xl font-bold text-blue-600">{accuracy}%</div>
            <div className="text-xs text-blue-600">정확도</div>
          </div>
        </div>

        <div className="space-y-2">
          {results.map((r, i) => (
            <div
              key={r.questionId}
              className={`flex items-start gap-3 p-3 rounded-lg ${
                r.isCorrect
                  ? "bg-green-50 dark:bg-green-950/30"
                  : "bg-red-50 dark:bg-red-950/30"
              }`}
            >
              <span className="text-lg mt-0.5">{r.isCorrect ? "✅" : "❌"}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-secondary">Q{i + 1}. {r.questionText}</p>
                {!r.isCorrect && (
                  <>
                    <p className="text-sm text-red-600 line-through">{r.userAnswer}</p>
                    <p className="text-sm font-medium text-green-700 dark:text-green-400">
                      {r.correctAnswer}
                    </p>
                  </>
                )}
                {r.isCorrect && (
                  <p className="text-sm font-medium text-green-700 dark:text-green-400">
                    {r.userAnswer}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-secondary mt-6">
          Tweak 앱에서 더 많은 퀴즈와 학습 기능을 이용해보세요!
        </p>
      </div>
    );
  }

  // Active quiz
  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-secondary">No questions available.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary">
            Q{currentIdx + 1}
          </span>
          <span className="text-sm text-secondary">/ {totalQuestions}</span>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
            difficultyColors[currentQuestion.difficulty] ?? "bg-gray-100 text-gray-800"
          }`}
        >
          {currentQuestion.difficulty}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-6">
        <div
          className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${((currentIdx + (showResult ? 1 : 0)) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question card */}
      <div className="bg-surface border border-default rounded-2xl p-5 mb-4 shadow-sm">
        <p className="text-xs text-secondary mb-2 uppercase tracking-wider">
          다음 문장을 영어로 번역하세요
        </p>
        <p className="text-lg font-medium text-primary leading-relaxed">
          "{currentQuestion.questionText}"
        </p>
        <p className="text-xs text-secondary mt-2">{currentQuestion.category}</p>
      </div>

      {/* Answer result */}
      {showResult && lastResult && (
        <div
          className={`rounded-xl p-4 mb-4 ${
            lastResult.isCorrect
              ? "bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800"
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">
              {lastResult.isCorrect ? "✅" : "❌"}
            </span>
            <span className="font-semibold">
              {lastResult.isCorrect ? "정답입니다!" : "아쉽지만 틀렸습니다."}
            </span>
          </div>
          {!lastResult.isCorrect && (
            <div className="space-y-1 mt-2">
              <p className="text-sm">
                <span className="text-secondary">내 답: </span>
                <span className="text-red-600 line-through">
                  {lastResult.userAnswer}
                </span>
              </p>
              <p className="text-sm">
                <span className="text-secondary">정답: </span>
                <span className="font-medium text-green-700 dark:text-green-400">
                  {lastResult.correctAnswer}
                </span>
              </p>
            </div>
          )}
          <button
            onClick={handleNext}
            className="mt-3 w-full py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
          >
            {currentIdx + 1 < totalQuestions ? "다음 문제 →" : "결과 보기 📊"}
          </button>
        </div>
      )}

      {/* Input */}
      {!showResult && (
        <div>
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="영어로 번역을 입력하세요..."
            className="w-full px-4 py-3 border border-default rounded-xl bg-surface text-primary placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            autoFocus
            disabled={isSubmitting}
          />
          <button
            onClick={handleSubmit}
            disabled={!userAnswer.trim() || isSubmitting}
            className="mt-3 w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
          >
            {isSubmitting ? "확인 중..." : "제출 ✓"}
          </button>
        </div>
      )}
    </div>
  );
}
