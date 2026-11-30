import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Play,
  RefreshCw,
  StepForward,
} from 'lucide-react';
import { PlaygroundMode } from '../data/sklearnData';

interface PlaygroundViewProps {
  initialMode?: PlaygroundMode;
  onInspectAlgorithm: (algoId: string) => void;
}

/* =========================================================
   Deterministic Seeded PRNG & Mathematical Helpers
========================================================= */

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randNormal(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

interface Point2D {
  x: number;
  y: number;
  label: number;
  isTest?: boolean;
}

function generateClassificationData(
  shape: 'moons' | 'circles' | 'linear',
  noise: number,
  seed: number
): Point2D[] {
  const rng = mulberry32(seed);
  const pts: Point2D[] = [];
  const total = 140;

  for (let i = 0; i < total; i++) {
    const label = i < total / 2 ? 0 : 1;
    const isTest = i % 5 === 0;
    let x = 0;
    let y = 0;

    if (shape === 'moons') {
      const t = rng() * Math.PI;
      if (label === 0) {
        x = Math.cos(t) - 0.5;
        y = Math.sin(t) - 0.25;
      } else {
        x = 1 - Math.cos(t) - 0.5;
        y = -Math.sin(t) + 0.25;
      }
      x = x * 0.52 + randNormal(rng) * noise * 0.65;
      y = y * 0.58 + randNormal(rng) * noise * 0.65;
    } else if (shape === 'circles') {
      const angle = rng() * Math.PI * 2;
      const r = label === 0 ? 0.34 : 0.72;
      x = Math.cos(angle) * r + randNormal(rng) * noise * 0.55;
      y = Math.sin(angle) * r + randNormal(rng) * noise * 0.55;
    } else {
      const cx = label === 0 ? -0.35 : 0.35;
      const cy = label === 0 ? -0.25 : 0.25;
      x = cx + randNormal(rng) * (0.28 + noise * 0.7);
      y = cy + randNormal(rng) * (0.28 + noise * 0.7);
    }

    pts.push({
      x: Math.max(-0.95, Math.min(0.95, x)),
      y: Math.max(-0.95, Math.min(0.95, y)),
      label,
      isTest,
    });
  }
  return pts;
}

function predictKNN(
  trainPts: Point2D[],
  qx: number,
  qy: number,
  k: number
): { label: number; prob1: number } {
  const dists = trainPts.map((p) => {
    const dx = p.x - qx;
    const dy = p.y - qy;
    return { d: dx * dx + dy * dy, label: p.label };
  });
  dists.sort((a, b) => a.d - b.d);
  let votes1 = 0;
  const effK = Math.min(k, dists.length);
  for (let i = 0; i < effK; i++) {
    if (dists[i].label === 1) votes1++;
  }
  const prob1 = votes1 / effK;
  return { label: prob1 >= 0.5 ? 1 : 0, prob1 };
}

function generateClusteringData(
  shape: 'blobs' | 'moons' | 'aniso',
  seed: number
): { x: number; y: number }[] {
  const rng = mulberry32(seed);
  const pts: { x: number; y: number }[] = [];

  if (shape === 'blobs') {
    const centers = [
      [-0.5, -0.45],
      [0.5, -0.4],
      [0.0, 0.55],
      [0.55, 0.45],
    ];
    for (let i = 0; i < 160; i++) {
      const c = centers[i % centers.length];
      pts.push({
        x: Math.max(-0.92, Math.min(0.92, c[0] + randNormal(rng) * 0.16)),
        y: Math.max(-0.92, Math.min(0.92, c[1] + randNormal(rng) * 0.16)),
      });
    }
  } else if (shape === 'moons') {
    for (let i = 0; i < 160; i++) {
      const upper = i < 80;
      const t = rng() * Math.PI;
      const x = (upper ? Math.cos(t) - 0.5 : 1 - Math.cos(t) - 0.5) * 0.55;
      const y = (upper ? Math.sin(t) - 0.2 : -Math.sin(t) + 0.25) * 0.62;
      pts.push({
        x: Math.max(-0.92, Math.min(0.92, x + randNormal(rng) * 0.06)),
        y: Math.max(-0.92, Math.min(0.92, y + randNormal(rng) * 0.06)),
      });
    }
  } else {
    const centers = [
      [-0.45, 0.25],
      [0.05, -0.05],
      [0.48, -0.35],
    ];
    for (let i = 0; i < 150; i++) {
      const c = centers[i % centers.length];
      const u = randNormal(rng) * 0.24;
      const v = randNormal(rng) * 0.055;
      const angle = 0.72;
      const rx = u * Math.cos(angle) - v * Math.sin(angle);
      const ry = u * Math.sin(angle) + v * Math.cos(angle);
      pts.push({
        x: Math.max(-0.92, Math.min(0.92, c[0] + rx)),
        y: Math.max(-0.92, Math.min(0.92, c[1] + ry)),
      });
    }
  }
  return pts;
}

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const diag = Math.abs(M[col][col]) < 1e-12 ? 1e-12 : M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

function fitRidgePolynomial(
  xs: number[],
  ys: number[],
  degree: number,
  alpha: number
): number[] {
  const m = degree + 1;
  const X = xs.map((x) => {
    const row: number[] = [];
    for (let d = 0; d <= degree; d++) row.push(Math.pow(x, d));
    return row;
  });

  const XtX: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const Xty: number[] = Array(m).fill(0);

  for (let i = 0; i < xs.length; i++) {
    for (let r = 0; r < m; r++) {
      Xty[r] += X[i][r] * ys[i];
      for (let c = 0; c < m; c++) {
        XtX[r][c] += X[i][r] * X[i][c];
      }
    }
  }
  // Regularize all non-intercept weights
  for (let r = 1; r < m; r++) {
    XtX[r][r] += alpha;
  }
  XtX[0][0] += 1e-8;
  return solveLinearSystem(XtX, Xty);
}

function evalPoly(w: number[], x: number): number {
  let sum = 0;
  let xp = 1;
  for (let i = 0; i < w.length; i++) {
    sum += w[i] * xp;
    xp *= x;
  }
  return sum;
}

const CLUSTER_COLORS = [
  '#0284C7',
  '#D97706',
  '#059669',
  '#7C3AED',
  '#E11D48',
  '#0891B2',
];

const CLUSTER_SOFT = [
  'rgba(2, 132, 199, 0.14)',
  'rgba(217, 119, 6, 0.14)',
  'rgba(5, 150, 105, 0.14)',
  'rgba(124, 58, 237, 0.14)',
  'rgba(225, 29, 72, 0.14)',
  'rgba(8, 145, 178, 0.14)',
];

const LAB_TABS: { id: PlaygroundMode; label: string; algoId: string }[] = [
  { id: 'knn', label: 'KNN 決策邊界', algoId: 'knn_clf' },
  { id: 'kmeans', label: 'K-Means 分群', algoId: 'kmeans' },
  { id: 'regularization', label: 'Ridge 正規化迴歸', algoId: 'ridge_svr_linear' },
  { id: 'pca', label: 'PCA 主成分降維', algoId: 'pca' },
];

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  initialMode = 'knn',
  onInspectAlgorithm,
}) => {
  const [mode, setMode] = useState<PlaygroundMode>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            超參數視覺化實驗室
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            即時調整關鍵超參數，親眼觀察模型邊界、過擬合 (Overfitting)、欠擬合 (Underfitting) 與演算法侷限。
          </p>
        </div>

        {/* Mode Segmented Control */}
        <div
          className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg"
          role="tablist"
          aria-label="選擇實驗模型"
        >
          {LAB_TABS.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'knn' && (
        <KNNLab onInspectAlgorithm={onInspectAlgorithm} />
      )}
      {mode === 'kmeans' && (
        <KMeansLab onInspectAlgorithm={onInspectAlgorithm} />
      )}
      {mode === 'regularization' && (
        <RidgeLab onInspectAlgorithm={onInspectAlgorithm} />
      )}
      {mode === 'pca' && (
        <PCALab onInspectAlgorithm={onInspectAlgorithm} />
      )}
    </div>
  );
};

