import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/config/firebase";

const STORAGE_KEY = "alfa_landing_content_v1";

/**
 * Normalizes a bilingual object or legacy plain string into `{ ar, en }`.
 */
function normalizeBilingual(value, fallbackAr = "", fallbackEn = "") {
  if (value && typeof value === "object") {
    return {
      ar: typeof value.ar === "string" ? value.ar : fallbackAr,
      en: typeof value.en === "string" ? value.en : fallbackEn,
    };
  }
  if (typeof value === "string" && value.trim()) {
    return { ar: value, en: value };
  }
  return { ar: fallbackAr, en: fallbackEn };
}

/**
 * Normalizes a single testimonial item while preserving any existing extra fields.
 * Supports legacy `text`, `review`, `author`, `name`, `active`, `visible`, `rating`.
 */
export function normalizeTestimonialItem(item = {}, index = 0) {
  const safeItem = item && typeof item === "object" ? item : {};
  const rawName = safeItem.name ?? safeItem.author;
  const rawContent = safeItem.text ?? safeItem.review;

  const normalizedName = normalizeBilingual(
    rawName,
    `عميل ${index + 1}`,
    `Client ${index + 1}`
  );
  const normalizedText = normalizeBilingual(rawContent, "", "");

  const parsedRating = Number(safeItem.rating);
  const rating =
    Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
      ? Math.round(parsedRating)
      : 5;

  const visible =
    typeof safeItem.visible === "boolean"
      ? safeItem.visible
      : safeItem.active !== false;

  return {
    ...safeItem,
    id: safeItem.id ?? `testimonial_${index + 1}`,
    image: safeItem.image || "/Client-1.png",
    publicId: typeof safeItem.publicId === "string" ? safeItem.publicId : "",
    name: normalizedName,
    // Keep both `text` and `review` populated so every consumer works seamlessly
    text: normalizedText,
    review: normalizedText,
    rating,
    visible,
  };
}

/**
 * Normalizes the entire `testimonials` section safely.
 */
export function normalizeTestimonialsSection(rawSection) {
  const section =
    rawSection && typeof rawSection === "object" ? rawSection : {};
  const defaultSection = DEFAULT_LANDING_CONTENT.testimonials;

  const rawItems = Array.isArray(section.items)
    ? section.items
    : defaultSection.items;

  return {
    ...defaultSection,
    ...section,
    title: normalizeBilingual(
      section.title,
      defaultSection.title.ar,
      defaultSection.title.en
    ),
    maxLimit: Number(section.maxLimit) || 20,
    items: rawItems.map((item, idx) => normalizeTestimonialItem(item, idx)),
  };
}

