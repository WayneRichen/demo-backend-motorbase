// 示範資料：第一次開啟（或按「重置示範資料」）時寫入 localStorage
const daysAgo = (n, hour = 10) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(hour, (n * 17) % 60, 0, 0)
  return d.toISOString()
}

const img = (...names) => names.map((n) => `images/cars/${n}.jpg`)

const v = (o, i) => ({
  status: 'published',
  ...o,
  id: `v${String(i + 1).padStart(3, '0')}`,
  order: i,
  updatedAt: o.createdAt,
})

export const seedVehicles = [
  {
    brand: 'Toyota', model: 'Camry 2.5 Hybrid 尊爵', year: 2022, price: 758000, mileage: 35000,
    displacement: 2487, transmission: 'CVT 無段變速', fuel: '油電混合', color: '灰色',
    images: img('camry-1', 'interior-2'), views: 1250, createdAt: daysAgo(2),
    description: '一手車、原廠保養紀錄齊全。油電系統省油安靜，市區平均油耗可達 20 km/L。配備 TSS 2.0 主動安全系統、ACC 跟車、車道維持，全車無事故無泡水，提供第三方鑑定報告。',
  },
  {
    brand: 'Tesla', model: 'Model 3 Long Range', year: 2021, price: 1380000, mileage: 40000,
    displacement: 0, transmission: '電動單速', fuel: '純電', color: '白色',
    images: img('model3-1'), views: 2860, createdAt: daysAgo(4),
    description: '雙馬達四輪驅動，滿電續航約 580 km。已升級 FSD 硬體，電池健康度 93%，附原廠充電座。內裝白色座椅保養良好，無異味。',
  },
  {
    brand: 'BMW', model: 'M4 Competition', year: 2018, price: 2580000, mileage: 29000,
    displacement: 2979, transmission: '雙離合', fuel: '汽油', color: '灰色',
    images: img('m4-1'), views: 2410, createdAt: daysAgo(5),
    description: 'F82 世代 M4 Competition，S55 雙渦輪直六 450 匹。碳纖維車頂、M 款碳陶煞車選配，原廠保固內車況，熱愛性能的你不容錯過。',
  },
  {
    brand: 'Mazda', model: 'CX-5 2.0 SKY-G 旗艦', year: 2020, price: 628000, mileage: 51000,
    displacement: 1998, transmission: '手自排', fuel: '汽油', color: '紅色',
    images: img('cx5-1'), views: 1430, createdAt: daysAgo(6),
    description: '經典魂動紅，女用一手車。配備 360 環景、HUD 抬頭顯示、BOSE 音響。定期原廠保養，輪胎去年更換，交車即可上路。',
  },
  {
    brand: 'Porsche', model: '911 GT3 Touring', year: 2019, price: 7880000, mileage: 12000,
    displacement: 3996, transmission: '手排', fuel: '汽油', color: '銀色',
    images: img('911-1'), views: 3120, createdAt: daysAgo(8),
    description: '稀有六速手排 Touring 版本，4.0L 自然進氣水平對臥六缸 500 匹。總代理車，選配 Bose 音響、前軸升降。收藏與駕馭兼具。',
  },
  {
    brand: 'Mercedes-Benz', model: 'C300 Coupe AMG Line', year: 2020, price: 1680000, mileage: 30000,
    displacement: 1991, transmission: '手自排', fuel: '汽油', color: '白色',
    images: img('benz-c-1'), views: 1890, createdAt: daysAgo(10),
    description: '總代理 C300 Coupe，AMG Line 外觀套件、全景天窗、Burmester 音響。原廠保養至今，保固延長至 2026 年。',
  },
  {
    brand: 'Toyota', model: 'RAV4 2.0 豪華', year: 2021, price: 768000, mileage: 42000,
    displacement: 1987, transmission: 'CVT 無段變速', fuel: '汽油', color: '銀色',
    images: img('rav4-1'), views: 980, createdAt: daysAgo(12),
    description: '家庭休旅首選，空間寬敞、妥善率高。配備電動尾門、TSS 主動安全。全車原鈑件，里程保證。',
  },
  {
    brand: 'BMW', model: 'M5', year: 2019, price: 3380000, mileage: 33000,
    displacement: 4395, transmission: '手自排', fuel: '汽油', color: '白色',
    images: img('m5-1'), views: 2210, createdAt: daysAgo(14),
    description: 'F90 M5，V8 雙渦輪 600 匹，M xDrive 可切換後驅模式。日常舒適、賽道兇猛的全能房車。',
  },
  {
    brand: 'Porsche', model: '718 Spyder', year: 2021, price: 5980000, mileage: 8000,
    displacement: 3995, transmission: '手排', fuel: '汽油', color: '黃色',
    images: img('718-1'), views: 1760, createdAt: daysAgo(16),
    description: '4.0L 水平對臥六缸自然進氣，搭配六速手排。極低里程、全車包膜，原廠保固中。',
  },
  {
    brand: 'Audi', model: 'RS7 Sportback', year: 2021, price: 4980000, mileage: 18000,
    displacement: 3996, transmission: '手自排', fuel: '汽油', color: '灰色',
    images: img('rs7-1'), views: 1980, createdAt: daysAgo(19),
    description: 'Nardo Grey 經典色，4.0 V8 雙渦輪 600 匹。陶瓷煞車、動態轉向、B&O 音響，一手車庫車。',
  },
  {
    brand: 'Ford', model: 'Mustang 2.3 EcoBoost', year: 2019, price: 1580000, mileage: 26000,
    displacement: 2261, transmission: '手自排', fuel: '汽油', color: '黑色',
    images: img('mustang-1', 'mustang-2'), views: 1540, createdAt: daysAgo(22),
    description: '美式肌肉跑車入門首選，10 速手自排，Performance Pack。Shaker 音響、液晶儀表，車況極佳。',
  },
  {
    brand: 'Volkswagen', model: 'Polo 1.0 TSI', year: 2018, price: 398000, mileage: 58000,
    displacement: 999, transmission: '手自排', fuel: '汽油', color: '藍色',
    images: img('polo-1'), views: 860, createdAt: daysAgo(25),
    description: '小巧好停、省油穩定，新手與通勤族的最佳選擇。原廠定保，附一年引擎變速箱保固。',
  },
  {
    brand: 'Mercedes-Benz', model: 'AMG GT S', year: 2018, price: 4680000, mileage: 21000,
    displacement: 3982, transmission: '雙離合', fuel: '汽油', color: '黃色',
    images: img('amggt-1'), views: 2050, createdAt: daysAgo(28),
    description: 'AMG 自主研發跑車，4.0 V8 雙渦輪，前中置引擎配置帶來完美配重。Solarbeam 黃，選配碳纖維套件。',
  },
  {
    brand: 'BMW', model: '420i Coupe M Sport', year: 2019, price: 1180000, mileage: 38000,
    displacement: 1998, transmission: '手自排', fuel: '汽油', color: '藍色',
    images: img('bmw420-1'), views: 1620, createdAt: daysAgo(31), status: 'sold',
    description: '經典 Estoril 藍，M Sport 套件。總代理一手車，原廠保養紀錄完整，HK 音響。',
  },
  {
    brand: 'Porsche', model: 'Panamera 4', year: 2018, price: 3280000, mileage: 45000,
    displacement: 2894, transmission: '雙離合', fuel: '汽油', color: '黑色',
    images: img('panamera-1'), views: 1320, createdAt: daysAgo(35), status: 'reserved',
    description: '四門跑車兼具舒適與性能，空氣懸吊、全景天窗、四區恆溫。總代理車，保養履歷齊全。',
  },
  {
    brand: 'Land Rover', model: 'Range Rover Sport HSE', year: 2019, price: 2680000, mileage: 52000,
    displacement: 2993, transmission: '手自排', fuel: '柴油', color: '黑色',
    images: img('rrsport-1'), views: 1150, createdAt: daysAgo(40), status: 'reserved',
    description: '3.0 柴油 V6，扭力充沛油耗經濟。Meridian 音響、氣壓懸吊、全地形反應系統。',
  },
  {
    brand: 'Audi', model: 'A7 Sportback 45 TFSI', year: 2020, price: 2180000, mileage: 34000,
    displacement: 1984, transmission: '雙離合', fuel: '汽油', color: '白色',
    images: img('rs7-2'), views: 720, createdAt: daysAgo(44), status: 'unpublished',
    description: '整備中，近期上架。Quattro 四驅、Matrix LED 頭燈、虛擬座艙。',
  },
  {
    brand: 'Chevrolet', model: 'Camaro 2.0T', year: 2018, price: 1280000, mileage: 41000,
    displacement: 1998, transmission: '手自排', fuel: '汽油', color: '藍色',
    images: img('camaro-1', 'camaro-2'), views: 940, createdAt: daysAgo(50), status: 'sold',
    description: '大黃蜂同款車型，2.0 渦輪 275 匹。感謝台中陳先生的支持，已順利交車。',
  },
  {
    brand: 'Ford', model: 'Expedition 3.5 EcoBoost', year: 2018, price: 1880000, mileage: 68000,
    displacement: 3497, transmission: '手自排', fuel: '汽油', color: '白色',
    images: img('expedition-1'), views: 610, createdAt: daysAgo(58), status: 'unpublished',
    description: '三排七人座大型休旅，拖曳能力強，適合大家庭與露營族。',
  },
].map(v)

