"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Loader2, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BACKEND } from "@/app/lib/config";


/* --------- Types --------- */

type Grade = "11" | "12" | "";
type Track = "academic" | "vocational" | "";
type AcademicField =
  | "health"
  | "engineering"
  | "business"
  | "scienceTech"
  | "lawSharia"
  | "langSoc"
  | "";

type McOptionKey = "A" | "B" | "C" | "D";

type McOption = {
  key: McOptionKey;
  label: string;
};

type McQuestion = {
  id: string;
  text: string;
  group: "general" | "field";
  options: McOption[];
};

/* --------- Helper: pretty names --------- */

function prettyTrackName(track: Track): string {
  if (track === "academic") return "المسار الأكاديمي";
  if (track === "vocational") return "المسار المهني";
  return "غير محدد";
}

function prettyFieldName(field: AcademicField, track: Track): string {
  if (track === "vocational") return "المسار المهني";
  const map: Record<AcademicField, string> = {
    health: "الحقل الصحي",
    engineering: "الحقل الهندسي",
    scienceTech: "حقل العلوم والتكنولوجيا",
    business: "حقل الأعمال",
    lawSharia: "حقل القانون والعلوم الشرعية",
    langSoc: "حقل اللغات والعلوم الاجتماعية",
    "": "غير محدد",
  };
  return map[field] || "غير محدد";
}

/* --------- 1) أسئلة عامة مشتركة --------- */

const COMMON_MC: McQuestion[] = [
  {
    id: "g1",
    group: "general",
    text: "أي نشاط تفضّله أكثر في وقت فراغك؟",
    options: [
      { key: "A", label: "قراءة كتب أو مقالات علمية/طبية/تكنولوجية" },
      { key: "B", label: "تصميم رسومات، محتوى بصري، أو مشاريع إبداعية" },
      { key: "C", label: "حل ألغاز ومسائل منطقية أو رياضية" },
      { key: "D", label: "مساعدة الآخرين والتطوع أو المشاركة المجتمعية" },
    ],
  },
  {
    id: "g2",
    group: "general",
    text: "كيف تتعامل عادةً مع التحديات أو المشاكل الصعبة؟",
    options: [
      { key: "A", label: "أبحث وأقرأ كثيرًا لفهم المشكلة علمياً" },
      { key: "B", label: "أحاول ابتكار فكرة جديدة وغير تقليدية" },
      { key: "C", label: "أحلل الخيارات وأختار الحل الأكثر منطقية" },
      { key: "D", label: "أناقش المشكلة مع الآخرين للوصول لحل مشترك" },
    ],
  },
  {
    id: "g3",
    group: "general",
    text: "أي بيئة دراسة/عمل تشعر أنك تنتج فيها أكثر؟",
    options: [
      { key: "A", label: "مختبر أو مستشفى أو بيئة بحثية هادئة" },
      { key: "B", label: "مساحة إبداعية فيها تصميم، تصوير أو محتوى" },
      { key: "C", label: "مكتب منظم، بيانات، وأرقام واضحة" },
      { key: "D", label: "مكان تفاعلي مع الناس وفرق العمل" },
    ],
  },
  {
    id: "g4",
    group: "general",
    text: "أي مادة دراسية كنت تستمتع بها أكثر في المدرسة؟",
    options: [
      { key: "A", label: "الأحياء أو العلوم أو الصحة" },
      { key: "B", label: "الرسم، اللغة العربية، أو المواد الأدبية" },
      { key: "C", label: "الرياضيات أو الفيزياء أو الحاسوب" },
      { key: "D", label: "الاجتماعيات، التاريخ، أو علم النفس" },
    ],
  },
  {
    id: "g5",
    group: "general",
    text: "عندما تعمل ضمن فريق، غالبًا أنت تكون:",
    options: [
      { key: "A", label: "الباحث الذي يجمع المعلومات والحقائق" },
      { key: "B", label: "المبدع الذي يقترح الأفكار الجديدة" },
      { key: "C", label: "المنظم الذي يخطط ويقسم المهام" },
      { key: "D", label: "الوسيط الذي يحل الخلافات ويحافظ على جو لطيف" },
    ],
  },
  {
    id: "g6",
    group: "general",
    text: "أي صفة تشعر أنها الأقرب لشخصيتك؟",
    options: [
      { key: "A", label: "فضولي، أحب المعرفة والتجربة" },
      { key: "B", label: "مبدع، أحب التفكير خارج الصندوق" },
      { key: "C", label: "منطقي، أحب الدقة والترتيب" },
      { key: "D", label: "متفهم، أستمع للآخرين وأتعاطف معهم" },
    ],
  },
  {
    id: "g7",
    group: "general",
    text: "في عطلة نهاية الأسبوع المثالية، ماذا تفضّل؟",
    options: [
      { key: "A", label: "حضور دورة أو ورشة علمية أو مهارية" },
      { key: "B", label: "زيارة معرض فني أو العمل على مشروع إبداعي" },
      { key: "C", label: "حل ألغاز، ألعاب ذكاء، أو برمجة" },
      { key: "D", label: "الخروج مع الأصدقاء والنشاطات الاجتماعية" },
    ],
  },
  {
    id: "g8",
    group: "general",
    text: "كيف تصف علاقتك بالتكنولوجيا؟",
    options: [
      { key: "A", label: "أستخدمها للتعلّم والبحث العلمي" },
      { key: "B", label: "أستخدمها للتصميم، التحرير، أو صناعة المحتوى" },
      { key: "C", label: "أحب فهم تفاصيلها التقنية/البرمجية" },
      { key: "D", label: "أستخدمها للتواصل مع الناس وبناء العلاقات" },
    ],
  },
  {
    id: "g9",
    group: "general",
    text: "ما الذي يحفّزك أكثر للوصول للنجاح؟",
    options: [
      { key: "A", label: "خدمة الإنسان والمجتمع علميًا أو صحياً" },
      { key: "B", label: "أن أعبّر عن نفسي وإبداعي بطريقة مميزة" },
      { key: "C", label: "تحقيق نتائج واضحة وأرقام قوية" },
      { key: "D", label: "إحداث تأثير إيجابي في حياة الآخرين مباشرة" },
    ],
  },
  {
    id: "g10",
    group: "general",
    text: "عندما تسمع كلمة (جامعة) ما أول شيء يخطر في بالك؟",
    options: [
      { key: "A", label: "مختبرات، بحث، وأساتذة متخصصون" },
      { key: "B", label: "أنشطة، مسرح، تصميم، وأندية إبداعية" },
      { key: "C", label: "محاضرات، كتب، ومراجع علمية قوية" },
      { key: "D", label: "أصدقاء جدد، جمعية طلابية، وخدمة مجتمعية" },
    ],
  },
  {
    id: "g11",
    group: "general",
    text: "كيف تفضّل طريقة التعلّم؟",
    options: [
      { key: "A", label: "تجارب عملية ومختبرات" },
      { key: "B", label: "مشاريع، عرض، وتصميم" },
      { key: "C", label: "مسائل، تمارين، وتدريب ذهني" },
      { key: "D", label: "نقاشات، حوارات، وعمل مجموعات" },
    ],
  },
  {
    id: "g12",
    group: "general",
    text: "أي نوع من المسؤولية يحمّسك أكثر في المستقبل؟",
    options: [
      { key: "A", label: "مسؤولية صحة أو سلامة الناس" },
      { key: "B", label: "مسؤولية مشروع إبداعي أو إعلامي" },
      { key: "C", label: "مسؤولية قرارات مالية/تقنية دقيقة" },
      { key: "D", label: "مسؤولية قيادة فريق أو خدمة مجتمع" },
    ],
  },
];

