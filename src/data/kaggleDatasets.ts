export interface KaggleMvpDataset {
  title: string;
  kaggleSlug: string;
  url: string;
  sizeMeta: string;
  difficulty: '入門 MVP' | '進階 MVP' | '實戰 MVP';
  scenario: string;
  whyChoose: string;
  mvpGoal: string;
}

export const KAGGLE_MVP_DATASETS: Record<string, KaggleMvpDataset[]> = {
  linear_svc: [
    {
      title: 'Breast Cancer Wisconsin (Diagnostic)',
      kaggleSlug: 'uciml/breast-cancer-wisconsin-data',
      url: 'https://www.kaggle.com/datasets/uciml/breast-cancer-wisconsin-data',
      sizeMeta: '569 筆 · 30 數值特徵 · 二元分類',
      difficulty: '入門 MVP',
      scenario:
        '依據細針抽吸影像萃取出的 30 項細胞核幾何特徵（半徑、紋理、對稱度等），協助醫師判斷腫瘤屬於良性或惡性。',
      whyChoose:
        '樣本量落在 50~100K 區間且所有特徵皆為連續數值，線性可分性高，最適合驗證「StandardScaler + LinearSVC」基準管線的威力。',
      mvpGoal: '比較「有／無標準化」對收斂速度與準確率的顯著差異。',
    },
    {
      title: 'Telco Customer Churn',
      kaggleSlug: 'blastchar/telco-customer-churn',
      url: 'https://www.kaggle.com/datasets/blastchar/telco-customer-churn',
      sizeMeta: '7,043 筆 · 21 混合特徵 · 二元分類',
      difficulty: '進階 MVP',
      scenario:
        '電信商根據客戶合約長短、月費金額、加值服務與繳費方式，提前預測哪些用戶下個月即將解約流失。',
      whyChoose:
        '經過 One-Hot 編碼後特徵維度增加，LinearSVC 能極快跑出穩定商業基準線（Baseline），再決定是否值得換更複雜的模型。',
      mvpGoal: '練習 ColumnTransformer 搭配 LinearSVC 並觀察超參數 C 的影響。',
    },
    {
      title: 'IMDB Dataset of 50K Movie Reviews',
      kaggleSlug: 'lakshmi25npathi/imdb-dataset-of-50k-movie-reviews',
      url: 'https://www.kaggle.com/datasets/lakshmi25npathi/imdb-dataset-of-50k-movie-reviews',
      sizeMeta: '50,000 筆 · 高維稀疏文字 · 情感分類',
      difficulty: '實戰 MVP',
      scenario:
        '分析 5 萬則電影長評論文字內容，自動辨識觀眾對電影給予正面好評或負面差評。',
      whyChoose:
        '樣本 < 100K 且 TF-IDF 轉換後產生數萬個稀疏詞彙維度，這正是 LinearSVC 在高維空間最擅長、速度遠勝非線性核函數的主場。',
      mvpGoal: '用 TfidfVectorizer + LinearSVC 在數秒內達成 88%+ 情感分類準確率。',
    },
  ],

  naive_bayes: [
    {
      title: 'SMS Spam Collection Dataset',
      kaggleSlug: 'uciml/sms-spam-collection-dataset',
      url: 'https://www.kaggle.com/datasets/uciml/sms-spam-collection-dataset',
      sizeMeta: '5,572 筆 · 短文字訊息 · 垃圾信分類',
      difficulty: '入門 MVP',
      scenario:
        '電信系統即時掃描手機簡訊內容，攔截詐騙與廣告垃圾簡訊（Spam），只放行正常通訊簡訊（Ham）。',
      whyChoose:
        '垃圾簡訊高度依賴關鍵字出現頻率（如 free、win、urgent），MultinomialNB 的詞頻條件機率假設幾乎是為此情境量身打造。',
      mvpGoal: '5 分鐘內完成經典的文字分類 MVP，觀察 alpha 平滑係數的作用。',
    },
    {
      title: 'Fake and Real News Dataset',
      kaggleSlug: 'clmentbisaillon/fake-and-real-news-dataset',
      url: 'https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset',
      sizeMeta: '44,898 篇 · 新聞標題與內文 · 二元分類',
      difficulty: '進階 MVP',
      scenario:
        '媒體查核平台比對路透社等正規新聞與假訊息網站文章，自動標記疑似不實新聞供人工優先複審。',
      whyChoose:
        '屬於典型的 < 100K 文字語料，資料量達數萬篇仍可在 1 秒內完成 MultinomialNB 訓練，並可直接檢視最具區辨力的正反關鍵詞。',
      mvpGoal: '透過 feature_log_prob_ 找出最容易觸發假新聞判定的高權重詞彙。',
    },
    {
      title: 'IMDB Dataset of 50K Movie Reviews',
      kaggleSlug: 'lakshmi25npathi/imdb-dataset-of-50k-movie-reviews',
      url: 'https://www.kaggle.com/datasets/lakshmi25npathi/imdb-dataset-of-50k-movie-reviews',
      sizeMeta: '50,000 筆 · 影評長文本 · 情感分類',
      difficulty: '實戰 MVP',
      scenario:
        '影音串流平台想對大量使用者評論做自動化正負口碑監控，快速彙整新片上映後的輿情走向。',
      whyChoose:
        '與 LinearSVC 使用同一份資料集對照實驗，最能直觀體會地圖上「文字資料改試 Naive Bayes」的極速基準優勢。',
      mvpGoal: '比較 MultinomialNB 與 ComplementNB 在加入 bigram (1,2) 後的提升幅度。',
    },
  ],

  knn_clf: [
    {
      title: 'Palmer Archipelago (Antarctica) Penguin Data',
      kaggleSlug: 'parulpandey/palmer-archipelago-antarctica-penguin-data',
      url: 'https://www.kaggle.com/datasets/parulpandey/palmer-archipelago-antarctica-penguin-data',
      sizeMeta: '344 筆 · 4 數值體態特徵 · 3 類分類',
      difficulty: '入門 MVP',
      scenario:
        '生態研究團隊依據南極企鵝的喙長、喙深、鰭長與體重，自動分辨 Adelie、Chinstrap 與 Gentoo 三種企鵝。',
      whyChoose:
        '特徵維度低（無維度災難）且三物種在特徵空間呈現清晰的局部群聚，非常適合搭配標準化畫出 2D KNN 決策邊界。',
      mvpGoal: '用交叉驗證畫出 K=1~25 的驗證曲線，找出最佳 n_neighbors。',
    },
    {
      title: 'Iris Species',
      kaggleSlug: 'uciml/iris',
      url: 'https://www.kaggle.com/datasets/uciml/iris',
      sizeMeta: '150 筆 · 4 花部測量值 · 3 類分類',
      difficulty: '入門 MVP',
      scenario:
        '植物學入門經典案例：透過花萼與花瓣的長寬四項數據，區分三種不同品種的鳶尾花。',
      whyChoose:
        '小規模且無雜訊，能瞬間驗證「近鄰距離投票」直覺，特別適合測試 uniform 與 distance 權重的邊界差異。',
      mvpGoal: '觀察花瓣特徵如何主導距離計算，建立 KNN 距離尺度的核心直覺。',
    },
    {
      title: 'Red Wine Quality',
      kaggleSlug: 'uciml/red-wine-quality-cortez-et-al-2003',
      url: 'https://www.kaggle.com/datasets/uciml/red-wine-quality-cortez-et-al-2003',
      sizeMeta: '1,599 筆 · 11 理化指標 · 品質分級',
      difficulty: '進階 MVP',
      scenario:
        '酒莊根據酸度、殘糖、二氧化硫與酒精濃度等 11 項實驗室指標，預測紅酒是否能達到「優質（評分 ≥ 7）」標準。',
      whyChoose:
        '線性模型在此資料容易表現平平，而特徵皆為數值且尺度差異極大（如 pH 約 3、總二氧化硫達 100+），是體驗 KNN 必須標準化的最佳教材。',
      mvpGoal: '比較線性 LinearSVC 與標準化後 KNN 的分類表現，理解非線性局部邊界。',
    },
  ],

  svc_ensemble: [
    {
      title: 'Titanic - Machine Learning from Disaster',
      kaggleSlug: 'c/titanic',
      url: 'https://www.kaggle.com/c/titanic',
      sizeMeta: '891 筆 · 混合欄位含缺失值 · 二元分類',
      difficulty: '入門 MVP',
      scenario:
        '根據艙等、性別、年齡、同行親屬數與票價等歷史乘客資料，預測鐵達尼號船難中的乘客生還機率。',
      whyChoose:
        '特徵間存在強烈非線性交互作用（例如「頭等艙女性」與「三等艙男性」生還率懸殊）且含有缺失值，最能展現隨機森林與梯度提升樹的威力。',
      mvpGoal: '用 HistGradientBoostingClassifier 直接處理缺失值，對比線性模型提升。',
    },
    {
      title: 'Heart Failure Prediction Dataset',
      kaggleSlug: 'fedesoriano/heart-failure-prediction',
      url: 'https://www.kaggle.com/datasets/fedesoriano/heart-failure-prediction',
      sizeMeta: '918 筆 · 11 臨床檢查特徵 · 二元分類',
      difficulty: '進階 MVP',
      scenario:
        '整合五家醫院的臨床檢查指標（胸痛類型、膽固醇、運動心電圖 ST 斜率等），預測病患是否罹患心臟衰竭風險。',
      whyChoose:
        '醫療特徵常呈現非線性閾值效應（過高與過低皆危險），RBF SVC 與梯度提升樹能精準捕捉這類非線性風險邊界。',
      mvpGoal: '比較 RBF SVC（需縮放）與 RandomForest（免縮放）的 ROC-AUC 與召回率。',
    },
    {
      title: 'Default of Credit Card Clients (Taiwan)',
      kaggleSlug: 'uciml/default-of-credit-card-clients-dataset',
      url: 'https://www.kaggle.com/datasets/uciml/default-of-credit-card-clients-dataset',
      sizeMeta: '30,000 筆 · 23 帳單還款特徵 · 信用違約',
      difficulty: '實戰 MVP',
      scenario:
        '預測台灣銀行 3 萬名信用卡持卡人下個月是否會發生帳單違約，協助風控部門提前調整信用額度。',
      whyChoose:
        '3 萬筆屬於中小規模表格式實戰上限：此時 RBF SVC 開始明顯變慢，正好體驗現代 HistGradientBoostingClassifier 兼具速度與高精度的實戰優勢。',
      mvpGoal: '實際計時對比 RBF SVC 與 HistGradientBoosting 在 3 萬筆表格資料的耗時與 AUC。',
    },
  ],

  sgd_clf: [
    {
      title: 'Credit Card Fraud Detection',
      kaggleSlug: 'mlg-ulb/credit-card-fraud-detection',
      url: 'https://www.kaggle.com/datasets/mlg-ulb/credit-card-fraud-detection',
      sizeMeta: '284,807 筆 · 30 數值特徵 · 盜刷偵測',
      difficulty: '入門 MVP',
      scenario:
        '從近 28.5 萬筆歐洲信用卡交易紀錄中，極速攔截占比僅 0.17% 的異常盜刷交易。',
      whyChoose:
        '資料量遠超官方地圖 100K 筆分水嶺！SGDClassifier 搭配 class_weight="balanced" 能在數秒內訓練完畢，輕鬆應付大型交易流。',
      mvpGoal: '設定 loss="log_loss" 與類別平衡權重，建立大數據詐欺偵測極速基準。',
    },
    {
      title: 'Personal Key Indicators of Heart Disease (CDC)',
      kaggleSlug: 'kamilpytlak/personal-key-indicators-of-heart-disease',
      url: 'https://www.kaggle.com/datasets/kamilpytlak/personal-key-indicators-of-heart-disease',
      sizeMeta: '319,795 筆 · 18 健康習慣特徵 · 風險篩檢',
      difficulty: '進階 MVP',
      scenario:
        '利用美國疾管署近 32 萬名成年人的生活習慣問卷（抽菸、BMI、睡眠、糖尿病史），預測心臟病風險。',
      whyChoose:
        '樣本超過 30 萬筆且需標準化與編碼，能清楚感受為什麼地圖在 ≥ 100K 樣本時直接指向隨機梯度下降而非傳統 SVM。',
      mvpGoal: '比較 loss="hinge"（線性 SVM）與 loss="log_loss"（邏輯斯迴歸）的 PR-AUC。',
    },
    {
      title: 'PaySim Synthetic Mobile Money Fraud',
      kaggleSlug: 'ealaxi/paysim1',
      url: 'https://www.kaggle.com/datasets/ealaxi/paysim1',
      sizeMeta: '6,362,620 筆 · 行動支付流水 · 串流學習',
      difficulty: '實戰 MVP',
      scenario:
        '面對超過 636 萬筆行動支付轉帳與提現紀錄，在單機記憶體有限的情況下建立詐欺交易即時識別模型。',
      whyChoose:
        '千萬級別資料無法一次放進傳統分類器記憶體，完美發揮 SGDClassifier 獨有的 partial_fit() 分批線上增量學習能力。',
      mvpGoal: '用 pandas read_csv(chunksize=100000) 搭配 partial_fit() 完成分批訓練 MVP。',
    },
  ],

  kernel_approx: [
    {
      title: 'Forest Cover Type Dataset',
      kaggleSlug: 'uciml/forest-cover-type-dataset',
      url: 'https://www.kaggle.com/datasets/uciml/forest-cover-type-dataset',
      sizeMeta: '581,012 筆 · 54 地形土壤特徵 · 7 類林相',
      difficulty: '入門 MVP',
      scenario:
        '依據海拔高度、坡度、水源距離與土壤類型等衛星地理資料，自動判讀 58 萬塊林地的優勢樹種覆蓋類型。',
      whyChoose:
        '樣本超過 58 萬筆（RBF SVC 完全跑不動），但地形與林相間存在明顯非線性邊界，正是 Nystroem / RBFSampler + SGDClassifier 展現奇效的教科書案例。',
      mvpGoal: '對比純 SGDClassifier 與加入 Nystroem(n_components=300) 後準確率的顯著躍升。',
    },
    {
      title: 'Credit Card Fraud Detection',
      kaggleSlug: 'mlg-ulb/credit-card-fraud-detection',
      url: 'https://www.kaggle.com/datasets/mlg-ulb/credit-card-fraud-detection',
      sizeMeta: '284,807 筆 · 30 連續特徵 · 非線性異常',
      difficulty: '進階 MVP',
      scenario:
        '在近 28.5 萬筆信用卡交易中，當線性 SGDClassifier 無法捕捉複雜的盜刷特徵組合時，引入非線性核映射提升召回率。',
      whyChoose:
        '特徵已完成匿名化 PCA 轉換且筆數 > 100K，非常適合驗證官方地圖「SGD 效果不好 → 接 Kernel Approximation」的完整路徑。',
      mvpGoal: '調整 RBFSampler 的 gamma 與 n_components，觀察訓練速度與 F1 的權衡。',
    },
    {
      title: 'Spotify Tracks Dataset',
      kaggleSlug: 'maharshipandya/-spotify-tracks-dataset',
      url: 'https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset',
      sizeMeta: '114,000 筆 · 12 音訊特徵 · 曲風分類',
      difficulty: '實戰 MVP',
      scenario:
        '音樂串流平台依每首歌的舞動感、能量、節拍、聲學度與情緒價，對超過 11 萬首歌曲進行自動化曲風分類。',
      whyChoose:
        '剛好跨過 100K 筆門檻，且音樂曲風邊界高度非線性，透過 Nystroem 映射至高維空間後交給線性分類器，能兼顧速度與非線性表達力。',
      mvpGoal: '挑選 5 大熱門曲風做多類別分類，實測核近似維度對記憶體與準確率的影響。',
    },
  ],

  sgd_reg: [
    {
      title: 'New York City Taxi Trip Duration',
      kaggleSlug: 'c/nyc-taxi-trip-duration',
      url: 'https://www.kaggle.com/c/nyc-taxi-trip-duration',
      sizeMeta: '1,458,644 筆 · 上下車座標與時間 · 時長預測',
      difficulty: '入門 MVP',
      scenario:
        '叫車平台依據上車時間、起訖經緯度與直線距離，預估紐約市 145 萬趟計程車行程將耗時幾秒。',
      whyChoose:
        '百萬級別的連續數值迴歸任務（遠超 100K 門檻），SGDRegressor 能在幾秒內完成訓練，特別適合當作大數據迴歸的第一版極速基準。',
      mvpGoal: '計算曼哈頓距離特徵，對比 squared_error 與抗離群值 huber 損失函數。',
    },
    {
      title: 'Flight Price Prediction (EaseMyTrip)',
      kaggleSlug: 'shubhambathwal/flight-price-prediction',
      url: 'https://www.kaggle.com/datasets/shubhambathwal/flight-price-prediction',
      sizeMeta: '300,153 筆 · 航空/艙等/提前天數 · 票價預測',
      difficulty: '進階 MVP',
      scenario:
        '旅遊比價網站透過航空公司、轉機次數、艙等與距離起飛天數等 30 萬筆紀錄，即時預估機票價格區間。',
      whyChoose:
        '30 萬筆屬於典型 > 100K 迴歸場景，且類別編碼後特徵稀疏，SGDRegressor 搭配標準化可快速完成大規模迴歸迭代。',
      mvpGoal: '練習用 Pipeline 處理 OneHotEncoder + StandardScaler + SGDRegressor。',
    },
    {
      title: 'US Used Cars Dataset',
      kaggleSlug: 'ananaymital/us-used-cars-dataset',
      url: 'https://www.kaggle.com/datasets/ananaymital/us-used-cars-dataset',
      sizeMeta: '3,000,000+ 筆 · 車齡/里程/品牌 · 車價預測',
      difficulty: '實戰 MVP',
      scenario:
        '二手車交易平台依據全美超過 300 萬筆掛牌紀錄（年份、里程數、馬力、品牌），建立自動化車輛殘值估價引擎。',
      whyChoose:
        '面對數百萬筆超大規模資料，傳統最小平方法記憶體難以負荷，SGDRegressor 的 partial_fit 增量更新讓普通筆電也能訓練。',
      mvpGoal: '實作分塊串流讀取與增量迴歸訓練，追蹤每一批次的 MAE 收斂曲線。',
    },
  ],

  lasso_elastic: [
    {
      title: 'House Prices - Advanced Regression Techniques',
      kaggleSlug: 'c/house-prices-advanced-regression-techniques',
      url: 'https://www.kaggle.com/c/house-prices-advanced-regression-techniques',
      sizeMeta: '1,460 筆 · 79 個房產欄位 · 經典高維迴歸',
      difficulty: '入門 MVP',
      scenario:
        '根據艾姆斯市住宅的 79 項細碎建築規格（屋頂材質、地下室高度、車庫面積、建材品質等），精準估計房屋成交價。',
      whyChoose:
        '樣本少（< 100K）但特徵經過編碼後超過 200 維，且大量欄位彼此共線或無關——這正是官方地圖「Few features should be important」最經典的 Lasso / ElasticNet 教科書！',
      mvpGoal: '觀察 LassoCV 將多少無用欄位係數自動歸零，印出前 10 大影響房價關鍵因子。',
    },
    {
      title: 'Medical Cost Personal Datasets',
      kaggleSlug: 'mirichoi0218/insurance',
      url: 'https://www.kaggle.com/datasets/mirichoi0218/insurance',
      sizeMeta: '1,338 筆 · 6 個人口健康欄位 · 保費預測',
      difficulty: '入門 MVP',
      scenario:
        '健康保險公司根據年齡、性別、BMI、子女數、是否吸菸與地區，評估每位保戶的年度醫療支出成本。',
      whyChoose:
        '實際影響保費的關鍵特徵集中在「是否吸菸、年齡、BMI」，而地區與性別影響極微，用 Lasso 能立刻看出稀疏特徵篩選的可解釋性優勢。',
      mvpGoal: '對照普通線性迴歸與 Lasso 的特徵係數，驗證無關變數如何被壓縮至 0。',
    },
    {
      title: 'Housing Prices Dataset',
      kaggleSlug: 'yasserh/housing-prices-dataset',
      url: 'https://www.kaggle.com/datasets/yasserh/housing-prices-dataset',
      sizeMeta: '545 筆 · 13 住宅規格 · 價格預測',
      difficulty: '進階 MVP',
      scenario:
        '房仲平台以輕量資料表（坪數、臥室數、浴室數、停車位、冷氣與裝潢狀態）快速估算物件合理售價。',
      whyChoose:
        '房間數、浴室數與總面積高度共線，適合比較純 Lasso（會隨機挑一個保留）與 ElasticNet（同時分配權重更穩定）的差異。',
      mvpGoal: '調整 ElasticNetCV 的 l1_ratio（0.1 ~ 0.9）觀察共線特徵係數的穩定度。',
    },
  ],

  ridge_svr_linear: [
    {
      title: 'California Housing Prices',
      kaggleSlug: 'camnugent/california-housing-prices',
      url: 'https://www.kaggle.com/datasets/camnugent/california-housing-prices',
      sizeMeta: '20,640 筆 · 8 普查特徵 · 房價預測',
      difficulty: '入門 MVP',
      scenario:
        '預測加州兩萬多個普查區塊的房屋中位數價格，評估區域收入、屋齡、房間數與靠海距離對房價的綜合影響。',
      whyChoose:
        '樣本 < 100K 且幾乎每個特徵（收入、人口、房數、位置）都有實質貢獻，但總房數與總臥室數高度共線，Ridge L2 正則化能穩健抑制係數膨脹。',
      mvpGoal: '以 RidgeCV 建立乾淨的線性基準 RMSE，為後續升級非線性模型打下對照組。',
    },
    {
      title: 'World Happiness Report',
      kaggleSlug: 'unsdsn/world-happiness',
      url: 'https://www.kaggle.com/datasets/unsdsn/world-happiness',
      sizeMeta: '156 國 · 6 核心社經指標 · 幸福分數',
      difficulty: '入門 MVP',
      scenario:
        '根據各國人均 GDP、社會支持度、預期健康壽命、生活自由度、慷慨度與清廉度，建立國家幸福分數評估模型。',
      whyChoose:
        '特徵精簡且每一項社經指標皆有貢獻，但經濟與壽命高度正相關；Ridge 能在保留所有指標解釋力的前提下提供最穩定的權重估計。',
      mvpGoal: '透過 Ridge 係數排序各國幸福感貢獻權重，比較 alpha=0.1 與 alpha=10 差異。',
    },
    {
      title: 'Red Wine Quality (連續分數迴歸)',
      kaggleSlug: 'uciml/red-wine-quality-cortez-et-al-2003',
      url: 'https://www.kaggle.com/datasets/uciml/red-wine-quality-cortez-et-al-2003',
      sizeMeta: '1,599 筆 · 11 理化成分 · 連續評分',
      difficulty: '進階 MVP',
      scenario:
        '將品酒師評分視為連續數值，從酒精濃度、揮發酸、硫酸鹽與檸檬酸等 11 項理化數值預測最終品質分數。',
      whyChoose:
        '樣本量適中且化學成分彼此牽動，適合同時比較 Ridge 與對極端評分較寬容的 LinearSVR（epsilon 誤差容忍帶）。',
      mvpGoal: '比較 RidgeCV 與 LinearSVR 在 MAE 與 RMSE 兩項指標上的表現差異。',
    },
  ],

  svr_rbf_ensemble: [
    {
      title: 'Diamonds',
      kaggleSlug: 'shivam2503/diamonds',
      url: 'https://www.kaggle.com/datasets/shivam2503/diamonds',
      sizeMeta: '53,940 筆 · 9 規格特徵 · 價格預測',
      difficulty: '入門 MVP',
      scenario:
        '珠寶商根據鑽石的克拉數、切工、成色、淨度與長寬高尺寸，自動評估近 5.4 萬顆鑽石的市場零售價。',
      whyChoose:
        '鑽石價格隨克拉數呈劇烈非線性指數成長，線性 Ridge 誤差極大；換上 HistGradientBoostingRegressor 或 RandomForest 準確度可瞬間飆升至 R² > 0.98！',
      mvpGoal: '親手見證從 Ridge（線性欠擬合）切換到梯度提升迴歸樹的巨大誤差降幅。',
    },
    {
      title: 'Bike Sharing Demand',
      kaggleSlug: 'c/bike-sharing-demand',
      url: 'https://www.kaggle.com/c/bike-sharing-demand',
      sizeMeta: '10,886 筆 · 時段與氣象 · 租借需求預測',
      difficulty: '進階 MVP',
      scenario:
        '城市共享單車營運商需依季節、星期、小時、氣溫與濕度，預測每小時的單車租借量以提前調度車輛。',
      whyChoose:
        '通勤尖峰（早 8 點、晚 6 點）與週末休閒曲線呈現強烈雙峰非線性交互，線性迴歸完全無法擬合，正是樹狀整合模型的代表性舞台。',
      mvpGoal: '從時間戳萃取出 hour / weekday，比較 RandomForest 與 HistGradientBoosting。',
    },
    {
      title: 'California Housing Prices (非線性升級)',
      kaggleSlug: 'camnugent/california-housing-prices',
      url: 'https://www.kaggle.com/datasets/camnugent/california-housing-prices',
      sizeMeta: '20,640 筆 · 經緯度與社經 · 空間房價',
      difficulty: '實戰 MVP',
      scenario:
        '延續加州房價任務，這次充分運用「經度 × 緯度」的複雜地理熱點（矽谷、洛杉磯沿海高價帶）大幅降低估價誤差。',
      whyChoose:
        '同一份資料直接體驗地圖的「Ridge 效果不好 → 升級 SVR(RBF) / Ensemble」完整演化，看樹模型如何自動切分高價地理區塊。',
      mvpGoal: '比較 RidgeCV 與 HistGradientBoostingRegressor 的驗證集 RMSE 改善幅度。',
    },
  ],

  kmeans: [
    {
      title: 'Mall Customer Segmentation Data',
      kaggleSlug: 'vjchoudhary7/customer-segmentation-tutorial-in-python',
      url: 'https://www.kaggle.com/datasets/vjchoudhary7/customer-segmentation-tutorial-in-python',
      sizeMeta: '200 筆 · 年收入與消費分數 · 客戶分群',
      difficulty: '入門 MVP',
      scenario:
        '購物中心行銷團隊想依據會員的「年收入」與「消費分數」，將顧客劃分為 5 個清晰客群以設計差異化促銷方案。',
      whyChoose:
        '樣本 < 10K 且在二維散點圖上肉眼可見 5 個近似球狀群落，是學習 K-Means、手肘法（Elbow Method）與輪廓係數的全球第一入門神作。',
      mvpGoal: '繪製 K=2~10 的 Inertia 手肘圖，驗證為什麼 K=5 剛好對應 5 大商業客群。',
    },
    {
      title: 'Wholesale Customers Data Set',
      kaggleSlug: 'binovi/wholesale-customers-data-set',
      url: 'https://www.kaggle.com/datasets/binovi/wholesale-customers-data-set',
      sizeMeta: '440 筆 · 6 大品類年採購額 · B2B 分群',
      difficulty: '進階 MVP',
      scenario:
        '大型食品批發商分析 440 家餐廳與零售客戶在生鮮、乳品、雜貨、冷凍與熟食的年度採購結構，區分客戶採購類型。',
      whyChoose:
        '金額欄位呈右偏態且量級懸殊，最適合練習在 K-Means 前加入「log1p 轉換 + StandardScaler」，否則會被少數大客戶拉偏質心。',
      mvpGoal: '比較原始金額與對數標準化後的 K-Means 分群結果與各群採購雷達圖。',
    },
    {
      title: 'Unsupervised Learning on Country Data',
      kaggleSlug: 'rohan0301/unsupervised-learning-on-country-data',
      url: 'https://www.kaggle.com/datasets/rohan0301/unsupervised-learning-on-country-data',
      sizeMeta: '167 國 · 9 項醫療經濟指標 · 援助分級',
      difficulty: '實戰 MVP',
      scenario:
        '國際慈善 NGO 手握有限資金，需根據兒童死亡率、人均 GDP、通膨與預期壽命，將 167 國分成 3 群以決定優先援助名單。',
      whyChoose:
        '業務端明確指定要分為 3 級（急需援助／發展中／已開發），樣本數小於 10K，完全符合「已知群數 K + < 10K → K-Means」決策路徑。',
      mvpGoal: '跑出 K=3 群組並產出每群指標平均值報表，選出最急需資金的國家名單。',
    },
  ],

  minibatch_kmeans: [
    {
      title: 'Uber Pickups in New York City',
      kaggleSlug: 'fivethirtyeight/uber-pickups-in-new-york-city',
      url: 'https://www.kaggle.com/datasets/fivethirtyeight/uber-pickups-in-new-york-city',
      sizeMeta: '4,500,000+ 筆 · 上車經緯度 · 地理熱區分群',
      difficulty: '入門 MVP',
      scenario:
        '叫車調度中心分析紐約市數百萬筆上車 GPS 座標，想將全城劃分為 10 個核心司機待命熱區以縮短乘客等待時間。',
      whyChoose:
        '樣本數遠超官方地圖 10K 分群門檻！MiniBatchKMeans 用小批次更新經緯度質心，比標準 K-Means 快上數倍卻能找到幾乎相同的熱區中心。',
      mvpGoal: '取 50 萬筆座標實測 KMeans 與 MiniBatchKMeans 的耗時與質心位置差距。',
    },
    {
      title: 'Online Retail II UCI',
      kaggleSlug: 'mashlyn/online-retail-ii-uci',
      url: 'https://www.kaggle.com/datasets/mashlyn/online-retail-ii-uci',
      sizeMeta: '1,067,371 筆交易 · 英國電商流水 · RFM 分群',
      difficulty: '進階 MVP',
      scenario:
        '跨國電商整理超過百萬筆發票流水紀錄，針對交易行為或商品組合做大規模快速分群，找出高價值常客與沉睡會員。',
      whyChoose:
        '面對百萬筆原始交易等級資料，使用 MiniBatchKMeans 能以極低記憶體完成多組 K 值掃描評估。',
      mvpGoal: '比較 batch_size=256、1024、4096 對執行速度與 Inertia 的影響。',
    },
    {
      title: 'Spotify Tracks Dataset',
      kaggleSlug: 'maharshipandya/-spotify-tracks-dataset',
      url: 'https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset',
      sizeMeta: '114,000 首歌曲 · 12 音訊特徵 · 歌單分群',
      difficulty: '實戰 MVP',
      scenario:
        '音樂 App 想依據節奏、能量、聲學度與正向情緒等聲學指標，把 11.4 萬首歌自動分成 8 種情境播放清單（如專注、健身、放鬆）。',
      whyChoose:
        '樣本數 11.4 萬筆（≥ 10K）且已知要產出固定數量的主題歌單，精準命中官方地圖「已知群數 + ≥ 10K → MiniBatch K-Means」。',
      mvpGoal: '完成標準化 + MiniBatchKMeans(n_clusters=8) 並為每個群集命名情境標籤。',
    },
  ],

  spectral_gmm: [
    {
      title: 'Credit Card Dataset for Clustering (CCData)',
      kaggleSlug: 'arjunbhasin2013/ccdata',
      url: 'https://www.kaggle.com/datasets/arjunbhasin2013/ccdata',
      sizeMeta: '8,950 筆 · 18 刷卡行為特徵 · 軟分群',
      difficulty: '入門 MVP',
      scenario:
        '銀行分析近 9 千名卡友的餘額、分期、預借現金與繳款率，但許多用戶同時橫跨多種消費型態，希望知道每位卡友屬於各群的「機率」。',
      whyChoose:
        '樣本 < 10K 且群集呈現長條重疊分布，K-Means 硬切會失真；GaussianMixture (GMM) 能擬合任意角度橢圓並用 predict_proba() 輸出軟分群機率。',
      mvpGoal: '用 BIC / AIC 曲線挑出 GMM 最佳群數，並找出跨群邊緣客群。',
    },
    {
      title: 'Customer Personality Analysis',
      kaggleSlug: 'imakash3011/customer-personality-analysis',
      url: 'https://www.kaggle.com/datasets/imakash3011/customer-personality-analysis',
      sizeMeta: '2,240 筆 · 29 消費與活動回應特徵 · 客群洞察',
      difficulty: '進階 MVP',
      scenario:
        '零售品牌整合顧客人口統計、各品類消費金額與行銷活動回應紀錄，挖掘具不同共變異結構的高價值顧客細分族群。',
      whyChoose:
        '各客群在消費力與年齡上的分散程度（變異數）差異極大，GMM 的 covariance_type="full" 能比球狀假設的 K-Means 更精準描繪真實輪廓。',
      mvpGoal: '比較 KMeans 與 GMM (full covariance) 在同一份資料上的分群輪廓差異。',
    },
    {
      title: 'Palmer Archipelago Penguin Data (無標籤分群)',
      kaggleSlug: 'parulpandey/palmer-archipelago-antarctica-penguin-data',
      url: 'https://www.kaggle.com/datasets/parulpandey/palmer-archipelago-antarctica-penguin-data',
      sizeMeta: '344 筆 · 體態呈現傾斜橢圓 · 進階對照',
      difficulty: '實戰 MVP',
      scenario:
        '隱藏企鵝的物種標籤，僅憑身體測量值讓演算法自然還原三種物種，再用隱藏標籤驗收哪種分群法最貼近真實自然界。',
      whyChoose:
        '企鵝體重與鰭長呈高度相關的傾斜橢圓，K-Means 容易切錯邊界，改用 GMM 與 SpectralClustering 後可明顯提升調整蘭德係數 (ARI)。',
      mvpGoal: '用 Adjusted Rand Index (ARI) 量化比較 K-Means、Spectral 與 GMM 的還原度。',
    },
  ],

  meanshift_vbgmm: [
    {
      title: 'Earthquake Database (USGS)',
      kaggleSlug: 'usgs/earthquake-database',
      url: 'https://www.kaggle.com/datasets/usgs/earthquake-database',
      sizeMeta: '23,412 筆 (可篩選單一區域 < 10K) · 震央座標',
      difficulty: '入門 MVP',
      scenario:
        '地質研究員分析環太平洋特定區域的歷史強震經緯度與深度，事前完全不知道該區域有幾條活躍地震叢集帶。',
      whyChoose:
        '空間地震點呈現不規則密度帶且「未知群數」，MeanShift 與現代推薦的 HDBSCAN 能自動沿著密度高峰發現自然地震帶並過濾孤立雜訊點。',
      mvpGoal: '篩選近 10 年或特定板塊（< 5,000 筆），對比 MeanShift 與 HDBSCAN 自動群數。',
    },
    {
      title: 'Mall Customer Segmentation Data (未知 K 探索)',
      kaggleSlug: 'vjchoudhary7/customer-segmentation-tutorial-in-python',
      url: 'https://www.kaggle.com/datasets/vjchoudhary7/customer-segmentation-tutorial-in-python',
      sizeMeta: '200 筆 · 收入與消費分數 · 自動找群數',
      difficulty: '入門 MVP',
      scenario:
        '假設你第一次拿到商場資料、沒人告訴你該分幾群，希望演算法直接根據資料密度告訴你市場上自然存在幾群人。',
      whyChoose:
        '200 筆極適合快速調整 MeanShift 的 bandwidth 與 BayesianGaussianMixture 的自動權重剪枝，親眼看到演算法自己收斂出合理群數。',
      mvpGoal: '將 BayesianGaussianMixture 的 n_components 設為 10，觀察它自動淘汰多餘群組。',
    },
    {
      title: 'Pokémon with Stats',
      kaggleSlug: 'abcsds/pokemon',
      url: 'https://www.kaggle.com/datasets/abcsds/pokemon',
      sizeMeta: '800 筆 · 6 項戰鬥能力值 · 角色原型發現',
      difficulty: '進階 MVP',
      scenario:
        '遊戲平衡設計師想透過血量、物攻、物防、特攻、特防與速度六項數值，自動發掘所有角色究竟自然聚成幾種戰鬥定位原型。',
      whyChoose:
        '樣本 < 10K 且沒有預設群數限制，同時存在數值極端的神獸（離群值），非常適合體驗 VBGMM 與 HDBSCAN（標記雜訊 -1）的實戰優勢。',
      mvpGoal: '執行 HDBSCAN 觀察哪些傳說寶可夢被自動辨識為離群特例 (-1)。',
    },
  ],

  pca: [
    {
      title: 'Human Activity Recognition with Smartphones',
      kaggleSlug: 'uciml/human-activity-recognition-with-smartphones',
      url: 'https://www.kaggle.com/datasets/uciml/human-activity-recognition-with-smartphones',
      sizeMeta: '10,299 筆 · 561 維感測特徵 · 高維壓縮',
      difficulty: '入門 MVP',
      scenario:
        '穿戴式裝置從手機加速度計與陀螺儀萃取出 561 個高度相關的時頻特徵，想先大幅壓縮維度再判斷使用者正在走路、爬樓梯或靜坐。',
      whyChoose:
        '561 個感測特徵存在劇烈多重共線性！用 PCA(n_components=0.95) 可把維度瞬間砍掉超過 80%，同時幾乎不損失下游分類準確率。',
      mvpGoal: '繪製累積解釋變異量曲線（Scree Plot），找出保留 95% 資訊只需幾維。',
    },
    {
      title: 'Gene Expression Dataset (Golub et al.)',
      kaggleSlug: 'crawford/gene-expression',
      url: 'https://www.kaggle.com/datasets/crawford/gene-expression',
      sizeMeta: '72 筆 · 7,129 個基因表現量 · 超高維視覺化',
      difficulty: '進階 MVP',
      scenario:
        '生醫研究面對「樣本極少（72 位病患）但特徵高達 7,129 個基因」的微陣列資料，想先降到 2D 觀察兩種白血病亞型是否自然分離。',
      whyChoose:
        '典型的 p ≫ n 超高維度資料，直接建模極易過擬合；PCA 能迅速抽出最具生物變異代表性的前幾個主成分，讓 7,129 維化繁為簡。',
      mvpGoal: '將 7,129 維降至 2 維繪製散點圖，驗證 PC1 與 PC2 能否直接拉開 AML 與 ALL。',
    },
    {
      title: 'Fashion MNIST',
      kaggleSlug: 'zalando-research/fashion-mnist',
      url: 'https://www.kaggle.com/datasets/zalando-research/fashion-mnist',
      sizeMeta: '70,000 張 · 784 像素維度 · 影像壓縮',
      difficulty: '實戰 MVP',
      scenario:
        '電商服飾圖片（28×28 灰階共 784 維像素）資料量大，想透過 Randomized PCA 壓縮影像並重建檢視壓縮失真程度。',
      whyChoose:
        '7 萬筆 × 784 維正好展現 PCA(svd_solver="randomized") 的高速優勢，而且可以用 inverse_transform() 把降維後的衣服「還原成圖片」肉眼驗收！',
      mvpGoal: '分別保留 20、50、150 個主成分，並排視覺化原始衣服與 PCA 重建影像。',
    },
  ],

  isomap_spectral: [
    {
      title: 'Olivetti Faces',
      kaggleSlug: 'seraphim142/olivetti-faces',
      url: 'https://www.kaggle.com/datasets/seraphim142/olivetti-faces',
      sizeMeta: '400 張 · 4,096 像素 · 人臉姿態流形',
      difficulty: '入門 MVP',
      scenario:
        '400 張包含不同轉頭角度、光線與表情的人臉影像，希望在 2D 平面上平滑展開人臉的連續姿態變化軌跡。',
      whyChoose:
        '影像像素空間中的轉頭與光影變化是典型的彎曲非線性流形（且 400 張 < 10K），Isomap 沿測地線距離展開的效果遠比線性 PCA 更平滑自然。',
      mvpGoal: '將 2D Isomap 投影座標直接貼上對應人臉縮圖，觀察左右軸對應的姿態演變。',
    },
    {
      title: 'MNIST in CSV (抽樣 2,000 張)',
      kaggleSlug: 'oddrationale/mnist-in-csv',
      url: 'https://www.kaggle.com/datasets/oddrationale/mnist-in-csv',
      sizeMeta: '抽樣 2,000 筆 (< 10K) · 784 像素 · 手寫流形',
      difficulty: '進階 MVP',
      scenario:
        '探索手寫數字（如 0~9）在高維像素空間的真實結構，當線性 PCA 把不同數字疊在一起時改用非線性流形降維。',
      whyChoose:
        '官方地圖明確指出「PCA 不行 → 檢查 < 10K → Isomap / Spectral Embedding」。透過抽樣 2,000 筆親手對照 PCA 與 Isomap 的 2D 分離清晰度！',
      mvpGoal: '在同一批 2,000 張數字上並排比較 PCA、Isomap 與 SpectralEmbedding 的視覺化。',
    },
    {
      title: 'Unsupervised Learning on Country Data',
      kaggleSlug: 'rohan0301/unsupervised-learning-on-country-data',
      url: 'https://www.kaggle.com/datasets/rohan0301/unsupervised-learning-on-country-data',
      sizeMeta: '167 國 · 9 維社經指標 · 發展軌跡展開',
      difficulty: '實戰 MVP',
      scenario:
        '經濟指標（如人均 GDP 與嬰兒死亡率）之間呈非線性曲線關係，希望把全球 167 國投影到 2D 平面呈現連貫的發展光譜。',
      whyChoose:
        '樣本極小（167 筆）運算毫秒完成，能輕鬆測試不同 n_neighbors（5、10、20）如何影響鄰域圖連通性與流形展開形狀。',
      mvpGoal: '調整 Isomap 的 n_neighbors 參數，觀察過小導致斷裂與過大趨近 PCA 的變化。',
    },
  ],

  lle: [
    {
      title: 'Olivetti Faces',
      kaggleSlug: 'seraphim142/olivetti-faces',
      url: 'https://www.kaggle.com/datasets/seraphim142/olivetti-faces',
      sizeMeta: '400 張 · 40 位受試者各 10 張 · 局部流形',
      difficulty: '入門 MVP',
      scenario:
        '每位受試者有 10 張不同表情與戴眼鏡變化的人臉照片，希望在降維後優先保留「同一人相鄰照片之間」的局部幾何相似度。',
      whyChoose:
        'LLE 專注於用鄰近點線性重建每個樣本，在樣本 < 10K 的人臉局部表情變化上能細膩保留局部結構，適合對照 Isomap 與 Modified LLE。',
      mvpGoal: '比較 method="standard" 與 method="modified"（MLLE）避免座標塌縮的效果。',
    },
    {
      title: 'MNIST in CSV (單一數字或 3 類子集)',
      kaggleSlug: 'oddrationale/mnist-in-csv',
      url: 'https://www.kaggle.com/datasets/oddrationale/mnist-in-csv',
      sizeMeta: '抽樣 1,500 筆 (< 10K) · 784 像素 · 局部筆畫',
      difficulty: '進階 MVP',
      scenario:
        '只取出手寫數字「2」或「1、3、8」等子集，觀察不同書寫傾斜角度、筆畫粗細與轉折迴圈的局部連續演變。',
      whyChoose:
        '當 Isomap 受限於全域距離計算不理想時，沿著地圖最後一步來到 LLE，能在局部筆畫變體上呈現清晰的漸變軸線。',
      mvpGoal: '針對單一數字「2」跑 MLLE，檢查 2D 空間兩端是否對應「帶圈」與「不帶圈」寫法。',
    },
    {
      title: 'Breast Cancer Wisconsin (Diagnostic)',
      kaggleSlug: 'uciml/breast-cancer-wisconsin-data',
      url: 'https://www.kaggle.com/datasets/uciml/breast-cancer-wisconsin-data',
      sizeMeta: '569 筆 · 30 維腫瘤幾何特徵 · 局部群落投影',
      difficulty: '實戰 MVP',
      scenario:
        '將 30 維腫瘤細胞核測量值降至 2 維，協助研究人員在建模前檢視良性與惡性腫瘤的局部邊界重疊區域。',
      whyChoose:
        '569 筆維度適中，可在一支 Notebook 中完整重現降維分支三連跳（PCA → Isomap → LLE），直觀比較三者的投影幾何差異。',
      mvpGoal: '實作 PCA、Isomap、LLE 三圖並排，對照哪種方法讓良惡性邊界區隔最清楚。',
    },
  ],
};
