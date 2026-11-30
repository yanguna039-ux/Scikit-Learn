import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, Sliders, X } from 'lucide-react';
import {
  ALGORITHMS,
  Algorithm,
  CATEGORY_META,
  CategoryId,
  PlaygroundMode,
  StepTarget,
} from '../data/sklearnData';
import { AlgorithmDetail } from './AlgorithmDetail';

interface ExplorerViewProps {
  initialAlgoId?: string | null;
  onClearInitialAlgo?: () => void;
  onNavigateWizardTarget: (target: StepTarget) => void;
  onOpenPlayground: (mode: PlaygroundMode) => void;
  onOpenKaggleDatasets: (algoId: string) => void;
}

const FILTER_OPTIONS: { id: 'all' | CategoryId; label: string }[] = [
  { id: 'all', label: '全部演算法' },
  { id: 'classification', label: '分類 Classification' },
  { id: 'regression', label: '迴歸 Regression' },
  { id: 'clustering', label: '分群 Clustering' },
  { id: 'dimensionality', label: '降維 Dimensionality' },
];

export const ExplorerView: React.FC<ExplorerViewProps> = ({
  initialAlgoId,
  onClearInitialAlgo,
  onNavigateWizardTarget,
  onOpenPlayground,
  onOpenKaggleDatasets,
}) => {
  const [filter, setFilter] = useState<'all' | CategoryId>('all');
  const [query, setQuery] = useState('');
  const [selectedAlgoId, setSelectedAlgoId] = useState<string | null>(
    initialAlgoId ?? null
  );

  React.useEffect(() => {
    if (initialAlgoId) {
      setSelectedAlgoId(initialAlgoId);
    }
  }, [initialAlgoId]);

  const closeDetail = () => {
    setSelectedAlgoId(null);
    onClearInitialAlgo?.();
  };

  const allAlgorithms = useMemo(() => Object.values(ALGORITHMS), []);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allAlgorithms.filter((algo) => {
      const matchCategory = filter === 'all' || algo.category === filter;
      if (!matchCategory) return false;
      if (!q) return true;
      const haystack = [
        algo.name,
        algo.tagline,
        algo.summary,
        algo.sampleRange,
        ...algo.whenToUse,
        ...algo.params.map((p) => `${p.name} ${p.desc}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allAlgorithms, filter, query]);

  const selectedAlgo: Algorithm | null = selectedAlgoId
    ? ALGORITHMS[selectedAlgoId] ?? null
    : null;

  const handleFallbackInModal = (target: StepTarget) => {
    if (target.type === 'algo' && ALGORITHMS[target.target]) {
      setSelectedAlgoId(target.target);
    } else {
      closeDetail();
      onNavigateWizardTarget(target);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            四大任務演算法全景圖鑑
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            共收錄{' '}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {allAlgorithms.length}
            </span>{' '}
            組官方地圖核心估計器，點擊卡片檢視適用條件、超參數與實戰 Python Pipeline。
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋演算法或關鍵字（如文字、PCA、100K）"
            aria-label="搜尋演算法"
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清除搜尋"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Segmented Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div
          className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg"
          role="tablist"
          aria-label="演算法類別篩選"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.id)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 tabular-nums">
          顯示 {filteredList.length} / {allAlgorithms.length} 項
        </span>
      </div>

      {/* Algorithm Cards Grid */}
      {filteredList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-slate-700 font-medium">
            找不到符合「{query}」的演算法
          </p>
          <p className="text-sm text-slate-500 mt-1">
            請嘗試改用其他關鍵字，或切換回「全部演算法」瀏覽。
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            重設篩選條件
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((algo) => {
            const meta = CATEGORY_META[algo.category];
            return (
              <article
                key={algo.id}
                onClick={() => setSelectedAlgoId(algo.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedAlgoId(algo.id);
                  }
                }}
                tabIndex={0}
                role="button"
                className="group bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-5 flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
              >
                <div>
                  {/* Quiet unboxed metadata line — no pill sandwich */}
                  <div className="flex items-center gap-2 text-xs font-medium mb-2.5">
                    <span className={meta.textColor}>{meta.shortLabel}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500 font-mono truncate">
                      {algo.sampleRange}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {algo.name}
                  </h2>
                  <p className="text-xs font-medium text-slate-600 mt-1">
                    {algo.tagline}
                  </p>
                  <p className="text-sm text-slate-500 leading-relaxed mt-3 line-clamp-3">
                    {algo.summary}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-500">
                    {algo.playgroundMode ? (
                      <span className="inline-flex items-center gap-1 text-sky-700">
                        <Sliders className="w-3.5 h-3.5" />
                        支援互動實驗
                      </span>
                    ) : (
                      <span>{meta.learningType}</span>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-700 group-hover:text-slate-900">
                    檢視詳解與程式碼
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Accessible Detail Modal */}
      {selectedAlgo && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={closeDetail}
          role="dialog"
          aria-modal="true"
          aria-label={selectedAlgo.name}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeDetail}
              aria-label="關閉視窗"
              className="absolute top-4 right-4 w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <AlgorithmDetail
              algo={selectedAlgo}
              onFallback={handleFallbackInModal}
              onOpenPlayground={(mode) => {
                closeDetail();
                onOpenPlayground(mode);
              }}
              onOpenKaggleDatasets={(algoId) => {
                closeDetail();
                onOpenKaggleDatasets(algoId);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
