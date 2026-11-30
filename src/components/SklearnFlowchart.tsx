import React from 'react';
import {
  ALGORITHMS,
  ADVICE_ENDPOINTS,
  CATEGORY_META,
  DECISION_NODES,
} from '../data/sklearnData';

export interface WizardStep {
  type: 'node' | 'algo' | 'advice';
  target: string;
  label: string;
}

interface SklearnFlowchartProps {
  history: WizardStep[];
  onSelectTarget: (type: 'node' | 'algo' | 'advice', target: string, label: string) => void;
}

interface NodePos {
  id: string;
  type: 'node' | 'algo' | 'advice';
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sublabel?: string;
  category?: 'classification' | 'regression' | 'clustering' | 'dimensionality';
}

interface EdgeDef {
  from: string;
  to: string;
  points: [number, number][];
  dashed?: boolean;
  label?: string;
  labelPos?: [number, number];
}

const NODE_POSITIONS: NodePos[] = [
  // Top Entry Spine
  { id: 'start', type: 'node', x: 116, y: 44, w: 116, h: 38, label: '樣本 > 50？' },
  { id: 'more_data', type: 'advice', x: 116, y: 126, w: 116, h: 38, label: '蒐集更多資料' },
  { id: 'category', type: 'node', x: 316, y: 44, w: 116, h: 38, label: '預測類別？' },
  { id: 'labeled', type: 'node', x: 508, y: 44, w: 112, h: 38, label: '有標籤？' },
  { id: 'quantity', type: 'node', x: 316, y: 126, w: 116, h: 38, label: '預測數值？' },
  { id: 'dim_red', type: 'node', x: 508, y: 126, w: 116, h: 38, label: '降維視覺化？' },
  { id: 'predicting_structure', type: 'advice', x: 756, y: 126, w: 118, h: 38, label: '預測複雜結構' },

  // Zone 1: Classification (x: 12..418, y: 198..434)
  { id: 'clf_100k', type: 'node', x: 84, y: 252, w: 108, h: 36, label: '< 100K 筆？', category: 'classification' },
  { id: 'linear_svc', type: 'algo', x: 218, y: 252, w: 108, h: 36, label: 'Linear SVC', category: 'classification' },
  { id: 'sgd_clf', type: 'algo', x: 84, y: 332, w: 108, h: 36, label: 'SGD Classifier', category: 'classification' },
  { id: 'kernel_approx', type: 'algo', x: 84, y: 400, w: 108, h: 36, label: 'Kernel Approx', category: 'classification' },
  { id: 'clf_text', type: 'node', x: 218, y: 326, w: 108, h: 36, label: '文字資料？', category: 'classification' },
  { id: 'naive_bayes', type: 'algo', x: 350, y: 326, w: 108, h: 36, label: 'Naive Bayes', category: 'classification' },
  { id: 'knn_clf', type: 'algo', x: 218, y: 400, w: 108, h: 36, label: 'KNeighbors', category: 'classification' },
  { id: 'svc_ensemble', type: 'algo', x: 350, y: 400, w: 108, h: 36, label: 'SVC / Ensemble', category: 'classification' },

  // Zone 2: Clustering (x: 442..848, y: 198..434)
  { id: 'clust_k_known', type: 'node', x: 644, y: 248, w: 112, h: 36, label: '已知群數 K？', category: 'clustering' },
  { id: 'clust_10k_known', type: 'node', x: 512, y: 324, w: 108, h: 36, label: '< 10K 筆？', category: 'clustering' },
  { id: 'clust_10k_unknown', type: 'node', x: 774, y: 248, w: 108, h: 36, label: '< 10K 筆？', category: 'clustering' },
  { id: 'kmeans', type: 'algo', x: 512, y: 400, w: 108, h: 36, label: 'K-Means', category: 'clustering' },
  { id: 'minibatch_kmeans', type: 'algo', x: 644, y: 324, w: 112, h: 36, label: 'MiniBatch KM', category: 'clustering' },
  { id: 'spectral_gmm', type: 'algo', x: 644, y: 400, w: 112, h: 36, label: 'Spectral / GMM', category: 'clustering' },
  { id: 'meanshift_vbgmm', type: 'algo', x: 774, y: 324, w: 112, h: 36, label: 'MeanShift', category: 'clustering' },
  { id: 'tough_luck', type: 'advice', x: 774, y: 400, w: 112, h: 36, label: 'Tough Luck', category: 'clustering' },

  // Zone 3: Regression (x: 12..418, y: 454..680)
  { id: 'reg_100k', type: 'node', x: 84, y: 520, w: 108, h: 36, label: '< 100K 筆？', category: 'regression' },
  { id: 'sgd_reg', type: 'algo', x: 84, y: 620, w: 108, h: 36, label: 'SGD Regressor', category: 'regression' },
  { id: 'reg_few_features', type: 'node', x: 218, y: 520, w: 108, h: 36, label: '少數關鍵特徵？', category: 'regression' },
  { id: 'lasso_elastic', type: 'algo', x: 350, y: 520, w: 110, h: 36, label: 'Lasso / Elastic', category: 'regression' },
  { id: 'ridge_svr_linear', type: 'algo', x: 218, y: 620, w: 108, h: 36, label: 'Ridge / SVR Lin', category: 'regression' },
  { id: 'svr_rbf_ensemble', type: 'algo', x: 350, y: 620, w: 110, h: 36, label: 'SVR / Ensemble', category: 'regression' },

  // Zone 4: Dimensionality Reduction (x: 442..848, y: 454..680)
  { id: 'pca', type: 'algo', x: 516, y: 520, w: 116, h: 36, label: 'Randomized PCA', category: 'dimensionality' },
  { id: 'dim_10k', type: 'node', x: 656, y: 520, w: 108, h: 36, label: '< 10K 筆？', category: 'dimensionality' },
  { id: 'isomap_spectral', type: 'algo', x: 656, y: 620, w: 114, h: 36, label: 'Isomap / Spectral', category: 'dimensionality' },
  { id: 'lle', type: 'algo', x: 786, y: 620, w: 96, h: 36, label: 'LLE', category: 'dimensionality' },
];

