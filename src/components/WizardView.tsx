import React from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  RotateCcw,
  X,
  Compass,
} from 'lucide-react';
import {
  ADVICE_ENDPOINTS,
  ALGORITHMS,
  DECISION_NODES,
  PlaygroundMode,
  StepTarget,
} from '../data/sklearnData';
import { SklearnFlowchart, WizardStep } from './SklearnFlowchart';
import { AlgorithmDetail } from './AlgorithmDetail';

interface WizardViewProps {
  history: WizardStep[];
  onPushStep: (step: WizardStep) => void;
  onJumpHistory: (index: number) => void;
  onJumpToTarget: (type: 'node' | 'algo' | 'advice', target: string, label: string) => void;
  onReset: () => void;
  onOpenPlayground: (mode: PlaygroundMode) => void;
  onOpenKaggleDatasets: (algoId: string) => void;
}

export const WizardView: React.FC<WizardViewProps> = ({
  history,
  onPushStep,
  onJumpHistory,
  onJumpToTarget,
  onReset,
  onOpenPlayground,
  onOpenKaggleDatasets,
}) => {
  const current = history[history.length - 1];

  const handleFallback = (fallback: StepTarget) => {
    onPushStep({
      type: fallback.type,
      target: fallback.target,
      label: '效果不好 → 備案',
    });
  };

  return (
    <div className="space-y-6">
      {/* Section Header & Breadcrumb Path */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            互動式演算法決策導航
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            依照官方 Scikit-Learn 決策地圖回答資料規模與任務問題，即時高亮對應路徑並取得現代 Pipeline 程式碼。
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {history.length > 1 && (
            <button
              type="button"
              onClick={() => onJumpHistory(history.length - 2)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>上一步</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重新開始</span>
          </button>
        </div>
      </div>

      {/* Clickable Breadcrumb Trail */}
      <nav
        aria-label="決策路徑"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm py-2 border-y border-slate-200"
      >
        <span className="text-slate-400 mr-1 whitespace-nowrap">目前路徑：</span>
        {history.map((step, index) => {
          const isLast = index === history.length - 1;
          return (
            <React.Fragment key={`${step.target}-${index}`}>
              {index > 0 && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <button
                type="button"
                onClick={() => onJumpHistory(index)}
                className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  isLast
                    ? 'bg-slate-900 text-white font-medium'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {step.label}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Two-Zone Educational Sandbox Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Visual Flowchart Map (7/12) */}
        <div className="xl:col-span-7">
          <SklearnFlowchart
            history={history}
            onSelectTarget={onJumpToTarget}
          />
        </div>

        {/* Right Zone: Active Question or Algorithm Recommendation Deck (5/12) */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
          {current.type === 'node' && (() => {
            const node = DECISION_NODES[current.target];
            if (!node) return null;
            return (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <span className="text-sky-700 font-semibold tabular-nums">
                      步驟 {history.length}
                    </span>
                    {node.threshold && (
                      <>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-slate-600">
                          關鍵門檻 {node.threshold}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
                    {node.question}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mt-3">
                    {node.hint}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      onPushStep({
                        type: node.yes.type,
                        target: node.yes.target,
                        label: node.yes.label,
                      })
                    }
                    className="w-full group p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 hover:border-emerald-400 transition-all text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-emerald-800 font-semibold text-base">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{node.yes.label}</span>
                      </div>
                      <p className="text-xs text-emerald-700/80 mt-1 pl-6">
                        沿著「是」的決策分支前進
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-emerald-600 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onPushStep({
                        type: node.no.type,
                        target: node.no.target,
                        label: node.no.label,
                      })
                    }
                    className="w-full group p-4 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-50 hover:border-rose-400 transition-all text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-rose-800 font-semibold text-base">
                        <X className="w-4 h-4 shrink-0" />
                        <span>{node.no.label}</span>
                      </div>
                      <p className="text-xs text-rose-700/80 mt-1 pl-6">
                        沿著「否」的決策分支前進
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-rose-600 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>

                {/* Quick Jump Shortcuts for beginners */}
                <div className="pt-5 border-t border-slate-100">
                  <div className="text-xs font-medium text-slate-500 mb-2.5">
                    或直接從四大任務入口開始
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToTarget('node', 'clf_100k', '分類任務')}
                      className="px-3 py-2 text-xs font-medium text-sky-800 bg-sky-50/70 hover:bg-sky-100/70 border border-sky-200/80 rounded-lg text-left transition-colors cursor-pointer"
                    >
                      分類 Classification
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToTarget('node', 'reg_100k', '迴歸任務')}
                      className="px-3 py-2 text-xs font-medium text-amber-800 bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/80 rounded-lg text-left transition-colors cursor-pointer"
                    >
                      迴歸 Regression
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToTarget('node', 'clust_k_known', '分群任務')}
                      className="px-3 py-2 text-xs font-medium text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/80 rounded-lg text-left transition-colors cursor-pointer"
                    >
                      分群 Clustering
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToTarget('algo', 'pca', '降維任務')}
                      className="px-3 py-2 text-xs font-medium text-violet-800 bg-violet-50/70 hover:bg-violet-100/70 border border-violet-200/80 rounded-lg text-left transition-colors cursor-pointer"
                    >
                      降維 Dimensionality
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {current.type === 'algo' && ALGORITHMS[current.target] && (
            <AlgorithmDetail
              algo={ALGORITHMS[current.target]}
              isRecommendation
              onFallback={handleFallback}
              onOpenPlayground={onOpenPlayground}
              onOpenKaggleDatasets={onOpenKaggleDatasets}
            />
          )}

          {current.type === 'advice' && (() => {
            const adv = ADVICE_ENDPOINTS[current.target];
            if (!adv) return null;
            return (
              <div className="space-y-5">
                <div>
                  <div className="text-xs font-medium text-amber-700 mb-2">
                    特殊邊界情境 · {adv.subtitle}
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 text-balance">
                    {adv.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2.5">
                    {adv.desc}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    實務建議的下一步策略
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
                    {adv.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-slate-400 mt-0.5 tabular-nums">
                          0{i + 1}.
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    <span>重新測試其他資料條件</span>
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
