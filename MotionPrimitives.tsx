import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';

interface TypewriterTextProps {
  text: string;
  className?: string;
  speedMs?: number;
  delayMs?: number;
  cursorColor?: string;
  showCursor?: boolean;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  className = '',
  speedMs = 28,
  delayMs = 80,
  cursorColor = '#C7A56B',
  showCursor = true,
  as = 'span',
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [displayedCount, setDisplayedCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayedCount(0);
    setDone(false);
  }, [text]);

  useEffect(() => {
    if (!inView) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedCount(text.length);
      setDone(true);
      return;
    }

    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setDisplayedCount((prev) => {
          if (prev + 1 >= text.length) {
            if (intervalId) window.clearInterval(intervalId);
            setDone(true);
            return text.length;
          }
          return prev + 1;
        });
      }, speedMs);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [inView, text, speedMs, delayMs]);

  const Tag = as;
  const visible = text.slice(0, displayedCount);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={className}
      aria-label={text}
    >
      <span aria-hidden="true">{visible}</span>
      {showCursor && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: cursorColor }}
          className={`inline-block w-[2px] h-[0.9em] align-middle ml-1 rounded-xs transition-opacity ${
            done ? 'animate-pulse opacity-65' : 'opacity-100'
          }`}
        />
      )}
    </Tag>
  );
};

export const WaveDividerSvg: React.FC<{ fill?: string; className?: string }> = ({
  fill = '#FFFFFF',
  className = 'w-full h-12 sm:h-16',
}) => (
  <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={className} aria-hidden="true">
    <path
      d="M0,45 C240,95 480,0 720,45 C960,90 1200,10 1440,50 L1440,90 L0,90 Z"
      fill={fill}
    />
  </svg>
);

export const CurvedArcSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 900 500" fill="none" className={className} aria-hidden="true">
    <motion.path
      d="M-40 240 C 160 40, 520 40, 680 280 C 760 400, 860 460, 940 460"
      stroke="#DFC48C"
      strokeOpacity="0.45"
      strokeWidth="62"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
    />
    <motion.circle
      cx="275"
      cy="255"
      r="195"
      stroke="#C7A56B"
      strokeOpacity="0.28"
      strokeWidth="1.5"
      strokeDasharray="6 8"
      animate={{ rotate: 360 }}
      transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
      style={{ transformOrigin: '275px 255px' }}
    />
  </svg>
);

export const IngredientHelixSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 420 520" fill="none" className={className} aria-hidden="true">
    <motion.path
      d="M210 20 C 310 90, 100 180, 210 260 C 320 340, 110 420, 210 500"
      stroke="#C7A56B"
      strokeWidth="2.5"
      strokeDasharray="8 6"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5, ease: 'easeOut' }}
    />
    <motion.path
      d="M150 40 C 60 130, 340 210, 175 290 C 60 370, 330 430, 245 495"
      stroke="#8E6F3E"
      strokeOpacity="0.35"
      strokeWidth="1.5"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.8, ease: 'easeOut' }}
    />
  </svg>
);

export const SpiceClusterSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 220 140" fill="none" className={className} aria-hidden="true">
    {/* Cinnamon sticks */}
    <rect x="64" y="14" width="12" height="82" rx="5" transform="rotate(-12 64 14)" fill="#8B4513" />
    <rect x="82" y="20" width="11" height="78" rx="5" transform="rotate(-4 82 20)" fill="#A0522D" />
    {/* Star anise */}
    <g transform="translate(132 58)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-12"
          rx="4.2"
          ry="10"
          fill="#6E3B1E"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="4" fill="#C7A56B" />
    </g>
    {/* Bay leaf */}
    <path
      d="M150 28 C176 18, 198 32, 206 54 C180 64, 158 52, 150 28 Z"
      fill="#7A8B50"
      opacity="0.85"
    />
    <path d="M152 30 L201 51" stroke="#E9E0D3" strokeWidth="1" />
    {/* Peppercorns */}
    <circle cx="38" cy="68" r="3.5" fill="#2A2523" />
    <circle cx="52" cy="86" r="2.8" fill="#2A2523" />
    <circle cx="170" cy="82" r="3.2" fill="#2A2523" />
  </svg>
);

