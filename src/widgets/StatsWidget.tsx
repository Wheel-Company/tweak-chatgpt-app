import "./main.css";
import { useToolResult } from "./hooks";

interface StatsData {
  type: "stats";
  totalSessions: number;
  totalCorrect: number;
  totalIncorrect: number;
  accuracyRate: number;
  message?: string;
  byCategory?: Record<string, { correct: number; incorrect: number; accuracy: number }>;
  recentSessions?: { date: string; correct: number; incorrect: number }[];
}

export function StatsWidget() {
  const data = useToolResult<StatsData>();

  if (!data) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-secondary">Loading stats...</p>
      </div>
    );
  }

  const total = data.totalCorrect + data.totalIncorrect;
  const accuracy = total > 0 ? Math.round((data.totalCorrect / total) * 100) : 0;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
        📊 학습 통계
      </h2>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-xl">
          <div className="text-2xl font-bold text-blue-600">{data.totalSessions}</div>
          <div className="text-xs text-secondary mt-1">학습 세션</div>
        </div>
        <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-xl">
          <div className="text-2xl font-bold text-green-600">{data.totalCorrect}</div>
          <div className="text-xs text-secondary mt-1">정답</div>
        </div>
        <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-xl">
          <div className="text-2xl font-bold text-purple-600">{accuracy}%</div>
          <div className="text-xs text-secondary mt-1">정확도</div>
        </div>
      </div>

      {/* Accuracy bar */}
      {total > 0 && (
        <div className="mb-6">
          <div className="flex justify-between text-xs text-secondary mb-1">
            <span>정답률</span>
            <span>{accuracy}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                accuracy >= 80 ? "bg-green-500" : accuracy >= 50 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </div>
      )}

      {/* By category */}
      {data.byCategory && Object.keys(data.byCategory).length > 0 && (
        <div className="mb-6">
          <p className="text-xs text-secondary uppercase tracking-wider mb-2">카테고리별</p>
          <div className="space-y-2">
            {Object.entries(data.byCategory).map(([cat, stats]) => (
              <div key={cat} className="flex items-center justify-between p-3 bg-surface border border-default rounded-xl">
                <span className="text-sm font-medium text-primary">{cat}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-green-600">✅ {stats.correct}</span>
                  <span className="text-xs text-red-600">❌ {stats.incorrect}</span>
                  <span className="text-xs font-medium text-secondary">{stats.accuracy}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent sessions */}
      {data.recentSessions && data.recentSessions.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-secondary uppercase tracking-wider mb-2">최근 학습</p>
          <div className="flex gap-1 items-end h-16">
            {data.recentSessions.map((session, i) => {
              const sessionTotal = session.correct + session.incorrect;
              const sessionAcc = sessionTotal > 0 ? session.correct / sessionTotal : 0;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                  <div
                    className={`w-full rounded-sm ${
                      sessionAcc >= 0.8 ? "bg-green-400" : sessionAcc >= 0.5 ? "bg-yellow-400" : "bg-red-400"
                    }`}
                    style={{ height: `${Math.max(4, sessionAcc * 48)}px` }}
                  />
                  <span className="text-[8px] text-secondary">{session.date.slice(-5)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Message / CTA */}
      {data.message && (
        <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-xl">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">{data.message}</p>
        </div>
      )}

      {total === 0 && (
        <div className="text-center p-6 bg-surface border border-default rounded-xl">
          <p className="text-3xl mb-2">📚</p>
          <p className="text-sm text-secondary">
            아직 학습 기록이 없어요. 퀴즈를 풀어보세요!
          </p>
        </div>
      )}
    </div>
  );
}