const a = (o, i) => ({
  id: `a${String(i + 1).padStart(3, '0')}`,
  seoTitle: '',
  seoDescription: '',
  updatedAt: o.createdAt,
  ...o,
})

export const seedArticles = [
  {
    title: '中古車購買前必看！10 個驗車重點一次搞懂',
    slug: 'used-car-inspection-checklist',
    category: '購車指南',
    cover: 'images/articles/garage.jpg',
    excerpt: '買中古車最怕買到事故車、泡水車。整理 10 個看車必檢查的重點，從外觀、底盤到行車紀錄，讓你買得安心。',
    seoTitle: '中古車驗車 10 大重點｜MOTORBASE 購車指南',
    seoDescription: '買中古車怕踩雷？從鈑件、底盤、引擎到保養紀錄，10 個驗車重點教你分辨事故車與泡水車，第一次買車也不怕。',
    status: 'published', views: 3420, createdAt: daysAgo(3), publishedAt: daysAgo(3),
    content: `<p>中古車價格親民，但車況差異很大。看車時只要掌握以下重點，就能過濾掉大部分有問題的車輛。</p>
<h2>外觀與鈑件</h2>
<ul><li><p>檢查車身縫隙是否一致，縫隙不均可能曾經撞擊</p></li><li><p>從側面斜看漆面，確認有無色差或橘皮</p></li><li><p>打開引擎蓋，看螺絲是否有拆裝痕跡</p></li></ul>
<h2>內裝與泡水跡象</h2>
<p>泡水車常見的線索包含：安全帶底部有泥沙、座椅滑軌生鏽、車內有霉味。建議把安全帶完全拉出檢查。</p>
<blockquote><p>小提醒：MOTORBASE 每台車皆附第三方鑑定報告，並保證非事故、非泡水。</p></blockquote>
<h2>保養紀錄</h2>
<p>完整的原廠保養紀錄是車況最好的證明，也能核對里程數是否被調整。</p>`,
  },
  {
    title: '油電車電池會壞嗎？二手 Hybrid 選購全攻略',
    slug: 'used-hybrid-buying-guide',
    category: '購車指南',
    cover: 'images/cars/camry-1.jpg',
    excerpt: '油電車越來越普及，二手油電車的電池壽命、保固與更換成本是許多人的疑問，這篇一次說明。',
    status: 'published', views: 2180, createdAt: daysAgo(9), publishedAt: daysAgo(9),
    content: `<p>Toyota 油電系統的妥善率早已被市場驗證，多數車主開到 20 萬公里都不需要更換電池。</p>
<h2>電池健康度怎麼看？</h2>
<p>可以透過原廠診斷電腦讀取電池模組電壓差，數值平均代表電池狀況良好。</p>
<h2>更換成本</h2>
<p>即使需要更換，目前副廠或整新電池價格已大幅下降，約新台幣 3～6 萬元即可完成。</p>`,
  },
  {
    title: '機油多久換一次？保養週期與選油建議',
    slug: 'engine-oil-change-interval',
    category: '保養知識',
    cover: 'images/articles/oil.jpg',
    excerpt: '5000 公里還是一萬公里？依照車種、用車習慣與機油等級，教你找出最適合的更換週期。',
    status: 'published', views: 2760, createdAt: daysAgo(15), publishedAt: daysAgo(15),
    content: `<p>機油是引擎的血液，定期更換能大幅延長引擎壽命。</p>
<h2>建議週期</h2>
<ul><li><p>礦物油：約 5,000 公里或 6 個月</p></li><li><p>半合成機油：約 7,500 公里</p></li><li><p>全合成機油：約 10,000 公里或 1 年</p></li></ul>
<p>若經常短程市區行駛、塞車，建議縮短更換週期。</p>`,
  },
  {
    title: '冬季用車保養：輪胎、電瓶與冷卻系統檢查',
    slug: 'winter-car-maintenance',
    category: '保養知識',
    cover: 'images/articles/winter.jpg',
    excerpt: '天氣轉涼，電瓶衰退與胎壓不足的問題特別常見。出遊前花 10 分鐘檢查，旅途更安心。',
    status: 'published', views: 1290, createdAt: daysAgo(20), publishedAt: daysAgo(20),
    content: `<p>低溫會讓電瓶的啟動能力下降，也會讓胎壓自然降低。</p>
<h2>檢查清單</h2>
<ol><li><p>胎壓：冷車時依照車門邊標示補足</p></li><li><p>電瓶：使用超過 2 年建議檢測 CCA 值</p></li><li><p>水箱精：確認比例與液面高度</p></li></ol>`,
  },
  {
    title: 'BMW M4 Competition 試駕：日常也能駕馭的性能跑車',
    slug: 'bmw-m4-competition-review',
    category: '車款介紹',
    cover: 'images/cars/m4-1.jpg',
    excerpt: '450 匹直六雙渦輪、精準的轉向手感，M4 Competition 是一台能每天開去上班的賽道武器。',
    status: 'published', views: 1980, createdAt: daysAgo(26), publishedAt: daysAgo(26),
    content: `<p>F82 世代的 M4 Competition 搭載 S55 引擎，最大馬力 450 匹。</p>
<h2>駕駛感受</h2>
<p>舒適模式下懸吊意外地柔和，切換到 Sport+ 後排氣聲浪與油門反應立刻變得兇猛。</p>`,
  },
  {
    title: 'MOTORBASE 年終感恩回饋：指定車款享延長保固',
    slug: 'year-end-warranty-promotion',
    category: '店家消息',
    cover: 'images/articles/workshop.jpg',
    excerpt: '即日起至年底，購買指定車款即贈送一年延長保固與免費基礎保養一次。',
    status: 'published', views: 960, createdAt: daysAgo(1), publishedAt: daysAgo(1),
    content: `<p>感謝大家一年來的支持！年終期間購買店內指定車款，即享：</p>
<ul><li><p>引擎與變速箱延長保固一年</p></li><li><p>免費基礎保養一次</p></li><li><p>全車鍍膜五折優惠</p></li></ul>
<p>詳情歡迎來電或加 LINE 洽詢。</p>`,
  },
  {
    title: '貸款買車怎麼算？分期、利率與頭期款規劃',
    slug: 'car-loan-guide',
    category: '購車指南',
    cover: 'images/cars/interior-2.jpg',
    excerpt: '想買車但預算有限？從頭期款比例、貸款年限到利率差異，帶你算出每月最適合的負擔金額。',
    status: 'published', views: 1610, createdAt: daysAgo(33), publishedAt: daysAgo(33),
    content: `<p>一般建議每月車貸不超過月收入的三分之一。</p>
<h2>頭期款比例</h2>
<p>頭期款越高，總利息越少。建議至少準備車價 20%～30%。</p>`,
  },
  {
    title: 'Tesla Model 3 二手值得買嗎？續航、保固與殘值分析',
    slug: 'used-tesla-model-3-worth-it',
    category: '車款介紹',
    cover: 'images/cars/model3-1.jpg',
    excerpt: '電動車殘值下滑快，反而是買二手的好時機？分析 Model 3 的電池衰退與保固重點。',
    status: 'draft', views: 0, createdAt: daysAgo(0, 9), publishedAt: null,
    content: `<p>Tesla 電池保固為 8 年或 19.2 萬公里，二手購買時保固仍可延續。</p>
<h2>電池衰退</h2>
<p>（撰寫中…）</p>`,
  },
  {
    title: '經典永不退流行：老車收藏入門指南',
    slug: 'classic-car-collecting-101',
    category: '車款介紹',
    cover: 'images/articles/classic.jpg',
    excerpt: '老車不只是交通工具，更是一段歷史。入門收藏該注意的車況、零件與保存方式。',
    status: 'draft', views: 0, createdAt: daysAgo(7), publishedAt: null,
    content: `<p>收藏老車，最重要的是零件來源與維修資源。</p>`,
  },
].map(a)

export const seedSettings = {
  shopName: 'MOTORBASE',
  tagline: 'Your Inventory. Your Stories. Your Business.',
  logo: null,
  phone: '02-2345-6789',
  line: 'https://line.me/R/ti/p/@motorbase',
  address: '台北市內湖區瑞光路 168 號',
  facebook: 'https://www.facebook.com/motorbase',
  instagram: 'https://www.instagram.com/motorbase',
  siteUrl: 'https://www.motorbase.tw',
}