export const BotanicalGarnishSvg: React.FC<{
  variant: 'leaf' | 'tomato' | 'mushroom';
  className?: string;
}> = ({ variant, className = 'w-10 h-10' }) => {
  if (variant === 'leaf') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 46 C12 20, 34 10, 54 14 C50 38, 34 52, 12 46 Z"
          fill="#3E7A47"
        />
        <path d="M14 44 L48 18" stroke="#A7D7AF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === 'tomato') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <circle cx="32" cy="34" r="20" fill="#D93829" />
        <circle cx="25" cy="27" r="5" fill="#F2796B" opacity="0.55" />
        <path d="M32 14 L27 8 M32 14 L38 8 M32 14 L32 6" stroke="#3E7A47" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M14 34 C14 18, 50 18, 50 34 Z" fill="#C9AE8D" />
      <rect x="26" y="34" width="12" height="16" rx="4" fill="#E9DEC9" />
    </svg>
  );
};

export const PriceSealSvg: React.FC<{
  price: number;
  oldPrice?: number;
  currency?: string;
  bg?: string;
  text?: string;
  className?: string;
}> = ({
  price,
  oldPrice,
  currency = '₹',
  bg = '#6F8727',
  text = '#FFFFFF',
  className = 'w-16 h-16',
}) => (
  <div
    style={{ backgroundColor: bg, color: text }}
    className={`rounded-full flex flex-col items-center justify-center shadow-md border-2 border-white/85 relative ${className}`}
  >
    <span className="text-[8px] uppercase tracking-wider opacity-80 leading-none">Price</span>
    <span className="font-mono-tabular text-sm font-bold leading-tight">
      {currency}{price}
    </span>
    {oldPrice && (
      <span className="font-mono-tabular text-[9px] line-through opacity-70 leading-none">
        {currency}{oldPrice}
      </span>
    )}
  </div>
);

export const FireArchSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 420 340" fill="none" className={className} aria-hidden="true">
    <motion.path
      d="M60 310 L60 155 C60 65, 360 65, 360 155 L360 310"
      stroke="#C7A56B"
      strokeWidth="2"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
    />
    <motion.path
      d="M110 310 L110 170 C110 105, 310 105, 310 170 L310 310"
      stroke="#171717"
      strokeOpacity="0.2"
      strokeWidth="1.5"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.4, delay: 0.15 }}
    />
    {/* Charcoal flame glyph */}
    <motion.path
      d="M210 135 C235 170, 250 198, 232 232 C224 248, 210 256, 210 256 C210 256, 196 248, 188 232 C170 198, 185 170, 210 135 Z"
      fill="#C7A56B"
      fillOpacity="0.24"
      stroke="#8E6F3E"
      strokeWidth="1.5"
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '210px 210px' }}
    />
    <line x1="35" y1="310" x2="385" y2="310" stroke="#171717" strokeOpacity="0.25" strokeWidth="1.5" />
  </svg>
);

