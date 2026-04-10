import "./main.css";
import { useToolResult } from "./hooks";

interface GrammarData {
  type: "grammar-check";
  originalText: string;
  userLanguage: string;
  correctedText?: string;
  changes?: { original: string; corrected: string; explanation: string }[];
  overallScore?: number;
}

export function GrammarWidget() {
  const data = useToolResult<GrammarData>();

  if (!data) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-secondary">Checking grammar...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
        🔍 문법 교정 결과
      </h2>

      {/* Original text */}
      <div className="mb-4">
        <p className="text-xs text-secondary uppercase tracking-wider mb-1">원문</p>
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <p className="text-primary">{data.originalText}</p>
        </div>
      </div>

      {/* Corrected text */}
      {data.correctedText && (
        <div className="mb-4">
          <p className="text-xs text-secondary uppercase tracking-wider mb-1">교정된 문장</p>
          <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
            <p className="text-primary font-medium">{data.correctedText}</p>
          </div>
        </div>
      )}

      {/* Changes */}
      {data.changes && data.changes.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-secondary uppercase tracking-wider mb-2">변경 사항</p>
          <div className="space-y-2">
            {data.changes.map((change, i) => (
              <div key={i} className="bg-surface border border-default rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-red-500 line-through text-sm">{change.original}</span>
                  <span className="text-secondary">→</span>
                  <span className="text-green-600 font-medium text-sm">{change.corrected}</span>
                </div>
                <p className="text-xs text-secondary">{change.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Score */}
      {data.overallScore !== undefined && (
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-xl">
          <div className="text-3xl font-bold text-blue-600">{data.overallScore}/100</div>
          <p className="text-xs text-secondary mt-1">문법 정확도 점수</p>
        </div>
      )}

      {/* CTA */}
      <p className="text-center text-xs text-secondary mt-4">
        ChatGPT에게 더 자세한 설명을 요청하거나, Tweak 앱에서 문법 수업을 들어보세요!
      </p>
    </div>
  );
}