/* =========================================================
   1. KNN Decision Boundary Sandbox
========================================================= */

const KNNLab: React.FC<{ onInspectAlgorithm: (id: string) => void }> = ({
  onInspectAlgorithm,
}) => {
  const [k, setK] = useState(5);
  const [noise, setNoise] = useState(0.2);
  const [shape, setShape] = useState<'moons' | 'circles' | 'linear'>('moons');
  const [seed, setSeed] = useState(42);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const data = useMemo(
    () => generateClassificationData(shape, noise, seed),
    [shape, noise, seed]
  );

  const trainPts = useMemo(() => data.filter((p) => !p.isTest), [data]);
  const testPts = useMemo(() => data.filter((p) => p.isTest), [data]);

  const metrics = useMemo(() => {
    let trainOk = 0;
    for (const p of trainPts) {
      if (predictKNN(trainPts, p.x, p.y, k).label === p.label) trainOk++;
    }
    let testOk = 0;
    for (const p of testPts) {
      if (predictKNN(trainPts, p.x, p.y, k).label === p.label) testOk++;
    }
    const trainAcc = (trainOk / trainPts.length) * 100;
    const testAcc = (testOk / testPts.length) * 100;
    const gap = trainAcc - testAcc;
    let status = '泛化平衡';
    let statusColor = 'text-emerald-700';
    let insight =
      '目前的 K 值在平滑雜訊與保留局部非線性形狀之間取得良好平衡。';

    if (k <= 2 && gap > 7) {
      status = '傾向過擬合 (Overfitting)';
      statusColor = 'text-amber-700';
      insight =
        'K 值過小時，決策邊界會緊緊包住每個雜訊孤點，導致訓練準確率極高但測試集泛化下降。';
    } else if (k >= 17) {
      status = '傾向欠擬合 (Underfitting)';
      statusColor = 'text-rose-700';
      insight =
        'K 值過大時，鄰居投票範圍跨過彎曲邊界，導致模型過度平滑、無法分辨局部形狀。';
    }
    return { trainAcc, testAcc, status, statusColor, insight };
  }, [trainPts, testPts, k]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 480;
    const grid = 64;
    const cell = size / grid;

    ctx.clearRect(0, 0, size, size);

    // Draw decision boundary mesh
    for (let gx = 0; gx < grid; gx++) {
      for (let gy = 0; gy < grid; gy++) {
        const wx = ((gx + 0.5) / grid) * 2 - 1;
        const wy = 1 - ((gy + 0.5) / grid) * 2;
        const { prob1 } = predictKNN(trainPts, wx, wy, k);
        const conf = Math.abs(prob1 - 0.5) * 2;
        if (prob1 >= 0.5) {
          ctx.fillStyle = `rgba(2, 132, 199, ${0.08 + conf * 0.22})`;
        } else {
          ctx.fillStyle = `rgba(217, 119, 6, ${0.08 + conf * 0.22})`;
        }
        ctx.fillRect(gx * cell, gy * cell, cell + 0.5, cell + 0.5);
      }
    }

    // Subtle coordinate grid
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    // Draw data points
    for (const p of data) {
      const px = ((p.x + 1) / 2) * size;
      const py = ((1 - p.y) / 2) * size;
      const fill = p.label === 1 ? '#0284C7' : '#D97706';

      ctx.beginPath();
      if (p.isTest) {
        // Test samples rendered as diamonds
        ctx.moveTo(px, py - 6);
        ctx.lineTo(px + 6, py);
        ctx.lineTo(px, py + 6);
        ctx.lineTo(px - 6, py);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0F172A';
        ctx.stroke();
      } else {
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      }
    }
  }, [data, trainPts, k]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Visual Canvas */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              KNeighborsClassifier 二維決策邊界
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              圓點為訓練樣本、黑框菱形為測試樣本；背景色深淺表示鄰居投票信心度
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 17)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重新抽樣</span>
          </button>
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            width={480}
            height={480}
            className="w-full max-w-[480px] aspect-square rounded-lg border border-slate-200"
          />
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-2">
            資料分布幾何形狀
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['moons', '雙月形'],
                ['circles', '同心圓'],
                ['linear', '線性群集'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setShape(id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  shape === id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5 pt-4 border-t border-slate-100">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="knn-k" className="font-medium text-slate-800">
                鄰居數 <span className="font-mono text-xs text-slate-500">n_neighbors</span>
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                K = {k}
              </span>
            </div>
            <input
              id="knn-k"
              type="range"
              min={1}
              max={25}
              step={2}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="w-full lab-slider"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
              <span>1 (極度細碎)</span>
              <span>9</span>
              <span>25 (高度平滑)</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="knn-noise" className="font-medium text-slate-800">
                資料雜訊強度 (Noise)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {noise.toFixed(2)}
              </span>
            </div>
            <input
              id="knn-noise"
              type="range"
              min={0.05}
              max={0.35}
              step={0.05}
              value={noise}
              onChange={(e) => setNoise(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </div>
        </div>

        {/* Live Metrics */}
        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500">訓練集準確率 (Train)</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {metrics.trainAcc.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">測試集準確率 (Test)</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {metrics.testAcc.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className={`text-xs font-semibold ${metrics.statusColor}`}>
              診斷狀態：{metrics.status}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mt-1">
              {metrics.insight}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onInspectAlgorithm('knn_clf')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>查看 KNeighborsClassifier 完整教學與程式碼</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   2. K-Means Clustering Simulator
========================================================= */

const KMeansLab: React.FC<{ onInspectAlgorithm: (id: string) => void }> = ({
  onInspectAlgorithm,
}) => {
  const [k, setK] = useState(4);
  const [shape, setShape] = useState<'blobs' | 'moons' | 'aniso'>('blobs');
  const [seed, setSeed] = useState(7);
  const [iteration, setIteration] = useState(0);
  const [centroids, setCentroids] = useState<{ x: number; y: number }[]>([]);

  const points = useMemo(
    () => generateClusteringData(shape, seed),
    [shape, seed]
  );

  // Initialize centroids whenever shape, k, or seed changes
  useEffect(() => {
    const rng = mulberry32(seed * 31 + k * 13);
    const picked: { x: number; y: number }[] = [];
    for (let i = 0; i < k; i++) {
      const idx = Math.floor(rng() * points.length);
      picked.push({ x: points[idx].x, y: points[idx].y });
    }
    setCentroids(picked);
    setIteration(0);
  }, [points, k, seed]);

  const { assignments, inertia } = useMemo(() => {
    if (centroids.length === 0) return { assignments: [], inertia: 0 };
    let totalInertia = 0;
    const assign = points.map((p) => {
      let best = 0;
      let bestD = Infinity;
      centroids.forEach((c, idx) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = idx;
        }
      });
      totalInertia += bestD;
      return best;
    });
    return { assignments: assign, inertia: totalInertia };
  }, [points, centroids]);

  const stepOnce = (currCentroids: { x: number; y: number }[]) => {
    const sums = currCentroids.map(() => ({ x: 0, y: 0, count: 0 }));
    points.forEach((p) => {
      let best = 0;
      let bestD = Infinity;
      currCentroids.forEach((c, idx) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = idx;
        }
      });
      sums[best].x += p.x;
      sums[best].y += p.y;
      sums[best].count++;
    });
    return currCentroids.map((c, idx) =>
      sums[idx].count > 0
        ? { x: sums[idx].x / sums[idx].count, y: sums[idx].y / sums[idx].count }
        : c
    );
  };

  const handleStep = () => {
    setCentroids((prev) => stepOnce(prev));
    setIteration((it) => it + 1);
  };

  const handleConverge = () => {
    let curr = centroids;
    let steps = 0;
    for (let i = 0; i < 20; i++) {
      const next = stepOnce(curr);
      const moved = curr.reduce(
        (acc, c, idx) => acc + Math.hypot(c.x - next[idx].x, c.y - next[idx].y),
        0
      );
      curr = next;
      steps++;
      if (moved < 1e-4) break;
    }
    setCentroids(curr);
    setIteration((it) => it + steps);
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || centroids.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 480;
    const grid = 64;
    const cell = size / grid;
    ctx.clearRect(0, 0, size, size);

    // Draw Voronoi partitions
    for (let gx = 0; gx < grid; gx++) {
      for (let gy = 0; gy < grid; gy++) {
        const wx = ((gx + 0.5) / grid) * 2 - 1;
        const wy = 1 - ((gy + 0.5) / grid) * 2;
        let best = 0;
        let bestD = Infinity;
        centroids.forEach((c, idx) => {
          const d = (wx - c.x) ** 2 + (wy - c.y) ** 2;
          if (d < bestD) {
            bestD = d;
            best = idx;
          }
        });
        ctx.fillStyle = CLUSTER_SOFT[best % CLUSTER_SOFT.length];
        ctx.fillRect(gx * cell, gy * cell, cell + 0.5, cell + 0.5);
      }
    }

    // Draw points
    points.forEach((p, i) => {
      const px = ((p.x + 1) / 2) * size;
      const py = ((1 - p.y) / 2) * size;
      const cluster = assignments[i] ?? 0;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = CLUSTER_COLORS[cluster % CLUSTER_COLORS.length];
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    });

    // Draw centroids
    centroids.forEach((c, idx) => {
      const px = ((c.x + 1) / 2) * size;
      const py = ((1 - c.y) / 2) * size;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = CLUSTER_COLORS[idx % CLUSTER_COLORS.length];
      ctx.fill();
    });
  }, [points, centroids, assignments]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              K-Means 質心迭代與 Voronoi 切割區域
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              黑色圓環為各群質心 (Centroid)；觀察 K-Means 在球狀與非球狀資料的表現差異
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 11)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重新初始化</span>
          </button>
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            width={480}
            height={480}
            className="w-full max-w-[480px] aspect-square rounded-lg border border-slate-200"
          />
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-2">
            無標籤資料形狀
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['blobs', '球狀群集'],
                ['moons', '彎月形 (非球狀)'],
                ['aniso', '傾斜橢圓'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setShape(id);
                  if (id === 'moons') setK(2);
                  else if (id === 'aniso') setK(3);
                  else setK(4);
                }}
                className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  shape === id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="km-k" className="font-medium text-slate-800">
                群數 <span className="font-mono text-xs text-slate-500">n_clusters</span>
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                K = {k}
              </span>
            </div>
            <input
              id="km-k"
              type="range"
              min={2}
              max={6}
              step={1}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleStep}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <StepForward className="w-4 h-4" />
              <span>單步迭代</span>
            </button>
            <button
              type="button"
              onClick={handleConverge}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              <span>執行至收斂</span>
            </button>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500">目前迭代次數</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {iteration}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">群內平方誤差 (Inertia)</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {inertia.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-800">
              {shape === 'blobs'
                ? '球狀分群適用情境'
                : '為什麼官方地圖在 K-Means 後接了 Spectral / GMM？'}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mt-1">
              {shape === 'blobs'
                ? 'K-Means 透過直線平分空間（Voronoi 區域），在密度相近的球狀群集上能快速收斂到理想分群。'
                : 'K-Means 只能用直線切分空間，面對彎月形或斜向拉長橢圓會將同一個自然群硬切成兩半。此時應沿著地圖的「Not Working?」改用 Spectral Clustering 或 GMM！'}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onInspectAlgorithm(shape === 'blobs' ? 'kmeans' : 'spectral_gmm')
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {shape === 'blobs'
                ? '查看 K-Means 完整教學與程式碼'
                : '前往檢視 Spectral Clustering / GMM 備案程式碼'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   3. Ridge Regularization Curve Sandbox
========================================================= */

const RidgeLab: React.FC<{ onInspectAlgorithm: (id: string) => void }> = ({
  onInspectAlgorithm,
}) => {
  const [degree, setDegree] = useState(7);
  const [logAlpha, setLogAlpha] = useState(-1); // alpha = 10^logAlpha
  const [seed, setSeed] = useState(19);

  const alpha = Math.pow(10, logAlpha);

  const dataset = useMemo(() => {
    const rng = mulberry32(seed);
    const train: { x: number; y: number }[] = [];
    const val: { x: number; y: number }[] = [];

    for (let i = 0; i < 24; i++) {
      const x = -1 + (i / 23) * 2 + (rng() - 0.5) * 0.05;
      const clampedX = Math.max(-1, Math.min(1, x));
      const trueY = Math.sin(clampedX * Math.PI * 1.15) * 0.72;
      const noisyY = trueY + randNormal(rng) * 0.22;
      if (i % 3 === 1) val.push({ x: clampedX, y: noisyY });
      else train.push({ x: clampedX, y: noisyY });
    }
    return { train, val };
  }, [seed]);

  const { weights, trainMse, valMse, normL2 } = useMemo(() => {
    const w = fitRidgePolynomial(
      dataset.train.map((p) => p.x),
      dataset.train.map((p) => p.y),
      degree,
      alpha
    );
    const calcMse = (pts: { x: number; y: number }[]) =>
      pts.reduce((acc, p) => acc + (evalPoly(w, p.x) - p.y) ** 2, 0) /
      pts.length;
    const norm = Math.sqrt(w.slice(1).reduce((acc, v) => acc + v * v, 0));
    return {
      weights: w,
      trainMse: calcMse(dataset.train),
      valMse: calcMse(dataset.val),
      normL2: norm,
    };
  }, [dataset, degree, alpha]);

  // SVG coordinates: width 540, height 340
  const W = 540;
  const H = 340;
  const toSvgX = (x: number) => 46 + ((x + 1.08) / 2.16) * (W - 70);
  const toSvgY = (y: number) => H - 36 - ((y + 1.35) / 2.7) * (H - 60);

  const truePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = -1 + (i / 80) * 2;
      const y = Math.sin(x * Math.PI * 1.15) * 0.72;
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const predPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = -1 + (i / 100) * 2;
      const y = Math.max(-1.45, Math.min(1.45, evalPoly(weights, x)));
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [weights]);

  let diagLabel = '正則化平衡';
  let diagColor = 'text-emerald-700';
  let diagText = 'L2 懲罰有效壓抑高次項劇烈震盪，同時保留資料的主要趨勢。';
  if (degree >= 6 && alpha < 0.005) {
    diagLabel = '明顯過擬合 (Overfitting)';
    diagColor = 'text-amber-700';
    diagText =
      '高次多項式搭配極小 alpha 讓權重膨脹，曲線硬穿過訓練雜訊點，驗證集誤差 (Val MSE) 明顯惡化。';
  } else if (alpha > 8 || degree === 1) {
    diagLabel = '明顯欠擬合 (Underfitting)';
    diagColor = 'text-rose-700';
    diagText =
      '懲罰係數過大或模型過於簡單，權重被壓縮趨近於 0，曲線幾乎變成直線而無法捕捉真實彎曲規律。';
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Ridge Regression 正則化強度對擬合曲線的影響
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              虛線為真實訊號、深藍實線為 Ridge 預測曲線；深色圓點為訓練點、橘色圓點為驗證點
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 13)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重新抽樣</span>
          </button>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
          {/* Axes & Grid */}
          {[-1, -0.5, 0, 0.5, 1].map((v) => (
            <g key={v}>
              <line
                x1={46}
                y1={toSvgY(v)}
                x2={W - 24}
                y2={toSvgY(v)}
                stroke={v === 0 ? '#CBD5E1' : '#F1F5F9'}
                strokeWidth="1"
              />
              <text
                x={38}
                y={toSvgY(v) + 4}
                textAnchor="end"
                fontSize="10"
                fill="#94A3B8"
                className="font-mono"
              >
                {v.toFixed(1)}
              </text>
            </g>
          ))}

          {/* True curve */}
          <path
            d={truePath}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.75"
            strokeDasharray="5 4"
          />

          {/* Fitted Ridge curve */}
          <path
            d={predPath}
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.75"
            strokeLinecap="round"
          />

          {/* Train points */}
          {dataset.train.map((p, i) => (
            <circle
              key={`tr-${i}`}
              cx={toSvgX(p.x)}
              cy={toSvgY(p.y)}
              r={4.5}
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}

          {/* Validation points */}
          {dataset.val.map((p, i) => (
            <circle
              key={`va-${i}`}
              cx={toSvgX(p.x)}
              cy={toSvgY(p.y)}
              r={4.5}
              fill="#D97706"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="ridge-alpha" className="font-medium text-slate-800">
                L2 正則化強度 <span className="font-mono text-xs text-slate-500">alpha</span>
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {alpha < 0.01 ? alpha.toExponential(1) : alpha.toFixed(2)}
              </span>
            </div>
            <input
              id="ridge-alpha"
              type="range"
              min={-4}
              max={2}
              step={0.25}
              value={logAlpha}
              onChange={(e) => setLogAlpha(Number(e.target.value))}
              className="w-full lab-slider"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
              <span>0.0001 (幾無懲罰)</span>
              <span>0.1</span>
              <span>100 (強烈壓縮)</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="ridge-deg" className="font-medium text-slate-800">
                特徵多項式階數 (Degree)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {degree} 次方
              </span>
            </div>
            <input
              id="ridge-deg"
              type="range"
              min={1}
              max={9}
              step={1}
              value={degree}
              onChange={(e) => setDegree(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="text-xs text-slate-500">Train MSE</div>
              <div className="text-lg font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {trainMse.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Val MSE</div>
              <div className="text-lg font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {valMse.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">權重範數 ‖w‖₂</div>
              <div className="text-lg font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {normL2.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className={`text-xs font-semibold ${diagColor}`}>
              診斷狀態：{diagLabel}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mt-1">
              {diagText}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onInspectAlgorithm('ridge_svr_linear')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>查看 RidgeCV 與 Lasso / ElasticNet 程式碼</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   4. PCA Projection Sandbox
========================================================= */

const PCALab: React.FC<{ onInspectAlgorithm: (id: string) => void }> = ({
  onInspectAlgorithm,
}) => {
  const [corr, setCorr] = useState(0.85);
  const [angleDeg, setAngleDeg] = useState(32);
  const [showProjection, setShowProjection] = useState(true);
  const [seed, setSeed] = useState(101);

  const { points, pc1, pc2, varRatio1, varRatio2 } = useMemo(() => {
    const rng = mulberry32(seed);
    const rad = (angleDeg * Math.PI) / 180;
    const major = 0.56;
    const minor = Math.max(0.06, major * (1 - corr * 0.85));
    const raw: { x: number; y: number }[] = [];

    for (let i = 0; i < 100; i++) {
      const u = randNormal(rng) * major * 0.65;
      const v = randNormal(rng) * minor * 0.65;
      raw.push({
        x: u * Math.cos(rad) - v * Math.sin(rad),
        y: u * Math.sin(rad) + v * Math.cos(rad),
      });
    }

    // Center data
    const mx = raw.reduce((s, p) => s + p.x, 0) / raw.length;
    const my = raw.reduce((s, p) => s + p.y, 0) / raw.length;
    const centered = raw.map((p) => ({ x: p.x - mx, y: p.y - my }));

    // 2x2 Covariance matrix
    let cxx = 0;
    let cxy = 0;
    let cyy = 0;
    for (const p of centered) {
      cxx += p.x * p.x;
      cxy += p.x * p.y;
      cyy += p.y * p.y;
    }
    const n = centered.length - 1;
    cxx /= n;
    cxy /= n;
    cyy /= n;

    // Eigenvalues of 2x2 symmetric matrix
    const trace = cxx + cyy;
    const det = cxx * cyy - cxy * cxy;
    const disc = Math.sqrt(Math.max(0, (trace * trace) / 4 - det));
    const l1 = trace / 2 + disc;
    const l2 = Math.max(1e-6, trace / 2 - disc);

    let v1x = 1;
    let v1y = 0;
    if (Math.abs(cxy) > 1e-8) {
      v1x = l1 - cyy;
      v1y = cxy;
    } else if (cyy > cxx) {
      v1x = 0;
      v1y = 1;
    }
    const norm1 = Math.hypot(v1x, v1y) || 1;
    v1x /= norm1;
    v1y /= norm1;

    const v2x = -v1y;
    const v2y = v1x;

    const totalVar = l1 + l2;
    return {
      points: centered,
      pc1: { x: v1x, y: v1y, scale: Math.sqrt(l1) * 1.9 },
      pc2: { x: v2x, y: v2y, scale: Math.sqrt(l2) * 1.9 },
      varRatio1: (l1 / totalVar) * 100,
      varRatio2: (l2 / totalVar) * 100,
    };
  }, [corr, angleDeg, seed]);

  const S = 440;
  const toX = (x: number) => S / 2 + x * (S * 0.42);
  const toY = (y: number) => S / 2 - y * (S * 0.42);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              PCA 主成分軸與一維降維投影
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              紫色箭頭為最大變異方向 PC1，灰線為垂直投影殘差（壓縮成 1 維時損失的資訊）
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 23)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重新抽樣</span>
          </button>
        </div>

        <div className="flex justify-center">
          <svg
            viewBox={`0 0 ${S} ${S}`}
            className="w-full max-w-[440px] aspect-square rounded-lg border border-slate-200 bg-[#FAFCFF]"
          >
            <defs>
              <marker
                id="pca-arrow-1"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#7C3AED" />
              </marker>
              <marker
                id="pca-arrow-2"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#64748B" />
              </marker>
            </defs>

            {/* Coordinate axes */}
            <line x1={0} y1={S / 2} x2={S} y2={S / 2} stroke="#E2E8F0" />
            <line x1={S / 2} y1={0} x2={S / 2} y2={S} stroke="#E2E8F0" />

            {/* Full PC1 line */}
            <line
              x1={toX(-pc1.x * 1.4)}
              y1={toY(-pc1.y * 1.4)}
              x2={toX(pc1.x * 1.4)}
              y2={toY(pc1.y * 1.4)}
              stroke="#DDD6FE"
              strokeWidth="1.5"
            />

            {/* Projection drop lines and projected points */}
            {showProjection &&
              points.map((p, i) => {
                const t = p.x * pc1.x + p.y * pc1.y;
                const px = t * pc1.x;
                const py = t * pc1.y;
                return (
                  <g key={`proj-${i}`}>
                    <line
                      x1={toX(p.x)}
                      y1={toY(p.y)}
                      x2={toX(px)}
                      y2={toY(py)}
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                    <circle
                      cx={toX(px)}
                      cy={toY(py)}
                      r={2.5}
                      fill="#7C3AED"
                      opacity={0.7}
                    />
                  </g>
                );
              })}

            {/* Original data points */}
            {points.map((p, i) => (
              <circle
                key={`pt-${i}`}
                cx={toX(p.x)}
                cy={toY(p.y)}
                r={3.8}
                fill="#0F172A"
                opacity={showProjection ? 0.45 : 0.85}
              />
            ))}

            {/* PC1 & PC2 Eigenvectors */}
            <line
              x1={S / 2}
              y1={S / 2}
              x2={toX(pc1.x * pc1.scale)}
              y2={toY(pc1.y * pc1.scale)}
              stroke="#7C3AED"
              strokeWidth="3"
              markerEnd="url(#pca-arrow-1)"
            />
            <line
              x1={S / 2}
              y1={S / 2}
              x2={toX(pc2.x * pc2.scale)}
              y2={toY(pc2.y * pc2.scale)}
              stroke="#64748B"
              strokeWidth="2.2"
              markerEnd="url(#pca-arrow-2)"
            />

            <text
              x={toX(pc1.x * pc1.scale) + 8}
              y={toY(pc1.y * pc1.scale) - 6}
              fontSize="12"
              fontWeight="700"
              fill="#6D28D9"
              className="font-mono"
            >
              PC1
            </text>
            <text
              x={toX(pc2.x * pc2.scale) + 6}
              y={toY(pc2.y * pc2.scale) - 6}
              fontSize="11"
              fontWeight="600"
              fill="#475569"
              className="font-mono"
            >
              PC2
            </text>
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="pca-corr" className="font-medium text-slate-800">
                特徵共線性強度 (Correlation)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {(corr * 100).toFixed(0)}%
              </span>
            </div>
            <input
              id="pca-corr"
              type="range"
              min={0.1}
              max={0.95}
              step={0.05}
              value={corr}
              onChange={(e) => setCorr(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="pca-angle" className="font-medium text-slate-800">
                資料主軸旋轉角度
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {angleDeg}°
              </span>
            </div>
            <input
              id="pca-angle"
              type="range"
              min={-75}
              max={75}
              step={5}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <span className="text-sm font-medium text-slate-800">
              顯示投影至 PC1 的降維結果與誤差線
            </span>
            <input
              type="checkbox"
              checked={showProjection}
              onChange={(e) => setShowProjection(e.target.checked)}
              className="w-4 h-4 accent-slate-900"
            />
          </label>
        </div>

        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500">PC1 解釋變異量</div>
              <div className="text-2xl font-bold font-mono text-violet-700 tabular-nums mt-0.5">
                {varRatio1.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">PC2 解釋變異量</div>
              <div className="text-2xl font-bold font-mono text-slate-600 tabular-nums mt-0.5">
                {varRatio2.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-800">
              降維壓縮解讀
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mt-1">
              {varRatio1 >= 85
                ? `特徵高度相關，僅保留 PC1（從 2D 降到 1D）就能留住 ${varRatio1.toFixed(1)}% 的變異資訊，非常適合以 PCA 壓縮特徵。`
                : `兩個方向變異量較接近，若強制降成 1 維會遺失 ${varRatio2.toFixed(1)}% 資訊；實務中可設定 PCA(n_components=0.95) 自動決定保留維度。`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onInspectAlgorithm('pca')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>查看 Randomized PCA 完整教學與程式碼</span>
          </button>
        </div>
      </div>
    </div>
  );
};