export const FloorBlueprintSvg: React.FC<{
  activeZone: string;
  onSelectZone: (zone: string) => void;
}> = ({ activeZone, onSelectZone }) => {
  const zones = [
    { id: 'Main Dining', x: 24, y: 24, w: 196, h: 120, label: 'Main Dining', seats: '24 Seats' },
    { id: 'Window Seating', x: 236, y: 24, w: 160, h: 120, label: 'Window Booths', seats: '12 Seats' },
    { id: 'Courtyard', x: 24, y: 160, w: 220, h: 116, label: 'Olive Courtyard', seats: '18 Seats' },
    { id: 'Private Dining', x: 260, y: 160, w: 136, h: 116, label: 'Private Salon', seats: '16 Seats' },
  ];

  return (
    <svg viewBox="0 0 420 300" className="w-full h-auto rounded-xl bg-[#111111] border border-white/10">
      <defs>
        <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(199,165,107,0.08)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="420" height="300" fill="url(#gridPattern)" />
      {zones.map((z) => {
        const isActive = activeZone === z.id;
        return (
          <g
            key={z.id}
            onClick={() => onSelectZone(z.id)}
            className="cursor-pointer"
          >
            <rect
              x={z.x}
              y={z.y}
              width={z.w}
              height={z.h}
              rx="10"
              fill={isActive ? 'rgba(199,165,107,0.22)' : 'rgba(255,255,255,0.04)'}
              stroke={isActive ? '#C7A56B' : 'rgba(255,255,255,0.18)'}
              strokeWidth={isActive ? 2 : 1}
            />
            <text
              x={z.x + 14}
              y={z.y + 30}
              fill={isActive ? '#FFFFFF' : '#E9E0D3'}
              fontSize="13"
              fontWeight="600"
            >
              {z.label}
            </text>
            <text
              x={z.x + 14}
              y={z.y + 50}
              fill="#C7A56B"
              fontSize="10"
            >
              {z.seats}
            </text>
            {/* Schematic table nodes */}
            <circle cx={z.x + z.w - 30} cy={z.y + z.h - 28} r="10" fill={isActive ? '#C7A56B' : 'rgba(255,255,255,0.12)'} />
            <circle cx={z.x + z.w - 60} cy={z.y + z.h - 28} r="10" fill={isActive ? 'rgba(199,165,107,0.6)' : 'rgba(255,255,255,0.08)'} />
          </g>
        );
      })}
    </svg>
  );
};

/* Directional Scroll-Reveal Wrappers */
export const SlideInLeft: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, x: -56 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, amount: 0.16 }}
    transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

export const SlideInRight: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, x: 56 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, amount: 0.16 }}
    transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

export const RevealRise: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 32 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.16 }}
    transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

