export type CategoryId =
  | 'classification'
  | 'regression'
  | 'clustering'
  | 'dimensionality';

export type PlaygroundMode = 'knn' | 'kmeans' | 'regularization' | 'pca';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  enLabel: string;
  learningType: string;
  textColor: string;
  accentHex: string;
  softBg: string;
  borderColor: string;
  description: string;
}

export interface StepTarget {
  type: 'node' | 'algo' | 'advice';
  target: string;
  label: string;
}

export interface Algorithm {
  id: string;
  name: string;
  shortName: string;
  category: CategoryId;
  sampleRange: string;
  tagline: string;
  summary: string;
  whenToUse: string[];
  params: { name: string; desc: string }[];
  caveat: string;
  fallback: StepTarget | null;
  playgroundMode?: PlaygroundMode;
  code: string;
}

export interface DecisionNode {
  id: string;
  shortLabel: string;
  question: string;
  hint: string;
  threshold?: string;
  yes: StepTarget;
  no: StepTarget;
}

export interface AdviceEndpoint {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  desc: string;
  tips: string[];
}

export interface QuizQuestion {
  id: number;
  tag: string;
  sampleCount: string;
  scenario: string;
  options: string[];
  answer: number;
  algoId: string;
  pathSummary: string[];
  explanation: string;
}

export const CATEGORY_META: Record<CategoryId, CategoryMeta> = {
  classification: {
    id: 'classification',
    label: '分類 Classification',
    shortLabel: '分類',
    enLabel: 'Classification',
    learningType: '監督式學習',
    textColor: 'text-sky-700',
    accentHex: '#0284C7',
    softBg: 'bg-sky-50/70',
    borderColor: 'border-sky-200',
    description: '資料帶有明確類別標籤，目標是預測新樣本屬於哪一個離散分類。',
  },
  regression: {
    id: 'regression',
    label: '迴歸 Regression',
    shortLabel: '迴歸',
    enLabel: 'Regression',
    learningType: '監督式學習',
    textColor: 'text-amber-700',
    accentHex: '#D97706',
    softBg: 'bg-amber-50/70',
    borderColor: 'border-amber-200',
    description: '目標變數為連續數值（如價格、溫度、營收），預測精確數值大小。',
  },
  clustering: {
    id: 'clustering',
    label: '分群 Clustering',
    shortLabel: '分群',
    enLabel: 'Clustering',
    learningType: '非監督式學習',
    textColor: 'text-emerald-700',
    accentHex: '#059669',
    softBg: 'bg-emerald-50/70',
    borderColor: 'border-emerald-200',
    description: '資料沒有預設答案標籤，依據特徵相似度自動將樣本歸納成群組。',
  },
  dimensionality: {
    id: 'dimensionality',
    label: '降維 Dimensionality Reduction',
    shortLabel: '降維',
    enLabel: 'Dimensionality',
    learningType: '非監督式學習',
    textColor: 'text-violet-700',
    accentHex: '#7C3AED',
    softBg: 'bg-violet-50/70',
    borderColor: 'border-violet-200',
    description: '壓縮高維特徵以視覺化、去除雜訊與共線性，同時保留資料核心結構。',
  },
};

