export const locales = ["en", "ar"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeMeta: Record<Locale, { label: string; long: string; dir: "ltr" | "rtl" }> = {
  en: { label: "EN", long: "English", dir: "ltr" },
  ar: { label: "AR", long: "العربية", dir: "rtl" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return localeMeta[locale].dir;
}

/* Note: the base dictionary is intentionally NOT `as const`. A const-asserted
   base narrows every field to its literal type, which makes any translated
   dictionary a type error and forced `ignoreBuildErrors` in the past. */

/* Copy rule: the game style lives in the visuals only. Every string below is
   plain portfolio language, traced to the original site's content. No player,
   quest, achievement, or game-mode vocabulary may enter this file. */

const en = {
  skip: "Skip to content",
  loader: "Loading the portfolio",
  brand: "HAMMI",
  name: "Hammi Abou Houraira",
  nav: {
    about: "About",
    projects: "Projects",
    skills: "Skills",
    contact: "Contact",
    menu: "Menu",
  },
  actions: {
    language: "Change language",
    theme: "Switch theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
  },
  hud: {
    top: "Back to top",
  },
  toast: {
    title: "Achievement unlocked",
    text: "You found the secret code. The fog approves.",
  },
  hero: {
    badge: "Software Engineer · Petroleum & Gas Production",
    role: "Mobile & Full-Stack Developer bridging software engineering, Linux, and Petroleum & Gas Production",
    intro:
      "I build and ship production React Native apps to Google Play, architect Python/Django REST APIs, and bring an engineer's rigor from Petroleum & Gas Production, 4+ years on Linux, and applied AI.",
    ctaPrimary: "View projects",
    ctaSecondary: "GitHub",
    meta: [
      { k: "Mobile & UI", v: "React Native · Google Play" },
      { k: "Backend & AI", v: "Python, Django & REST APIs" },
      { k: "Systems & Field", v: "Linux (4+ yrs) · Petroleum Eng." },
    ],
  },
  terminal: {
    title: "hammi@linux: ~",
    hint: "Click a command or type one below (try: help, clear)",
    placeholder: "Type a command (e.g. whoami, stack)...",
    unknown: "Command not found. Try: whoami, stack, well-log, projects, contact, help, clear",
    commands: [
      {
        id: "whoami",
        cmd: "whoami",
        label: "Profile",
        lines: [
          "Hammi Abou Houraira — Mobile & Full-Stack Developer",
          "Discipline : Petroleum & Gas Production Engineering (Student)",
          "OS Driver  : Linux daily environment (4+ years)",
          "Focus      : React Native, Python/Django, AI & user-centered UI",
        ],
      },
      {
        id: "stack",
        cmd: "stack",
        label: "Tech Stack",
        lines: [
          "[mobile]   React Native · Android (Google Play) · UI Design",
          "[backend]  Python · Django · REST APIs",
          "[gui/vcs]  KivyMD · Qt5 · Git & GitHub · Linux",
          "[basics]   Java · C# · Dart & Flutter · Applied AI",
        ],
      },
      {
        id: "well-log",
        cmd: "well-log",
        label: "Engineering",
        lines: [
          "DEPTH 000m-800m | PETROLEUM & GAS PRODUCTION PROFILE",
          "  Field    : Petroleum & Gas Production Engineering",
          "  Mindset  : Systems diagnostics, structured data & reliability",
          "  Bridge   : Combining field engineering rigor with modern apps & AI",
        ],
      },
      {
        id: "projects",
        cmd: "projects",
        label: "Projects",
        lines: [
          "[fastydot.xyz] Fasty — Delivery & ordering app (Android & iOS)",
          "[GitHub]      Player — Lightweight, practical media player",
          "[GitHub]      VitalFlow & HabitsReminder — Habit tracking apps",
          "[GitHub]      learn-python — Python fundamentals & practice",
        ],
      },
      {
        id: "contact",
        cmd: "contact",
        label: "Connect",
        lines: [
          "LinkedIn : linkedin.com/in/hammi-abou-houraira",
          "GitHub   : github.com/hammi2 | github.com/abouhoraira2006",
          "Discord  : @different.py",
          "Status   : Open to software roles, freelance & collaborations",
        ],
      },
    ],
  },
  about: {
    label: "01",
    kicker: "Engineering & Software",
    title: "About Me",
    p1: "I am Hammi Abou Houraira—a Petroleum & Gas Production Engineering student and React Native developer who ships real products, including a live application published on Google Play.",
    p2: "Across the stack, I build reliable backends with Python, Django, and REST APIs, craft desktop and cross-platform interfaces with KivyMD and Qt5, and work with Git/GitHub alongside foundational Java, C#, Dart, and Flutter. Powered by 4+ years of daily Linux workflows, I focus on user-centered UI design and practical AI integration.",
    highlightsTitle: "Core Strengths",
    highlights: [
      "Petroleum & Gas Production Engineering student bringing analytical discipline and 4+ years of daily Linux experience.",
      "End-to-end app builder: shipped to Google Play with React Native, backed by Python, Django, REST APIs, KivyMD, and Qt5.",
      "Focused on modern, user-centered UI design and practical AI workflows supported by clean Git/GitHub practices.",
    ],
  },
  projects: {
    label: "02",
    kicker: "Selected work",
    title: "Projects",
    sub: "Selected apps and projects from GitHub and Google Play.",
    storePlay: "Android & iOS · fastydot.xyz",
    storeCode: "Open source",
    items: [
      {
        name: "Fasty",
        desc: "A delivery app for fast and easy order requests.",
        tags: "Android & iOS / Delivery",
        href: "https://fastydot.xyz",
        store: "play",
      },
      {
        name: "Player",
        desc: "A simple and practical media player.",
        tags: "Mobile / Media",
        href: "https://github.com/abouhoraira2006/Player",
        store: "code",
      },
      {
        name: "VitalFlow",
        desc: "An app to manage and track healthy habits.",
        tags: "Health / Habits",
        href: "https://github.com/hammi2/VitalFlow",
        store: "code",
      },
      {
        name: "learn-python",
        desc: "A project for learning Python fundamentals.",
        tags: "Python / Learning",
        href: "https://github.com/hammi2/learn-python",
        store: "code",
      },
      {
        name: "HabitsReminder",
        desc: "An app that reminds you of positive daily habits.",
        tags: "Habits / Reminders",
        href: "https://github.com/hammi2/HabitsReminder",
        store: "code",
      },
    ],
  },
  skills: {
    label: "03",
    kicker: "Technical Stack",
    title: "Skills & Capabilities",
    sub: "Production tools across mobile shipping, backend APIs, desktop GUIs, and Linux environments.",
    groups: [
      { title: "Mobile & User-Centered UI", items: ["React Native", "Android (Google Play)", "User-Centered UI Design", "Dart & Flutter (Basics)"] },
      { title: "Backend, APIs & AI", items: ["Python", "Django", "REST APIs", "AI Workflows"] },
      { title: "Desktop, Systems & Git", items: ["Linux (4+ Years)", "KivyMD", "Qt5", "Git & GitHub"] },
      { title: "Engineering & Foundations", items: ["Petroleum & Gas Production", "Java (Basics)", "C# (Basics)", "Cross-Platform Prototyping"] },
    ],
  },
  contact: {
    label: "04",
    kicker: "Get in touch",
    title: "Contact",
    heading: "Open to engineering & software roles",
    text: "Hiring for mobile or Python/Django development, or looking to collaborate on software and engineering tools? Let's connect.",
    cta: "Connect on LinkedIn",
    channelsTitle: "Direct Channels",
    channels: [
      { name: "GitHub", handle: "@hammi2", href: "https://github.com/hammi2", icon: "github" },
      { name: "GitHub", handle: "@abouhoraira2006", href: "https://github.com/abouhoraira2006", icon: "github" },
      { name: "LinkedIn", handle: "in/hammi-abou-houraira", href: "https://www.linkedin.com/in/hammi-abou-houraira/", icon: "linkedin" },
      { name: "Instagram", handle: "@x_abou_hou_raira", href: "https://www.instagram.com/x_abou_hou_raira", icon: "instagram" },
      { name: "Facebook", handle: "abouhoraira.hammi", href: "https://www.facebook.com/abouhoraira.hammi", icon: "facebook" },
      { name: "Discord", handle: "@different.py", href: "https://discordapp.com/users/different.py", icon: "discord" },
    ],
  },
  depthRuler: {
    title: "Production Well Log",
    surfaceLabel: "SURFACE",
    reservoirLabel: "TD 800 m",
    petrolTag: "Petroleum & Gas Production",
    softwareTag: "Software Engineering",
    pressureLabel: "Pressure",
    statusFlowing: "Flowing",
    collapseLabel: "Minimize telemetry",
    expandLabel: "Expand telemetry",
    jumpLabel: "Jump to section",
    stations: [
      {
        id: "top",
        sectionId: "top",
        depth: 0,
        pressure: "Pwh 68 bar",
        petrolTitle: "X-mas Tree & Choke",
        petrolNote: "Surface wellhead control & flow regulation",
        softwareTitle: "Interface & Entry Architecture",
      },
      {
        id: "about",
        sectionId: "about",
        depth: 200,
        pressure: "245 bar",
        petrolTitle: "Tubing & SCSSV",
        petrolNote: "Production string & subsurface safety valve",
        softwareTitle: "Engineering Core & Systems",
      },
      {
        id: "projects",
        sectionId: "projects",
        depth: 420,
        pressure: "310 bar",
        petrolTitle: "Packer & VLP Flow",
        petrolNote: "Casing-tubing annulus seal & vertical lift",
        softwareTitle: "Shipped Apps & Full-Stack",
      },
      {
        id: "skills",
        sectionId: "skills",
        depth: 640,
        pressure: "355 bar",
        petrolTitle: "Liner & Perforations (IPR)",
        petrolNote: "Perforated production liner & inflow curve",
        softwareTitle: "APIs, Linux & AI Tooling",
      },
      {
        id: "contact",
        sectionId: "contact",
        depth: 800,
        pressure: "Pr 385 bar",
        petrolTitle: "Reservoir Target (TD)",
        petrolNote: "Pay zone pressure & bottomhole completion",
        softwareTitle: "Production Release & Connect",
      },
    ],
  },
  wellbore: {
    surface: "Surface Datum · 0 m",
    xmasTree: "X-mas Tree",
    casing: "Casing",
    tubing: "Production Tubing",
    scssv: "SCSSV",
    packer: "Production Packer",
    liner: "Production Liner",
    perforated: "Perforated Zone",
    reservoir: "Reservoir Pay Zone",
    strataUpper: "Sandstone Strata",
    strataMid: "Shale & Limestone",
    strataPay: "Hydrocarbon Reservoir",
  },
  footer: {
    thanks: "Thanks for visiting",
    rights: "All rights reserved.",
  },
};

export type Dictionary = typeof en;

const ar: Dictionary = {
  skip: "تخطَّ إلى المحتوى",
  loader: "جارٍ تحميل الملف الشخصي",
  brand: "حمي",
  name: "أبو هريرة حمي",
  nav: {
    about: "نبذة",
    projects: "المشاريع",
    skills: "المهارات",
    contact: "تواصل",
    menu: "القائمة",
  },
  actions: {
    language: "تغيير اللغة",
    theme: "تبديل السمة",
    themeLight: "فاتح",
    themeDark: "داكن",
    themeSystem: "النظام",
  },
  hud: {
    top: "العودة إلى الأعلى",
  },
  toast: {
    title: "تم فتح إنجاز",
    text: "اكتشفت الشيفرة السرية، والضباب يمنحك مباركته.",
  },
  hero: {
    badge: "مهندس برمجيات وتطبيقات · إنتاج النفط والغاز",
    role: "مطور تطبيقات جوال وويب يجمع بين هندسة البرمجيات، Linux، وهندسة إنتاج النفط والغاز",
    intro:
      "أصمّم وأطوّر تطبيقات React Native منشورة فعليا على Google Play، وأبني واجهات برمجة REST بـ Python وDjango، بدقة هندسية مستمدة من دراسة إنتاج النفط والغاز وأكثر من 4 سنوات على Linux والاهتمام بالذكاء الاصطناعي.",
    ctaPrimary: "استعرض المشاريع",
    ctaSecondary: "GitHub",
    meta: [
      { k: "الجوال والواجهات", v: "React Native · Google Play" },
      { k: "الخلفيات والذكاء", v: "Python و Django و REST APIs" },
      { k: "النظام والهندسة", v: "Linux (+4 سنوات) · هندسة البترول" },
    ],
  },
  terminal: {
    title: "hammi@linux: ~",
    hint: "اختر أمرا جاهزا أو اكتب أمرا أدناه (جرّب: help أو clear)",
    placeholder: "اكتب أمرا مثل whoami أو stack...",
    unknown: "أمر غير معروف. جرّب: whoami, stack, well-log, projects, contact, help, clear",
    commands: [
      {
        id: "whoami",
        cmd: "whoami",
        label: "نبذة",
        lines: [
          "أبو هريرة حمي — مطور تطبيقات جوال وويب",
          "التخصص : طالب هندسة إنتاج النفط والغاز",
          "النظام : Linux نظام عمل يومي (+4 سنوات)",
          "التركيز : React Native و Python/Django والذكاء الاصطناعي وتصميم UI",
        ],
      },
      {
        id: "stack",
        cmd: "stack",
        label: "التقنيات",
        lines: [
          "[الجوال]   React Native · Android (Google Play) · تصميم UI",
          "[الخلفية]  Python · Django · واجهات REST",
          "[الأنظمة]  KivyMD · Qt5 · Git و GitHub · Linux",
          "[أساسيات]  Java · C# · Dart و Flutter · الذكاء الاصطناعي",
        ],
      },
      {
        id: "well-log",
        cmd: "well-log",
        label: "البترول",
        lines: [
          "العمق 000م-800م | ملف هندسة إنتاج النفط والغاز",
          "  المجال : هندسة إنتاج النفط والغاز",
          "  المنهج : تحليل الأنظمة، دقة البيانات، والموثوقية التشغيلية",
          "  الربط  : الدمج بين صرامة الهندسة الميدانية وتطوير التطبيقات والذكاء الاصطناعي",
        ],
      },
      {
        id: "projects",
        cmd: "projects",
        label: "المشاريع",
        lines: [
          "[fastydot.xyz] فاستي (Fasty) — تطبيق توصيل وطلبات (Android & iOS)",
          "[GitHub]      Player — مشغل وسائط خفيف وعملي",
          "[GitHub]      VitalFlow و HabitsReminder — تطبيقات متابعة العادات",
          "[GitHub]      learn-python — مشروع لتعلم أساسيات Python",
        ],
      },
      {
        id: "contact",
        cmd: "contact",
        label: "تواصل",
        lines: [
          "LinkedIn : linkedin.com/in/hammi-abou-houraira",
          "GitHub   : github.com/hammi2 | github.com/abouhoraira2006",
          "Discord  : @different.py",
          "الحالة   : متاح لفرص العمل الهندسية والبرمجية والتعاون التقني",
        ],
      },
    ],
  },
  about: {
    label: "01",
    kicker: "الهندسة والبرمجيات",
    title: "نبذة عني",
    p1: "أنا أبو هريرة حمي، طالب في هندسة إنتاج النفط والغاز ومطور تطبيقات جوال بـ React Native، مع تطبيق منشور فعليا على متجر Google Play.",
    p2: "أمتد عبر طبقات التطوير لبناء خدمات خلفية بـ Python وDjango وواجهات REST، وتطوير واجهات سطح مكتب ومتعددة المنصات بـ KivyMD وQt5، مع استخدام Git/GitHub وأساسيات Java وC# وDart وFlutter. أعتمد على Linux نظاما يوميا منذ أكثر من أربع سنوات، وأركّز على تصميم واجهات متمحور حول المستخدم وتوظيف الذكاء الاصطناعي عمليا.",
    highlightsTitle: "نقاط القوة",
    highlights: [
      "طالب هندسة إنتاج النفط والغاز بانضباط تحليلي وخبرة يومية تفوق 4 سنوات في بيئة Linux.",
      "تطوير متكامل للتطبيقات: نشر على Google Play عبر React Native، مع خدمات Python وDjango وREST APIs وKivyMD وQt5.",
      "تركيز على تصميم واجهات حديث يرتكز على تجربة المستخدم وتطبيقات الذكاء الاصطناعي وفق ممارسات Git/GitHub.",
    ],
  },
  projects: {
    label: "02",
    kicker: "أعمال مختارة",
    title: "المشاريع",
    sub: "تطبيقات ومشاريع مختارة من GitHub و Google Play.",
    storePlay: "Android و iOS · fastydot.xyz",
    storeCode: "مفتوح المصدر",
    items: [
      {
        name: "فاستي",
        desc: "تطبيق توصيل لطلبات سريعة وسهلة.",
        tags: "Android و iOS / توصيل",
        href: "https://fastydot.xyz",
        store: "play",
      },
      {
        name: "Player",
        desc: "مشغل وسائط بسيط وعملي.",
        tags: "جوال / وسائط",
        href: "https://github.com/abouhoraira2006/Player",
        store: "code",
      },
      {
        name: "VitalFlow",
        desc: "تطبيق لإدارة العادات الصحية وتتبعها.",
        tags: "صحة / عادات",
        href: "https://github.com/hammi2/VitalFlow",
        store: "code",
      },
      {
        name: "learn-python",
        desc: "مشروع لتعلم أساسيات لغة Python.",
        tags: "Python / تعلم",
        href: "https://github.com/hammi2/learn-python",
        store: "code",
      },
      {
        name: "HabitsReminder",
        desc: "تطبيق يذكرك بالعادات اليومية الإيجابية.",
        tags: "عادات / تذكير",
        href: "https://github.com/hammi2/HabitsReminder",
        store: "code",
      },
    ],
  },
  skills: {
    label: "03",
    kicker: "الحقيبة التقنية",
    title: "المهارات والقدرات",
    sub: "أدوات وتقنيات عملية في تطوير الجوال، الخوادم، واجهات سطح المكتب، وبيئات Linux.",
    groups: [
      { title: "الجوال وتجربة المستخدم", items: ["React Native", "Android (Google Play)", "تصميم واجهات المستخدم", "Dart و Flutter (أساسيات)"] },
      { title: "الخلفيات، APIs والذكاء", items: ["Python", "Django", "واجهات REST", "تطبيقات الذكاء الاصطناعي"] },
      { title: "سطح المكتب، الأنظمة و Git", items: ["Linux (+4 سنوات)", "KivyMD", "Qt5", "Git و GitHub"] },
      { title: "الهندسة والأساسيات", items: ["هندسة إنتاج النفط والغاز", "Java (أساسيات)", "C# (أساسيات)", "بناء النماذج الأولية"] },
    ],
  },
  contact: {
    label: "04",
    kicker: "ابقَ على تواصل",
    title: "تواصل",
    heading: "متاح لفرص البرمجة والهندسة",
    text: "تبحث عن مطور تطبيقات جوال أو Python/Django، أو ترغب في التعاون على مشاريع برمجية وهندسية؟ يسعدني التواصل معك.",
    cta: "تواصل عبر LinkedIn",
    channelsTitle: "قنوات التواصل المباشر",
    channels: [
      { name: "GitHub", handle: "@hammi2", href: "https://github.com/hammi2", icon: "github" },
      { name: "GitHub", handle: "@abouhoraira2006", href: "https://github.com/abouhoraira2006", icon: "github" },
      { name: "LinkedIn", handle: "in/hammi-abou-houraira", href: "https://www.linkedin.com/in/hammi-abou-houraira/", icon: "linkedin" },
      { name: "Instagram", handle: "@x_abou_hou_raira", href: "https://www.instagram.com/x_abou_hou_raira", icon: "instagram" },
      { name: "Facebook", handle: "abouhoraira.hammi", href: "https://www.facebook.com/abouhoraira.hammi", icon: "facebook" },
      { name: "Discord", handle: "@different.py", href: "https://discordapp.com/users/different.py", icon: "discord" },
    ],
  },
  depthRuler: {
    title: "سجل عمق البئر الإنتاجي",
    surfaceLabel: "السطح",
    reservoirLabel: "العمق 800 م",
    petrolTag: "إنتاج النفط والغاز",
    softwareTag: "هندسة البرمجيات",
    pressureLabel: "الضغط",
    statusFlowing: "تدفق مستقر",
    collapseLabel: "تصغير لوحة القياس",
    expandLabel: "توسيع لوحة القياس",
    jumpLabel: "انتقال إلى القسم",
    stations: [
      {
        id: "top",
        sectionId: "top",
        depth: 0,
        pressure: "Pwh 68 bar",
        petrolTitle: "شجرة الميلاد والصمام الخانق",
        petrolNote: "التحكم السطحي برأس البئر وتنظيم التدفق",
        softwareTitle: "معمارية الواجهة ونقطة الدخول",
      },
      {
        id: "about",
        sectionId: "about",
        depth: 200,
        pressure: "245 bar",
        petrolTitle: "أنابيب الإنتاج وصمام الأمان",
        petrolNote: "عمود الإنتاج وصمام الأمان تحت السطحي SCSSV",
        softwareTitle: "الأساس الهندسي وبنية الأنظمة",
      },
      {
        id: "projects",
        sectionId: "projects",
        depth: 420,
        pressure: "310 bar",
        petrolTitle: "الباكر والرفع العمودي VLP",
        petrolNote: "عزل الفراغ الحلقي بين الكيزين والتوبين",
        softwareTitle: "تطوير التطبيقات والأنظمة المتكاملة",
      },
      {
        id: "skills",
        sectionId: "skills",
        depth: 640,
        pressure: "355 bar",
        petrolTitle: "اللاينر والتثقيب ومنحنى IPR",
        petrolNote: "بطانة الإنتاج المثقبة (Perforated Liner)",
        softwareTitle: "الواجهات البرمجية وLinux والذكاء الاصطناعي",
      },
      {
        id: "contact",
        sectionId: "contact",
        depth: 800,
        pressure: "Pr 385 bar",
        petrolTitle: "المكمن والعمق النهائي (Reservoir)",
        petrolNote: "ضغط المكمن ومنطقة الإنتاج النهائية",
        softwareTitle: "الإطلاق النهائي والتواصل المهني",
      },
    ],
  },
  wellbore: {
    surface: "مستوى السطح · 0 م",
    xmasTree: "شجرة الميلاد X-mas Tree",
    casing: "أنبوب التغليف Casing",
    tubing: "أنبوب الإنتاج Tubing",
    scssv: "صمام الأمان SCSSV",
    packer: "الباكر Packer",
    liner: "البطانة Liner",
    perforated: "المنطقة المثقبة Perforated",
    reservoir: "المكمن Reservoir",
    strataUpper: "طبقات الحجر الرملي",
    strataMid: "طبقات السجيل والحجر الجيري",
    strataPay: "طبقة المكمن الهيدروكربوني",
  },
  footer: {
    thanks: "شكرا لزيارتك",
    rights: "جميع الحقوق محفوظة.",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en, ar };

export function dictionaryFor(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}