/* Diagonal Champagne-Gold Stadium Ribbons */
export const SageRibbonsBgSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 560 480" fill="none" className={className} aria-hidden="true">
    <g transform="rotate(-34 240 240)">
      <motion.rect
        x="-40"
        y="45"
        width="340"
        height="74"
        rx="37"
        fill="#E5D7BE"
        fillOpacity="0.85"
        initial={{ x: -120, opacity: 0 }}
        whileInView={{ x: -40, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      />
      <motion.rect
        x="10"
        y="148"
        width="430"
        height="84"
        rx="42"
        fill="#D6C098"
        fillOpacity="0.82"
        initial={{ x: -140, opacity: 0 }}
        whileInView={{ x: 10, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.08 }}
      />
      <motion.rect
        x="-10"
        y="260"
        width="380"
        height="72"
        rx="36"
        fill="#E5D7BE"
        fillOpacity="0.72"
        initial={{ x: -110, opacity: 0 }}
        whileInView={{ x: -10, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.85, delay: 0.14 }}
      />
      <motion.rect
        x="70"
        y="358"
        width="290"
        height="58"
        rx="29"
        fill="#C7A56B"
        fillOpacity="0.45"
        initial={{ x: -90, opacity: 0 }}
        whileInView={{ x: 70, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.2 }}
      />
    </g>
  </svg>
);

/* Leaf pair outline bullet in Bronze Gold */
export const LeafBulletSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 23 C14 14, 15 9, 23 5 C23 13, 19 18, 14 18"
      stroke="#8E6F3E"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14 23 C14 16, 12 11, 5 8 C5 15, 9 19, 14 19"
      stroke="#8E6F3E"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* Smooth Organic Amoeba Blob (Unified Champagne/Bronze Palette) */
export const OrganicBlobSvg: React.FC<{
  fill?: string;
  className?: string;
  variant?: 'terracotta' | 'peach' | 'sage';
}> = ({ fill = '#DFCEB2', className = '', variant = 'terracotta' }) => {
  const path =
    variant === 'peach'
      ? 'M52 24 C105 -5, 225 18, 250 86 C276 154, 212 248, 134 252 C56 256, -8 188, 6 112 C18 46, 22 40, 52 24 Z'
      : variant === 'sage'
      ? 'M42 36 C112 -10, 215 12, 242 96 C268 180, 190 250, 108 242 C26 234, -12 162, 12 88 C24 52, 24 48, 42 36 Z'
      : 'M65 20 C140 -12, 232 24, 254 102 C276 180, 212 246, 126 248 C40 250, -6 176, 8 98 C16 54, 28 36, 65 20 Z';

  return (
    <motion.svg
      viewBox="0 0 264 260"
      fill="none"
      className={className}
      animate={{ scale: [1, 1.03, 1], rotate: [0, 3, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <path d={path} fill={fill} />
    </motion.svg>
  );
};

/* Jagged Torn-Paper Edge Transition (#171717 Charcoal -> #F8F5EF Ivory) */
export const BrushTearDividerSvg: React.FC<{
  topColor?: string;
  bottomColor?: string;
  className?: string;
}> = ({ topColor = '#171717', bottomColor = '#F8F5EF', className = 'w-full h-14 sm:h-20' }) => (
  <svg
    viewBox="0 0 1440 100"
    preserveAspectRatio="none"
    style={{ backgroundColor: topColor }}
    className={className}
    aria-hidden="true"
  >
    <path
      d="M0,42 L42,58 L78,30 L118,64 L164,28 L208,55 L246,35 L290,68 L340,26 L388,60 L432,34 L484,72 L530,24 L578,54 L620,30 L674,66 L722,22 L772,58 L818,32 L866,68 L912,26 L962,56 L1012,28 L1060,66 L1108,34 L1158,62 L1208,24 L1258,58 L1304,30 L1352,64 L1398,32 L1440,52 L1440,100 L0,100 Z"
      fill={bottomColor}
    />
  </svg>
);

/* Gold Minimalist Three-Tine Fork */
export const GoldForkSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-48' }) => (
  <svg viewBox="0 0 64 220" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="goldForkGrad" x1="0" y1="0" x2="64" y2="220" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E6CE9E" />
        <stop offset="50%" stopColor="#C7A56B" />
        <stop offset="100%" stopColor="#8E6F3E" />
      </linearGradient>
    </defs>
    <rect x="16" y="10" width="3.5" height="58" rx="1.75" fill="url(#goldForkGrad)" />
    <rect x="25" y="8" width="3.5" height="60" rx="1.75" fill="url(#goldForkGrad)" />
    <rect x="34" y="8" width="3.5" height="60" rx="1.75" fill="url(#goldForkGrad)" />
    <rect x="43" y="10" width="3.5" height="58" rx="1.75" fill="url(#goldForkGrad)" />
    <path
      d="M16 66 C16 82, 27 88, 28 98 L35 98 C36 88, 46.5 82, 46.5 66 Z"
      fill="url(#goldForkGrad)"
    />
    <path d="M29 96 L34 96 L35.5 206 C35.5 212, 27.5 212, 27.5 206 Z" fill="url(#goldForkGrad)" />
  </svg>
);

/* Charcoal Brush Splash behind centered platter */
export const BrushSplashSvg: React.FC<{ fill?: string; className?: string }> = ({
  fill = '#171717',
  className = '',
}) => (
  <svg viewBox="0 0 360 220" fill="none" className={className} aria-hidden="true">
    <path
      d="M44 58 C95 22, 198 14, 276 42 C332 62, 344 128, 304 168 C258 212, 118 206, 56 174 C12 150, 8 84, 44 58 Z"
      fill={fill}
      fillOpacity="0.92"
    />
    <path
      d="M20 96 C64 46, 260 40, 336 94"
      stroke="#C7A56B"
      strokeWidth="10"
      strokeLinecap="round"
      strokeDasharray="18 10"
      opacity="0.5"
    />
  </svg>
);

/* Organic Sweeping S-Wave Backdrop (Unified Warm Champagne Beige #EDE3D2) */
export const SweepingWaveSplitSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 1200 720" preserveAspectRatio="none" fill="none" className={className} aria-hidden="true">
    <path
      d="M0 0 L480 0 C 590 190, 920 260, 1200 320 L1200 720 L580 720 C 560 490, 260 410, 0 310 Z"
      fill="#EDE3D2"
      fillOpacity="0.78"
    />
  </svg>
);