export const ALGORITHMS: Record<string, Algorithm> = {
  linear_svc: {
    id: 'linear_svc',
    name: 'Linear SVC',
    shortName: 'Linear SVC',
    category: 'classification',
    sampleRange: '50 ~ 100,000 筆',
    tagline: '中小規模分類任務的強大基準線 (Baseline)',
    summary:
      '線性支援向量機透過在特徵空間尋找最大間隔超平面來區分類別，運算速度遠快於非線性核函數版本，非常適合作為分類專案的第一個基準模型。',
    whenToUse: [
      '樣本數介於 50 至 100,000 筆之間的監督式分類問題',
      '特徵維度高（例如文字 TF-IDF 或獨熱編碼後的稀疏矩陣）時表現特別出色',
      '需要快速建立穩健基準線，再決定是否升級為非線性模型',
    ],
    params: [
      { name: 'C', desc: '正則化強度倒數；值越小容錯越高、邊界越寬、越不易過擬合' },
      { name: 'max_iter', desc: '最大迭代次數；若出現未收斂警告，應先標準化特徵並調大此值' },
    ],
    caveat: '對特徵尺度高度敏感，務必與 StandardScaler 串接在 Pipeline 中使用。',
    fallback: {
      type: 'node',
      target: 'clf_text',
      label: 'Linear SVC 效果不理想？檢查是否為文字資料',
    },
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import LinearSVC

# 線性模型強烈建議先標準化特徵，避免收斂困難
clf = make_pipeline(
    StandardScaler(),
    LinearSVC(C=1.0, max_iter=5000, random_state=42)
)
clf.fit(X_train, y_train)
y_pred = clf.predict(X_test)`,
  },
  naive_bayes: {
    id: 'naive_bayes',
    name: 'Naive Bayes (單純貝氏)',
    shortName: 'Naive Bayes',
    category: 'classification',
    sampleRange: '< 100,000 筆 · 文字資料',
    tagline: '文字分類與垃圾郵件過濾的經典高速首選',
    summary:
      '基於貝氏定理並假設特徵之間條件獨立。雖然假設簡潔，但在高維稀疏的詞袋 (Bag-of-Words) 或 TF-IDF 文字資料上極快、極省記憶體且準確率驚人。',
    whenToUse: [
      '自然語言文字分類（情感分析、新聞分類、客服意圖分類、垃圾信過濾）',
      '特徵數量龐大但訓練樣本有限，需要極低延遲訓練與推論的基準模型',
    ],
    params: [
      { name: 'alpha', desc: '拉普拉斯平滑係數（預設 1.0），避免未見過的詞彙導致機率歸零' },
      { name: '類別變體', desc: '文字計數/TF-IDF 用 MultinomialNB 或 ComplementNB；連續特徵用 GaussianNB' },
    ],
    caveat: '由於條件獨立假設，輸出的預測機率 (predict_proba) 常過於極端，較適合排序而非直接當作校準機率。',
    fallback: null,
    code: `from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB

# TF-IDF 搭配 MultinomialNB 是文字分類最經典的基準管線
clf = make_pipeline(
    TfidfVectorizer(ngram_range=(1, 2), min_df=2),
    MultinomialNB(alpha=1.0)
)
clf.fit(texts_train, y_train)
y_pred = clf.predict(texts_test)`,
  },
  knn_clf: {
    id: 'knn_clf',
    name: 'KNeighbors Classifier (KNN)',
    shortName: 'KNeighbors',
    category: 'classification',
    sampleRange: '< 100,000 筆 · 非文字',
    tagline: '直覺的近鄰投票法，輕鬆刻畫非線性局部邊界',
    summary:
      '不建立全域參數公式，預測時直接尋找距離目標點最近的 K 個訓練樣本進行多數決投票，能自然捕捉複雜的局部非線性形狀。',
    whenToUse: [
      '非文字資料且線性分類器（Linear SVC）欠擬合時',
      '資料分布具有明顯的局部群聚結構，且特徵維度不高（通常 < 30 維）',
    ],
    params: [
      { name: 'n_neighbors', desc: '參考鄰居數 K；K 太小容易過擬合雜訊，K 太大邊界過平滑導致欠擬合' },
      { name: 'weights', desc: '"uniform" 為等權重投票；"distance" 讓距離較近的鄰居擁有更高話語權' },
    ],
    caveat: '距離計算受特徵尺度與高維「維度災難」影響甚鉅，必須先做標準化，且推論速度會隨樣本數增加變慢。',
    fallback: {
      type: 'algo',
      target: 'svc_ensemble',
      label: 'KNN 效果不好？升級至非線性 SVC 或整合樹模型',
    },
    playgroundMode: 'knn',
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier

# 距離計算極度依賴特徵尺度，必須先進行標準化
clf = make_pipeline(
    StandardScaler(),
    KNeighborsClassifier(n_neighbors=5, weights="distance")
)
clf.fit(X_train, y_train)
y_pred = clf.predict(X_test)`,
  },
  svc_ensemble: {
    id: 'svc_ensemble',
    name: 'SVC (RBF) / Ensemble Classifiers',
    shortName: 'SVC / Ensemble',
    category: 'classification',
    sampleRange: '< 100,000 筆 · 複雜邊界',
    tagline: '表格式資料與複雜非線性交互作用的主力方案',
    summary:
      '包含核函數支援向量機 (RBF SVC) 以及隨機森林 (RandomForest)、梯度提升樹 (HistGradientBoosting)，擅長捕捉非線性規則與多特徵交互作用。',
    whenToUse: [
      '結構化表格式資料 (Tabular Data) 實戰主力',
      '線性模型與 KNN 都無法達到理想準確率、特徵間存在複雜交互關係時',
      '資料含有缺失值或混合尺度特徵時（優先選 HistGradientBoostingClassifier）',
    ],
    params: [
      { name: 'HistGradientBoosting', desc: 'learning_rate, max_iter, max_leaf_nodes（原生支援缺失值且速度快）' },
      { name: 'RandomForest', desc: 'n_estimators（樹的數量）, max_depth（控制過擬合）' },
      { name: 'SVC (RBF)', desc: 'C（懲罰係數）與 gamma（核函數影響範圍）' },
    ],
    caveat: 'RBF SVC 在超過 2~3 萬筆樣本時訓練速度顯著下降，中大型表格資料建議優先使用 HistGradientBoostingClassifier。',
    fallback: null,
    code: `from sklearn.ensemble import HistGradientBoostingClassifier

# 現代 Scikit-Learn 表格分類首選：速度快、免特徵縮放、原生支援缺失值
clf = HistGradientBoostingClassifier(
    max_iter=200,
    learning_rate=0.05,
    max_leaf_nodes=31,
    random_state=42
)
clf.fit(X_train, y_train)
y_pred = clf.predict(X_test)`,
  },
  sgd_clf: {
    id: 'sgd_clf',
    name: 'SGD Classifier',
    shortName: 'SGD Classifier',
    category: 'classification',
    sampleRange: '≥ 100,000 筆大數據',
    tagline: '超過 10 萬筆大數據分類的極速線性引擎',
    summary:
      '使用隨機梯度下降 (Stochastic Gradient Descent) 逐樣本或小批次更新權重，記憶體佔用極低，並支援串流線上學習 (partial_fit)。',
    whenToUse: [
      '樣本數超過 100,000 筆的大型資料集',
      '記憶體無法一次載入所有資料，需要分批增量訓練 (Out-of-core learning)',
    ],
    params: [
      { name: 'loss', desc: '"hinge" 等同線性 SVM；"log_loss" 等同邏輯斯迴歸（可輸出機率）' },
      { name: 'alpha', desc: '正則化懲罰強度，預設 0.0001' },
    ],
    caveat: 'SGD 對特徵尺度非常敏感，且需要隨機打亂訓練資料順序 (shuffle=True) 才能穩定收斂。',
    fallback: {
      type: 'algo',
      target: 'kernel_approx',
      label: '線性 SGD 效果不好？透過 Kernel Approximation 引入非線性特徵',
    },
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import SGDClassifier

clf = make_pipeline(
    StandardScaler(),
    SGDClassifier(loss="log_loss", alpha=1e-4, max_iter=1000, random_state=42)
)
clf.fit(X_train, y_train)
y_pred = clf.predict(X_test)`,
  },
  kernel_approx: {
    id: 'kernel_approx',
    name: 'Kernel Approximation (核近似)',
    shortName: 'Kernel Approx',
    category: 'classification',
    sampleRange: '≥ 100,000 筆 · 非線性',
    tagline: '讓大數據也能享有非線性核技巧的加速橋樑',
    summary:
      '透過 Nystroem 或 RBFSampler 將輸入特徵顯式映射到近似的高維非線性空間，再交給線性時間複雜度的 SGDClassifier 訓練，突破傳統核 SVM 的運算瓶頸。',
    whenToUse: [
      '資料量超過 100,000 筆（傳統 RBF SVC 訓練時間過長或記憶體不足）',
      '線性 SGD 分類器或線性降維無法擬合彎曲邊界時',
    ],
    params: [
      { name: 'n_components', desc: '近似映射後的維度；數值越高越接近精確核函數，但計算成本也增加' },
      { name: 'gamma', desc: 'RBF 核寬度參數，控制非線性曲面的彎曲程度' },
    ],
    caveat: '在實務表格資料上，若記憶體允許，也可直接比較 HistGradientBoostingClassifier 的表現。',
    fallback: null,
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.kernel_approximation import Nystroem
from sklearn.linear_model import SGDClassifier

clf = make_pipeline(
    StandardScaler(),
    Nystroem(kernel="rbf", gamma=0.1, n_components=300, random_state=42),
    SGDClassifier(max_iter=1000, random_state=42)
)
clf.fit(X_train, y_train)
y_pred = clf.predict(X_test)`,
  },
  sgd_reg: {
    id: 'sgd_reg',
    name: 'SGD Regressor',
    shortName: 'SGD Regressor',
    category: 'regression',
    sampleRange: '≥ 100,000 筆大數據',
    tagline: '超過 10 萬筆大數據的快速數值預測引擎',
    summary:
      '以隨機梯度下降法訓練線性迴歸模型，計算複雜度與樣本數呈線性關係，能流暢處理百萬筆級別的連續數值預測任務。',
    whenToUse: [
      '連續數值預測任務且樣本數超過 100,000 筆',
      '高維稀疏特徵或受限記憶體環境下的快速迴歸迭代',
    ],
    params: [
      { name: 'loss', desc: '"squared_error" 為標準最小平方法；"huber" 對離群值更具穩健性' },
      { name: 'penalty', desc: '可選擇 "l2"、"l1" 或 "elasticnet" 控制權重稀疏性' },
    ],
    caveat: '務必搭配 StandardScaler，否則梯度下降容易發散或震盪無法收斂。',
    fallback: null,
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import SGDRegressor

reg = make_pipeline(
    StandardScaler(),
    SGDRegressor(loss="huber", penalty="l2", max_iter=1000, random_state=42)
)
reg.fit(X_train, y_train)
y_pred = reg.predict(X_test)`,
  },
  lasso_elastic: {
    id: 'lasso_elastic',
    name: 'Lasso / ElasticNet',
    shortName: 'Lasso / ElasticNet',
    category: 'regression',
    sampleRange: '< 100,000 筆 · 少數關鍵特徵',
    tagline: '內建特徵篩選能力的稀疏線性迴歸',
    summary:
      'Lasso 加入 L1 正則化懲罰，能將不重要特徵的係數直接壓縮為 0；ElasticNet 則同時結合 L1 與 L2，在相關特徵群聚時表現比純 Lasso 更穩定。',
    whenToUse: [
      '樣本數小於 100,000 筆的迴歸任務',
      '特徵數量龐大，但領域知識預期「只有少數特徵」真正決定結果',
      '重視模型可解釋性，希望自動淘汰雜訊欄位',
    ],
    params: [
      { name: 'alpha', desc: '正則化總強度；建議直接使用 LassoCV 或 ElasticNetCV 透過交叉驗證自動選擇' },
      { name: 'l1_ratio', desc: 'ElasticNet 中 L1 占比（1.0 等同 Lasso，接近 0 則趨近 Ridge）' },
    ],
    caveat: '特徵必須先經過標準化，否則尺度較小的特徵會被過度懲罰而誤刪。',
    fallback: null,
    playgroundMode: 'regularization',
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import ElasticNetCV

# 使用內建交叉驗證自動搜尋最佳 alpha 與 l1_ratio
reg = make_pipeline(
    StandardScaler(),
    ElasticNetCV(cv=5, l1_ratio=[0.1, 0.5, 0.9], random_state=42)
)
reg.fit(X_train, y_train)
y_pred = reg.predict(X_test)`,
  },
  ridge_svr_linear: {
    id: 'ridge_svr_linear',
    name: 'Ridge Regression / SVR (Linear)',
    shortName: 'Ridge / SVR Linear',
    category: 'regression',
    sampleRange: '< 100,000 筆 · 多數特徵有用',
    tagline: '多數特徵皆有貢獻時的穩健線性迴歸基準',
    summary:
      'Ridge 透過 L2 正則化溫和縮小所有係數以抑制多重共線性；LinearSVR 則採用 epsilon-不敏感損失函數，對微小雜訊與離群誤差更穩健。',
    whenToUse: [
      '樣本數小於 100,000 筆的連續數值預測',
      '預期大部分輸入特徵都對目標變數有一定程度的貢獻',
    ],
    params: [
      { name: 'alpha (Ridge)', desc: 'L2 正則化強度；推薦用 RidgeCV 一次評估多個候選值' },
      { name: 'epsilon / C (LinearSVR)', desc: '誤差容忍帶寬度與違反容忍帶的懲罰權重' },
    ],
    caveat: '若特徵與目標呈現明顯曲線或閾值分段關係，線性模型會出現高偏差（欠擬合）。',
    fallback: {
      type: 'algo',
      target: 'svr_rbf_ensemble',
      label: '線性迴歸誤差偏高？改用非線性 SVR(RBF) 或整合迴歸樹',
    },
    playgroundMode: 'regularization',
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import RidgeCV

reg = make_pipeline(
    StandardScaler(),
    RidgeCV(alphas=[0.01, 0.1, 1.0, 10.0, 100.0])
)
reg.fit(X_train, y_train)
y_pred = reg.predict(X_test)`,
  },
  svr_rbf_ensemble: {
    id: 'svr_rbf_ensemble',
    name: 'SVR (RBF) / Ensemble Regressors',
    shortName: 'SVR / Ensemble',
    category: 'regression',
    sampleRange: '< 100,000 筆 · 非線性',
    tagline: '處理複雜非線性與真實表格迴歸的終極主力',
    summary:
      '當特徵與目標呈現彎曲、分段或高階交互關係時，梯度提升迴歸樹 (HistGradientBoostingRegressor) 與隨機森林通常能在表格式資料取得最高準確度。',
    whenToUse: [
      '線性迴歸出現欠擬合（訓練與驗證誤差皆高）時',
      '房價估價、商品銷量預測、能源負載等真實商業表格預測',
    ],
    params: [
      { name: 'HistGradientBoostingRegressor', desc: 'learning_rate, max_iter, max_depth（支援原生缺失值與類別特徵）' },
      { name: 'RandomForestRegressor', desc: 'n_estimators, min_samples_leaf（抗過擬合能力佳）' },
    ],
    caveat: '樹狀整合模型無法外推超出訓練集範圍的趨勢數值（例如持續創新高的時間序列趨勢）。',
    fallback: null,
    code: `from sklearn.ensemble import HistGradientBoostingRegressor

reg = HistGradientBoostingRegressor(
    max_iter=300,
    learning_rate=0.05,
    max_depth=8,
    random_state=42
)
reg.fit(X_train, y_train)
y_pred = reg.predict(X_test)`,
  },
  kmeans: {
    id: 'kmeans',
    name: 'K-Means',
    shortName: 'K-Means',
    category: 'clustering',
    sampleRange: '< 10,000 筆 · 已知群數 K',
    tagline: '最經典快速的球狀分群演算法',
    summary:
      '透過反覆更新群中心（質心）與重新指派樣本，將資料切分為 K 個群組，使群內樣本到所屬質心的歐氏距離平方和（Inertia）最小化。',
    whenToUse: [
      '無標籤資料，且業務端已明確指定要分成幾群（例如 4 種會員分級）',
      '樣本數小於 10,000 筆，群集形狀大致呈現凸形／球狀且密度相近',
    ],
    params: [
      { name: 'n_clusters', desc: '群數 K；可搭配手肘法 (Elbow) 或輪廓係數 (Silhouette Score) 輔助驗證' },
      { name: 'n_init', desc: '設為 "auto" 或 10，透過多組隨機初始值避免落入局部最佳解' },
    ],
    caveat: '對離群值與特徵量綱敏感，且無法正確切分彎月形、同心圓或拉長橢圓狀群集。',
    fallback: {
      type: 'algo',
      target: 'spectral_gmm',
      label: 'K-Means 分不好（非球狀或群集重疊）？改試 Spectral 或 GMM',
    },
    playgroundMode: 'kmeans',
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

pipe = make_pipeline(
    StandardScaler(),
    KMeans(n_clusters=4, n_init="auto", random_state=42)
)
cluster_labels = pipe.fit_predict(X)`,
  },
  minibatch_kmeans: {
    id: 'minibatch_kmeans',
    name: 'MiniBatch K-Means',
    shortName: 'MiniBatch KMeans',
    category: 'clustering',
    sampleRange: '≥ 10,000 筆 · 已知群數 K',
    tagline: '專為上萬筆資料加速的輕量小批次分群',
    summary:
      '每次迭代僅隨機抽取一小批資料 (Mini-batch) 更新群中心，大幅降低記憶體與計算成本，在大型資料集上速度比標準 K-Means 快數倍且品質幾乎相當。',
    whenToUse: [
      '已知群數 K，但樣本數超過 10,000 筆的大型無標籤資料集',
      '需要低延遲或記憶體受限的分群作業（如影像色彩量化、大量顧客分群）',
    ],
    params: [
      { name: 'n_clusters', desc: '目標群數 K' },
      { name: 'batch_size', desc: '每批次抽樣筆數（建議 1024 或 2048，越大越穩定但略慢）' },
    ],
    caveat: '由於使用隨機小批次更新，最終 Inertia 略高於完整 K-Means，但實務上差異通常極微。',
    fallback: null,
    playgroundMode: 'kmeans',
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import MiniBatchKMeans

pipe = make_pipeline(
    StandardScaler(),
    MiniBatchKMeans(n_clusters=5, batch_size=1024, n_init="auto", random_state=42)
)
cluster_labels = pipe.fit_predict(X)`,
  },
  spectral_gmm: {
    id: 'spectral_gmm',
    name: 'Spectral Clustering / GMM',
    shortName: 'Spectral / GMM',
    category: 'clustering',
    sampleRange: '< 10,000 筆 · 複雜形狀',
    tagline: '處理彎月形、非球狀或橢圓重疊群集的進階方案',
    summary:
      'Spectral Clustering 透過圖論相似度矩陣與特徵向量切分非凸形狀；GMM（高斯混合模型）假設資料由多個橢圓常態分布組成，可輸出每筆資料屬於各群的機率。',
    whenToUse: [
      '已知群數 K，但 K-Means 切不開（如同心圓、雙月形或傾斜橢圓分布）',
      '需要「軟分群」（獲得每個樣本歸屬各群的機率）時優先選擇 GaussianMixture',
    ],
    params: [
      { name: 'GaussianMixture', desc: 'n_components, covariance_type ("full" 可擬合任意角度橢圓)' },
      { name: 'SpectralClustering', desc: 'n_clusters, affinity ("nearest_neighbors" 適合流形結構)' },
    ],
    caveat: 'Spectral Clustering 需建立相似度矩陣，樣本數過大時記憶體消耗顯著提升。',
    fallback: null,
    playgroundMode: 'kmeans',
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.mixture import GaussianMixture

# GMM 支援軟分群，可同時取得分群結果與歸屬機率
pipe = make_pipeline(
    StandardScaler(),
    GaussianMixture(n_components=4, covariance_type="full", random_state=42)
)
probs = pipe.fit(X).predict_proba(X)
clusters = pipe.predict(X)`,
  },
  meanshift_vbgmm: {
    id: 'meanshift_vbgmm',
    name: 'MeanShift / VBGMM (與現代推薦 HDBSCAN)',
    shortName: 'MeanShift / VBGMM',
    category: 'clustering',
    sampleRange: '< 10,000 筆 · 未知群數',
    tagline: '無需事先指定群數 K 的自動群落探索',
    summary:
      'MeanShift 沿著核密度梯度自動尋找密度高峰作為群心；VBGMM（變分貝氏高斯混合）會自動將多餘群組權重歸零。新版 Scikit-Learn (1.3+) 中的 HDBSCAN 亦是實務首選。',
    whenToUse: [
      '探索性資料分析階段，完全不知道資料應分成幾群',
      '樣本數小於 10,000 筆，希望演算法自動發現自然群數並辨識雜訊離群點',
    ],
    params: [
      { name: 'MeanShift', desc: 'bandwidth（搜尋半徑，可用 estimate_bandwidth 自動估計）' },
      { name: 'HDBSCAN', desc: 'min_cluster_size（構成一個獨立群集所需的最小樣本數，雜訊標為 -1）' },
    ],
    caveat: 'MeanShift 的時間複雜度接近 O(n²)，樣本超過 1 萬筆時建議改用 HDBSCAN 或抽樣估計 K 值。',
    fallback: null,
    code: `from sklearn.preprocessing import StandardScaler
from sklearn.cluster import MeanShift, HDBSCAN

X_scaled = StandardScaler().fit_transform(X)

# 官方地圖經典：MeanShift 自動找尋密度中心
ms_labels = MeanShift().fit_predict(X_scaled)

# 現代 Scikit-Learn (1.3+) 實務推薦：自動偵測群數並標記離群雜訊 (-1)
hdb_labels = HDBSCAN(min_cluster_size=15).fit_predict(X_scaled)`,
  },
  pca: {
    id: 'pca',
    name: 'PCA (Randomized PCA)',
    shortName: 'Randomized PCA',
    category: 'dimensionality',
    sampleRange: '所有規模 · 線性降維',
    tagline: '最通用的線性降維、視覺化與特徵壓縮工具',
    summary:
      '透過正交線性轉換找出資料變異數最大的主成分軸 (Principal Components)，將高維特徵投影至低維空間，常用於 2D/3D 探索視覺化、去雜訊與加速模型訓練。',
    whenToUse: [
      '想將高維數值特徵投影至 2 維或 3 維觀察整體分布結構',
      '特徵之間存在高度多重共線性，想壓縮欄位並保留 95% 以上資訊量',
    ],
    params: [
      { name: 'n_components', desc: '目標維度整數（如 2），或小數（如 0.95 代表自動保留 95% 累積解釋變異量）' },
      { name: 'svd_solver', desc: '"randomized" 適合高維大型矩陣，可大幅加快奇異值分解速度' },
    ],
    caveat: 'PCA 僅捕捉線性投影方向，若資料點分布於捲曲的非線性流形（如瑞士捲），線性投影會造成不同區域重疊。',
    fallback: {
      type: 'node',
      target: 'dim_10k',
      label: '線性 PCA 無法保留結構？依樣本數選擇非線性降維方法',
    },
    playgroundMode: 'pca',
    code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

# 保留 95% 的資料變異量（若要畫散點圖可改為 n_components=2）
pipe = make_pipeline(
    StandardScaler(),
    PCA(n_components=0.95, svd_solver="auto", random_state=42)
)
X_reduced = pipe.fit_transform(X)`,
  },
  isomap_spectral: {
    id: 'isomap_spectral',
    name: 'Isomap / Spectral Embedding',
    shortName: 'Isomap / Spectral',
    category: 'dimensionality',
    sampleRange: '< 10,000 筆 · 非線性流形',
    tagline: '能攤平「瑞士捲」的幾何測地線流形學習',
    summary:
      '流形學習 (Manifold Learning) 不只計算直線歐氏距離，而是先構建近鄰圖並沿著曲面計算最短路徑（測地線距離），藉此將彎曲高維結構展開為低維平面。',
    whenToUse: [
      'PCA 投影結果混雜重疊，懷疑資料實際位於彎曲非線性低維流形上',
      '樣本數小於 10,000 筆（計算全域距離矩陣與圖最短路徑成本較高）',
    ],
    params: [
      { name: 'n_neighbors', desc: '建構局部鄰域圖的鄰居數；太小圖會斷裂，太大會捷徑短路破壞流形' },
      { name: 'n_components', desc: '降維後的目標維度（常見為 2 或 3）' },
    ],
    caveat: '若資料含有強烈雜訊或密度極不均勻，鄰域圖容易產生錯誤捷徑連線。',
    fallback: {
      type: 'algo',
      target: 'lle',
      label: '全域測地線展開仍不理想？改試局部線性嵌入 (LLE)',
    },
    code: `from sklearn.preprocessing import StandardScaler
from sklearn.manifold import Isomap

X_scaled = StandardScaler().fit_transform(X)
X_2d = Isomap(n_neighbors=10, n_components=2).fit_transform(X_scaled)`,
  },
  lle: {
    id: 'lle',
    name: 'LLE (Locally Linear Embedding)',
    shortName: 'LLE',
    category: 'dimensionality',
    sampleRange: '< 10,000 筆 · 局部流形',
    tagline: '保持局部鄰域重建關係的非線性降維',
    summary:
      '假設每個資料點皆可由其最近鄰居的線性組合重建，並在低維空間中盡可能保持相同的局部重建權重，擅長還原局部幾何結構。',
    whenToUse: [
      'Isomap 效果仍不佳，且資料在每個小區域內皆呈現局部線性流形特性',
      '高維視覺化探索時，實務上也常與 t-SNE (TSNE) 交互對照比較',
    ],
    params: [
      { name: 'n_neighbors', desc: '每個點用於局部線性重建的鄰居數' },
      { name: 'method', desc: '推薦使用 "modified" (MLLE)，比標準版更能避免座標退化重疊' },
    ],
    caveat: 'LLE 擅長保持局部關係，但對大尺度全域距離的保留通常不如 Isomap。',
    fallback: null,
    code: `from sklearn.preprocessing import StandardScaler
from sklearn.manifold import LocallyLinearEmbedding

X_scaled = StandardScaler().fit_transform(X)
lle = LocallyLinearEmbedding(
    n_neighbors=12,
    n_components=2,
    method="modified",
    random_state=42
)
X_2d = lle.fit_transform(X_scaled)`,
  },
};

export const DECISION_NODES: Record<string, DecisionNode> = {
  start: {
    id: 'start',
    shortLabel: '樣本 > 50？',
    question: '你的資料樣本數大於 50 筆嗎？',
    hint: '統計學習模型需要足夠的觀察樣本才能區分真實規律與隨機雜訊，少於 50 筆極易嚴重過擬合。',
    threshold: '> 50 samples',
    yes: { type: 'node', target: 'category', label: '是，大於 50 筆' },
    no: { type: 'advice', target: 'more_data', label: '否，50 筆以下' },
  },
  category: {
    id: 'category',
    shortLabel: '預測類別？',
    question: '你要預測或劃分的是「類別 (Category)」嗎？',
    hint: '例如：客戶會不會流失（是／否）、影像是貓或狗、新聞屬於哪個分類，或是將會員劃分為不同客群。',
    yes: { type: 'node', target: 'labeled', label: '是，目標為類別或分組' },
    no: { type: 'node', target: 'quantity', label: '否，不是類別任務' },
  },
  labeled: {
    id: 'labeled',
    shortLabel: '有標籤？',
    question: '你的訓練資料有「正確答案標籤 (Labeled Data)」嗎？',
    hint: '每筆資料都有已知的正確類別屬於監督式學習（分類）；沒有任何正確類別屬於非監督式學習（分群）。',
    yes: { type: 'node', target: 'clf_100k', label: '有標籤 → 分類任務' },
    no: { type: 'node', target: 'clust_k_known', label: '無標籤 → 分群任務' },
  },
  clf_100k: {
    id: 'clf_100k',
    shortLabel: '樣本 < 100K？',
    question: '分類資料的樣本數小於 100,000 (10萬) 筆嗎？',
    hint: '10 萬筆是單機傳統估計器與隨機梯度下降 (SGD) 大數據引擎的關鍵效能分水嶺。',
    threshold: '< 100K samples',
    yes: { type: 'algo', target: 'linear_svc', label: '是，小於 10 萬筆' },
    no: { type: 'algo', target: 'sgd_clf', label: '否，10 萬筆以上' },
  },
  clf_text: {
    id: 'clf_text',
    shortLabel: '文字資料？',
    question: '你的輸入特徵是「文字資料 (Text Data)」嗎？',
    hint: '例如商品評論、新聞文章、客服郵件等經由詞袋模型或 TF-IDF 轉換的高維稀疏特徵。',
    yes: { type: 'algo', target: 'naive_bayes', label: '是，文字語料資料' },
    no: { type: 'algo', target: 'knn_clf', label: '否，一般數值或表格資料' },
  },
  clust_k_known: {
    id: 'clust_k_known',
    shortLabel: '已知群數？',
    question: '你事先知道應該將資料分成「幾群 (Number of Categories)」嗎？',
    hint: '例如行銷企劃已明訂需要將會員切為高／中／低 3 群，或者你希望演算法自行探索自然群數。',
    yes: { type: 'node', target: 'clust_10k_known', label: '知道目標群數 K' },
    no: { type: 'node', target: 'clust_10k_unknown', label: '不知道應分幾群' },
  },
  clust_10k_known: {
    id: 'clust_10k_known',
    shortLabel: '樣本 < 10K？',
    question: '分群資料的樣本數小於 10,000 (1萬) 筆嗎？',
    hint: '當樣本數突破 1 萬筆時，使用小批次演算法能在維持分群品質下大幅縮短運算時間。',
    threshold: '< 10K samples',
    yes: { type: 'algo', target: 'kmeans', label: '是，小於 1 萬筆' },
    no: { type: 'algo', target: 'minibatch_kmeans', label: '否，1 萬筆以上' },
  },
  clust_10k_unknown: {
    id: 'clust_10k_unknown',
    shortLabel: '樣本 < 10K？',
    question: '未知群數的分群資料樣本數小於 10,000 (1萬) 筆嗎？',
    hint: '自動決定群數的傳統演算法（如 MeanShift）計算複雜度高，超過 1 萬筆時會非常耗時。',
    threshold: '< 10K samples',
    yes: { type: 'algo', target: 'meanshift_vbgmm', label: '是，小於 1 萬筆' },
    no: { type: 'advice', target: 'tough_luck', label: '否，1 萬筆以上' },
  },
  quantity: {
    id: 'quantity',
    shortLabel: '預測數值？',
    question: '你要預測的是連續「數值 (Quantity)」嗎？',
    hint: '例如：房屋成交價、明日氣溫、季度營業額、轉換率或設備剩餘壽命。',
    yes: { type: 'node', target: 'reg_100k', label: '是 → 迴歸任務' },
    no: { type: 'node', target: 'dim_red', label: '否，探索資料結構' },
  },
  reg_100k: {
    id: 'reg_100k',
    shortLabel: '樣本 < 100K？',
    question: '迴歸資料的樣本數小於 100,000 (10萬) 筆嗎？',
    hint: '超過 10 萬筆的連續數值預測建議優先採用 SGDRegressor 以確保記憶體與運算效率。',
    threshold: '< 100K samples',
    yes: { type: 'node', target: 'reg_few_features', label: '是，小於 10 萬筆' },
    no: { type: 'algo', target: 'sgd_reg', label: '否，10 萬筆以上' },
  },
  reg_few_features: {
    id: 'reg_few_features',
    shortLabel: '少數關鍵特徵？',
    question: '你預期「只有少數特徵」才是真正重要的嗎？',
    hint: '若輸入欄位高達數十或上百個，但多數可能為雜訊，應選用具 L1 自動特徵篩選能力的稀疏迴歸。',
    yes: { type: 'algo', target: 'lasso_elastic', label: '是，只有少數特徵關鍵' },
    no: { type: 'algo', target: 'ridge_svr_linear', label: '否，多數特徵皆有貢獻' },
  },
  dim_red: {
    id: 'dim_red',
    shortLabel: '降維視覺化？',
    question: '你的目的是「降維 / 視覺化 / 壓縮特徵 (Just looking)」嗎？',
    hint: '希望將高維資料投影到 2D/3D 觀察分布，或去除冗餘共線特徵並保留主要變異資訊。',
    yes: { type: 'algo', target: 'pca', label: '是 → 降維任務' },
    no: { type: 'advice', target: 'predicting_structure', label: '否，預測其他複雜結構' },
  },
  dim_10k: {
    id: 'dim_10k',
    shortLabel: '樣本 < 10K？',
    question: '降維資料的樣本數小於 10,000 (1萬) 筆嗎？',
    hint: '非線性流形學習（Isomap、Spectral Embedding、LLE）需建立點對點鄰域圖，樣本過多會導致記憶體飆升。',
    threshold: '< 10K samples',
    yes: { type: 'algo', target: 'isomap_spectral', label: '是，小於 1 萬筆' },
    no: { type: 'algo', target: 'kernel_approx', label: '否，1 萬筆以上' },
  },
};

export const ADVICE_ENDPOINTS: Record<string, AdviceEndpoint> = {
  more_data: {
    id: 'more_data',
    shortLabel: '蒐集更多資料',
    title: '請先蒐集更多資料 (Get More Data)',
    subtitle: '樣本數 ≤ 50 筆',
    desc: '當樣本數小於 50 筆時，統計估計的變異數過大，多數機器學習模型無法可靠區分「真實訊號」與「隨機雜訊」。',
    tips: [
      '優先回到業務現場、透過實驗設計或資料增強策略擴充訓練樣本。',
      '若受限於領域成本無法增加樣本，建議改用專家規則、傳統統計檢定（如 t-test）或強先驗的貝氏推論。',
      '若資料為文字或影像，可優先評估預訓練基礎模型的 Zero-shot / Few-shot 能力，而非從零訓練 Scikit-Learn 模型。',
    ],
  },
  tough_luck: {
    id: 'tough_luck',
    shortLabel: 'Tough Luck',
    title: '棘手情境：大量樣本且未知群數 (Tough Luck)',
    subtitle: '無標籤 · 未知群數 · ≥ 10,000 筆',
    desc: '官方地圖幽默地標記此處為「Tough Luck」，因為超過 1 萬筆資料又不知道要分幾群，傳統自動分群演算法的計算量會迅速爆炸。不過現代實務仍有可行解法。',
    tips: [
      '兩階段抽樣法：先隨機抽樣 3,000 ~ 5,000 筆資料，以 MeanShift、HDBSCAN 或輪廓係數找出合理的群數 K，再對全量資料執行 MiniBatchKMeans。',
      '使用 Scikit-Learn 1.3+ 內建的 HDBSCAN 或 BIRCH，在大規模資料下的分群效率遠優於傳統 MeanShift。',
      '分群前先透過 Randomized PCA 壓縮維度，可同時加速距離計算並緩解高維距離失真。',
    ],
  },
  predicting_structure: {
    id: 'predicting_structure',
    shortLabel: '預測複雜結構',
    title: '預測複雜結構 (Predicting Structure)',
    subtitle: '超出基礎四大任務範疇',
    desc: '若任務既非分類、迴歸、分群，亦非單純降維（例如異常偵測、關聯規則挖掘、推薦系統、圖網路或序列預測），則屬於基礎 Cheat-Sheet 之外的專項領域。',
    tips: [
      '異常偵測 (Outlier / Anomaly Detection)：可直接使用 Scikit-Learn 的 IsolationForest 或 LocalOutlierFactor。',
      '時間序列預測：建議搭配滯後特徵 (Lag Features) 使用梯度提升樹，或採用 Statsmodels / Prophet。',
      '推薦系統與圖資料：可參考矩陣分解 (TruncatedSVD)、Implicit 或 PyTorch Geometric。',
    ],
  },
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    tag: '分類 · 文字語料',
    sampleCount: '8,000 筆',
    scenario:
      '電商平台收集了 8,000 則已人工標記「正面／負面」的顧客評論，想建立情感分析模型。你先試過 LinearSVC，但希望找更貼合高維文字特性且訓練極快的經典模型，依據官方地圖應選擇哪一個？',
    options: [
      'Naive Bayes (MultinomialNB)',
      'K-Means',
      'SGD Regressor',
      'Lasso',
    ],
    answer: 0,
    algoId: 'naive_bayes',
    pathSummary: ['> 50 筆', '預測類別', '有標籤', '< 100K', 'LinearSVC 效果不佳', '文字資料'],
    explanation:
      '樣本數 8,000 (< 100K)、屬於有標籤的分類任務，當 LinearSVC 不足且輸入為「文字資料 (Text Data)」時，官方地圖會直接引導至 Naive Bayes。',
  },
  {
    id: 2,
    tag: '分類 · 大規模資料',
    sampleCount: '500,000 筆',
    scenario:
      '某金融機構有 50 萬筆歷史信用卡交易紀錄（含是否違約標籤），要建立信用違約分類模型。根據 Scikit-Learn Map，第一優先嘗試的演算法是哪一個？',
    options: [
      'KNeighbors Classifier',
      'Linear SVC',
      'SGD Classifier',
      'Spectral Clustering',
    ],
    answer: 2,
    algoId: 'sgd_clf',
    pathSummary: ['> 50 筆', '預測類別', '有標籤', '≥ 100K 筆'],
    explanation:
      '樣本數 50 萬筆已超過 100,000 筆的關鍵門檻！在分類分支中 ≥ 100K 樣本應優先採用 SGD Classifier，以避免記憶體不足與訓練時間過長。',
  },
  {
    id: 3,
    tag: '迴歸 · 稀疏特徵篩選',
    sampleCount: '3,000 筆',
    scenario:
      '你手上有 3,000 筆房產成交紀錄與 120 個細碎欄位，要預測實際成交金額（連續數值），但估價專家指出真正關鍵的影響因子大約只有其中 10 個欄位。地圖建議優先使用哪一組？',
    options: [
      'Ridge Regression',
      'Lasso / ElasticNet',
      'MeanShift',
      'Randomized PCA',
    ],
    answer: 1,
    algoId: 'lasso_elastic',
    pathSummary: ['> 50 筆', '非類別', '預測數值', '< 100K', '少數特徵重要'],
    explanation:
      '預測連續數值屬於迴歸、樣本 < 100K，且符合「只有少數特徵是重要的 (Few features should be important)」，地圖指向具 L1 自動篩選能力的 Lasso 或 ElasticNet。',
  },
  {
    id: 4,
    tag: '分群 · 大於 1 萬筆',
    sampleCount: '45,000 筆',
    scenario:
      '行銷團隊提供 45,000 筆無標籤的會員消費行為特徵，明確要求將會員切分為 5 個行銷分群。依據地圖應直接選用哪個估計器？',
    options: ['K-Means', 'MiniBatch K-Means', 'MeanShift', 'Isomap'],
    answer: 1,
    algoId: 'minibatch_kmeans',
    pathSummary: ['> 50 筆', '預測類別', '無標籤', '已知群數 K', '≥ 10K 筆'],
    explanation:
      '無標籤分群且已知要分 5 群，但樣本數 45,000 筆大於 10,000 筆的分群門檻，因此官方地圖建議使用小批次加速的 MiniBatch K-Means。',
  },
  {
    id: 5,
    tag: '降維 · 探索視覺化',
    sampleCount: '2,000 筆',
    scenario:
      '你取得一份 2,000 筆、包含 50 個數值欄位的工業感測器資料，沒有任何標籤，僅想先降維至 2D 畫出散點圖檢查資料分布。第一步應該選什麼？',
    options: [
      'PCA (Randomized PCA)',
      'Linear SVC',
      'SGD Regressor',
      'Naive Bayes',
    ],
    answer: 0,
    algoId: 'pca',
    pathSummary: ['> 50 筆', '非類別', '非數值', '降維視覺化'],
    explanation:
      '既非預測類別亦非預測連續數值，目的是降維探索（Just looking），地圖的降維入口第一站即為 Randomized PCA；若線性投影效果不佳才繼續嘗試 Isomap / LLE。',
  },
  {
    id: 6,
    tag: '分群 · 非球狀重疊結構',
    sampleCount: '2,500 筆',
    scenario:
      '你對 2,500 筆無標籤地理感測資料執行 K-Means（已知分成 3 群），但視覺化後發現群集呈現彎月與同心圓狀，K-Means 切得一團糟。沿著地圖的「Not Working?」路徑下一步該選？',
    options: [
      'MiniBatch K-Means',
      'Spectral Clustering / GMM',
      'Lasso / ElasticNet',
      'SGD Classifier',
    ],
    answer: 1,
    algoId: 'spectral_gmm',
    pathSummary: ['無標籤', '已知群數 K', '< 10K', 'K-Means 效果不佳'],
    explanation:
      '在已知群數且樣本 < 10K 的分支中，當 K-Means 因非球狀或橢圓重疊而表現不佳時，官方地圖會引導切換至 Spectral Clustering 或高斯混合模型 (GMM)。',
  },
  {
    id: 7,
    tag: '降維 · 非線性流形',
    sampleCount: '4,000 筆',
    scenario:
      '你對 4,000 筆高維影像特徵做了 PCA，發現不同姿態在 2D 平面上全部疊在一起（線性降維失效）。你打算改用非線性流形降維，沿著地圖的下一步會先推薦哪一組？',
    options: [
      'Kernel Approximation',
      'Isomap / Spectral Embedding',
      'MeanShift / VBGMM',
      'Ridge Regression',
    ],
    answer: 1,
    algoId: 'isomap_spectral',
    pathSummary: ['降維', 'PCA 效果不佳', '< 10K 筆'],
    explanation:
      'PCA 效果不理想後會先檢查樣本數是否 < 10K；4,000 筆小於 1 萬筆門檻，因此優先進入 Isomap / Spectral Embedding（若仍不滿意才進到 LLE）。',
  },
  {
    id: 8,
    tag: '迴歸 · 非線性升級',
    sampleCount: '12,000 筆',
    scenario:
      '你在預測 12,000 筆外送訂單的預估送達時間（分鐘），所有 25 個特徵幾乎都有貢獻。你先跑了 Ridge Regression，但殘差圖顯示明顯非線性曲線導致誤差偏高。下一步該切換為？',
    options: [
      'SVR (RBF) / Ensemble Regressors',
      'SGD Regressor',
      'Naive Bayes',
      'K-Means',
    ],
    answer: 0,
    algoId: 'svr_rbf_ensemble',
    pathSummary: ['迴歸', '< 100K', '多數特徵重要', 'Ridge 效果不佳'],
    explanation:
      '樣本 < 100K 且多數特徵皆有貢獻時，先以 Ridge / LinearSVR 建立線性基準；當線性模型欠擬合時，官方地圖指向非線性的 SVR (RBF) 或 Ensemble Regressors（如 HistGradientBoostingRegressor）。',
  },
];