/* --------- 2) أسئلة خاصة بكل حقل --------- */

const FIELD_MC: Partial<Record<AcademicField | "vocational", McQuestion[]>> = {
  engineering: [
    {
      id: "e1",
      group: "field",
      text: "عندما تتعامل مع الأجهزة أو الأنظمة، أنت تميل أكثر إلى:",
      options: [
        { key: "A", label: "فهم كيف تعمل الدوائر الكهربائية أو الحساسات" },
        { key: "B", label: "تصميم شكل الجهاز أو واجهته للمستخدم" },
        { key: "C", label: "برمجة النظام والتحكم به" },
        { key: "D", label: "تنظيم فريق العمل ومتابعة التنفيذ في الموقع" },
      ],
    },
    {
      id: "e2",
      group: "field",
      text: "أي نوع من المشاريع يحمّسك أكثر؟",
      options: [
        { key: "A", label: "روبوتات، طائرات مسيّرة، أو طاقة متجددة" },
        { key: "B", label: "جسور، مبانٍ، أو بنية تحتية" },
        { key: "C", label: "تطبيقات وبرامج، أنظمة ذكية، أو مواقع" },
        { key: "D", label: "تحسين خطوط إنتاج ومصانع وتنظيم الموارد" },
      ],
    },
    {
      id: "e3",
      group: "field",
      text: "أي مشكلة تحب أن تحلّها أكثر؟",
      options: [
        { key: "A", label: "انقطاع كهرباء أو عطل إلكتروني" },
        { key: "B", label: "تشقق في مبنى أو مشكلة إنشائية" },
        { key: "C", label: "مشكلة في برنامج أو عدم عمل تطبيق" },
        { key: "D", label: "فوضى في العمل أو هدر في الوقت والتكلفة" },
      ],
    },
    {
      id: "e4",
      group: "field",
      text: "في المختبر أو الورشة، تفضّل أن تكون:",
      options: [
        { key: "A", label: "قريب من الدارات والأجهزة والقياسات" },
        { key: "B", label: "تتعامل مع مواد إنشائية ونماذج مصغّرة" },
        { key: "C", label: "خلف شاشة حاسوب تبرمج وتحلّل بيانات" },
        { key: "D", label: "تراقب سير العمل وتنسّق بين الجميع" },
      ],
    },
    {
      id: "e5",
      group: "field",
      text: "عند سماعك لتخصصات الهندسة، أيها يجذبك أكثر كمجال عام؟",
      options: [
        { key: "A", label: "كهرباء، اتصالات، أو حاسوب مدمج" },
        { key: "B", label: "مدني، معماري، أو بنية تحتية" },
        { key: "C", label: "برمجيات، ذكاء اصطناعي، أو أمن سيبراني" },
        { key: "D", label: "هندسة صناعية، إدارة عمليات، أو لوجستيات" },
      ],
    },
    {
      id: "e6",
      group: "field",
      text: "كيف تشعر تجاه الرياضيات والفيزياء؟",
      options: [
        { key: "A", label: "أعتبرها أساس لفهم الأجهزة والأنظمة" },
        { key: "B", label: "أستخدمها لفهم القوى، الإنشاء، والتصميم" },
        { key: "C", label: "أستمتع بها في التحليل والخوارزميات" },
        { key: "D", label: "أتعامل معها كأداة لتحسين الأداء والتكلفة" },
      ],
    },
    {
      id: "e7",
      group: "field",
      text: "لو طُلب منك مشروع تخرج، أي عنوان يجذبك أكثر؟",
      options: [
        { key: "A", label: "نظام تحكم أو روبوت ذكي" },
        { key: "B", label: "تصميم مبنى مستدام وصديق للبيئة" },
        { key: "C", label: "منصة رقمية أو تطبيق ذكي للطلاب" },
        { key: "D", label: "نظام لتحسين كفاءة مصنع أو مؤسسة" },
      ],
    },
    {
      id: "e8",
      group: "field",
      text: "أي نوع من المسؤولية الهندسية يناسب شخصيتك؟",
      options: [
        { key: "A", label: "سلامة الأنظمة الكهربائية والاتصالات" },
        { key: "B", label: "أمان المباني والبنية التحتية" },
        { key: "C", label: "سلامة البيانات والأنظمة الرقمية" },
        { key: "D", label: "سلامة سير العمل والإنتاجية في المؤسسة" },
      ],
    },
  ],

  health: [
    {
      id: "h1",
      group: "field",
      text: "أي جانب في المجال الصحي يجذبك أكثر؟",
      options: [
        { key: "A", label: "التعامل المباشر مع المرضى وتشخيص الحالات" },
        { key: "B", label: "تحضير الأدوية وتحليل تركيبها" },
        { key: "C", label: "التحاليل المخبرية والنتائج الدقيقة" },
        { key: "D", label: "التثقيف الصحي والدعم النفسي/الاجتماعي" },
      ],
    },
    {
      id: "h2",
      group: "field",
      text: "كيف تشعر عند رؤية الدم أو العمليات الجراحية؟",
      options: [
        { key: "A", label: "أتعامل معها بشكل طبيعي ومهتم بالتفاصيل" },
        { key: "B", label: "أفضل الابتعاد عنها والتركيز على الدواء والتحضير" },
        { key: "C", label: "أفضل العمل وراء الكواليس في المختبر" },
        { key: "D", label: "أفضّل الجانب النفسي/الإرشادي أكثر من الإجرائي" },
      ],
    },
    {
      id: "h3",
      group: "field",
      text: "أي نوع من المسؤولية تفضّل في المجال الصحي؟",
      options: [
        { key: "A", label: "قرار علاجي مباشر مع المريض" },
        { key: "B", label: "تجهيز الوصفة الدوائية وضمان جودتها" },
        { key: "C", label: "دقة نتائج التحاليل المخبرية" },
        { key: "D", label: "متابعة حالة المريض نفسيًا واجتماعيًا" },
      ],
    },
    {
      id: "h4",
      group: "field",
      text: "أي بيئة عمل صحية تراها الأنسب لك؟",
      options: [
        { key: "A", label: "غرفة عيادة أو طوارئ" },
        { key: "B", label: "صيدلية أو شركة أدوية" },
        { key: "C", label: "مختبر تحاليل ومعدات دقيقة" },
        { key: "D", label: "مراكز استشارات، تأهيل، أو دعم مجتمعي" },
      ],
    },
    {
      id: "h5",
      group: "field",
      text: "لو اخترت تخصصًا صحيًا، ما الأهم بالنسبة لك؟",
      options: [
        { key: "A", label: "التشخيص المباشر والعمل السريري" },
        { key: "B", label: "الدواء وتركيبه وتأثيره" },
        { key: "C", label: "التحاليل الدقيقة والأجهزة المخبرية" },
        { key: "D", label: "العناية بالمريض ومتابعته سلوكيًا ونفسيًا" },
      ],
    },
    {
      id: "h6",
      group: "field",
      text: "مستوى تحملك للضغط وساعات العمل الطويلة؟",
      options: [
        { key: "A", label: "أستطيع التكيف مع ضغط عالٍ مقابل هدف إنساني" },
        { key: "B", label: "أفضل ضغط متوسط ونظام واضح في العمل" },
        { key: "C", label: "أفضّل عملًا مخبريًا منظّمًا أكثر من المناوبات" },
        { key: "D", label: "أبحث عن توازن بين العمل والحياة الاجتماعية" },
      ],
    },
    {
      id: "h7",
      group: "field",
      text: "أي مادة تراها مهمة للمجال الصحي بالنسبة لك؟",
      options: [
        { key: "A", label: "الأحياء والتشريح" },
        { key: "B", label: "الكيمياء والصيدلانيات" },
        { key: "C", label: "الكيمياء الحيوية والتحاليل" },
        { key: "D", label: "علم النفس، مهارات التواصل، والاجتماعيات" },
      ],
    },
    {
      id: "h8",
      group: "field",
      text: "في المستقبل، تحب أن يراك الناس كـ:",
      options: [
        { key: "A", label: "طبيب/ة أو طبيب أسنان يقدّم العلاج مباشرة" },
        { key: "B", label: "صيدلي/ة خبير بالأدوية واستخداماتها" },
        { key: "C", label: "أخصائي/ة تحاليل مخبرية خلف النتائج الدقيقة" },
        { key: "D", label: "أخصائي/ة دعم نفسي أو مجتمعي في المجال الصحي" },
      ],
    },
  ],

  business: [
    {
      id: "b1",
      group: "field",
      text: "عندما تسمع كلمة (أعمال)، ماذا يخطر ببالك أولاً؟",
      options: [
        { key: "A", label: "شركات، إدارة، واتخاذ قرارات" },
        { key: "B", label: "تسويق، إعلانات، وصورة العلامة التجارية" },
        { key: "C", label: "حسابات، أرقام، وتقارير مالية" },
        { key: "D", label: "مشاريع ناشئة وريادة أعمال" },
      ],
    },
    {
      id: "b2",
      group: "field",
      text: "أي مهمة تفضّل القيام بها؟",
      options: [
        { key: "A", label: "تنظيم فريق، توزيع مهام، ومتابعة الإنجاز" },
        { key: "B", label: "ابتكار فكرة حملة أو محتوى تسويقي" },
        { key: "C", label: "تحليل أرباح وخسائر وجداول مالية" },
        { key: "D", label: "دراسة سوق وبناء مشروع جديد" },
      ],
    },
    {
      id: "b3",
      group: "field",
      text: "كيف تشعر تجاه مادة الاقتصاد أو المحاسبة؟",
      options: [
        { key: "A", label: "مهمة لفهم الإدارة واتخاذ القرارات" },
        { key: "B", label: "أركز أكثر على جانب المستهلك والتسويق" },
        { key: "C", label: "أستمتع بالتفاصيل والأرقام بدقة عالية" },
        { key: "D", label: "أهم شيء كيف تُترجم لفرص ومشاريع" },
      ],
    },
    {
      id: "b4",
      group: "field",
      text: "في فريق عمل، غالبًا تميل لأن تكون:",
      options: [
        { key: "A", label: "المدير المنظم" },
        { key: "B", label: "المسوّق أو صاحب الأفكار الإبداعية" },
        { key: "C", label: "محلل الأرقام والبيانات" },
        { key: "D", label: "رائد الأعمال الذي يحافظ على رؤية المشروع" },
      ],
    },
    {
      id: "b5",
      group: "field",
      text: "أي بيئة أعمال تراها أقرب لك؟",
      options: [
        { key: "A", label: "إدارة شركات أو مؤسسات" },
        { key: "B", label: "وكالات دعاية وتسويق أو محتوى" },
        { key: "C", label: "شركات تدقيق ومحاسبة" },
        { key: "D", label: "شركات ناشئة وحاضنات أعمال" },
      ],
    },
    {
      id: "b6",
      group: "field",
      text: "ما الذي تحب تعلّمه أكثر؟",
      options: [
        { key: "A", label: "مهارات القيادة والإدارة" },
        { key: "B", label: "استراتيجيات التسويق والسوشال ميديا" },
        { key: "C", label: "التحليل المالي والضرائب" },
        { key: "D", label: "دراسة الجدوى وخطط الأعمال" },
      ],
    },
    {
      id: "b7",
      group: "field",
      text: "لو اخترت مشروع تخرج في مجال الأعمال، تميل إلى:",
      options: [
        { key: "A", label: "خطة تطوير إدارة مؤسسة أو قسم" },
        { key: "B", label: "خطة تسويق لحملة أو علامة تجارية" },
        { key: "C", label: "تحليل مالي لشركة أو قطاع" },
        { key: "D", label: "إعداد خطة كاملة لمشروع ناشئ" },
      ],
    },
    {
      id: "b8",
      group: "field",
      text: "في المستقبل، تحب أن تُعرف كـ:",
      options: [
        { key: "A", label: "مدير/ة أو قائد/ة فريق" },
        { key: "B", label: "خبير/ة تسويق أو محتوى" },
        { key: "C", label: "محاسب/ة أو محلّل مالي" },
        { key: "D", label: "رائد/ة أعمال يطلق مشاريع جديدة" },
      ],
    },
  ],

  scienceTech: [
    {
      id: "s1",
      group: "field",
      text: "أي جانب في العلوم والتكنولوجيا يجذبك أكثر؟",
      options: [
        { key: "A", label: "العلوم الأساسية (رياضيات، فيزياء، كيمياء)" },
        { key: "B", label: "برمجة وتطوير تطبيقات" },
        { key: "C", label: "ذكاء اصطناعي وبيانات ضخمة" },
        { key: "D", label: "تطبيق العلم في حل مشكلات المجتمع" },
      ],
    },
    {
      id: "s2",
      group: "field",
      text: "عندما تواجه مسألة صعبة، تميل إلى:",
      options: [
        { key: "A", label: "كتاب أو مرجع علمي لفهم النظرية" },
        { key: "B", label: "تجربة كود أو خوارزمية جديدة" },
        { key: "C", label: "تحليل البيانات أو تجربة أكثر من نموذج" },
        { key: "D", label: "التفكير في أثر الحل على الناس" },
      ],
    },
    {
      id: "s3",
      group: "field",
      text: "أي نوع من المشاريع يحمسك؟",
      options: [
        { key: "A", label: "أبحاث علمية وتجارب مخبرية" },
        { key: "B", label: "تطبيقات ويب أو موبايل" },
        { key: "C", label: "نماذج ذكاء اصطناعي وتحليل بيانات" },
        { key: "D", label: "مشاريع تقنية تخدم التعليم أو الصحة" },
      ],
    },
    {
      id: "s4",
      group: "field",
      text: "كيف ترى نفسك مع الرياضيات؟",
      options: [
        { key: "A", label: "أحب الجانب النظري والإثباتات" },
        { key: "B", label: "أستخدمها في البرمجة والخوارزميات" },
        { key: "C", label: "أستمتع بالإحصاء وتحليل البيانات" },
        { key: "D", label: "أركز على التطبيق العملي أكثر من التفاصيل" },
      ],
    },
    {
      id: "s5",
      group: "field",
      text: "أي تخصص يبدو الأقرب لك؟ (كإحساس مبدئي)",
      options: [
        { key: "A", label: "رياضيات/فيزياء تطبيقية" },
        { key: "B", label: "علوم حاسوب أو برمجيات" },
        { key: "C", label: "علم بيانات أو ذكاء اصطناعي" },
        { key: "D", label: "تخصصات علمية مرتبطة بالصحة أو البيئة" },
      ],
    },
    {
      id: "s6",
      group: "field",
      text: "ما نوع المحتوى العلمي الذي تفضّل مشاهدته؟",
      options: [
        { key: "A", label: "قنوات تشرح الفيزياء والرياضيات" },
        { key: "B", label: "قنوات برمجة وتطوير" },
        { key: "C", label: "قنوات ذكاء اصطناعي وتحليل بيانات" },
        { key: "D", label: "وثائقيات علمية عن الحياة والكون والطب" },
      ],
    },
    {
      id: "s7",
      group: "field",
      text: "لو شاركت في مسابقة، أيها تفضّل؟",
      options: [
        { key: "A", label: "أولمبياد رياضيات/فيزياء" },
        { key: "B", label: "مسابقة برمجة" },
        { key: "C", label: "هاكاثون ذكاء اصطناعي" },
        { key: "D", label: "تحدي حلول لمشكلة مجتمعية باستخدام العلم" },
      ],
    },
    {
      id: "s8",
      group: "field",
      text: "في المستقبل، تحب أن تعمل كـ:",
      options: [
        { key: "A", label: "باحث/ة علمي في مجال أساسي" },
        { key: "B", label: "مطور/ة برمجيات" },
        { key: "C", label: "مهندس/ة بيانات أو مختص/ة ذكاء اصطناعي" },
        { key: "D", label: "خبير/ة تقني لحلول تخدم المجتمع" },
      ],
    },
  ],

  lawSharia: [
    {
      id: "l1",
      group: "field",
      text: "أي جانب يجذبك في القانون/العلوم الشرعية؟",
      options: [
        { key: "A", label: "الدفاع عن الحقوق والعدالة" },
        { key: "B", label: "دراسة النصوص القانونية والفقهية بعمق" },
        { key: "C", label: "التحليل المنطقي للقضايا" },
        { key: "D", label: "التأثير في المجتمع ونشر الوعي" },
      ],
    },
    {
      id: "l2",
      group: "field",
      text: "عندما تسمع عن قضية أو مشكلة قانونية، تميل إلى:",
      options: [
        { key: "A", label: "التفكير كيف يمكن الدفاع عن صاحب الحق" },
        { key: "B", label: "البحث عن النص القانوني أو الفقهي المناسب" },
        { key: "C", label: "تحليل الأدلة والمنطق في القصة" },
        { key: "D", label: "النظر لتأثير القضية على المجتمع" },
      ],
    },
    {
      id: "l3",
      group: "field",
      text: "أي مهارة تشعر أنها الأقوى لديك؟",
      options: [
        { key: "A", label: "القدرة على الإقناع والحوار" },
        { key: "B", label: "حفظ النصوص وفهم معانيها" },
        { key: "C", label: "الاستنتاج المنطقي وربط المعلومات" },
        { key: "D", label: "التواصل مع الناس وفهم احتياجاتهم" },
      ],
    },
    {
      id: "l4",
      group: "field",
      text: "أي بيئة عمل ترى نفسك فيها أكثر؟",
      options: [
        { key: "A", label: "محكمة أو مكتب محاماة" },
        { key: "B", label: "دائرة إفتاء أو بحث شرعي" },
        { key: "C", label: "وحدة متابعة قضايا أو تشريعات" },
        { key: "D", label: "مؤسسات حقوقية أو مجتمعية" },
      ],
    },
    {
      id: "l5",
      group: "field",
      text: "أي نوع من القراءة تفضل؟",
      options: [
        { key: "A", label: "قصص وقضايا حقيقية" },
        { key: "B", label: "كتب دينية وفقهية" },
        { key: "C", label: "مقالات تحليلية ومنطقية" },
        { key: "D", label: "موضوعات عن حقوق الإنسان والمجتمع" },
      ],
    },
    {
      id: "l6",
      group: "field",
      text: "لو اخترت تخصصًا، ما الأقرب لك؟",
      options: [
        { key: "A", label: "قانون ومحاماة" },
        { key: "B", label: "فقه وأصول/شريعة" },
        { key: "C", label: "دراسات قانونية/تشريعية" },
        { key: "D", label: "عمل حقوقي أو مجتمعي مرتبط بالقانون" },
      ],
    },
    {
      id: "l7",
      group: "field",
      text: "ما الذي يهمك أكثر في هذا المجال؟",
      options: [
        { key: "A", label: "نصرة المظلوم وإحقاق الحق" },
        { key: "B", label: "حفظ الهوية والقيم الدينية" },
        { key: "C", label: "تنظيم القوانين والأنظمة بعدل" },
        { key: "D", label: "نشر الوعي القانوني للمجتمع" },
      ],
    },
    {
      id: "l8",
      group: "field",
      text: "في المستقبل، تحب أن تُعرف بـ:",
      options: [
        { key: "A", label: "محامي/ة أو مستشار/ة قانوني" },
        { key: "B", label: "عالم/ة أو باحث/ة شرعي" },
        { key: "C", label: "خبير/ة تشريعات أو أنظمة" },
        { key: "D", label: "ناشط/ة حقوقي أو مجتمعي" },
      ],
    },
  ],

  langSoc: [
    {
      id: "ls1",
      group: "field",
      text: "أي جانب في اللغات/العلوم الاجتماعية يجذبك؟",
      options: [
        { key: "A", label: "القراءة والكتابة والتحليل الأدبي" },
        { key: "B", label: "الترجمة والتواصل بين ثقافات" },
        { key: "C", label: "فهم المجتمع والسلوك البشري" },
        { key: "D", label: "العلاقات الدولية والإعلام" },
      ],
    },
    {
      id: "ls2",
      group: "field",
      text: "أي نشاط تفضله أكثر؟",
      options: [
        { key: "A", label: "كتابة مقالات أو قصص" },
        { key: "B", label: "تعلم لغات جديدة" },
        { key: "C", label: "قراءة في علم النفس أو الاجتماع" },
        { key: "D", label: "متابعة أخبار وسياسة وعلاقات دولية" },
      ],
    },
    {
      id: "ls3",
      group: "field",
      text: "عند العمل ضمن مجموعة، تميل لأن تكون:",
      options: [
        { key: "A", label: "المتحدّث أو مقدّم العرض" },
        { key: "B", label: "المترجم أو منسّق التواصل" },
        { key: "C", label: "من يحلل شخصيات/سلوك الأفراد" },
        { key: "D", label: "من يربط الموضوع بقضايا عالمية" },
      ],
    },
    {
      id: "ls4",
      group: "field",
      text: "أي مادة دراسية قريبة منك أكثر؟",
      options: [
        { key: "A", label: "اللغة العربية/الأدب" },
        { key: "B", label: "اللغة الإنجليزية أو لغات أخرى" },
        { key: "C", label: "الاجتماعيات/التربية الوطنية" },
        { key: "D", label: "التاريخ والعلاقات الدولية" },
      ],
    },
    {
      id: "ls5",
      group: "field",
      text: "لو اخترت تخصصًا جامعيًا، تميل إلى:",
      options: [
        { key: "A", label: "لغة عربية أو صحافة مكتوبة" },
        { key: "B", label: "لغة إنجليزية أو ترجمة" },
        { key: "C", label: "علم نفس أو اجتماع" },
        { key: "D", label: "علاقات دولية أو علوم سياسية" },
      ],
    },
    {
      id: "ls6",
      group: "field",
      text: "أي بيئة عمل تفضّل؟",
      options: [
        { key: "A", label: "مدارس، مجلات، أو دور نشر" },
        { key: "B", label: "شركات ترجمة أو منظمات دولية" },
        { key: "C", label: "مراكز استشارات نفسية/اجتماعية" },
        { key: "D", label: "سفارات، منظمات، أو مؤسسات إعلامية" },
      ],
    },
    {
      id: "ls7",
      group: "field",
      text: "ما الذي يهمك أكثر في هذا المجال؟",
      options: [
        { key: "A", label: "تأثير الكلمة واللغة في المجتمع" },
        { key: "B", label: "ربط الثقافات والتواصل بين الشعوب" },
        { key: "C", label: "فهم الإنسان ومساعدته" },
        { key: "D", label: "التأثير في الرأي العام والعالم" },
      ],
    },
    {
      id: "ls8",
      group: "field",
      text: "في المستقبل، تحب أن تعمل كـ:",
      options: [
        { key: "A", label: "كاتب/ة أو معلّم/ة لغة" },
        { key: "B", label: "مترجم/ة أو موظف/ة في مؤسسة دولية" },
        { key: "C", label: "أخصائي/ة اجتماعي/نفسي" },
        { key: "D", label: "دبلوماسي/ة أو محلّل/ة سياسي" },
      ],
    },
  ],

  vocational: [
    {
      id: "v1",
      group: "field",
      text: "أي نوع من المهارات العملية يجذبك أكثر؟",
      options: [
        { key: "A", label: "تصليح وصيانة أجهزة أو سيارات" },
        { key: "B", label: "أعمال كهرباء، تبريد، أو تمديدات" },
        { key: "C", label: "أعمال طهي أو فنون ضيافة" },
        { key: "D", label: "شبكات، حاسوب، أو تصميم جرافيك" },
      ],
    },
    {
      id: "v2",
      group: "field",
      text: "كيف تحب أسلوب التعلّم؟",
      options: [
        { key: "A", label: "تطبيق مباشر في ورشة أو مشغل" },
        { key: "B", label: "تعلّم مهارة ثم تجربتها عمليًا فورًا" },
        { key: "C", label: "مشاريع صغيرة ملموسة (طبق، قطعة، تصميم)" },
        { key: "D", label: "مزج العمل العملي مع الحاسوب/البرمجيات" },
      ],
    },
    {
      id: "v3",
      group: "field",
      text: "أي بيئة عمل تراها أقرب لك؟",
      options: [
        { key: "A", label: "كراج أو ورشة صيانة" },
        { key: "B", label: "موقع عمل ميداني أو كهرباء" },
        { key: "C", label: "مطعم أو فندق أو مخبز" },
        { key: "D", label: "شركة حاسوب أو استوديو تصميم" },
      ],
    },
    {
      id: "v4",
      group: "field",
      text: "لو فتحت مشروع صغير، أي مجال تختار؟",
      options: [
        { key: "A", label: "كراج سيارات أو صيانة أجهزة" },
        { key: "B", label: "شركة تمديدات أو تبريد وتكييف" },
        { key: "C", label: "مطعم، مخبز، أو حلويات" },
        { key: "D", label: "ستوديو جرافيك أو خدمات حاسوب" },
      ],
    },
    {
      id: "v5",
      group: "field",
      text: "أي صفة تشعر أنها الأقرب لك في العمل؟",
      options: [
        { key: "A", label: "أركز في التفاصيل الميكانيكية" },
        { key: "B", label: "أحب التعامل مع الأدوات والكهرباء" },
        { key: "C", label: "دقيق في الطهي/التقديم وأذوق" },
        { key: "D", label: "مبدع في التصميم واستخدام الحاسوب" },
      ],
    },
    {
      id: "v6",
      group: "field",
      text: "ماذا يعني لك المسار المهني؟",
      options: [
        { key: "A", label: "فرصة أتعلم مهنة بيدي وأكسب منها" },
        { key: "B", label: "طريق عملي للدخول لسوق العمل بسرعة" },
        { key: "C", label: "مجال لتطوير مهارة مميزة يحبها الناس" },
        { key: "D", label: "نقطة بداية لمشروع خاص بي في المستقبل" },
      ],
    },
    {
      id: "v7",
      group: "field",
      text: "كيف ترى نفسك مع المواد النظرية الطويلة؟",
      options: [
        { key: "A", label: "أفضل التطبيق أكثر من الكلام" },
        { key: "B", label: "أتعلمها فقط بقدر ما تخدمني في التطبيق" },
        { key: "C", label: "أحب أن يكون الشرح بسيط ومباشر" },
        { key: "D", label: "أستفيد أكثر عندما أطبقها على الكمبيوتر" },
      ],
    },
    {
      id: "v8",
      group: "field",
      text: "في المستقبل، تحب أن تعمل كـ:",
      options: [
        { key: "A", label: "فنّي سيارات أو أجهزة" },
        { key: "B", label: "فنّي كهرباء أو تبريد وتكييف" },
        { key: "C", label: "شيف أو مختص فنون طهي" },
        { key: "D", label: "مصمّم جرافيك أو فنّي شبكات" },
      ],
    },
  ],
};

