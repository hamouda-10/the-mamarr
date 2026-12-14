export type ArtworkCategory = 'places' | 'football' | 'figures' | 'editions';

export type ProductLayoutType = 'single' | 'triptych' | 'diptych' | 'canvas' | 'boxset' | 'postcards';

export interface ArtworkItem {
  id: string;
  galleryIndex?: number; // 0..5 for the 6 hero gallery paintings hung on the 3D ring walls
  title: string;
  subtitle: string;
  artist: string;
  year: string;
  category: ArtworkCategory;
  categoryLabel: string;
  editionBadge: string;
  basePriceEgp: number;
  image: string;
  secondaryImages?: string[];
  layoutType: ProductLayoutType;
  shortDesc: string;
  storyTitle: string;
  storyParagraphs: string[];
  storyQuote: string;
  historicalLocationOrEra: string;
  dimensionsNote: string;
  inStock: boolean;
}

export interface PaperOption {
  id: string;
  label: string;
  detail: string;
  priceDelta: number;
}

export interface SizeOption {
  id: string;
  label: string;
  cmLabel: string;
  code: string;
  priceDelta: number;
  roomScale: number; // visual scale in "View in Room"
}

export interface SignatureOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface FrameOption {
  id: string;
  label: string;
  priceDelta: number;
  borderColor: string;
  borderWidth: number;
}

export interface CartItem {
  key: string;
  artworkId: string;
  title: string;
  artist: string;
  image: string;
  layoutType: ProductLayoutType;
  secondaryImages?: string[];
  paperLabel: string;
  sizeLabel: string;
  sizeCode: string;
  signatureLabel: string;
  frameLabel: string;
  unitPriceEgp: number;
  quantity: number;
}

export interface GovernorateOption {
  id: string;
  name: string;
  shippingEgp: number;
  deliveryDays: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  paymentMethodId: string;
  paymentMethodLabel: string;
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  shippingEgp: number;
  codFeeEgp: number;
  totalEgp: number;
  deliveryEstimate: string;
}

export const ART_IMAGES = {
  pyramids: '/src/assets/images/art_pyramids_giza_1796428874439.jpg',
  karnak: '/src/assets/images/art_karnak_temple_1796428874697.jpg',
  salah: '/src/assets/images/art_egyptian_king_football_1796428876145.jpg',
  maradona: '/src/assets/images/art_argentine_maestro_football_1796428877536.jpg',
  ummKulthum: '/src/assets/images/art_umm_kulthum_stage_1796428876165.jpg',
  tutankhamun: '/src/assets/images/art_tutankhamun_gold_1796428876599.jpg',
} as const;

export const PAPER_OPTIONS: PaperOption[] = [
  {
    id: 'art',
    label: 'ورق فني مطفي ٢٠٠ جم',
    detail: 'سطح ناعم مطفي يحافظ على دفء الألوان الأرشيفية',
    priceDelta: 0,
  },
  {
    id: 'cotton',
    label: 'ورق قطني متحفي ٣١٠ جم',
    detail: 'ورق قطني فاخر بملمس غني ومقاوم للاصفرار لعقود',
    priceDelta: 180,
  },
  {
    id: 'recycled',
    label: 'ورق طبيعي مُعاد تدويره',
    detail: 'ألياف طبيعية ١٠٠٪ بطابع دافئ صديق للبيئة',
    priceDelta: 80,
  },
];

export const SIZE_OPTIONS: SizeOption[] = [
  {
    id: 'a3',
    label: '٣٠ × ٤٢ سم (A3)',
    cmLabel: '٣٠ × ٤٢ سم',
    code: 'A3',
    priceDelta: 0,
    roomScale: 0.72,
  },
  {
    id: 'a2',
    label: '٤٢ × ٥٩ سم (A2)',
    cmLabel: '٤٢ × ٥٩ سم',
    code: 'A2',
    priceDelta: 220,
    roomScale: 0.9,
  },
  {
    id: 'a1',
    label: '٥٩ × ٨٤ سم (A1)',
    cmLabel: '٥٩ × ٨٤ سم',
    code: 'A1',
    priceDelta: 480,
    roomScale: 1.08,
  },
  {
    id: 'a0',
    label: '٨٤ × ١١٨ سم (A0)',
    cmLabel: '٨٤ × ١١٨ سم',
    code: 'A0',
    priceDelta: 850,
    roomScale: 1.24,
  },
];

