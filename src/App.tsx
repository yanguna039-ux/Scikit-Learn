import React, { useState } from 'react';
import {
  ALGORITHMS,
  ADVICE_ENDPOINTS,
  DECISION_NODES,
  PlaygroundMode,
  StepTarget,
} from './data/sklearnData';
import { WizardStep } from './components/SklearnFlowchart';
import { WizardView } from './components/WizardView';
import { ExplorerView } from './components/ExplorerView';
import { PlaygroundView } from './components/PlaygroundView';
import { QuizView } from './components/QuizView';
import { KaggleDatasetsView } from './components/KaggleDatasetsView';

type TabId = 'wizard' | 'explorer' | 'playground' | 'quiz' | 'datasets';

/**
 * Computes the canonical shortest path from 'start' to any target node/algorithm/advice
 * so clicking directly on the interactive SVG flowchart builds a clean, accurate breadcrumb trail.
 */
function buildPathToTarget(
  targetType: 'node' | 'algo' | 'advice',
  targetId: string
): WizardStep[] {
  const startStep: WizardStep = {
    type: 'node',
    target: 'start',
    label: '開始 (樣本 > 50)',
  };

  if (targetId === 'start') return [startStep];

  interface QueueItem {
    type: 'node' | 'algo' | 'advice';
    id: string;
    path: WizardStep[];
  }

  const queue: QueueItem[] = [{ type: 'node', id: 'start', path: [startStep] }];
  const visited = new Set<string>(['node:start']);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const neighbors: { next: StepTarget; breadcrumbLabel: string }[] = [];

    if (curr.type === 'node') {
      const node = DECISION_NODES[curr.id];
      if (node) {
        neighbors.push({ next: node.yes, breadcrumbLabel: node.yes.label });
        neighbors.push({ next: node.no, breadcrumbLabel: node.no.label });
      }
    } else if (curr.type === 'algo') {
      const algo = ALGORITHMS[curr.id];
      if (algo?.fallback) {
        neighbors.push({
          next: algo.fallback,
          breadcrumbLabel: '效果不好 → 備案',
        });
      }
    }

    for (const { next, breadcrumbLabel } of neighbors) {
      const key = `${next.type}:${next.target}`;
      if (visited.has(key)) continue;
      visited.add(key);

      const nextPath: WizardStep[] = [
        ...curr.path,
        { type: next.type, target: next.target, label: breadcrumbLabel },
      ];

      if (next.type === targetType && next.target === targetId) {
        return nextPath;
      }
      queue.push({ type: next.type, id: next.target, path: nextPath });
    }
  }

  // Fallback direct jump if unreachable
  const fallbackLabel =
    targetType === 'algo'
      ? ALGORITHMS[targetId]?.shortName ?? targetId
      : targetType === 'advice'
      ? ADVICE_ENDPOINTS[targetId]?.shortLabel ?? targetId
      : DECISION_NODES[targetId]?.shortLabel ?? targetId;

  return [startStep, { type: targetType, target: targetId, label: fallbackLabel }];
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'wizard', label: '互動導航' },
  { id: 'explorer', label: '演算法圖鑑' },
  { id: 'playground', label: '參數實驗室' },
  { id: 'quiz', label: '情境測驗' },
  { id: 'datasets', label: 'Kaggle 資料集' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('wizard');
  const [wizardHistory, setWizardHistory] = useState<WizardStep[]>([
    { type: 'node', target: 'start', label: '開始 (樣本 > 50)' },
  ]);
  const [explorerFocusAlgoId, setExplorerFocusAlgoId] = useState<string | null>(
    null
  );
  const [kaggleFocusAlgoId, setKaggleFocusAlgoId] = useState<string | null>(
    null
  );
  const [playgroundMode, setPlaygroundMode] = useState<PlaygroundMode>('knn');

  const handlePushWizardStep = (step: WizardStep) => {
    setWizardHistory((prev) => [...prev, step]);
  };

  const handleJumpWizardHistory = (index: number) => {
    setWizardHistory((prev) => prev.slice(0, index + 1));
  };

  const handleJumpToMapTarget = (
    type: 'node' | 'algo' | 'advice',
    target: string
  ) => {
    setWizardHistory(buildPathToTarget(type, target));
    setActiveTab('wizard');
  };

  const handleResetWizard = () => {
    setWizardHistory([
      { type: 'node', target: 'start', label: '開始 (樣本 > 50)' },
    ]);
    setActiveTab('wizard');
  };

  const handleInspectAlgorithm = (algoId: string) => {
    setExplorerFocusAlgoId(algoId);
    setActiveTab('explorer');
  };

  const handleOpenPlayground = (mode: PlaygroundMode) => {
    setPlaygroundMode(mode);
    setActiveTab('playground');
  };

  const handleOpenKaggleDatasets = (algoId: string) => {
    setKaggleFocusAlgoId(algoId);
    setActiveTab('datasets');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('wizard')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Scikit-Learn Map
          </button>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav
            aria-label="主導覽選單"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-slate-900'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-slate-900" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetWizard}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              快速查找模型
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        {activeTab === 'wizard' && (
          <WizardView
            history={wizardHistory}
            onPushStep={handlePushWizardStep}
            onJumpHistory={handleJumpWizardHistory}
            onJumpToTarget={(type, target) =>
              handleJumpToMapTarget(type, target)
            }
            onReset={handleResetWizard}
            onOpenPlayground={handleOpenPlayground}
            onOpenKaggleDatasets={handleOpenKaggleDatasets}
          />
        )}

        {activeTab === 'explorer' && (
          <ExplorerView
            initialAlgoId={explorerFocusAlgoId}
            onClearInitialAlgo={() => setExplorerFocusAlgoId(null)}
            onNavigateWizardTarget={(target) =>
              handleJumpToMapTarget(target.type, target.target)
            }
            onOpenPlayground={handleOpenPlayground}
            onOpenKaggleDatasets={handleOpenKaggleDatasets}
          />
        )}

        {activeTab === 'playground' && (
          <PlaygroundView
            initialMode={playgroundMode}
            onInspectAlgorithm={handleInspectAlgorithm}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            onInspectAlgorithm={handleInspectAlgorithm}
            onGoWizard={() => setActiveTab('wizard')}
          />
        )}

        {activeTab === 'datasets' && (
          <KaggleDatasetsView
            initialAlgoId={kaggleFocusAlgoId}
            onClearInitialAlgo={() => setKaggleFocusAlgoId(null)}
            onInspectAlgorithm={handleInspectAlgorithm}
            onOpenPlayground={handleOpenPlayground}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Scikit-Learn Algorithm Cheat-Sheet 互動學習網 · 涵蓋分類、迴歸、分群與降維四大機器學習任務
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('explorer')}
            className="text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            瀏覽完整 17 組演算法程式碼範本
          </button>
        </div>
      </footer>
    </div>
  );
}
