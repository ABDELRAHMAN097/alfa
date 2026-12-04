import { useId } from "react";
import { Outlet, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FiActivity, FiCalendar, FiHeart, FiPlus, FiShield } from "react-icons/fi";

/* ---------- animation presets ---------- */
const floatAnimation = {
  y: [0, -10, 0],
  transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
};

const pulseAnimation = {
  scale: [1, 1.08, 1],
  opacity: [0.45, 0.8, 0.45],
  transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
};

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

/* ---------- body / joints illustration data (viewBox 300 x 440) ---------- */
const bodyLines = [
  "M150 74 L150 240", // spine
  "M105 108 L195 108", // shoulders
  "M105 108 L80 170 L68 230", // right arm
  "M195 108 L220 170 L232 230", // left arm
  "M105 108 L125 250", // torso side
  "M195 108 L175 250", // torso side
  "M125 250 L175 250", // pelvis
  "M125 250 L120 330 L115 410", // right leg
  "M175 250 L180 330 L185 410", // left leg
];

const joints = [
  [105, 108], [195, 108], [80, 170], [220, 170], [68, 230], [232, 230],
  [125, 250], [175, 250], [120, 330], [180, 330], [115, 410], [185, 410],
];

const vertebrae = Array.from({ length: 9 }, (_, i) => 92 + i * 14);

const particles = [
  { x: "8%", y: "70%", s: 4, d: 0 },
  { x: "18%", y: "30%", s: 3, d: 1.2 },
  { x: "30%", y: "85%", s: 5, d: 2.1 },
  { x: "44%", y: "12%", s: 3, d: 0.6 },
  { x: "58%", y: "78%", s: 4, d: 1.8 },
  { x: "70%", y: "22%", s: 5, d: 2.6 },
  { x: "82%", y: "62%", s: 3, d: 0.9 },
  { x: "92%", y: "36%", s: 4, d: 1.5 },
];