export const SIGNATURE_OPTIONS: SignatureOption[] = [
  {
    id: 'unsigned',
    label: 'طبعة أرشيفية قياسية',
    priceDelta: 0,
  },
  {
    id: 'signed',
    label: 'موقّعة ومرقّمة بإصدار محدود',
    priceDelta: 250,
  },
];

export const FRAME_OPTIONS: FrameOption[] = [
  {
    id: 'unframed',
    label: 'بدون إطار',
    priceDelta: 0,
    borderColor: 'transparent',
    borderWidth: 0,
  },
  {
    id: 'classic-gold',
    label: 'إطار خشبي ذهبي كلاسيكي',
    priceDelta: 380,
    borderColor: '#C99A3E',
    borderWidth: 6,
  },
  {
    id: 'canvas-ebony',
    label: 'كانفاس بإطار أبانوس أسود',
    priceDelta: 520,
    borderColor: '#241815',
    borderWidth: 7,
  },
];

export const FREE_SHIPPING_THRESHOLD_EGP = 1500;

export const GOVERNORATES: GovernorateOption[] = [
  { id: 'cairo', name: 'القاهرة الكبرى', shippingEgp: 65, deliveryDays: '٢–٣ أيام عمل' },
  { id: 'giza', name: 'الجيزة والشيخ زايد وأكتوبر', shippingEgp: 65, deliveryDays: '٢–٣ أيام عمل' },
  { id: 'alex', name: 'الإسكندرية والساحل', shippingEgp: 85, deliveryDays: '٣–٤ أيام عمل' },
  { id: 'delta', name: 'محافظات الدلتا والقناة', shippingEgp: 90, deliveryDays: '٣–٥ أيام عمل' },
  { id: 'upper', name: 'محافظات الصعيد (الأقصر وأسوان وأسيوط)', shippingEgp: 110, deliveryDays: '٤–٦ أيام عمل' },
  { id: 'redsea', name: 'البحر الأحمر وجنوب سيناء', shippingEgp: 120, deliveryDays: '٤–٦ أيام عمل' },
];

