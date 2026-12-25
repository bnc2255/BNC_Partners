// Messages for the corner pop-up cards (Component/MessagePopup.jsx).
// English wording comes from BNC_Website_Popups.pdf. Photos are in public/popups.
// `until` (optional, YYYY-MM-DD): the message stops showing from that date.
export const POPUP_MESSAGES = [
  {
    id: 'one-team', photo: 'sg', to: '/services',
    en: { label: 'One team', title: 'Ten consultants, or one phone call?', text: 'Audit, tax, ESG, cybersecurity and ERP, all through a single contact.' },
    ar: { label: 'فريق واحد', title: 'عشرة مستشارين أم مكالمة واحدة؟', text: 'التدقيق والضرائب والاستدامة والأمن السيبراني وأنظمة ERP، كلها عبر جهة اتصال واحدة.' },
  },
  {
    id: 'uae-e-invoicing', photo: 'ae', to: '/services/erp-implementation-digital-transformation', until: '2027-01-01',
    en: { label: 'ERP and e-invoicing', title: 'UAE e-invoicing goes live on 1 January 2027. Is your ERP ready?', text: 'Large companies go first and the rest follow in July. We help you get set up.' },
    ar: { label: 'ERP والفوترة الإلكترونية', title: 'تنطلق الفوترة الإلكترونية في الإمارات في 1 يناير 2027. هل نظامك جاهز؟', text: 'تبدأ الشركات الكبرى أولًا وتتبعها البقية في يوليو. نساعدك على الاستعداد.' },
  },
  {
    id: 'saudi-compliance', photo: 'sa', to: '/services/saudi-arabia',
    en: { label: 'Saudi compliance', title: 'Zakat, wages, labour notices. In Saudi, this is our everyday work.', text: 'We keep companies on the right side of the regulator.' },
    ar: { label: 'الامتثال في السعودية', title: 'الزكاة والأجور وإشعارات العمل. في السعودية، هذا عملنا اليومي.', text: 'نساعد الشركات على البقاء ملتزمة بمتطلبات الجهات التنظيمية.' },
  },
  {
    id: 'dpdp', photo: 'in', to: '/services/cybersecurity-data-privacy',
    en: { label: 'Data privacy', title: '₹250 crore. One data breach. Would you survive it?', text: 'The main DPDP rules apply from 13 May 2027. We get businesses ready before that day comes.' },
    ar: { label: 'خصوصية البيانات', title: '250 كرور روبية. خرق واحد للبيانات. هل ستصمد شركتك؟', text: 'تُطبَّق القواعد الرئيسية لقانون DPDP الهندي من 13 مايو 2027. نجهّز الشركات قبل ذلك اليوم.' },
  },
  {
    id: 'soc-2', photo: 'us', to: '/services/cybersecurity-data-privacy',
    en: { label: 'SOC 2', title: 'Your next US client will ask for SOC 2. What will you send them?', text: '"We\'re working on it" does not win contracts. Being ready does.' },
    ar: { label: 'SOC 2', title: 'عميلك الأمريكي القادم سيطلب تقرير SOC 2. ماذا سترسل له؟', text: 'عبارة «نعمل على ذلك» لا تكسب العقود. الجاهزية هي ما يكسبها.' },
  },
  {
    id: 'erp-finance', photo: 'gb', to: '/services/erp-implementation-digital-transformation',
    en: { label: 'ERP setup', title: "ERP is not an IT project. It's a finance project.", text: 'So we start with your accounts, controls and reports. The software comes second.' },
    ar: { label: 'إعداد ERP', title: 'نظام ERP ليس مشروعًا تقنيًا، بل مشروع مالي.', text: 'لذلك نبدأ بحساباتك وضوابطك وتقاريرك، ثم يأتي البرنامج بعدها.' },
  },
  {
    id: 'market-entry', photo: 'hk', to: '/services?view=country',
    en: { label: 'Market entry', title: 'Opening a company abroad is quick. Fixing one is not.', text: 'Wrong structure, wrong licence, wrong bank. We get it right the first time.' },
    ar: { label: 'دخول الأسواق', title: 'تأسيس شركة في الخارج سريع. أما إصلاحها فليس كذلك.', text: 'هيكل خاطئ أو ترخيص خاطئ أو بنك خاطئ. نحن ننجزها بشكل صحيح من المرة الأولى.' },
  },
  {
    id: 'germany-team', photo: 'de', to: '/country/germany',
    en: { label: 'Germany', title: 'A client needed a team in Germany. We had one in a week.', text: "That is what a real network does. Name the country. We'll find the people." },
    ar: { label: 'ألمانيا', title: 'احتاج أحد عملائنا إلى فريق في ألمانيا، فوفّرناه خلال أسبوع.', text: 'هذا ما تفعله الشبكة الحقيقية. اذكر البلد وسنجد لك الفريق.' },
  },
  {
    id: 'one-standard', photo: 'ph', to: '/services?view=country',
    en: { label: 'One standard', title: 'Delhi. Riyadh. Dubai. Manila. One standard.', text: 'Different laws, different languages, the same quality of work.' },
    ar: { label: 'معيار واحد', title: 'دلهي. الرياض. دبي. مانيلا. معيار واحد.', text: 'قوانين مختلفة ولغات مختلفة، وجودة العمل نفسها.' },
  },
  {
    id: 'country-expert', photo: 'au', to: '/partnerships/international',
    en: { label: 'Country Expert', title: 'One country. One go-to expert. Is it you?', text: 'Become the first name we call when work comes up in your market.' },
    ar: { label: 'خبير الدولة', title: 'دولة واحدة. خبير واحد نرجع إليه. هل هو أنت؟', text: 'كن أول من نتصل به عندما يتوفر عمل في سوقك.' },
  },
  {
    id: 'the-league', photo: 'ch', to: '/about/company',
    en: { label: 'The League', title: "We don't accept everyone. That's the point.", text: "Every partner is reviewed before joining. Expertise counts. Firm size doesn't." },
    ar: { label: 'الرابطة', title: 'لا نقبل الجميع، وهذا هو المقصود.', text: 'نراجع كل شريك قبل انضمامه. الخبرة هي المهمة، لا حجم الشركة.' },
  },
  {
    id: 'say-yes', photo: 'jp', to: '/partnerships/service',
    en: { label: 'For professionals', title: "Your client wants something you don't do. Say yes anyway.", text: 'A specialist in the League delivers it. Your client stays yours.' },
    ar: { label: 'للمهنيين', title: 'عميلك يريد خدمة لا تقدمها؟ قل نعم على أي حال.', text: 'ينفذها متخصص من الرابطة، ويبقى عميلك لك.' },
  },
];