/* ---------- hero illustration ---------- */
function BodyIllustration() {
  const uid = useId().replace(/:/g, "");
  const scanId = `scanGrad-${uid}`;
  const glowId = `headGlow-${uid}`;
  return (
    <svg
      viewBox="0 0 300 440"
      className="h-full max-h-[480px] w-auto overflow-visible"
      aria-label="Alfa Care Medical Care"
      role="img"
    >
      <defs>
        <linearGradient id={scanId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bdd342" stopOpacity="0" />
          <stop offset="50%" stopColor="#bdd342" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#bdd342" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#88a531" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#88a531" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft glow behind body */}
      <motion.ellipse
        cx="150" cy="230" rx="130" ry="200" fill={`url(#${glowId})`}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* head */}
      <motion.circle
        cx="150" cy="50" r="22"
        fill="none" stroke="#bdd342" strokeWidth="1.6"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: "easeInOut" }}
      />
      <motion.circle
        cx="150" cy="50" r="30"
        fill="none" stroke="#88a531" strokeWidth="1" strokeDasharray="3 5"
        animate={{ opacity: [0.2, 0.7, 0.2], scale: [1, 1.08, 1] }}
        style={{ transformOrigin: "150px 50px" }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* body lines draw in, then breathe */}
      {bodyLines.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="none"
          stroke="#88a531"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: [0.55, 1, 0.55] }}
          transition={{
            pathLength: { duration: 1.6, delay: 0.2 + i * 0.12, ease: "easeInOut" },
            opacity: { duration: 3.5, repeat: Infinity, delay: i * 0.25 },
          }}
        />
      ))}

      {/* vertebrae */}
      {vertebrae.map((y, i) => (
        <motion.rect
          key={y}
          x="141" y={y} width="18" height="8" rx="3"
          fill="#141b24" stroke="#bdd342" strokeWidth="1.2"
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: [0.5, 1, 0.5], scaleX: 1 }}
          style={{ transformOrigin: "150px 0px", transformBox: "fill-box" }}
          transition={{
            scaleX: { duration: 0.6, delay: 1 + i * 0.08 },
            opacity: { duration: 2.4, repeat: Infinity, delay: i * 0.18 },
          }}
        />
      ))}

      {/* joints */}
      {joints.map(([cx, cy], i) => (
        <g key={`${cx}-${cy}`}>
          <motion.circle
            cx={cx} cy={cy} r="4" fill="none" stroke="#bdd342" strokeWidth="1.2"
            animate={{ r: [4, 13], opacity: [0.7, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: 1.2 + i * 0.2, ease: "easeOut" }}
          />
          <motion.circle
            cx={cx} cy={cy} r="4.5" fill="#bdd342"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            transition={{ delay: 1 + i * 0.1, type: "spring", stiffness: 200 }}
          />
        </g>
      ))}

      {/* scanning beam */}
      <motion.rect
        x="40" width="220" height="46" fill={`url(#${scanId})`}
        initial={{ y: 0 }}
        animate={{ y: [0, 394, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/* ---------- ECG line ---------- */
function Ecg() {
  return (
    <svg viewBox="0 0 400 60" className="w-full h-10 overflow-visible" aria-hidden="true">
      <path
        d="M0 30 H120 L135 30 L145 8 L158 52 L170 20 L180 30 H260 L272 30 L282 12 L294 46 L304 30 H400"
        fill="none" stroke="#88a531" strokeOpacity="0.25" strokeWidth="1.5"
      />
      <motion.path
        d="M0 30 H120 L135 30 L145 8 L158 52 L170 20 L180 30 H260 L272 30 L282 12 L294 46 L304 30 H400"
        fill="none" stroke="#bdd342" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 1 }}
        animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", times: [0, 0.7, 1] }}
      />
    </svg>
  );
}

/* ---------- glass chip ---------- */
function Chip({ icon: Icon, label, className, delay = 0, beat = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.6 }}
      className={`absolute ${className}`}
    >
      <motion.div
        animate={floatAnimation}
        className="flex items-center gap-2 rounded-2xl border border-[#88a531]/30 bg-[#182230]/90 backdrop-blur-xl px-3 py-2 shadow-lg shadow-black/30"
      >
        <motion.span
          animate={beat ? { scale: [1, 1.3, 1, 1.2, 1] } : { rotate: [0, 8, -8, 0] }}
          transition={{ duration: beat ? 1.2 : 5, repeat: Infinity }}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#88a531]/15"
        >
          <Icon className="text-[#bdd342] text-base" />
        </motion.span>
        <span className="text-xs font-bold text-gray-200 whitespace-nowrap">{label}</span>
      </motion.div>
    </motion.div>
  );
}

