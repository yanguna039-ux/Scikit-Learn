import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Database,
  Sliders,
  AlertCircle,
} from 'lucide-react';
import {
  Algorithm,
  CATEGORY_META,
  PlaygroundMode,
  StepTarget,
} from '../data/sklearnData';

interface AlgorithmDetailProps {
  algo: Algorithm;
  isRecommendation?: boolean;
  onFallback?: (target: StepTarget) => void;
  onOpenPlayground?: (mode: PlaygroundMode) => void;
  onOpenKaggleDatasets?: (algoId: string) => void;
}

export const AlgorithmDetail: React.FC<AlgorithmDetailProps> = ({
  algo,
  isRecommendation = false,
  onFallback,
  onOpenPlayground,
  onOpenKaggleDatasets,
}) => {
  const [copied, setCopied] = useState(false);
  const meta = CATEGORY_META[algo.category];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(algo.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy method if clipboard API is unavailable
      const textarea = document.createElement('textarea');
      textarea.value = algo.code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unboxed editorial metadata header */}
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium mb-2">
          <span className={meta.textColor}>{meta.label}</span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-500">{meta.learningType}</span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-500 font-mono tabular-nums">
            {algo.sampleRange}
          </span>
          {isRecommendation && (
            <>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-emerald-700 font-semibold">建議模型</span>
            </>
          )}
        </div>

        <h3 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
          {algo.name}
        </h3>
        <p className="text-sm font-medium text-sky-700 mt-1">{algo.tagline}</p>
        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mt-3">
          {algo.summary}
        </p>
      </div>

      {/* When to use & Key Hyperparameters separated by hairline divider */}
      <div className="pt-5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-2.5">
            適用條件與時機
          </h4>
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
            {algo.whenToUse.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-slate-400 font-mono text-xs mt-0.5 tabular-nums">
                  0{i + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-2.5">
            關鍵超參數調校
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
            {algo.params.map((p, i) => (
              <li key={i}>
                <span className="font-mono text-xs font-semibold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
                  {p.name}
                </span>
                <p className="mt-1 text-slate-600">{p.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Practical caveat */}
      <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-sm text-slate-600">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-slate-800">實務提醒：</span>
          {algo.caveat}
        </p>
      </div>

      {/* Modern Python Code Block */}
      <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100">
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
          <span className="text-xs font-mono text-slate-400">
            Python · Scikit-Learn Pipeline 範本
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>已複製程式碼</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>複製程式碼</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-4 text-xs sm:text-[13px] overflow-x-auto leading-relaxed text-slate-100">
          <code>{algo.code}</code>
        </pre>
      </div>

      {/* Action Footer: Kaggle MVP Datasets, Playground Link & Fallback Branch */}
      {(onOpenKaggleDatasets || algo.playgroundMode || algo.fallback) && (
        <div className="pt-5 border-t border-slate-200 space-y-3">
          {onOpenKaggleDatasets && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  找真實資料馬上動手練？
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  查看此演算法精選的 3 組 Kaggle 實戰 MVP 資料集與選型情境。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenKaggleDatasets(algo.id)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="w-4 h-4" />
                <span>查看 3 組 Kaggle MVP</span>
              </button>
            </div>
          )}

          {algo.playgroundMode && onOpenPlayground && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  想直覺觀察超參數如何影響模型邊界？
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  在瀏覽器即時拖曳滑桿，比較過擬合與欠擬合的幾何變化。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPlayground(algo.playgroundMode!)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sliders className="w-4 h-4" />
                <span>開啟參數實驗室</span>
              </button>
            </div>
          )}

          {algo.fallback && onFallback && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <div>
                <div className="text-xs font-semibold text-amber-800">
                  效果不理想？ (Not Working?)
                </div>
                <div className="text-sm font-medium text-slate-900 mt-0.5">
                  {algo.fallback.label}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onFallback(algo.fallback!)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>前往下一個方案</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
