import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  RotateCcw,
  X,
} from 'lucide-react';
import { ALGORITHMS, QUIZ_QUESTIONS } from '../data/sklearnData';

interface QuizViewProps {
  onInspectAlgorithm: (algoId: string) => void;
  onGoWizard: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  onInspectAlgorithm,
  onGoWizard,
}) => {
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missedIds, setMissedIds] = useState<number[]>([]);

  const isFinished = index >= QUIZ_QUESTIONS.length;
  const currentQ = !isFinished ? QUIZ_QUESTIONS[index] : null;
  const answered = selectedOption !== null;

  const handleSelect = (optIdx: number) => {
    if (answered || !currentQ) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQ.answer) {
      setScore((s) => s + 1);
    } else {
      setMissedIds((prev) => [...prev, currentQ.id]);
    }
  };

  const handleNext = () => {
    setIndex((i) => i + 1);
    setSelectedOption(null);
  };

  const handleReset = () => {
    setIndex(0);
    setSelectedOption(null);
    setScore(0);
    setMissedIds([]);
  };

  const progressPct = isFinished
    ? 100
    : Math.round(((index + (answered ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            實戰情境選型測驗
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            透過 8 個真實商業資料案例，練習掌握 50 / 10K / 100K 樣本門檻與備案切換邏輯。
          </p>
        </div>

        <div className="text-sm font-medium text-slate-600 tabular-nums">
          {isFinished
            ? '測驗完成'
            : `第 ${index + 1} / ${QUIZ_QUESTIONS.length} 題 · 目前答對 ${score} 題`}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-slate-900 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Quiz Card */}
      {isFinished ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="text-center max-w-lg mx-auto py-2">
            <div className="text-xs font-medium text-slate-500 mb-2">
              測驗結果總覽
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tabular-nums">
              {score} / {QUIZ_QUESTIONS.length} 題答對（
              {Math.round((score / QUIZ_QUESTIONS.length) * 100)} 分）
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              {score >= 7
                ? '非常出色！你已經熟練掌握 Scikit-Learn 演算法地圖的關鍵樣本門檻、任務分支與進階備案邏輯。'
                : score >= 5
                ? '表現不錯！你已具備清晰的大方向判斷，建議再複習答錯題目的「效果不好備案」與 10K / 100K 分水嶺。'
                : '建議先回到「互動導航」沿著全景流程圖走過四大任務路徑，熟悉各分支邏輯後再挑戰一次。'}
            </p>
          </div>

          {missedIds.length > 0 && (
            <div className="pt-6 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                建議重點複習的演算法
              </h3>
              <div className="space-y-2.5">
                {QUIZ_QUESTIONS.filter((q) => missedIds.includes(q.id)).map(
                  (q) => {
                    const algo = ALGORITHMS[q.algoId];
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200"
                      >
                        <div>
                          <div className="text-xs text-slate-500">
                            {q.tag} · {q.sampleCount}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 mt-0.5">
                            {algo ? algo.name : q.options[q.answer]}
                          </div>
                        </div>
                        {algo && (
                          <button
                            type="button"
                            onClick={() => onInspectAlgorithm(algo.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>檢視演算法詳解</span>
                          </button>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>再測驗一次</span>
            </button>
            <button
              type="button"
              onClick={onGoWizard}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>回到互動導航</span>
            </button>
          </div>
        </div>
      ) : (
        currentQ && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2.5">
                <span className="text-sky-700 font-semibold">{currentQ.tag}</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums">
                  資料量：{currentQ.sampleCount}
                </span>
              </div>
              <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                {currentQ.scenario}
              </p>
            </div>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const isCorrect = idx === currentQ.answer;
                const isChosen = idx === selectedOption;
                let styleClass =
                  'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50 text-slate-800';

                if (answered) {
                  if (isCorrect) {
                    styleClass =
                      'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isChosen && !isCorrect) {
                    styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    styleClass =
                      'border-slate-200 bg-slate-50/50 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelect(idx)}
                    className={`w-full text-left p-4 rounded-xl border font-medium transition-colors flex items-center justify-between gap-3 ${styleClass} ${
                      answered ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-slate-400 w-5">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="text-sm sm:text-base">{opt}</span>
                    </div>

                    {answered && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                        <Check className="w-4 h-4" />
                        正確答案
                      </span>
                    )}
                    {answered && isChosen && !isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                        <X className="w-4 h-4" />
                        你的選擇
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <div
                  className={`p-4 rounded-xl border ${
                    selectedOption === currentQ.answer
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50/70 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="text-sm font-semibold mb-1.5">
                    {selectedOption === currentQ.answer
                      ? '判斷正確'
                      : '解析：再對照一次官方地圖路徑'}
                  </div>
                  <div className="flex flex-wrap items-center gap-1 text-xs font-medium text-slate-700 mb-2">
                    {currentQ.pathSummary.map((step, idx) => (
                      <React.Fragment key={idx}>
                        {idx > 0 && (
                          <ChevronRight className="w-3 h-3 text-slate-400" />
                        )}
                        <span>{step}</span>
                      </React.Fragment>
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-800">
                    {currentQ.explanation}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onInspectAlgorithm(currentQ.algoId)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>查看此演算法的 Python 實戰程式碼</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                  >
                    <span>
                      {index + 1 < QUIZ_QUESTIONS.length
                        ? '下一題'
                        : '查看測驗結果'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};