export const ARTWORKS: ArtworkItem[] = [
  {
    id: 'giza-pyramids',
    galleryIndex: 0,
    title: 'أهرامات الجيزة — شمس الخلود',
    subtitle: 'أماكن أثرية وتاريخية',
    artist: 'سليم المنصوري',
    year: '٢٠٢٥',
    category: 'places',
    categoryLabel: 'أماكن أثرية وتاريخية',
    editionBadge: 'لوحة أرشيفية أصلية',
    basePriceEgp: 580,
    image: ART_IMAGES.pyramids,
    layoutType: 'single',
    shortDesc:
      'أهرامات الجيزة وأبو الهول تحت سماء الغروب القرمزية، مطبوعة بأحبار دافئة عتيقة على ورق فني مطفي بلمسة مخملية.',
    storyTitle: 'حكاية حجرٍ يتحدى أربعة آلاف وخمسمائة عام',
    storyParagraphs: [
      'عندما تميل شمس الجيزة نحو الأفق الغربي، يتحول الحجر الجيري الذهبي إلى مرآةٍ للزمن؛ هنا وقف المهندس حميونو يخطط لهرم خوفو الأعظم من أكثر من مليونين وثلاثمائة ألف كتلة حجرية رُصّت بدقة فلكية تدهش العالم حتى اليوم.',
      'وأمام الهضبة يربض أبو الهول حارساً صامتاً لأسرار الأسرة الرابعة، يراقب قوافل المسافرين منذ فجر التاريخ، وتلتقط هذه اللوحة تلك اللحظة الذهبية التي تذوب فيها الرمال في دفء المغيب.'
    ],
    storyQuote: '«الإنسان يخشى الزمن، أما الزمن فيخشى الأهرامات»',
    historicalLocationOrEra: 'هضبة الجيزة — الأسرة الرابعة (٢٥٦٠ ق.م)',
    dimensionsNote: 'طباعة جيكليه عالية الدقة بأحبار صبغية مقاومة للبهتان',
    inStock: true,
  },
  {
    id: 'egyptian-king',
    galleryIndex: 1,
    title: 'محمد صلاح — الملك المصري',
    subtitle: 'أساطير كرة القدم',
    artist: 'كريم الشاذلي',
    year: '٢٠٢٥',
    category: 'football',
    categoryLabel: 'أساطير كرة القدم',
    editionBadge: 'إصدار أساطير الملاعب',
    basePriceEgp: 620,
    image: ART_IMAGES.salah,
    layoutType: 'single',
    shortDesc:
      'احتفالية فخر العرب تحت أضواء الملعب الذهبية وهتافات المدرجات، بأسلوب البوستر الرياضي الكلاسيكي والأحبار الدافئة.',
    storyTitle: 'من قرية نجريج إلى عرش أنفيلد وقلوب الملايين',
    storyParagraphs: [
      'كان طفلاً يستقل خمس مواصلات يومياً من قريته الصغيرة في الغربية ليصل إلى تدريبات الكرة في القاهرة، ولم يكن يحمل في حقيبته سوى حذاءٍ متواضع وإيمانٍ لا يتزعزع بأن الحلم أكبر من المسافات.',
      'تحول محمد صلاح إلى أيقونة عالمية كسرت الأرقام القياسية في الدوري الإنجليزي ودوري الأبطال، وأصبحت وقفته فاتحاً ذراعيه أمام الجماهير رمزاً للإصرار والطموح العربي الذي لا يعرف المستحيل.'
    ],
    storyQuote: '«حين تؤمن بحلمك كل صباح، تتسع الملاعب لخطواتك»',
    historicalLocationOrEra: 'نجريج — القاهرة — ليفربول',
    dimensionsNote: 'طباعة فنية بألوان قرمزية وذهبية متباينة',
    inStock: true,
  },
  {
    id: 'umm-kulthum',
    galleryIndex: 2,
    title: 'كوكب الشرق — سيدة الغناء',
    subtitle: 'شخصيات وحكايات',
    artist: 'نادية فهمي',
    year: '٢٠٢٤',
    category: 'figures',
    categoryLabel: 'شخصيات وحكايات',
    editionBadge: 'تحية للزمن الجميل',
    basePriceEgp: 650,
    image: ART_IMAGES.ummKulthum,
    layoutType: 'single',
    shortDesc:
      'أم كلثوم على خشبة المسرح تحمل منديلها الحريري أمام الميكروفون النحاسي وستائر المخمل القرمزية المضاءة بنور ذهبي.',
    storyTitle: 'الخميس الأول من كل شهر.. حين كانت الشوارع تصمت لتنصت',
    storyParagraphs: [
      'بدأت رحلتها من طماي الزهايرة بالدقهلية تنشد القصائد برفقة والدها الشيخ إبراهيم البلتاجي، قبل أن تغزو بصوتها الاستثنائي مسارح القاهرة وتصبح «كوكب الشرق» الذي وحّد وجدان العرب من المحيط إلى الخليج.',
      'في مساء الخميس الأول من كل شهر، كانت المقاهي والشرفات تلتف حول المذياع في انتظار تلك الوقفة المهيبة والمنديل الحريري الذي صار علامةً على عصرٍ ذهبي من الطرب الأصيل.'
    ],
    storyQuote: '«صوتٌ لا يشيخ، يسكن ذاكرة القاهرة في كل مساء»',
    historicalLocationOrEra: 'دار الأوبرا ومسرح قصر النيل — ستينيات القرن العشرين',
    dimensionsNote: 'بورتريه كلاسيكي مطبوع بأحبار أرشيفية دافئة',
    inStock: true,
  },
  {
    id: 'karnak-temple',
    galleryIndex: 3,
    title: 'معبد الكرنك — أعمدة النور',
    subtitle: 'أماكن أثرية وتاريخية',
    artist: 'طارق العلواني',
    year: '٢٠٢٥',
    category: 'places',
    categoryLabel: 'أماكن أثرية وتاريخية',
    editionBadge: 'لوحة تراثية نادرة',
    basePriceEgp: 560,
    image: ART_IMAGES.karnak,
    layoutType: 'single',
    shortDesc:
      'بهو الأعمدة العظيم في معبد الكرنك بالأقصر حيث تخترق أشعة الشمس الذهبية ١٣٤ عموداً منقوشاً بالهيروغليفية.',
    storyTitle: 'أكبر صرح ديني عرفه العالم القديم على ضفاف النيل',
    storyParagraphs: [
      'امتد تشييد معبد الكرنك في طيبة القديمة لأكثر من ألفي عام؛ كل فرعون أراد أن يخلّد اسمه بحجرٍ أو صرحٍ أو مسلة، حتى أصبحت قاعة الأعمدة الكبرى التي شيدها سيتي الأول ورمسيس الثاني غابةً حجرية مهيبة ترتفع نحو السماء.',
      'تنساب الشمس من فتحات السقف الحجرية كخيوطٍ من ذهبٍ سائل لتقرأ النقوش المحفورة على تيجان البردي واللوتس، في مشهدٍ يجمع بين عظمة العمارة ورهبة التاريخ.'
    ],
    storyQuote: '«هنا يتنفس الحجر نصوصاً كُتبت لتبقى أبد الدهر»',
    historicalLocationOrEra: 'الأقصر (طيبة القديمة) — الدولة الحديثة',
    dimensionsNote: 'تفاصيل حجرية دقيقة وتدرجات لونية دافئة',
    inStock: true,
  },
  {
    id: 'argentine-maestro',
    galleryIndex: 4,
    title: 'دييغو مارادونا — سحر التانجو',
    subtitle: 'أساطير كرة القدم',
    artist: 'يوسف حلمي',
    year: '٢٠٢٤',
    category: 'football',
    categoryLabel: 'أساطير كرة القدم',
    editionBadge: 'إصدار أساطير الملاعب',
    basePriceEgp: 600,
    image: ART_IMAGES.maradona,
    layoutType: 'single',
    shortDesc:
      'أسطورة القميص رقم ١٠ ينطلق بالكرة الجلدية الكلاسيكية تحت الأضواء الكاشفة بضربات فرشاة حية وروح الملاعب العتيقة.',
    storyTitle: 'هدف القرن.. حين صارت كرة القدم قصيدةً تُعزف بالقدم اليسرى',
    storyParagraphs: [
      'في صيف ١٩٨٦ على أرض ملعب أزتيكا بالمكسيك، تسلّم دييغو أرماندو مارادونا الكرة في منتصف الملعب وراوغ نصف فريقٍ كامل في عشر ثوانٍ خالدة، ليكتب أشهر هدفٍ في تاريخ بطولات كأس العالم.',
      'من شوارع فيا فيوريتو الفقيرة في بوينس آيرس إلى جنون جماهير نابولي، ظل القميص السماوي والأبيض رقم ١٠ عنواناً للعبقرية الفطرية والجرأة التي لا تتكرر.'
    ],
    storyQuote: '«لم تكن مجرد كرة عند قدميه، بل كانت تطيعه كأنها جزءٌ منه»',
    historicalLocationOrEra: 'بوينس آيرس — نابولي — مكسيكو ١٩٨٦',
    dimensionsNote: 'طباعة سكرين برينت بألوان السماوي والذهبي',
    inStock: true,
  },
  {
    id: 'tutankhamun-mask',
    galleryIndex: 5,
    title: 'توت عنخ آمون — القناع الذهبي',
    subtitle: 'شخصيات وحكايات',
    artist: 'سلمى الديب',
    year: '٢٠٢٥',
    category: 'figures',
    categoryLabel: 'شخصيات وحكايات',
    editionBadge: 'تحفة الملك الذهبي',
    basePriceEgp: 640,
    image: ART_IMAGES.tutankhamun,
    layoutType: 'single',
    shortDesc:
      'القناع الجنائزي الذهبي للملك الشاب توت عنخ آمون المرصع باللازورد والفيروز وسط هالة دافئة من ألوان الرقّ القديم.',
    storyTitle: 'الاكتشاف الذي أذهل العالم في وادي الملوك عام ١٩٢٢',
    storyParagraphs: [
      'حين أضاء هوارد كارتر شمعته الأولى داخل ثقبٍ صغير في جدار المقبرة بوادي الملوك، وسأله اللورد كارنارفون: هل ترى شيئاً؟ أجاب بعبارته الشهيرة: «نعم.. أرى أشياء رائعة!».',
      'أحد عشر كيلوغراماً من الذهب الخالص واللازورد الأزرق والزجاج الملون حفظت ملامح الفرعون الشاب لثلاثة آلاف عام، ليبقى قناعه أعظم أيقونة فنية في تاريخ الآثار الإنسانية.'
    ],
    storyQuote: '«بريقٌ من ذهبٍ خالص تحدّى ظلام ثلاثة وثلاثين قرناً»',
    historicalLocationOrEra: 'وادي الملوك بالأقصر — الأسرة الثامنة عشرة (١٣٢٣ ق.م)',
    dimensionsNote: 'تدرجات لونية ذهبية ولازوردية عالية التشبع',
    inStock: true,
  },
  // --- 6 additional complementary wall-art & collector products of the same art-print family ---
  {
    id: 'nile-triptych-set',
    title: 'ثلاثية حضارة النيل (طقم ٣ لوحات)',
    subtitle: 'مجموعات جدارية مؤطرة',
    artist: 'مجموعة رواق الخاصة',
    year: '٢٠٢٥',
    category: 'editions',
    categoryLabel: 'مجموعات وكانفاس فاخر',
    editionBadge: 'وفر ٣٢٠ ج.م في الطقم',
    basePriceEgp: 1490,
    image: ART_IMAGES.pyramids,
    secondaryImages: [ART_IMAGES.pyramids, ART_IMAGES.tutankhamun, ART_IMAGES.karnak],
    layoutType: 'triptych',
    shortDesc:
      'مجموعة جدارية متناسقة من ثلاث لوحات: أهرامات الجيزة، القناع الذهبي لتوت عنخ آمون، ومعبد الكرنك. مصممة لتزيين جدار الصالون أو المكتب بتناغم لوني دافئ.',
    storyTitle: 'رحلة بصرية متكاملة عبر ثلاث محطات من المجد المصري القديم',
    storyParagraphs: [
      'صُممت هذه الثلاثية الجدارية لتروي فصول الحضارة المصرية على حائطٍ واحد: من شموخ أهرامات الجيزة في الدولة القديمة، إلى بهاء الملك الذهبي في وادي الملوك، وصولاً إلى عظمة أعمدة الكرنك في طيبة.',
      'تُطبع اللوحات الثلاث على نفس الدفعة اللونية لضمان تطابق درجات الدفء والكريمي، وتصلك مع دليل تعليق هندسي لضبط المسافات بدقة متناهية.'
    ],
    storyQuote: '«ثلاث حكايات خالدة تتجاور في تناغم متحفي مهيب»',
    historicalLocationOrEra: 'الجيزة والأقصر — إصدار مجموعات الرواق',
    dimensionsNote: 'يشمل ٣ لوحات متطابقة المقاس + دليل تعليق جداري',
    inStock: true,
  },
  {
    id: 'football-legends-duo',
    title: 'ثنائية أساطير الكرة (طقم لوحتين)',
    subtitle: 'مجموعات أساطير الملاعب',
    artist: 'كريم الشاذلي × يوسف حلمي',
    year: '٢٠٢٥',
    category: 'football',
    categoryLabel: 'أساطير كرة القدم',
    editionBadge: 'الأكثر مبيعاً للشباب',
    basePriceEgp: 1080,
    image: ART_IMAGES.salah,
    secondaryImages: [ART_IMAGES.salah, ART_IMAGES.maradona],
    layoutType: 'diptych',
    shortDesc:
      'طقم ثنائي يجمع لوحة الملك المصري محمد صلاح ولوحة ساحر التانجو دييغو مارادونا بأسلوب بوسترات الملاعب الكلاسيكية.',
    storyTitle: 'حوارٌ بصري بين مدرستين من الإلهام الكروي العالمي',
    storyParagraphs: [
      'يجمع هذا الإصدار الثنائي بين طموح الملك المصري الذي أضاء ملاعب أوروبا بقميصه الأحمر، وسحر أسطورة الأرجنتين الذي أعاد تعريف العبقرية الفردية في المونديال.',
      'اختيار مثالي لغرف الشباب والمكاتب العصرية وعشاق كرة القدم الذين يبحثون عن لمسة فنية راقية بعيداً عن الملصقات التجارية التقليدية.'
    ],
    storyQuote: '«أسطورتان.. شغفٌ واحد يجمع المدرجات حول العالم»',
    historicalLocationOrEra: 'إصدار خاص لعشاق كرة القدم',
    dimensionsNote: 'لوحتان متناغمتان بالطباعة الأرشيفية الفاخرة',
    inStock: true,
  },
  {
    id: 'canvas-umm-kulthum',
    title: 'كانفاس متحفي — كوكب الشرق (مشدود)',
    subtitle: 'تابلوه كانفاس فاخر',
    artist: 'نادية فهمي',
    year: '٢٠٢٥',
    category: 'editions',
    categoryLabel: 'مجموعات وكانفاس فاخر',
    editionBadge: 'كانفاس قطني مشدود على شاسيه',
    basePriceEgp: 1250,
    image: ART_IMAGES.ummKulthum,
    layoutType: 'canvas',
    shortDesc:
      'لوحة أم كلثوم مطبوعة على قماش كانفاس قطني ٣٨٠ جم مشدود يدوياً على شاسيه خشب موسكي سميك بعمق ٣ سم، جاهزة للتعليق فور الاستلام.',
    storyTitle: 'فخامة اللوحة الزيتية لروح المسرح المصري الأصيل',
    storyParagraphs: [
      'تُطبع هذه النسخة الخاصة على نسيج كانفاس قطني ثقيل يُبرز ملمس ضربات الفرشاة وتفاصيل الستائر المخملية ونور المسرح الذهبي، ثم تُغطى بطبقة ورنيش مطفي واقٍ من الرطوبة وأشعة الشمس.',
      'تصلك اللوحة مشدودة بالكامل ومزودة بخطاف تعليق معدني خلفي وشهادة أصالة مطبوعة بخط الرقعة.'
    ],
    storyQuote: '«قطعة فنية حاضرة بكل دفء حفلات الزمن الجميل»',
    historicalLocationOrEra: 'إصدار كانفاس متحفي — جاهز للتعليق',
    dimensionsNote: 'قماش كانفاس قطني ٣٨٠ جم + شاسيه خشب طبيعي ٣ سم',
    inStock: true,
  },
  {
    id: 'canvas-giza-gold',
    title: 'كانفاس متحفي — أهرامات الجيزة',
    subtitle: 'تابلوه كانفاس فاخر',
    artist: 'سليم المنصوري',
    year: '٢٠٢٥',
    category: 'places',
    categoryLabel: 'أماكن أثرية وتاريخية',
    editionBadge: 'كانفاس فاخر مقاوم للشمس',
    basePriceEgp: 1190,
    image: ART_IMAGES.pyramids,
    layoutType: 'canvas',
    shortDesc:
      'تابلوه كانفاس فاخر لأهرامات الجيزة عند الغروب مشدود على شاسيه خشبي متين مع طبقة حماية متحفية لعمق لوني استثنائي.',
    storyTitle: 'دفء الصحراء الذهبية في قلب غرفتك',
    storyParagraphs: [
      'يضفي نسيج الكانفاس القطني بُعداً ثلاثياً على رمال الجيزة وكتل الأهرامات، مما يجعل الألوان القرمزية والكهرمانية تنبض بالحياة تحت إضاءة المنزل الدافئة.',
      'مناسب للاستقبال وغرف المعيشة والمكاتب التنفيذية، ويشمل تغليفاً فاخراً مقاوماً للصدمات يصل إلى جميع محافظات مصر.'
    ],
    storyQuote: '«غروب الجيزة الخالد على قماشٍ فني يدوم للأجيال»',
    historicalLocationOrEra: 'إصدار كانفاس متحفي — الجيزة',
    dimensionsNote: 'قماش كانفاس قطني ٣٨٠ جم + طبقة حماية UV',
    inStock: true,
  },
  {
    id: 'complete-collector-box',
    title: 'صندوق المقتنيات الكامل (٦ لوحات + كتيب)',
    subtitle: 'المجموعة الكاملة للرواق',
    artist: 'جميع فناني رواق الحكايات',
    year: '٢٠٢٥',
    category: 'editions',
    categoryLabel: 'مجموعات وكانفاس فاخر',
    editionBadge: 'إصدار مقتنين — شحن مجاني',
    basePriceEgp: 2850,
    image: ART_IMAGES.tutankhamun,
    secondaryImages: [
      ART_IMAGES.pyramids,
      ART_IMAGES.salah,
      ART_IMAGES.ummKulthum,
      ART_IMAGES.karnak,
      ART_IMAGES.maradona,
      ART_IMAGES.tutankhamun,
    ],
    layoutType: 'boxset',
    shortDesc:
      'المجموعة الكاملة التي تضم اللوحات الست الأصلية داخل حافظة كتان فاخرة مذهبة، مع كتيب مطبوع بخط الرقعة يروي حكاية كل لوحة.',
    storyTitle: 'معرض الرواق بالكامل في صندوق هدايا فاخر',
    storyParagraphs: [
      'صُمم صندوق المقتنيات ليكون الهدية الأرقى لمحبي الفن والتاريخ والرياضة؛ يجمع اللوحات الست الكاملة (الأهرامات، الكرنك، محمد صلاح، مارادونا، أم كلثوم، وتوت عنخ آمون) مرقّمة ومطبوعة على ورق قطني فاخر.',
      'يرفق بالصندوق كتيب «حكايات الرواق» المخطوط بعناوين الرقعة العربية وقفازات قطنية بيضاء لتداول اللوحات كالمتاحف العالمية.'
    ],
    storyQuote: '«ست حكاياتٍ خالدة بين يديك في إصدارٍ واحد مرقّم»',
    historicalLocationOrEra: 'إصدار محدود — مرقّم من ١ إلى ٢٠٠',
    dimensionsNote: '٦ لوحات كاملة + حافظة كتان + كتيب الحكايات + شحن مجاني',
    inStock: true,
  },
  {
    id: 'heritage-postcards-set',
    title: 'طقم الكروت الفنية التذكارية (١٢ بطاقة)',
    subtitle: 'مقتنيات مكتبية وهدايا',
    artist: 'مجموعة رواق الحكايات',
    year: '٢٠٢٥',
    category: 'figures',
    categoryLabel: 'شخصيات وحكايات',
    editionBadge: 'هدية مثالية مع حامل خشبي',
    basePriceEgp: 340,
    image: ART_IMAGES.karnak,
    secondaryImages: [ART_IMAGES.ummKulthum, ART_IMAGES.pyramids, ART_IMAGES.salah, ART_IMAGES.karnak],
    layoutType: 'postcards',
    shortDesc:
      '١٢ بطاقة فنية سميكة (نسختان من كل لوحة) مطبوعة على ورق قطني ٣٥٠ جم مع ظهر مخطط لحكاية كل لوحة وحامل خشبي أنيق للمكتب.',
    storyTitle: 'لمسة فنية يومية على مكتبك أو هدية تحمل حكاية',
    storyParagraphs: [
      'مجموعة عملية وأنيقة تتيح لك تبديل اللوحة المعروضة على مكتبك كل أسبوع باستخدام الحامل الخشبي المصنوع يدوياً من خشب الزان الطبيعي.',
      'خلف كل بطاقة ستجد ملخصاً موجزاً لحكاية الأثر أو الشخصية أو أسطورة الملاعب، مع مساحة مخصصة لكتابة إهداء شخصي أنيق.'
    ],
    storyQuote: '«تفاصيل صغيرة تصنع بهجةً كبيرة على كل مكتب»',
    historicalLocationOrEra: 'مقاس ١٣ × ١٨ سم — ورق ٣٥٠ جم',
    dimensionsNote: '١٢ بطاقة أرشيفية + حامل مكتب خشب زان طبيعي',
    inStock: true,
  },
];

// The 6 core paintings mounted on the 3D ring gallery walls
export const GALLERY_ARTWORKS: ArtworkItem[] = ARTWORKS.filter(
  (a) => typeof a.galleryIndex === 'number'
).sort((a, b) => (a.galleryIndex ?? 0) - (b.galleryIndex ?? 0));

export function formatEgp(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}

export function calculateUnitPrice(
  artwork: ArtworkItem,
  paper: PaperOption,
  size: SizeOption,
  signature: SignatureOption,
  frame: FrameOption
): number {
  // For multi-piece sets or postcards, scale size/frame deltas gracefully
  const multiplier =
    artwork.layoutType === 'triptych'
      ? 1.5
      : artwork.layoutType === 'diptych'
      ? 1.3
      : artwork.layoutType === 'boxset'
      ? 1.6
      : artwork.layoutType === 'postcards'
      ? 0.35
      : 1;

  return Math.round(
    artwork.basePriceEgp +
      (paper.priceDelta + size.priceDelta + signature.priceDelta + frame.priceDelta) * multiplier
  );
}