export const DEFAULT_LANDING_CONTENT = {
  heroLogo: {
    logoUrl: "/logo.png",
    logoPublicId: "",
    heroImageUrl: "/alfa-hero.jpg",
    heroImagePublicId: "",
    title: {
      ar: "ألفا كير",
      en: "Alfa Care",
    },
    subtitle: {
      ar: "أول سلسلة علاج طبيعي في مصر",
      en: "The First Physical Therapy Chain in Egypt",
    },
  },

  quickCards: {
    booking: {
      title: { ar: "احجز موعداً", en: "Book Appointment" },
      buttonText: { ar: "حجز موعد متاح", en: "Book Available Appointment" },
      phonePlaceholder: { ar: "رقم التليفون", en: "Phone Number" },
      emailPlaceholder: { ar: "الإيميل الإلكتروني", en: "Email Address" },
    },
    branches: {
      title: { ar: "فروعنا", en: "Our Branches" },
      buttonText: { ar: "اضغط هنا لمعرفة الفروع", en: "Click to View Branches" },
    },
    contact: {
      title: { ar: "اتصل بنا", en: "Contact Us" },
      desc1: { ar: "تقدر تكلمنا على الخط الساخن طوال أيام الأسبوع", en: "Call our hotline 7 days a week" },
      desc2: { ar: "من 10 صباحاً حتى 10 مساءً", en: "From 10:00 AM to 10:00 PM" },
      hotline: "15662",
    },
  },

  aboutUs: {
    title: { ar: "إحنا مين؟", en: "Who Are We?" },
    highlight: { ar: "ألفا كير 15 سنة في مصر !", en: "Alfa Care 15 Years in Egypt!" },
    desc1: {
      ar: "أقوى خبراء العلاج الطبيعي معاكم بقالنا 15 سنة في 25 فرع في مصر عشان نقضي على الألم.",
      en: "The strongest physical therapy experts with you for 15 years across 25 branches in Egypt to eliminate pain.",
    },
    desc2: {
      ar: "من أول مرحلة الكشف وخبراء ألفا كير بيحددولك خطة العلاج على حسب حالتك والعلاج ده بيتضمن أحدث الأجهزة وأقوى التمرينات والعلاج اليدوي على يد أفضل المتخصصين في مصر.",
      en: "From the initial examination stage, Alfa Care experts determine your treatment plan tailored to your condition, using the latest devices, intensive exercises, and manual therapy by top specialists.",
    },
    features: [
      {
        id: "booking",
        title: { ar: "حجز سهل", en: "Easy Booking" },
        desc: { ar: "احجز موعدك في خطوات بسيطة", en: "Book your appointment in simple steps" },
      },
      {
        id: "team",
        title: { ar: "فريق مؤهل", en: "Qualified Team" },
        desc: { ar: "أكثر من 25 عاماً من الخبرة", en: "Over 25 years of specialized experience" },
      },
      {
        id: "schedule",
        title: { ar: "جدول زمني مرن", en: "Flexible Schedule" },
        desc: { ar: "أطباؤنا متاحون دائماً", en: "Our doctors are always available" },
      },
      {
        id: "price",
        title: { ar: "ضمان أفضل الأسعار", en: "Best Price Guarantee" },
        desc: { ar: "لا توجد خدمات مبالغ في سعرها", en: "Transparent and fair pricing for all services" },
      },
    ],
  },

  services: {
    title: { ar: "خدماتنا", en: "Our Services" },
    allServicesText: { ar: "كل الخدمات", en: "All Services" },
    items: [
      {
        id: "backJoint",
        title: { ar: "علاج ألم الظهر والمفاصل", en: "Back & Joint Pain Treatment" },
        desc: { ar: "حلول فعالة للتخلص من آلام العمود الفقري والركبة والمفاصل المختلفة.", en: "Effective solutions to relieve spine, knee, and joint pain." },
      },
      {
        id: "corrective",
        title: { ar: "تمارين تصحيحية وتأهيلية", en: "Corrective & Rehabilitation Exercises" },
        desc: { ar: "خطط تمارين مخصصة لتحسين وضعية الجسم وتقليل المشاكل العضلية والمفصلية.", en: "Customized exercise plans to improve posture and reduce musculoskeletal issues." },
      },
      {
        id: "manual",
        title: { ar: "العلاج اليدوي", en: "Manual Therapy" },
        desc: { ar: "تقنيات متخصصة لتخفيف الألم وتحسين الحركة والوظائف العضلية.", en: "Specialized manual techniques to reduce pain and restore mobility." },
      },
      {
        id: "rehab",
        title: { ar: "إعادة التأهيل بعد الإصابات", en: "Post-Injury Rehabilitation" },
        desc: { ar: "نساعدك على التعافي بعد الإصابات الرياضية أو الحوادث لضمان عودتك لحياتك الطبيعية.", en: "Helping you recover after sports injuries and accidents to resume your normal life." },
      },
      {
        id: "general",
        title: { ar: "العلاج الطبيعي العام", en: "General Physical Therapy" },
        desc: { ar: "نقدم خدمات علاج طبيعي شاملة للحفاظ على صحتك البدنية.", en: "Comprehensive physical therapy services to maintain your physical wellness." },
      },
    ],
  },

  doctors: {
    title: { ar: "فريق الأطباء", en: "Our Doctors" },
    allDoctorsText: { ar: "كل الدكاترة", en: "All Doctors" },
    bannerTitle: { ar: "احجز موعد الآن", en: "Book Appointment Now" },
    bannerDesc: { ar: "احجز جلستك من الموقع\nووفر الوقت على نفسك!", en: "Book your session online\nand save your time!" },
    items: [
      {
        id: 1,
        image: "/mohamadHadad.png",
        publicId: "",
        name: { ar: "د. محمد حداد", en: "Dr. Mohamed Hadad" },
        specialty: { ar: "أخصائي علاج طبيعي متخصص بالجلف وتشوهات العمود الفقري", en: "Spinal Deformity & Physical Therapy Specialist" },
      },
      {
        id: 2,
        image: "/abdelkhalek.png",
        publicId: "",
        name: { ar: "د. عبدالخالق منصور", en: "Dr. Abdelkhalek Mansour" },
        specialty: { ar: "خبير إصابات الكتف", en: "Shoulder Injuries Consultant" },
      },
      {
        id: 3,
        image: "/omarelshaf3y.png",
        publicId: "",
        name: { ar: "د. عمر الشافعي", en: "Dr. Omar El-Shafei" },
        specialty: { ar: "خبير إصابات وتشوهات العمود الفقري", en: "Spine Injuries & Deformities Expert" },
      },
      {
        id: 4,
        image: "/mohamedHelme.png",
        publicId: "",
        name: { ar: "د. محمد حلمي", en: "Dr. Mohamed Helmy" },
        specialty: { ar: "استشاري العلاج الطبيعي لحالات العمود الفقري", en: "Spine Physical Therapy Consultant" },
      },
    ],
  },

  testimonials: {
    title: { ar: "تقييمات العملاء", en: "Client Testimonials" },
    maxLimit: 20,
    items: [
      {
        id: 1,
        image: "/Client-1.png",
        publicId: "",
        name: { ar: "ميزة السعيد", en: "Meeza El-Saeed" },
        text: {
          ar: "فريق محترف جداً ويهتم بأدق التفاصيل، بعد فترة كبيرة في مرونة عضلاتي وتحسن وضعيتي.",
          en: "Very professional team with great attention to detail. Noticed massive improvement in muscle flexibility.",
        },
        review: {
          ar: "فريق محترف جداً ويهتم بأدق التفاصيل، بعد فترة كبيرة في مرونة عضلاتي وتحسن وضعيتي.",
          en: "Very professional team with great attention to detail. Noticed massive improvement in muscle flexibility.",
        },
        rating: 5,
        visible: true,
      },
      {
        id: 2,
        image: "/Client-2.png",
        publicId: "",
        name: { ar: "أ. أحمد مصطفى", en: "Mr. Ahmed Mostafa" },
        text: {
          ar: "كنت أعاني من آلام شديدة في الظهر بسبب الجلوس الطويل على المكتب، وبعد عدة جلسات علاج طبيعي، شعرت بتحسن كبير في الحركة وانخفاض الألم بشكل ملحوظ. شكراً للفريق الرائع!",
          en: "I suffered from severe back pain due to desk work. After several sessions, I felt great improvement and significant pain reduction.",
        },
        review: {
          ar: "كنت أعاني من آلام شديدة في الظهر بسبب الجلوس الطويل على المكتب، وبعد عدة جلسات علاج طبيعي، شعرت بتحسن كبير في الحركة وانخفاض الألم بشكل ملحوظ. شكراً للفريق الرائع!",
          en: "I suffered from severe back pain due to desk work. After several sessions, I felt great improvement and significant pain reduction.",
        },
        rating: 5,
        visible: true,
      },
      {
        id: 3,
        image: "/Client-3.png",
        publicId: "",
        name: { ar: "أ. سارة فاروق", en: "Ms. Sara Farouk" },
        text: {
          ar: "تعرضت لإصابة في الركبة أثناء ممارسة الرياضة، لكن بفضل الجلسات المنتظمة والمتابعة المستمرة بدأت أتحسن بشكل ملحوظ.",
          en: "I had a knee injury during workouts, but regular sessions and continuous follow-up made my recovery fast and noticeable.",
        },
        review: {
          ar: "تعرضت لإصابة في الركبة أثناء ممارسة الرياضة، لكن بفضل الجلسات المنتظمة والمتابعة المستمرة بدأت أتحسن بشكل ملحوظ.",
          en: "I had a knee injury during workouts, but regular sessions and continuous follow-up made my recovery fast and noticeable.",
        },
        rating: 5,
        visible: true,
      },
    ],
  },

  branches: {
    badge: { ar: "فروعنا في مصر", en: "Our Branches in Egypt" },
    title: { ar: "أقرب مما تتخيل.. فروعنا تغطي محافظات مصر", en: "Closer Than You Imagine.. Covering Egypt" },
    desc: { ar: "مجهزة بأحدث التقنيات الطبية لاستقبالكم طوال أيام الأسبوع وتوفير أعلى سبل الراحة.", en: "Equipped with state-of-the-art medical technology to welcome you 7 days a week." },
    hotline: "15662",
    whatsapp: "01000000000",
    items: [
      {
        id: "nasrCity",
        city: { ar: "القاهرة", en: "Cairo" },
        name: { ar: "فرع مدينة نصر", en: "Nasr City Branch" },
        address: { ar: "شارع عباس العقاد، بجوار البنك الأهلي، برج الأطباء - الدور الثالث", en: "Abbas El Akkad St, next to NBE, Doctors Tower - 3rd floor" },
        hours: { ar: "يومياً من ٩ صباحاً إلى ١٠ مساءً", en: "Daily 9:00 AM - 10:00 PM" },
      },
      {
        id: "mohandessin",
        city: { ar: "الجيزة", en: "Giza" },
        name: { ar: "فرع المهندسين", en: "Mohandessin Branch" },
        address: { ar: "شارع جامعة الدول العربية، أمام مسجد مصطفى محمود، الدور الثاني", en: "Gamet El Dewal St, in front of Mostafa Mahmoud Mosque, 2nd floor" },
        hours: { ar: "يومياً من ٩ صباحاً إلى ١٠ مساءً", en: "Daily 9:00 AM - 10:00 PM" },
      },
      {
        id: "tagamoa",
        city: { ar: "القاهرة الجديدة", en: "New Cairo" },
        name: { ar: "فرع التجمع الخامس", en: "5th Settlement Branch" },
        address: { ar: "شارع التسعين الشمالي، ميديكال بارك بريميير، عيادة 204", en: "North 90th St, Medical Park Premier, Clinic 204" },
        hours: { ar: "يومياً من ١٠ صباحاً إلى ١٠ مساءً", en: "Daily 10:00 AM - 10:00 PM" },
      },
      {
        id: "maadi",
        city: { ar: "القاهرة", en: "Cairo" },
        name: { ar: "فرع المعادي", en: "Maadi Branch" },
        address: { ar: "شارع النصر، دجلة المعادي، بجوار كارفور المعادي، برج الحياة", en: "El Nasr St, Degla Maadi, near Carrefour, El Hayah Tower" },
        hours: { ar: "يومياً من ٩ صباحاً إلى ٩ مساءً", en: "Daily 9:00 AM - 9:00 PM" },
      },
      {
        id: "zayed",
        city: { ar: "الجيزة", en: "Giza" },
        name: { ar: "فرع الشيخ زايد", en: "Sheikh Zayed Branch" },
        address: { ar: "وصلة دهشور، مول كابيتال بيزنس بارك، مبنى B4", en: "Dahshour Link, Capital Business Park, Building B4" },
        hours: { ar: "يومياً من ١٠ صباحاً إلى ١٠ مساءً", en: "Daily 10:00 AM - 10:00 PM" },
      },
      {
        id: "smouha",
        city: { ar: "الإسكندرية", en: "Alexandria" },
        name: { ar: "فرع سموحة", en: "Smouha Branch" },
        address: { ar: "شارع فوزي معاذ، ميدان علي بن أبي طالب، برج الكيميائيين", en: "Fawzy Moaz St, Ali Ibn Abi Taleb Sq, Chemists Tower" },
        hours: { ar: "يومياً من ٩ صباحاً إلى ٩ مساءً", en: "Daily 9:00 AM - 9:00 PM" },
      },
    ],
  },

  footer: {
    contactTitle: { ar: "تواصل معنا", en: "Contact Us" },
    eventsTitle: { ar: "آخر الفعاليات", en: "Latest Events" },
    event1: { ar: "تعاقد مع شركة SEHAONE", en: "Contract with SEHAONE" },
    event1Date: { ar: "21 نوفمبر 2024", en: "Nov 21, 2024" },
    event2: { ar: "تعاقد مع شركة RELIANCE HEALTH", en: "Contract with RELIANCE HEALTH" },
    event2Date: { ar: "18 سبتمبر 2024", en: "Sep 18, 2024" },
    copyright: { ar: "Alfa Care © 2026. جميع الحقوق محفوظة.", en: "Alfa Care © 2026. All rights reserved." },
  },
};