const EDGES: EdgeDef[] = [
  // Top entry spine
  { from: 'start', to: 'category', points: [[174, 44], [258, 44]], label: '是', labelPos: [216, 36] },
  { from: 'start', to: 'more_data', points: [[116, 63], [116, 107]], label: '否', labelPos: [104, 86] },
  { from: 'category', to: 'labeled', points: [[374, 44], [452, 44]], label: '是', labelPos: [413, 36] },
  { from: 'category', to: 'quantity', points: [[316, 63], [316, 107]], label: '否', labelPos: [304, 86] },
  { from: 'quantity', to: 'dim_red', points: [[374, 126], [450, 126]], label: '否', labelPos: [412, 118] },
  { from: 'dim_red', to: 'predicting_structure', points: [[566, 126], [697, 126]], label: '否', labelPos: [622, 118] },

  // Entry -> 4 Task Zones
  {
    from: 'labeled',
    to: 'clf_100k',
    points: [[508, 63], [508, 86], [218, 86], [218, 182], [84, 182], [84, 234]],
    label: '有標籤',
    labelPos: [218, 173],
  },
  {
    from: 'labeled',
    to: 'clust_k_known',
    points: [[564, 44], [644, 44], [644, 230]],
    label: '無標籤',
    labelPos: [644, 173],
  },
  {
    from: 'quantity',
    to: 'reg_100k',
    points: [[316, 145], [316, 176], [426, 176], [426, 444], [84, 444], [84, 502]],
    label: '是',
    labelPos: [372, 168],
  },
  {
    from: 'dim_red',
    to: 'pca',
    points: [[508, 145], [508, 182], [434, 182], [434, 520], [458, 520]],
    label: '是',
    labelPos: [478, 173],
  },

  // Zone 1: Classification
  { from: 'clf_100k', to: 'linear_svc', points: [[138, 252], [164, 252]], label: '是', labelPos: [151, 244] },
  { from: 'clf_100k', to: 'sgd_clf', points: [[84, 270], [84, 314]], label: '否', labelPos: [72, 293] },
  { from: 'sgd_clf', to: 'kernel_approx', points: [[84, 350], [84, 382]], dashed: true },
  { from: 'linear_svc', to: 'clf_text', points: [[218, 270], [218, 308]], dashed: true },
  { from: 'clf_text', to: 'naive_bayes', points: [[272, 326], [296, 326]], label: '是', labelPos: [284, 318] },
  { from: 'clf_text', to: 'knn_clf', points: [[218, 344], [218, 382]], label: '否', labelPos: [206, 364] },
  { from: 'knn_clf', to: 'svc_ensemble', points: [[272, 400], [296, 400]], dashed: true },

  // Zone 2: Clustering
  { from: 'clust_k_known', to: 'clust_10k_known', points: [[588, 248], [512, 248], [512, 306]], label: '是', labelPos: [548, 240] },
  { from: 'clust_k_known', to: 'clust_10k_unknown', points: [[700, 248], [720, 248]], label: '否', labelPos: [710, 240] },
  { from: 'clust_10k_known', to: 'kmeans', points: [[512, 342], [512, 382]], label: '是', labelPos: [500, 363] },
  { from: 'clust_10k_known', to: 'minibatch_kmeans', points: [[566, 324], [588, 324]], label: '否', labelPos: [577, 316] },
  { from: 'kmeans', to: 'spectral_gmm', points: [[566, 400], [588, 400]], dashed: true },
  { from: 'clust_10k_unknown', to: 'meanshift_vbgmm', points: [[774, 266], [774, 306]], label: '是', labelPos: [762, 287] },
  { from: 'clust_10k_unknown', to: 'tough_luck', points: [[828, 248], [840, 248], [840, 400], [830, 400]], label: '否', labelPos: [834, 364] },

  // Zone 3: Regression
  { from: 'reg_100k', to: 'reg_few_features', points: [[138, 520], [164, 520]], label: '是', labelPos: [151, 512] },
  { from: 'reg_100k', to: 'sgd_reg', points: [[84, 538], [84, 602]], label: '否', labelPos: [72, 570] },
  { from: 'reg_few_features', to: 'lasso_elastic', points: [[272, 520], [295, 520]], label: '是', labelPos: [283, 512] },
  { from: 'reg_few_features', to: 'ridge_svr_linear', points: [[218, 538], [218, 602]], label: '否', labelPos: [206, 570] },
  { from: 'ridge_svr_linear', to: 'svr_rbf_ensemble', points: [[272, 620], [295, 620]], dashed: true },

  // Zone 4: Dimensionality Reduction
  { from: 'pca', to: 'dim_10k', points: [[574, 520], [602, 520]], dashed: true },
  { from: 'dim_10k', to: 'isomap_spectral', points: [[656, 538], [656, 602]], label: '是', labelPos: [644, 570] },
  { from: 'isomap_spectral', to: 'lle', points: [[713, 620], [738, 620]], dashed: true },
  {
    from: 'dim_10k',
    to: 'kernel_approx',
    points: [[710, 520], [786, 520], [786, 476], [430, 476], [430, 439], [84, 439], [84, 418]],
    label: '否 (≥10K)',
    labelPos: [754, 512],
  },
];