/* --------- صفحة اكتشف تخصصك --------- */

export default function DiscoverMajorPage() {
  const [track, setTrack] = useState<Track>("");
  const [field, setField] = useState<AcademicField>("");
  const [grade, setGrade] = useState<Grade>("");
  const [interests, setInterests] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const [answers, setAnswers] = useState<
    Record<string, McOptionKey | undefined>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 🔹 معدّل الأول ثانوي + المعدل المتوقع في التوجيهي
  const [firstYearAvg, setFirstYearAvg] = useState<string>("");
  const [expectedTawjihi, setExpectedTawjihi] = useState<string>("");

  // تحميل البيانات من localStorage
  useEffect(() => {
    try {
      setTrack((localStorage.getItem("nawras_track") || "") as Track);
      setField(
        (localStorage.getItem("nawras_academic_field") || "") as AcademicField
      );
      setGrade((localStorage.getItem("nawras_grade") || "") as Grade);

      const intsRaw = localStorage.getItem("nawras_interests");
      if (intsRaw) setInterests(JSON.parse(intsRaw));

      const uid = localStorage.getItem("nawras_user_id");
      if (uid) setUserId(uid);
    } catch {
      // تجاهل
    }
  }, []);

  // تكوين قائمة الأسئلة حسب المسار/الحقل
  const questions: McQuestion[] = useMemo(() => {
    let fieldQs: McQuestion[] = [];
    if (track === "academic" && field) {
      fieldQs = FIELD_MC[field] || [];
    } else if (track === "vocational") {
      fieldQs = FIELD_MC["vocational"] || [];
    }
    return [...COMMON_MC, ...fieldQs];
  }, [track, field]);

  // تقسيم الأسئلة لقسمين: عامة / حقل
  const generalQuestions = useMemo(
    () => questions.filter((q) => q.group === "general"),
    [questions]
  );
  const fieldQuestions = useMemo(
    () => questions.filter((q) => q.group === "field"),
    [questions]
  );

  const answeredCount = useMemo(
    () => Object.values(answers).filter(Boolean).length,
    [answers]
  );

  const completion =
    questions.length === 0
      ? 0
      : Math.round((answeredCount / questions.length) * 100);

  // تغيير الإجابة
  const handleAnswer = (qid: string, key: McOptionKey) => {
    setAnswers((prev) => ({ ...prev, [qid]: key }));
  };

  // بناء البرومبت للـ RAG
  const buildPrompt = (): string => {
    const lines: string[] = [];

    lines.push(
      "أنت مستشار توجيهي أكاديمي يعمل داخل نظام نَوْرَس للطلاب الأردنيين."
    );
    lines.push(
      "مهمتك: تحليل إجابات الطالب على هذا الاستبيان، ثم اقتراح 3–5 تخصصات جامعية مناسبة له ضمن مساره الحالي فقط، مع ذكر أقل وأعلى معدل قبول تقريبية لكل تخصص في الجامعات الأردنية (استنادًا لما تعرفه من البيانات المتاحة لديك)."
    );
    lines.push("");
    lines.push("بيانات الطالب الأساسية:");
    lines.push(`- الصف: ${grade || "غير محدد"}`);
    lines.push(`- المسار: ${prettyTrackName(track)}`);
    lines.push(
      `- الحقل الأكاديمي: ${
        track === "academic" ? prettyFieldName(field, track) : "غير مطبّق"
      }`
    );
    // 🔹 هنا نضيف المعدلات للبرومبت
    lines.push(
      `- معدل الأول ثانوي (إن وجد): ${
        firstYearAvg ? firstYearAvg + "%" : "لم تقم بتحديده"
      }`
    );
    lines.push(
      `- المعدل المتوقع في التوجيهي: ${
        expectedTawjihi ? expectedTawjihi + "%" : "لم تقم بتحديده"
      }`
    );
    lines.push(
      `- الميول التي اختارها الطالب سابقًا: ${
        interests.length ? interests.join("، ") : "لم يحدّد ميولاً محددة"
      }`
    );
    lines.push("");
    lines.push("الأسئلة وإجابات الطالب (اختيارات من A إلى D):");

    questions.forEach((q, idx) => {
      const ansKey = answers[q.id];
      const ansText =
        q.options.find((o) => o.key === ansKey)?.label ||
        "لم يجب على هذا السؤال";
      lines.push(
        `س${idx + 1} (${q.group === "general" ? "سؤال عام" : "سؤال خاص بالحكل"}): ${
          q.text
        }`
      );
      lines.push(`إجابة الطالب: (${ansKey || "-"}) ${ansText}`);
      lines.push("");
    });

    lines.push(
      "اعتمد على هذه الإجابات مع ملف الطالب الموجود في قاعدة المعرفة لديك (المسار، الحقل، المواد المسموحة، ومعدلات القبول) ثم أجب بالتنسيق التالي باللغة العربية:"
    );
    lines.push("");
    lines.push("1. فقرة قصيرة تلخّص نمط شخصية الطالب وميوله.");
    lines.push(
      "2. قائمة من 3–5 تخصصات مقترحة داخل مساره/حقله، لكل تخصص اذكر: اسم التخصص، نوعه (مثلاً هندسي/صحي/أعمال...)، وأهم سبب لترشيحه لهذا الطالب."
    );
    lines.push(
      "3. جدول نصي صغير يوضّح لكل تخصص: أقل معدل قبول تقريبي، وأعلى معدل قبول تقريبي، واسم جامعة أو جامعتين مناسبة في الأردن إن أمكن. رتّب المعلومات بهذا الشكل قدر الإمكان: • اسم التخصص — جامعة كذا: من X% إلى Y%."
    );
    lines.push(
      "4. نصيحة ختامية قصيرة للطالب حول الخطوة التالية التي يمكنه القيام بها."
    );

    return lines.join("\n");
  };

  const handleSubmit = async () => {
    if (!userId) {
      setError(
        "لا أستطيع العثور على حسابك في نَوْرَس. تأكدي من التسجيل والدخول من جديد."
      );
      return;
    }
    if (answeredCount < Math.floor(questions.length * 0.6)) {
      if (
        !window.confirm(
          "لم تُجب على معظم الأسئلة بعد. هل تريدين المتابعة بالتحليل بناءً على الإجابات الحالية؟"
        )
      ) {
        return;
      }
    }

    setSubmitting(true);
    setResult(null);
    setError(null);

    const prompt = buildPrompt();

    try {
      const res = await fetch(`${BACKEND}/api/ask`, {

        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          question: prompt,
          // 👇👇 مهم: نميّز أنها من صفحة اكتشف التخصص
          source: "discover_major",
          log_history: false, // اطلب من الباك إند عدم حفظها في سجل الأسئلة
        }),
      });

      if (!res.ok) {
        setError("صار خطأ أثناء الاتصال بنَوْرَس. حاولي بعد قليل.");
        return;
      }

      const data = await res.json();
      const answerText: string =
        data?.answer ||
        data?.assistant_answer ||
        "تم استلام التحليل، لكن لم تصلني إجابة واضحة من نَوْرَس.";

      setResult(answerText);
    } catch (e) {
      console.error(e);
      setError("تعذّر الاتصال بخادم نَوْرَس حاليًا.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-b from-sky-50 via-pink-50/60 to-amber-50 text-zinc-900"
    >
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        {/* ===== الشريط العلوي (شعار + رجوع للأسئلة) ===== */}
        <header className="mb-6">
          <div className="rounded-2xl bg-gradient-to-l from-sky-600 via-sky-500 to-cyan-400 text-white px-4 md:px-6 py-3 flex items-center justify-between shadow-lg">
            {/* شعار نورس المتحرك */}
            <motion.div
              className="flex items-center gap-3 font-extrabold text-lg md:text-2xl"
              animate={{ y: [0, -3, 0] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div className="relative">
                <Image
                  src="/landing-hero.png"
                  alt="شعار نورس"
                  width={44}
                  height={44}
                  className="rounded-full shadow-md"
                />
                <span className="absolute -top-3 -left-2 text-xl">🎓</span>
              </div>
              <span>نَوْرَس</span>
            </motion.div>

            {/* زر الرجوع لصفحة الأسئلة */}
            <Link
              href="/questions"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/40 px-3 md:px-4 py-1.5 text-xs md:text-sm font-semibold"
            >
              <span>الرجوع إلى صفحة الأسئلة</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* ===== الهيرو: صورة + عنوان الصفحة ===== */}
        <section className="mb-6 md:mb-8 flex flex-col md:flex-row items-center gap-5 md:gap-8">
          <motion.div
            className="w-36 h-36 md:w-48 md:h-48 rounded-3xl bg-white shadow-lg flex items-center justify-center border border-amber-100"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Image
              src="/unimajorpic.png" // عدّلي الاسم لو مختلف عندك في public
              alt="نَوْرَس دليلك لاختيار تخصصك"
              width={180}
              height={180}
              className="object-contain"
            />
          </motion.div>

          <div className="flex-1 text-center md:text-right">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs md:text-sm mb-3">
              <Brain className="w-4 h-4" />
              <span>
                اختبار تحليلي خفيف — يساعدك نَوْرَس يرشّح لك التخصص الأنسب
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-sky-900 mb-2">
              نَوْرَس دليلك لاختيار تخصصك الجامعي
            </h1>
            <p className="text-sm md:text-base text-zinc-600 max-w-2xl mx-auto md:mx-0">
              أجيبي عن الأسئلة بهدوء وصدق، وسيستخدم نَوْرَس إجاباتك مع بيانات
              مسارك وحقلك ليقترح لك التخصصات والجامعات المناسبة في الأردن حسب
              معدلات القبول التقريبية.
            </p>
          </div>
        </section>

        {/* شريط معلومات المسار */}
        <div className="mb-5 flex flex-wrap items-center gap-3 justify-center">
          <div className="px-4 py-2 rounded-full bg-white shadow-sm border border-sky-100 text-xs md:text-sm flex items-center gap-2">
            <span className="text-zinc-500">المسار:</span>
            <span className="font-semibold text-sky-800">
              {prettyTrackName(track)}
            </span>
          </div>
          {track === "academic" && (
            <div className="px-4 py-2 rounded-full bg-white shadow-sm border border-sky-100 text-xs md:text-sm flex items-center gap-2">
              <span className="text-zinc-500">الحقل:</span>
              <span className="font-semibold text-sky-800">
                {prettyFieldName(field, track)}
              </span>
            </div>
          )}
          {grade && (
            <div className="px-4 py-2 rounded-full bg-white shadow-sm border border-sky-100 text-xs md:text-sm flex items-center gap-2">
              <span className="text-zinc-500">الصف:</span>
              <span className="font-semibold text-sky-800">
                {grade === "11" ? "الحادي عشر" : "الثاني عشر"}
              </span>
            </div>
          )}
        </div>

        {/* 🔹 سيكشن جديد: معدّل الأول ثانوي + المعدل المتوقع */}
        <section className="mb-5 bg-white rounded-3xl border border-sky-100 shadow-sm p-4 md:p-5">
          <h2 className="text-sm md:text-base font-bold text-sky-900 mb-2">
            معلومات عن معدلاتك (اختياري)
          </h2>
          <p className="text-[11px] md:text-xs text-sky-800/80 mb-3">
            إدخال معدل الأول ثانوي والمعدل المتوقع في التوجيهي يساعد نَوْرَس
            يقدّم لك ترشيحات أدق للتخصصات، لكن يمكنك ترك هذه الخانات فارغة إذا
            لم تكن الأرقام جاهزة عندك الآن.
          </p>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 space-y-1">
              <label className="text-xs md:text-sm text-sky-800/90">
                معدل الأول ثانوي (مثال: 85)
              </label>
              <input
                type="number"
                min={50}
                max={100}
                value={firstYearAvg}
                onChange={(e) => setFirstYearAvg(e.target.value)}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="اكتبي معدل الأول ثانوي"
              />
            </div>

            <div className="flex-1 space-y-1">
              <label className="text-xs md:text-sm text-sky-800/90">
                المعدل المتوقع في التوجيهي (مثال: 92)
              </label>
              <input
                type="number"
                min={50}
                max={100}
                value={expectedTawjihi}
                onChange={(e) => setExpectedTawjihi(e.target.value)}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="اكتبي معدلك المتوقع"
              />
            </div>
          </div>
        </section>

        {/* progress */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-1 text-xs md:text-sm text-zinc-600">
            <span>
              جوبتِ على{" "}
              <span className="font-semibold text-sky-800">
                {answeredCount}
              </span>{" "}
              من{" "}
              <span className="font-semibold text-sky-800">
                {questions.length}
              </span>{" "}
              سؤال
            </span>
            <span>{completion}% مكتمل</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-sky-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)] gap-6 items-start">
          {/* الأسئلة (داخل كرت مع سكرول) */}
          <section className="bg-white rounded-3xl shadow-md border border-sky-100 p-4 md:p-6">
            <h2 className="text-lg md:text-xl font-bold text-sky-800 mb-4">
              الأسئلة التحليلية
            </h2>
            <div className="max-h-[60vh] overflow-y-auto pr-1 space-y-5">
              {/* --- قسم الأسئلة العامة --- */}
              {generalQuestions.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm md:text-base font-semibold text-emerald-700">
                      أولاً: أسئلة عامة عن شخصيتك وميولك
                    </h3>
                    <span className="text-[11px] md:text-xs text-emerald-700/80 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                      {generalQuestions.length} سؤال
                    </span>
                  </div>
                  <div className="space-y-3">
                    {generalQuestions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-zinc-100 bg-sky-50/40 px-4 md:px-5 py-3 md:py-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] md:text-xs text-sky-600 font-semibold">
                            سؤال عام {idx + 1}
                          </span>
                        </div>
                        <p className="text-base md:text-lg font-medium text-zinc-900 mb-3 leading-relaxed">
                          {q.text}
                        </p>
                        <div className="grid sm:grid-cols-2 gap-2 md:gap-3 text-sm md:text-base">
                          {q.options.map((opt) => {
                            const selected = answers[q.id] === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => handleAnswer(q.id, opt.key)}
                                className={`text-right rounded-2xl border px-3 py-2.5 transition ${
                                  selected
                                    ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                                    : "bg-white hover:bg-sky-50 border-zinc-200"
                                }`}
                              >
                                <span className="font-semibold mr-1">
                                  {opt.key})
                                </span>{" "}
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- قسم أسئلة الحقل/المسار --- */}
              {fieldQuestions.length > 0 && (
                <div className="pt-2 border-t border-dashed border-sky-100 mt-3">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm md:text-base font-semibold text-amber-700">
                      ثانيًا: أسئلة خاصة بمسارك/حقلك المختار
                    </h3>
                    <span className="text-[11px] md:text-xs text-amber-700/80 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                      {fieldQuestions.length} سؤال
                    </span>
                  </div>
                  <div className="space-y-3">
                    {fieldQuestions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-amber-100 bg-amber-50/40 px-4 md:px-5 py-3 md:py-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] md:text-xs text-amber-700 font-semibold">
                            سؤال خاص {idx + 1}
                          </span>
                        </div>
                        <p className="text-base md:text-lg font-medium text-zinc-900 mb-3 leading-relaxed">
                          {q.text}
                        </p>
                        <div className="grid sm:grid-cols-2 gap-2 md:gap-3 text-sm md:text-base">
                          {q.options.map((opt) => {
                            const selected = answers[q.id] === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => handleAnswer(q.id, opt.key)}
                                className={`text-right rounded-2xl border px-3 py-2.5 transition ${
                                  selected
                                    ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                                    : "bg-white hover:bg-amber-50 border-zinc-200"
                                }`}
                              >
                                <span className="font-semibold mr-1">
                                  {opt.key})
                                </span>{" "}
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {questions.length === 0 && (
                <p className="text-sm text-zinc-500">
                  لا توجد أسئلة حالياً، تأكدي من إكمال صفحة البداية (Start)
                  لاختيار مسارك وحقلِك، ثم عودي لهذه الصفحة.
                </p>
              )}
            </div>

            {/* زر التحليل */}
            <div className="mt-5 flex justify-end">
              <motion.button
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.02 }}
                disabled={submitting || questions.length === 0}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-l from-sky-600 to-emerald-500 hover:from-sky-700 hover:to-emerald-600 text-white text-sm md:text-base font-semibold shadow disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ تحليل إجاباتك…</span>
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4" />
                    <span>حلّل إجاباتي مع نَوْرَس</span>
                  </>
                )}
              </motion.button>
            </div>
          </section>

          {/* النتيجة */}
          <aside className="space-y-4">
            <div
              className={`rounded-3xl p-4 md:p-5 min-h-[180px] shadow-md border transition-colors ${
                result
                  ? "bg-gradient-to-b from-emerald-50 via-sky-50 to-white border-emerald-200"
                  : "bg-white border-sky-100"
              }`}
            >
              <h3 className="text-lg md:text-xl font-bold text-sky-800 mb-3">
                نتيجة نَوْرَس لك
              </h3>
              {error && (
                <p className="text-sm text-red-600 mb-2 whitespace-pre-wrap">
                  {error}
                </p>
              )}
              {result ? (
                <div className="text-sm md:text-[15px] text-zinc-800 leading-relaxed whitespace-pre-wrap">
                  {result}
                </div>
              ) : !error ? (
                <p className="text-sm text-zinc-500 leading-relaxed">
                  بعد أن تجيبي على الأسئلة وتضغطي زر{" "}
                  <span className="font-semibold">“حلّل إجاباتي مع نَوْرَس”</span>{" "}
                  سيظهر هنا تلخيص لشخصيتك، مع التخصصات والجامعات المقترحة وأدنى
                  وأعلى معدلات قبول تقريبية لكل تخصص بشكل مرتب وواضح.
                </p>
              ) : null}
            </div>

            <div className="bg-sky-50 rounded-3xl border border-sky-100 p-4 text-xs md:text-sm text-sky-900 leading-relaxed">
              <p className="font-semibold mb-1">ملاحظة مهمّة:</p>
              <p>
                نتائج هذا الاختبار هي مساعدة ذكية فقط ولا تعتبر قرارًا نهائيًا.
                يمكنك استخدام توصيات نَوْرَس لمناقشتها مع الأهل، المرشد التربوي،
                والاطلاع على نشرات القبول الرسمية للسنة الدراسية التي تتقدمين
                لها.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