function mergeLandingSections(baseContent, incomingData) {
  if (!incomingData || typeof incomingData !== "object") {
    return {
      ...baseContent,
      testimonials: normalizeTestimonialsSection(baseContent.testimonials),
    };
  }

  const merged = { ...baseContent };
  for (const key of Object.keys(baseContent)) {
    if (incomingData[key] && typeof incomingData[key] === "object") {
      merged[key] = {
        ...baseContent[key],
        ...incomingData[key],
      };
    }
  }

  merged.testimonials = normalizeTestimonialsSection(merged.testimonials);
  return merged;
}

/**
 * Load landing content from Firestore (authoritative) with localStorage fallback
 */
export async function loadLandingContent() {
  let content = mergeLandingSections(DEFAULT_LANDING_CONTENT, null);

  // 1. Read local cache as initial fallback only
  try {
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      content = mergeLandingSections(content, parsed);
    }
  } catch (e) {
    console.warn("Could not parse landing content from localStorage:", e);
  }

  // 2. Fetch authoritative state from Firestore
  if (db) {
    const docRef = doc(db, "settings", "landing_content");
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const firestoreData = snap.data();
      content = mergeLandingSections(DEFAULT_LANDING_CONTENT, firestoreData);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
      } catch (storageErr) {
        console.warn("localStorage sync warning:", storageErr);
      }
    }
  }

  return content;
}

/**
 * Save updated landing content to Firestore (must await and propagate failures)
 * then update localStorage cache.
 */
export async function saveLandingContent(newContent, sectionKey = null) {
  const normalizedContent =
    sectionKey === "testimonials" || newContent?.testimonials
      ? {
          ...newContent,
          testimonials: normalizeTestimonialsSection(newContent.testimonials),
        }
      : newContent;

  // 1. Persist to Firestore FIRST and fail loudly if denied or offline
  if (db) {
    const docRef = doc(db, "settings", "landing_content");
    const payload = sectionKey
      ? {
          [sectionKey]: normalizedContent[sectionKey],
          updatedAt: serverTimestamp(),
        }
      : {
          ...normalizedContent,
          updatedAt: serverTimestamp(),
        };

    await setDoc(docRef, payload, { merge: true });
  }

  // 2. Update localStorage cache only after Firestore succeeds
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedContent));
  } catch (e) {
    console.warn("localStorage save warning:", e);
  }

  return normalizedContent;
}