function buildPolyline(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

export const SklearnFlowchart: React.FC<SklearnFlowchartProps> = ({
  history,
  onSelectTarget,
}) => {
  const visitedSet = new Set(history.map((h) => h.target));
  const activeTarget = history[history.length - 1]?.target;

  const activeEdgePairs = new Set<string>();
  for (let i = 0; i < history.length - 1; i++) {
    activeEdgePairs.add(`${history[i].target}->${history[i + 1].target}`);
  }

  const handleNodeClick = (node: NodePos) => {
    let label = node.label;
    if (node.type === 'node' && DECISION_NODES[node.id]) {
      label = DECISION_NODES[node.id].shortLabel;
    } else if (node.type === 'algo' && ALGORITHMS[node.id]) {
      label = ALGORITHMS[node.id].shortName;
    } else if (node.type === 'advice' && ADVICE_ENDPOINTS[node.id]) {
      label = ADVICE_ENDPOINTS[node.id].shortLabel;
    }
    onSelectTarget(node.type, node.id, label);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Scikit-Learn 全景決策流程圖
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            點擊圖上任意節點可直接跳轉，虛線代表「效果不理想 (Not working?)」的進階備案
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-4 h-0.5 bg-slate-400 inline-block" />
            決策分支
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-4 h-0.5 border-t border-dashed border-orange-500 inline-block" />
            效果不好備案
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 860 692"
          className="w-full h-auto min-w-[660px] select-none"
          role="img"
          aria-label="Scikit-Learn 互動演算法選擇地圖"
        >
          <defs>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#94A3B8" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0F172A" />
            </marker>
            <marker
              id="arrow-fallback"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#EA580C" />
            </marker>
          </defs>

          {/* Subtle Background Task Regions */}
          <g>
            {/* Classification */}
            <rect
              x="12"
              y="196"
              width="406"
              height="236"
              rx="10"
              fill="#F0F9FF"
              fillOpacity="0.65"
              stroke="#BAE6FD"
              strokeWidth="1"
            />
            <text x="24" y="216" fontSize="11" fontWeight="600" fill="#0369A1">
              分類 Classification · 監督式
            </text>

            {/* Clustering */}
            <rect
              x="442"
              y="196"
              width="406"
              height="236"
              rx="10"
              fill="#ECFDF5"
              fillOpacity="0.65"
              stroke="#A7F3D0"
              strokeWidth="1"
            />
            <text x="454" y="216" fontSize="11" fontWeight="600" fill="#047857">
              分群 Clustering · 非監督式
            </text>

            {/* Regression */}
            <rect
              x="12"
              y="456"
              width="406"
              height="224"
              rx="10"
              fill="#FFFBEB"
              fillOpacity="0.7"
              stroke="#FDE68A"
              strokeWidth="1"
            />
            <text x="24" y="476" fontSize="11" fontWeight="600" fill="#B45309">
              迴歸 Regression · 監督式
            </text>

            {/* Dimensionality Reduction */}
            <rect
              x="442"
              y="456"
              width="406"
              height="224"
              rx="10"
              fill="#F5F3FF"
              fillOpacity="0.7"
              stroke="#DDD6FE"
              strokeWidth="1"
            />
            <text x="454" y="476" fontSize="11" fontWeight="600" fill="#6D28D9">
              降維 Dimensionality Reduction · 非監督式
            </text>
          </g>

          {/* Edges */}
          <g>
            {EDGES.map((edge, idx) => {
              const isTraversed = activeEdgePairs.has(`${edge.from}->${edge.to}`);
              const strokeColor = isTraversed
                ? '#0F172A'
                : edge.dashed
                ? '#F97316'
                : '#CBD5E1';
              const marker = isTraversed
                ? 'url(#arrow-active)'
                : edge.dashed
                ? 'url(#arrow-fallback)'
                : 'url(#arrow-muted)';

              return (
                <g key={idx}>
                  <polyline
                    points={buildPolyline(edge.points)}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isTraversed ? 2.4 : 1.35}
                    strokeDasharray={edge.dashed ? '4 3' : undefined}
                    strokeLinejoin="round"
                    markerEnd={marker}
                    className="transition-colors duration-200"
                  />
                  {edge.label && edge.labelPos && (
                    <text
                      x={edge.labelPos[0]}
                      y={edge.labelPos[1]}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={isTraversed ? '600' : '500'}
                      fill={isTraversed ? '#0F172A' : '#64748B'}
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {NODE_POSITIONS.map((node) => {
              const isActive = activeTarget === node.id;
              const isVisited = visitedSet.has(node.id);
              const catMeta = node.category ? CATEGORY_META[node.category] : null;

              let fill = '#FFFFFF';
              let stroke = '#CBD5E1';
              let textFill = '#334155';

              if (node.type === 'algo') {
                fill = '#FFFFFF';
                stroke = catMeta ? catMeta.accentHex : '#0284C7';
                textFill = '#0F172A';
              } else if (node.type === 'advice') {
                fill = '#F8FAFC';
                stroke = '#94A3B8';
                textFill = '#475569';
              }

              if (isVisited && !isActive) {
                fill = '#F1F5F9';
                stroke = '#0F172A';
                textFill = '#0F172A';
              }

              if (isActive) {
                fill = node.type === 'algo' && catMeta ? catMeta.accentHex : '#0F172A';
                stroke = fill;
                textFill = '#FFFFFF';
              }

              const rx = node.type === 'node' ? 18 : 7;

              return (
                <g
                  key={node.id}
                  onClick={() => handleNodeClick(node)}
                  className="cursor-pointer group"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleNodeClick(node);
                    }
                  }}
                >
                  {isActive && (
                    <rect
                      x={node.x - node.w / 2 - 3}
                      y={node.y - node.h / 2 - 3}
                      width={node.w + 6}
                      height={node.h + 6}
                      rx={rx + 2}
                      fill="none"
                      stroke={fill}
                      strokeOpacity="0.28"
                      strokeWidth="3"
                    />
                  )}
                  <rect
                    x={node.x - node.w / 2}
                    y={node.y - node.h / 2}
                    width={node.w}
                    height={node.h}
                    rx={rx}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isActive ? 2 : node.type === 'algo' ? 1.5 : 1.25}
                    className="transition-all duration-150 group-hover:opacity-90"
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fontSize={node.type === 'algo' ? '11' : '11'}
                    fontWeight={isActive || node.type === 'algo' ? '600' : '500'}
                    fill={textFill}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};
