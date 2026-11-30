import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Search,
  Sliders,
  X,
} from 'lucide-react';
import {
  ALGORITHMS,
  Algorithm,
  CATEGORY_META,
  CategoryId,
  PlaygroundMode,
} from '../data/sklearnData';
import {
  KAGGLE_MVP_DATASETS,
  KaggleMvpDataset,
} from '../data/kaggleDatasets';

interface KaggleDatasetsViewProps {
  initialAlgoId?: string | null;
  onClearInitialAlgo?: () => void;
  onInspectAlgorithm: (algoId: string) => void;
  onOpenPlayground: (mode: PlaygroundMode) => void;
}

const CATEGORY_FILTERS: { id: 'all' | CategoryId; label: string }[] = [
  { id: 'all', label: '全部演算法 (17)' },
  { id: 'classification', label: '分類 Classification' },
  { id: 'regression', label: '迴歸 Regression' },
  { id: 'clustering', label: '分群 Clustering' },
  { id: 'dimensionality', label: '降維 Dimensionality' },
];

export const KaggleDatasetsView: React.FC<KaggleDatasetsViewProps> = ({
  initialAlgoId,
  onClearInitialAlgo,
  onInspectAlgorithm,
  onOpenPlayground,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryId>('all');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'focused' | 'all'>('focused');
  const [selectedAlgoId, setSelectedAlgoId] = useState<string>(
    initialAlgoId && ALGORITHMS[initialAlgoId] ? initialAlgoId : 'linear_svc'
  );

  useEffect(() => {
    if (initialAlgoId && ALGORITHMS[initialAlgoId]) {
      setSelectedAlgoId(initialAlgoId);
      setCategoryFilter('all');
      setQuery('');
      setViewMode('focused');
      onClearInitialAlgo?.();
    }
  }, [initialAlgoId, onClearInitialAlgo]);

  const allAlgorithms = useMemo(() => Object.values(ALGORITHMS), []);

  const filteredAlgos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allAlgorithms.filter((algo) => {
      const matchCat =
        categoryFilter === 'all' || algo.category === categoryFilter;
      if (!matchCat) return false;
      if (!q) return true;
      const datasets = KAGGLE_MVP_DATASETS[algo.id] ?? [];
      const haystack = [
        algo.name,
        algo.tagline,
        algo.sampleRange,
        ...datasets.flatMap((d) => [
          d.title,
          d.kaggleSlug,
          d.sizeMeta,
          d.scenario,
          d.whyChoose,
          d.mvpGoal,
        ]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allAlgorithms, categoryFilter, query]);

  // Keep selectedAlgoId valid when filters narrow down the list
  const activeAlgo: Algorithm | null = useMemo(() => {
    if (filteredAlgos.length === 0) return null;
    const found = filteredAlgos.find((a) => a.id === selectedAlgoId);
    return found ?? filteredAlgos[0];
  }, [filteredAlgos, selectedAlgoId]);

  const totalDatasetCount = useMemo(
    () =>
      filteredAlgos.reduce(
        (sum, algo) => sum + (KAGGLE_MVP_DATASETS[algo.id]?.length ?? 0),
        0
      ),
    [filteredAlgos]
  );

  return (
    <div className="space-y-6">
      {/* Page Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            各演算法 Kaggle 實戰 MVP 資料集
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            為地圖上全部 17 種演算法各精選 3 個經典 Kaggle 資料集，直接說明「實戰情境」與「為什麼選這個做 MVP」，幫你秒懂演算法適用場景並立即動手練。
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋資料集、情境或演算法（如盜刷、房價）"
            aria-label="搜尋 Kaggle 資料集"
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

      {/* Category Filter + View Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div
          className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg"
          role="tablist"
          aria-label="依任務類別篩選"
        >
          {CATEGORY_FILTERS.map((opt) => {
            const active = categoryFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(opt.id)}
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

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-500 tabular-nums">
            共 {filteredAlgos.length} 種演算法 · {totalDatasetCount} 組 MVP 資料集
          </span>
          <div className="inline-flex gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('focused')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'focused'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              精選切換
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              全部展開
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredAlgos.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-slate-700 font-medium">
            找不到符合「{query}」的演算法或 Kaggle 資料集
          </p>
          <p className="text-sm text-slate-500 mt-1">
            試著改用其他領域關鍵字（如醫療、文字、經緯度、房價）或重設篩選條件。
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategoryFilter('all');
            }}
            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            重設篩選條件
          </button>
        </div>
      ) : viewMode === 'focused' && activeAlgo ? (
        /* Two-Zone Focused Workspace: Left Algorithm Selector + Right 3-Dataset MVP Deck */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Zone: Algorithm Selector List */}
          <aside
            aria-label="選擇演算法"
            className="xl:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
              <div className="text-xs font-semibold text-slate-700">
                選擇演算法檢視 3 個 Kaggle MVP
              </div>
            </div>
            <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
              {filteredAlgos.map((algo) => {
                const meta = CATEGORY_META[algo.category];
                const isSelected = activeAlgo.id === algo.id;
                return (
                  <button
                    key={algo.id}
                    type="button"
                    onClick={() => setSelectedAlgoId(algo.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-white hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span
                        className={
                          isSelected
                            ? 'text-sky-300 font-medium'
                            : `${meta.textColor} font-medium`
                        }
                      >
                        {meta.shortLabel}
                      </span>
                      <span
                        className={`font-mono text-[11px] truncate ${
                          isSelected ? 'text-slate-300' : 'text-slate-400'
                        }`}
                      >
                        {algo.sampleRange}
                      </span>
                    </div>
                    <div className="font-semibold text-sm leading-snug">
                      {algo.name}
                    </div>
                    <div
                      className={`text-xs mt-0.5 line-clamp-1 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {algo.tagline}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Zone: Selected Algorithm + 3 Curated Kaggle MVP Datasets */}
          <section className="xl:col-span-8 space-y-5">
            <AlgorithmKaggleBlock
              algo={activeAlgo}
              datasets={KAGGLE_MVP_DATASETS[activeAlgo.id] ?? []}
              onInspectAlgorithm={onInspectAlgorithm}
              onOpenPlayground={onOpenPlayground}
            />
          </section>
        </div>
      ) : (
        /* Full Expanded Overview Mode */
        <div className="space-y-8">
          {filteredAlgos.map((algo) => (
            <AlgorithmKaggleBlock
              key={algo.id}
              algo={algo}
              datasets={KAGGLE_MVP_DATASETS[algo.id] ?? []}
              onInspectAlgorithm={onInspectAlgorithm}
              onOpenPlayground={onOpenPlayground}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface AlgorithmKaggleBlockProps {
  algo: Algorithm;
  datasets: KaggleMvpDataset[];
  onInspectAlgorithm: (algoId: string) => void;
  onOpenPlayground: (mode: PlaygroundMode) => void;
}

const AlgorithmKaggleBlock: React.FC<AlgorithmKaggleBlockProps> = ({
  algo,
  datasets,
  onInspectAlgorithm,
  onOpenPlayground,
}) => {
  const meta = CATEGORY_META[algo.category];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
      {/* Algorithm Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium mb-1.5">
            <span className={meta.textColor}>{meta.label}</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-500 font-mono tabular-nums">
              {algo.sampleRange}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {algo.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{algo.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {algo.playgroundMode && (
            <button
              type="button"
              onClick={() => onOpenPlayground(algo.playgroundMode!)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>參數實驗室</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onInspectAlgorithm(algo.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>檢視 Pipeline 程式碼</span>
          </button>
        </div>
      </div>

      {/* 3 Curated Kaggle MVP Datasets separated by clean hairline dividers */}
      <div className="divide-y divide-slate-200">
        {datasets.map((ds, idx) => (
          <article key={`${algo.id}-${idx}`} className="py-5 first:pt-5 last:pb-0">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    MVP 0{idx + 1}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-sky-700">{ds.difficulty}</span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{ds.sizeMeta}</span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  {ds.title}
                </h3>
                <div className="text-xs font-mono text-slate-400 mt-0.5">
                  kaggle.com/{ds.kaggleSlug.startsWith('c/') ? ds.kaggleSlug : `datasets/${ds.kaggleSlug}`}
                </div>
              </div>

              <a
                href={ds.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
              >
                <span>開啟 Kaggle 資料集</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <div className="text-xs font-semibold text-slate-900 mb-1">
                  情境是什麼
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {ds.scenario}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900 mb-1">
                  為什麼選這個（快速理解）
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {ds.whyChoose}
                </p>
              </div>
            </div>

            <div className="mt-3.5 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2.5">
              <span className="font-semibold text-slate-800">動手練 MVP 焦點：</span>
              {ds.mvpGoal}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