export default function AuthLayout() {
  const { locale = "ar" } = useParams();

  return (
    <div
      dir="rtl"
      className="relative h-[100dvh] w-full overflow-hidden overscroll-none touch-pan-y bg-[#0f141c] text-gray-100 p-0 m-0"
    >
      {/* ===== page background ===== */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-32 w-[520px] h-[520px] rounded-full bg-[#88a531]/[0.07] blur-3xl" />
        <div className="absolute -bottom-52 -left-40 w-[560px] h-[560px] rounded-full bg-[#bdd342]/[0.05] blur-3xl" />
        <motion.div
          animate={pulseAnimation}
          className="absolute top-[18%] right-[42%] w-3 h-3 rounded-full bg-[#bdd342]"
        />
        <motion.div
          animate={pulseAnimation}
          className="absolute bottom-[20%] left-[18%] w-2 h-2 rounded-full bg-[#88a531]"
        />
      </div>

      {/* ===== body illustration as background on small screens ===== */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden lg:hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
            className="h-[78vw] max-h-[80%] aspect-square rounded-full border border-dashed border-[#88a531]/20"
          />
        </div>
        <div className="relative h-[82%] flex items-center justify-center opacity-90">
          <BodyIllustration />
        </div>
      </div>

      <main className="relative z-10 h-full min-h-0 grid grid-cols-[minmax(0,1fr)] grid-rows-1 lg:grid-cols-12 gap-3 lg:gap-5 p-3 sm:p-4 lg:p-5">
        {/* ===== form column (right in RTL) ===== */}
        <section className="col-span-1 lg:col-span-5 flex items-center justify-center min-h-0">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="relative w-full max-w-[460px] max-h-full min-h-0 flex flex-col"
          >
            <div className="relative flex min-h-0 max-h-full flex-col rounded-[26px]">
              <div className="relative flex min-h-0 flex-1 flex-col rounded-[26px] bg-[#141b24]/20 backdrop-blur-[2px] lg:bg-[#141b24] lg:backdrop-blur-none p-4 sm:p-5">
                {/* animated gradient border (ring only, so the card can be translucent) */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[26px] pointer-events-none"
                  style={{
                    padding: "1.5px",
                    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      className="w-[240%] shrink-0 aspect-square bg-[conic-gradient(from_0deg,transparent_0deg,#88a531_80deg,transparent_160deg,#bdd342_260deg,transparent_340deg)]"
                    />
                  </div>
                </div>

                <motion.div variants={rise} className="mb-3 flex shrink-0 items-center justify-between">
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold tracking-[0.25em] text-[#88a531]">
                      WELCOME TO ALFA CARE
                    </div>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: 40 }}
                      transition={{ delay: 0.6, duration: 0.6 }}
                      className="h-[3px] rounded-full bg-[#bdd342]"
                    />
                  </div>

                  <motion.div
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#88a531]/20 bg-[#88a531]/10"
                  >
                    <FiPlus className="text-xl text-[#bdd342]" />
                  </motion.div>
                </motion.div>

                {/* normal scroll, hidden scrollbar */}
                <motion.div
                  variants={rise}
                  className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-1 -mx-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                >
                  <Outlet />
                </motion.div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ===== hero panel (left in RTL) ===== */}
        <section
          className="relative hidden lg:flex lg:col-span-7 min-h-0 flex-col overflow-hidden rounded-[32px] border border-[#243142] bg-gradient-to-br from-[#182230] via-[#141b24] to-[#0f141c]"
        >
          {/* blueprint grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(rgba(136,165,49,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(136,165,49,0.06) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
              maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
              WebkitMaskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
            }}
          />

          {/* floating particles */}
          {particles.map((p, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-[#bdd342] pointer-events-none"
              style={{ left: p.x, top: p.y, width: p.s, height: p.s }}
              animate={{ y: [0, -24, 0], opacity: [0.15, 0.7, 0.15] }}
              transition={{ duration: 5, repeat: Infinity, delay: p.d, ease: "easeInOut" }}
            />
          ))}

          {/* top bar */}
          <div className="relative z-10 flex items-center justify-between px-7 pt-6 shrink-0">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#bdd342]">
              <span className="h-px w-7 bg-[#88a531]" />
              ALFA CARE EXPERIENCE
            </div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-gray-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#bdd342] opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#bdd342]" />
              </span>
              LIVE CARE
            </div>
          </div>

          {/* illustration */}
          <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-6 py-3">
            {/* orbit rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                className="h-[88%] max-h-[520px] aspect-square rounded-full border border-dashed border-[#88a531]/20"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                className="absolute h-[68%] max-h-[400px] aspect-square rounded-full border border-[#bdd342]/10"
              />
            </div>

            <div className="relative h-full flex items-center justify-center">
              <BodyIllustration />
            </div>

            <Chip icon={FiHeart} label="متابعة مستمرة" beat className="top-[12%] right-6" delay={1.2} />
            <Chip icon={FiActivity} label="خطة علاج مخصصة" className="top-[46%] left-6" delay={1.5} />
            <Chip icon={FiCalendar} label="مواعيد منظمة" className="bottom-[10%] right-10" delay={1.8} />
            <Chip icon={FiShield} label="فريق متخصص" className="bottom-[28%] left-10" delay={2.1} />
          </div>

          {/* copy + ecg */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="relative z-10 shrink-0 px-7 pb-5 text-center"
          >
            <motion.h1 variants={rise} className="text-3xl xl:text-4xl font-black leading-[1.4] text-white">
              رعايتك تبدأ من هنا
              <span className="block text-[#bdd342]">وحركتك تستحق الأفضل</span>
            </motion.h1>

            <motion.p variants={rise} className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-400">
              تجربة طبية متكاملة تساعدك على متابعة رحلتك العلاجية والتواصل مع فريقنا بكل سهولة.
            </motion.p>

            <motion.div variants={rise} className="mt-2">
              <Ecg />
            </motion.div>
          </motion.div>
        </section>
      </main>
    </div>
  );
}