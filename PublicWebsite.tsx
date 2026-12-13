import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Instagram,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Play,
  Plus,
  QrCode,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import {
  IMG_AMBIENCE,
  IMG_DAL_NAAN,
  IMG_DESSERT,
  IMG_HERO,
  IMG_PANEER,
  IMG_RISOTTO,
} from '../data/demoSeedData';
import { RestaurantMap } from './RestaurantMap';
import {
  ElevatedSpotlightSection,
  IngredientBalletSection,
  VIDEO_FOOD_PLATING,
  VIDEO_HERO_CULINARY,
} from './home/MockupShowcaseSections';
import {
  BiryaniDualShowcaseSection,
  FreshFoodMockupSection,
  OrganicFluidMenuSection,
  OrganicWaveSplitSection,
  SlateTealBrushSection,
  TastingBoxMockupSection,
} from './home/NewMockupShowcaseSections';
import {
  FireArchSvg,
  FloorBlueprintSvg,
  RevealRise,
  SlideInLeft,
  SlideInRight,
  TypewriterText,
} from './home/MotionPrimitives';

const HERO_SLIDES = [
  {
    kicker: '01 · Wood-Fire Hospitality',
    headline: 'Love at First Twirl.',
    sub: 'Cinematic open-fire dining, copper-pot slow food, and instant QR table service.',
    poster: IMG_HERO,
    dish: IMG_PANEER,
    dishLabel: 'Charcoal Paneer Tikka',
    courseTag: 'Wood-Fire Grill',
  },
  {
    kicker: '01 · Copper-Pot Craft',
    headline: 'Slow Fire, Deep Flavour.',
    sub: '24-hour black lentils & blistered tandoor naan crafted fresh to order.',
    poster: IMG_DAL_NAAN,
    dish: IMG_DAL_NAAN,
    dishLabel: 'Copper-Pot Dal Makhani',
    courseTag: 'Slow Heritage',
  },
  {
    kicker: '01 · Italian Restraint',
    headline: 'Handmade Every Evening.',
    sub: 'Carnaroli risotto folded tableside with Umbrian black truffle.',
    poster: IMG_RISOTTO,
    dish: IMG_RISOTTO,
    dishLabel: 'Black Truffle Risotto',
    courseTag: 'Tableside Finish',
  },
  {
    kicker: '01 · Patisserie Craft',
    headline: 'Sweet Finale on Cue.',
    sub: '70% single-origin cacao tart gilded with roasted Piedmont hazelnut.',
    poster: IMG_AMBIENCE,
    dish: IMG_DESSERT,
    dishLabel: 'Dark Chocolate Hazelnut Tart',
    courseTag: 'Pastry Atelier',
  },
];

const ZONE_MEDIA: Record<string, { img: string; lighting: string; vibe: string }> = {
  'Main Dining': {
    img: IMG_HERO,
    lighting: 'Warm Brass & Travertine',
    vibe: 'Close to open pass & copper charcoal hearth',
  },
  'Window Seating': {
    img: IMG_RISOTTO,
    lighting: 'Lavelle Avenue Streetlamp Glow',
    vibe: 'Intimate two-top booths overlooking evening boulevard',
  },
  Courtyard: {
    img: IMG_DAL_NAAN,
    lighting: 'Bistro String Lights & Olive Canopy',
    vibe: 'Open-air stone terrace with acoustic breeze',
  },
  'Private Dining': {
    img: IMG_AMBIENCE,
    lighting: 'Candlelit Velvet Alcove',
    vibe: 'Dedicated sommelier pacing for milestone evenings',
  },
};

export const PublicWebsite: React.FC = () => {
  const {
    restaurant,
    menuItems,
    gallery,
    feedbackList,
    tables,
    activeTableNumber,
    setActiveTableNumber,
    setView,
    addToCart,
    createReservation,
  } = useRestaurant();

  const [heroIdx, setHeroIdx] = useState(0);
  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);
  const [selectedTableModalOpen, setSelectedTableModalOpen] = useState(false);
  const [storyTab, setStoryTab] = useState<'heritage' | 'craft' | 'vision'>('heritage');
  const [activeZone, setActiveZone] = useState('Main Dining');
  const [reviewIdx, setReviewIdx] = useState(0);
  const [masterAddedId, setMasterAddedId] = useState<string | null>(null);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<number>(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [resForm, setResForm] = useState({
    customerName: '',
    contactNumber: '',
    whatsappNumber: '',
    email: '',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '19:30',
    guestCount: 4,
    seatingPreference: 'Indoor' as
      | 'Indoor'
      | 'Outdoor'
      | 'Family Dining'
      | 'Private Dining'
      | 'Window Seating',
    specialOccasion: 'None',
    additionalRequest: '',
  });
  const [resSubmitting, setResSubmitting] = useState(false);
  const [resFeedback, setResFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const approvedReviews = useMemo(
    () => feedbackList.filter((f) => f.approved),
    [feedbackList],
  );

  const chefFlight = useMemo(() => menuItems.slice(0, 3), [menuItems]);

  const accent = '#C7A56B';
  const primary = '#171717';
  const currentHero = HERO_SLIDES[heroIdx] || HERO_SLIDES[0];

  const zoneTables = useMemo(
    () =>
      tables.filter((t) =>
        t.zone.toLowerCase().includes(activeZone.toLowerCase().split(' ')[0]),
      ),
    [tables, activeZone],
  );

  /* Asymmetric 6-Tile Bento Masonry Items (Card 1 Big, Card 2 Horizontal, Card 3 Vertical Tall, 4/5/6 Interlocking) */
  const bentoGalleryItems = useMemo(() => {
    const base = [
      {
        id: 'bento-1',
        title: gallery[0]?.title || 'Main Limestone Dining Room',
        zone: gallery[0]?.zone || 'Architectural Hall',
        url: gallery[0]?.url || IMG_HERO,
        isVideo: true,
        span: 'md:col-span-2 md:row-span-2',
        direction: 'left' as const,
      },
      {
        id: 'bento-2',
        title: gallery[1]?.title || 'Copper-Pot Dal & Charred Naan',
        zone: gallery[1]?.zone || 'Heritage Hearth',
        url: gallery[1]?.url || IMG_DAL_NAAN,
        isVideo: false,
        span: 'md:col-span-2 md:row-span-1',
        direction: 'right' as const,
      },
      {
        id: 'bento-3',
        title: gallery[2]?.title || 'Candlelit Velvet Alcove',
        zone: gallery[2]?.zone || 'Private Dining',
        url: gallery[2]?.url || IMG_AMBIENCE,
        isVideo: false,
        span: 'md:col-span-1 md:row-span-2',
        direction: 'right' as const,
      },
      {
        id: 'bento-4',
        title: gallery[3]?.title || 'Smoked Binchotan Paneer',
        zone: gallery[3]?.zone || 'Live Grill',
        url: gallery[3]?.url || IMG_PANEER,
        isVideo: false,
        span: 'md:col-span-1 md:row-span-1',
        direction: 'right' as const,
      },
      {
        id: 'bento-5',
        title: 'Umbrian Black Truffle Risotto',
        zone: 'Tableside Finishing',
        url: IMG_RISOTTO,
        isVideo: false,
        span: 'md:col-span-2 md:row-span-1',
        direction: 'left' as const,
      },
      {
        id: 'bento-6',
        title: '70% Single-Origin Cacao Tart',
        zone: 'Pastry Atelier',
        url: IMG_DESSERT,
        isVideo: false,
        span: 'md:col-span-1 md:row-span-1',
        direction: 'right' as const,
      },
    ];
    return base;
  }, [gallery]);

  const handleQuickAddMasterpiece = (itemId: string) => {
    const item = menuItems.find((m) => m.id === itemId);
    if (!item) return;
    addToCart({
      cartItemId: `${item.id}|Standard|||`,
      menuItemId: item.id,
      name: item.name,
      basePrice: item.price,
      portionLabel: 'Standard',
      portionDelta: 0,
      customizations: [],
      addons: [],
      quantity: 1,
      specialInstructions: '',
      isVeg: item.isVeg,
      prepTimeMinutes: item.prepTimeMinutes,
    });
    setMasterAddedId(item.id);
    window.setTimeout(() => setMasterAddedId(null), 1800);
  };

  const handleReservationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResSubmitting(true);
    setResFeedback(null);
    const result = await createReservation({
      customerName: resForm.customerName,
      contactNumber: resForm.contactNumber,
      whatsappNumber: resForm.whatsappNumber,
      email: resForm.email,
      date: resForm.date,
      timeSlot: resForm.timeSlot,
      guestCount: Number(resForm.guestCount),
      seatingPreference: resForm.seatingPreference,
      specialOccasion: resForm.specialOccasion,
      additionalRequest: resForm.additionalRequest,
    });
    setResSubmitting(false);
    if (result.ok && result.reservation) {
      setResFeedback({
        ok: true,
        msg: `Reservation ${result.reservation.reservationCode} confirmed for ${result.reservation.date} at ${result.reservation.timeSlot} (Table ${result.reservation.assignedTableId?.replace('table-', '') || 'Assigned'}).`,
      });
      setResForm((prev) => ({
        ...prev,
        customerName: '',
        contactNumber: '',
        whatsappNumber: '',
        email: '',
        additionalRequest: '',
      }));
    } else {
      setResFeedback({ ok: false, msg: result.error || 'Could not complete reservation.' });
    }
  };

  const currentReview = approvedReviews[reviewIdx] || approvedReviews[0];
  const zoneVisual = ZONE_MEDIA[activeZone] || ZONE_MEDIA['Main Dining'];

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#171717] overflow-x-hidden">
      {/* Strict 3-Zone Top Bar Contract with Responsive Mobile Menu */}
      <header className="sticky top-0 z-40 bg-[#F8F5EF]/95 backdrop-blur-md border-b border-[#E9E0D3]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#171717] whitespace-nowrap shrink-0"
          >
            {restaurant.logoText || restaurant.name}
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-700">
            <a
              href="#showcase"
              className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Showcase
            </a>
            <a
              href="#cinema"
              className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
            <a
              href="#ambience"
              className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Spaces
            </a>
            <a
              href="#reserve"
              className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Reserve
            </a>
            <a
              href="#location"
              className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Location
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSelectedTableModalOpen(true)}
              style={{ backgroundColor: primary }}
              className="px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Order at Table
            </button>
            <button
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle Mobile Menu"
              className="md:hidden p-2 rounded-lg border border-[#E9E0D3] text-[#171717] hover:bg-[#EFE8DC] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[#E9E0D3] bg-[#F8F5EF] overflow-hidden"
            >
              <div className="px-4 py-4 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                  {[
                    ['#showcase', 'Showcase'],
                    ['#cinema', 'Gallery'],
                    ['#ambience', 'Dining Spaces'],
                    ['#reserve', 'Reserve Table'],
                    ['#location', 'Location & Map'],
                  ].map(([href, label]) => (
                    <a
                      key={href}
                      href={href}
                      onClick={() => setMobileNavOpen(false)}
                      className="px-3 py-2.5 rounded-lg bg-white border border-[#E9E0D3] text-[#171717]"
                    >
                      {label}
                    </a>
                  ))}
                  <button
                    onClick={() => {
                      setMobileNavOpen(false);
                      setView('menu', { tableNumber: activeTableNumber });
                    }}
                    className="px-3 py-2.5 rounded-lg bg-[#171717] text-[#C7A56B] text-left cursor-pointer"
                  >
                    QR Digital Menu
                  </button>
                </div>

                <div className="pt-2 border-t border-[#E9E0D3] flex flex-wrap gap-2 text-[11px] font-semibold">
                  {(
                    [
                      ['admin', 'Owner Admin'],
                      ['waiter', 'Waiter Portal'],
                      ['cashier', 'Cashier Desk'],
                      ['kitchen', 'Kitchen KDS'],
                    ] as const
                  ).map(([target, label]) => (
                    <button
                      key={target}
                      onClick={() => {
                        setMobileNavOpen(false);
                        setView(target);
                      }}
                      className="px-3 py-1.5 rounded-md bg-[#EFE8DC] text-[#171717] cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ====================================================================
       * SECTION 01: OVERALL FULL-BLEED FOOD VIDEO HERO BANNER
       * ================================================================== */}
      <section id="top" className="relative overflow-hidden bg-[#171717] text-white min-h-[640px] flex items-center">
        {/* Overall Full-Banner Culinary & Dining Video */}
        <video
          src={VIDEO_HERO_CULINARY}
          poster={IMG_HERO}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        {/* Measured Dark Charcoal Luxury Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/95 via-[#171717]/75 to-[#171717]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-transparent to-[#171717]/40" />

        <svg
          viewBox="0 0 600 600"
          fill="none"
          className="absolute -right-28 -top-24 w-[520px] h-[520px] opacity-20 pointer-events-none"
          aria-hidden="true"
        >
          <circle cx="300" cy="300" r="240" stroke="#C7A56B" strokeWidth="1" strokeDasharray="6 8" />
          <circle cx="300" cy="300" r="175" stroke="#FFFFFF" strokeWidth="0.75" />
        </svg>

        <div className="relative z-10 max-w-[1240px] w-full mx-auto px-6 pt-16 pb-12 space-y-12">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy & Actions */}
            <SlideInLeft className="lg:col-span-7 space-y-6">
              <p className="text-xs tracking-[0.24em] uppercase text-[#C7A56B] font-medium">
                {currentHero.kicker}
              </p>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-bold leading-[1.03] text-balance text-white min-h-[2em]">
                <TypewriterText text={currentHero.headline} speedMs={34} cursorColor="#C7A56B" />
              </h1>
              <p className="text-sm sm:text-base text-[#E9E0D3]/90 max-w-lg leading-relaxed">
                {currentHero.sub}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => setView('menu', { tableNumber: activeTableNumber })}
                  style={{ backgroundColor: accent, color: '#171717' }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold hover:brightness-105 transition-all cursor-pointer shadow-lg"
                >
                  <span>EXPLORE THE MENU</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#reserve"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-medium border border-white/30 text-white hover:bg-white/10 transition-colors backdrop-blur-sm"
                >
                  <Calendar className="w-4 h-4 text-[#C7A56B]" />
                  <span>Reserve Table</span>
                </a>
                <button
                  onClick={() => setVideoModalUrl(VIDEO_HERO_CULINARY)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-xs font-medium bg-white/10 backdrop-blur-md border border-white/20 text-[#F8F5EF] hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-[#C7A56B]" />
                  <span>Watch Dining Film</span>
                </button>
              </div>
            </SlideInLeft>

            {/* Right Clean Floating Featured Plate Preview */}
            <SlideInRight className="lg:col-span-5 flex flex-col items-center lg:items-end">
              <motion.div
                key={currentHero.dish}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -6, scale: 1.03 }}
                transition={{ duration: 0.4 }}
                onClick={() => setHeroIdx((heroIdx + 1) % HERO_SLIDES.length)}
                className="relative p-4 rounded-3xl bg-black/55 backdrop-blur-md border border-white/15 shadow-2xl cursor-pointer max-w-xs w-full text-center space-y-4"
              >
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden border-2 border-[#C7A56B] shadow-xl">
                  <img
                    src={currentHero.dish}
                    alt={currentHero.dishLabel}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#C7A56B]">
                    {currentHero.courseTag}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                    {currentHero.dishLabel}
                  </h2>
                  <p className="text-[11px] text-neutral-300 mt-1">
                    Click plate to cycle featured courses
                  </p>
                </div>
              </motion.div>
            </SlideInRight>
          </div>

          {/* 4 Interactive Course Switcher Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-white/15 text-xs">
            {HERO_SLIDES.map((s, idx) => {
              const isActive = idx === heroIdx;
              return (
                <motion.button
                  key={s.dishLabel}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setHeroIdx(idx)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 backdrop-blur-md ${
                    isActive
                      ? 'bg-[#C7A56B]/20 border-[#C7A56B] text-white shadow-lg'
                      : 'bg-black/45 border-white/15 text-neutral-300 hover:border-white/40'
                  }`}
                >
                  <img
                    src={s.dish}
                    alt={s.dishLabel}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-lg object-cover shrink-0 border border-white/15"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#C7A56B] truncate">{s.courseTag}</div>
                    <div className="font-semibold text-white truncate">{s.dishLabel}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 02: DIAGONAL CHAMPAGNE-RIBBON HERO
       * ================================================================== */}
      <div id="showcase">
        <FreshFoodMockupSection />
      </div>

      {/* ====================================================================
       * SECTION 03: ARTISAN KITCHEN BOX & CONCIERGE FORM
       * ================================================================== */}
      <TastingBoxMockupSection />

      {/* ====================================================================
       * SECTION 04: SWEEPING ORGANIC DIAGONAL WAVE
       * ================================================================== */}
      <OrganicWaveSplitSection />

      {/* ====================================================================
       * SECTION 05: ORGANIC FLUID ZIG-ZAG
       * ================================================================== */}
      <OrganicFluidMenuSection />

      {/* ====================================================================
       * SECTION 06: CHARCOAL & IVORY TORN-PAPER BRUSH
       * ================================================================== */}
      <SlateTealBrushSection />

      {/* ====================================================================
       * SECTION 07: THE INGREDIENT BALLET (Food Plating Video + Provenance)
       * ================================================================== */}
      <IngredientBalletSection />

      {/* ====================================================================
       * SECTION 08: THE MASTERPIECE REVEAL ("YOUR TABLE IS WAITING.")
       * ================================================================== */}
      <section className="relative bg-white text-[#171717] py-16 md:py-22 border-y border-[#E9E0D3] overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-stretch">
          <SlideInLeft className="lg:col-span-6">
            <motion.div
              whileHover={{ y: -4 }}
              className="relative rounded-2xl overflow-hidden bg-[#171717] border border-[#E9E0D3] shadow-2xl min-h-[430px] h-full flex flex-col justify-between p-6"
            >
              <video
                src={VIDEO_FOOD_PLATING}
                poster={IMG_PANEER}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40" />

              <motion.svg
                viewBox="0 0 220 220"
                fill="none"
                className="absolute right-4 top-4 w-28 h-28 pointer-events-none opacity-65"
                animate={{ rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                aria-hidden="true"
              >
                <circle cx="110" cy="110" r="102" stroke="#C7A56B" strokeWidth="1.2" strokeDasharray="4 6" />
                <circle cx="110" cy="110" r="82" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
              </motion.svg>

              <div className="relative z-10 flex items-center justify-between text-xs text-[#E9E0D3]">
                <span className="uppercase tracking-[0.2em] text-[#C7A56B] font-medium">
                  08 · The Masterpiece
                </span>
                <button
                  onClick={() => setVideoModalUrl(VIDEO_FOOD_PLATING)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white hover:bg-[#C7A56B] hover:text-[#171717] transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Theatre View</span>
                </button>
              </div>

              <div className="relative z-10 space-y-2 text-white max-w-md">
                <p className="font-script text-2xl text-[#C7A56B]">
                  Hand-Finished Tableside
                </p>
                <p className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
                  Searing embers, charred aromatics &amp; synchronized evening pacing.
                </p>
              </div>
            </motion.div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8E6F3E]">
                Tableside Tasting Flight
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-balance">
                <TypewriterText text="YOUR TABLE IS WAITING." cursorColor="#C7A56B" speedMs={34} />
              </h2>
              <p className="text-sm text-neutral-600 max-w-lg">
                Click any dish card below to elevate and order immediately, or book your preferred dining alcove.
              </p>
            </div>

            <div className="space-y-3">
              {chefFlight.map((dish, idx) => {
                const isJustAdded = masterAddedId === dish.id;
                return (
                  <motion.div
                    key={dish.id}
                    whileHover={{ y: -4, x: 4, scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleQuickAddMasterpiece(dish.id)}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 shadow-xs cursor-pointer transition-all ${
                      isJustAdded
                        ? 'bg-[#171717] text-white border-[#C7A56B] ring-2 ring-[#C7A56B]/50'
                        : 'bg-[#F8F5EF] text-[#171717] border-[#E9E0D3] hover:border-[#C7A56B] hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="font-mono-tabular text-xs font-bold text-[#8E6F3E] shrink-0">
                        0{idx + 1}
                      </span>
                      <img
                        src={dish.imageUrl || IMG_PANEER}
                        alt={dish.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover border border-[#E9E0D3] shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold truncate">{dish.name}</h3>
                        <p
                          className={`text-xs truncate ${
                            isJustAdded ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
                          {dish.categoryName} · {dish.prepTimeMinutes}m · {restaurant.currencySymbol}
                          {dish.price}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#C7A56B] text-[#171717] text-xs font-bold shrink-0">
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isJustAdded ? 'Added ✓' : 'Order'}</span>
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#reserve"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold tracking-widest uppercase hover:bg-[#2A2A2A] transition-colors"
              >
                <span>RESERVE A TABLE</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A56B]" />
              </a>
              <button
                onClick={() => setView('menu', { tableNumber: activeTableNumber })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#171717] text-[#171717] text-xs font-bold uppercase hover:bg-[#171717]/5 transition-colors cursor-pointer"
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>Full Digital Menu</span>
              </button>
            </div>
          </SlideInRight>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 09: HERITAGE PLATTER & DUAL CHAMPAGNE CARDS
       * ================================================================== */}
      <BiryaniDualShowcaseSection />

      {/* ====================================================================
       * SECTION 10: SIGNATURE ELIXIR & DESSERT SPOTLIGHT
       * ================================================================== */}
      <ElevatedSpotlightSection />

      {/* ====================================================================
       * SECTION 11: CULINARY CINEMA & ASYMMETRIC BENTO MASONRY GALLERY
       * ================================================================== */}
      <section id="cinema" className="relative bg-[#171717] text-white py-16 md:py-22 overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-6 space-y-12">
          <RevealRise className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C7A56B]">
                11 · Culinary Cinema &amp; Bento Gallery
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white mt-1 text-balance">
                <TypewriterText text="Dining Room & Hearth Stories." cursorColor="#C7A56B" speedMs={32} />
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 text-xs text-[#E9E0D3]/80">
              <Film className="w-4 h-4 text-[#C7A56B]" /> Click any tile to spotlight or view cinema
            </span>
          </RevealRise>

          {/* Dual Culinary Food Cinema Reels */}
          <div className="grid md:grid-cols-2 gap-8">
            <SlideInLeft>
              <motion.div
                whileHover={{ y: -6, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setVideoModalUrl(VIDEO_HERO_CULINARY)}
                className="rounded-2xl overflow-hidden bg-[#222222] border border-white/10 hover:border-[#C7A56B] shadow-2xl group cursor-pointer transition-all"
              >
                <div className="relative aspect-[16/10] bg-black overflow-hidden">
                  <video
                    src={VIDEO_HERO_CULINARY}
                    poster={IMG_HERO}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 text-[11px] font-medium bg-black/65 backdrop-blur-md px-3 py-1 rounded-lg border border-white/15 text-[#C7A56B]">
                    Reel 01 · Dining Hall &amp; Charcoal Pass
                  </div>
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/25 text-xs font-semibold text-white group-hover:bg-[#C7A56B] group-hover:text-[#171717] transition-colors">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Expand Film</span>
                  </span>
                </div>
                <div className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      Open Hearth &amp; Evening Ambience
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Live dining room atmosphere &amp; charred culinary craft
                    </p>
                  </div>
                </div>
              </motion.div>
            </SlideInLeft>

            <SlideInRight>
              <motion.div
                whileHover={{ y: -6, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setVideoModalUrl(VIDEO_FOOD_PLATING)}
                className="rounded-2xl overflow-hidden bg-[#222222] border border-white/10 hover:border-[#C7A56B] shadow-2xl group cursor-pointer transition-all"
              >
                <div className="relative aspect-[16/10] bg-black overflow-hidden">
                  <video
                    src={VIDEO_FOOD_PLATING}
                    poster={IMG_RISOTTO}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 text-[11px] font-medium bg-black/65 backdrop-blur-md px-3 py-1 rounded-lg border border-white/15 text-[#C7A56B]">
                    Reel 02 · Plated Course Tasting
                  </div>
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/25 text-xs font-semibold text-white group-hover:bg-[#C7A56B] group-hover:text-[#171717] transition-colors">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Expand Film</span>
                  </span>
                </div>
                <div className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      Chef&apos;s Signature Plating Sequence
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Truffle risotto, copper lentils &amp; cacao confections
                    </p>
                  </div>
                </div>
              </motion.div>
            </SlideInRight>
          </div>

          {/* Asymmetric Bento Masonry Grid: 1st Big, 2nd Horizontal Small, 3rd Vertical Tall, 4/5/6 Interlocking */}
          <div className="pt-4 border-t border-white/10 space-y-5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span className="uppercase tracking-[0.2em] text-[#C7A56B] font-medium">
                Asymmetric Visual Gallery
              </span>
              <span>Click any frame to highlight</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 md:auto-rows-[190px] gap-4">
              {bentoGalleryItems.map((item, idx) => {
                const isSelected = activeGalleryIdx === idx;
                const initialOffset =
                  item.direction === 'left'
                    ? { opacity: 0, x: -42 }
                    : { opacity: 0, x: 42 };
                return (
                  <motion.div
                    key={item.id}
                    initial={initialOffset}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.55, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -6, scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      setActiveGalleryIdx(idx);
                      if (item.isVideo) setVideoModalUrl(VIDEO_HERO_CULINARY);
                    }}
                    className={`group relative rounded-2xl overflow-hidden bg-[#222222] cursor-pointer min-h-[210px] md:min-h-0 transition-all ${
                      item.span
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#C7A56B] border border-[#C7A56B] shadow-2xl'
                        : 'border border-white/10 hover:border-[#C7A56B]/70'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    {/* Viewfinder Frame Corner Overlay */}
                    <svg
                      viewBox="0 0 100 100"
                      className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] pointer-events-none opacity-0 group-hover:opacity-75 transition-opacity"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 12 L0 0 L12 0 M88 0 L100 0 L100 12 M100 88 L100 100 L88 100 M12 100 L0 100 L0 88"
                        stroke="#C7A56B"
                        strokeWidth="1.5"
                        fill="none"
                      />
                    </svg>

                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#C7A56B] font-medium">
                          {item.zone}
                        </p>
                        <h3 className="font-display text-base sm:text-lg font-semibold text-white leading-tight">
                          {item.title}
                        </h3>
                      </div>
                      {item.isVideo && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C7A56B] text-[#171717] text-[10px] font-bold shrink-0">
                          <Play className="w-3 h-3 fill-current" /> Play
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 12: ARCHITECTURAL STORY & LAYERED PHOTO ARCH
       * ================================================================== */}
      <section id="story" className="bg-[#F8F5EF] text-[#171717] py-16 md:py-20 border-t border-[#E9E0D3]">
        <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-stretch">
          <SlideInLeft className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -4 }}
              className="relative rounded-2xl overflow-hidden bg-[#171717] border border-[#E9E0D3] shadow-xl min-h-[380px] h-full flex flex-col justify-between p-6 text-white"
            >
              <img
                src={IMG_AMBIENCE}
                alt="The Grand Bistro Architectural Dining Hall"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/45" />
              <FireArchSvg className="relative z-10 w-48 h-40 mx-auto opacity-90" />

              <div className="relative z-10 grid grid-cols-3 gap-2.5 pt-4 border-t border-white/15 text-center">
                {[
                  { val: '2019', label: 'Founded' },
                  { val: '14', label: 'Chefs' },
                  { val: '720°F', label: 'Live Fire' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-black/45 backdrop-blur-sm rounded-lg p-2.5 border border-white/10"
                  >
                    <div className="font-mono-tabular text-base font-bold text-[#C7A56B]">
                      {stat.val}
                    </div>
                    <div className="text-[10px] text-neutral-300">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-7 flex flex-col justify-between space-y-6 bg-white rounded-2xl border border-[#E9E0D3] p-6 sm:p-8 shadow-xs">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8E6F3E]">
                  12 · Heritage &amp; Architecture
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold mt-1 text-balance">
                  <TypewriterText text="Limestone, Smoke & Warmth." cursorColor="#C7A56B" speedMs={32} />
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-b border-[#E9E0D3] pb-3">
                {(
                  [
                    ['heritage', 'Our Story'],
                    ['craft', 'Cuisine Philosophy'],
                    ['vision', "Owner's Note"],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => setStoryTab(k)}
                    className={`relative px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      storyTab === k ? 'text-white' : 'text-neutral-600 hover:text-[#171717]'
                    }`}
                  >
                    {storyTab === k && (
                      <motion.span
                        layoutId="story-pill"
                        className="absolute inset-0 bg-[#171717] rounded-lg -z-0"
                      />
                    )}
                    <span className="relative z-10">{label}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={storyTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="text-sm sm:text-base text-neutral-700 leading-relaxed min-h-[76px]"
                >
                  {storyTab === 'heritage'
                    ? restaurant.story
                    : storyTab === 'craft'
                    ? restaurant.cuisinePhilosophy
                    : restaurant.ownerMessage}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-[#E9E0D3]">
              {[
                { title: 'Copper Hearth', sub: 'Slow overnight black lentil infusions' },
                { title: 'Wood-Fire Grill', sub: 'Artisanal skewers sealed over white oak' },
                { title: 'Seamless QR Pass', sub: 'Instant sync to live kitchen screens' },
              ].map((pillar) => (
                <motion.div
                  key={pillar.title}
                  whileHover={{ y: -4 }}
                  className="p-3.5 rounded-xl bg-[#F8F5EF] border border-[#E9E0D3] hover:border-[#C7A56B] transition-colors"
                >
                  <div className="text-xs font-semibold text-[#171717]">{pillar.title}</div>
                  <div className="text-[11px] text-neutral-600 mt-1 leading-snug">{pillar.sub}</div>
                </motion.div>
              ))}
            </div>
          </SlideInRight>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 13: INTERACTIVE DINING SPACES & ROOM PHOTO PREVIEW
       * ================================================================== */}
      <section id="ambience" className="bg-[#171717] text-white py-16 md:py-20">
        <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-stretch">
          <SlideInLeft className="lg:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#C7A56B]">
                13 · Interactive Floor Schematic
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white text-balance">
                <TypewriterText text="Select Your Atmosphere." cursorColor="#C7A56B" speedMs={32} />
              </h2>
              <p className="text-xs sm:text-sm text-[#E9E0D3]/80">
                Tap any zone below or on the blueprint to preview lighting, ambience photography, and open tables.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {['Main Dining', 'Window Seating', 'Courtyard', 'Private Dining'].map((z) => (
                <motion.button
                  key={z}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveZone(z)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    activeZone === z
                      ? 'bg-[#C7A56B] text-[#171717] border-[#C7A56B] font-semibold shadow-lg'
                      : 'bg-white/5 text-[#E9E0D3] border-white/10 hover:border-[#C7A56B]/60 hover:bg-white/10'
                  }`}
                >
                  <div className="text-sm font-semibold">{z}</div>
                  <div className="text-[11px] opacity-80 font-mono-tabular mt-0.5">
                    {tables.filter((t) => t.zone.toLowerCase().includes(z.toLowerCase().split(' ')[0])).length} Tables · {ZONE_MEDIA[z].lighting}
                  </div>
                </motion.button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span>
                Active Zone: <strong className="text-[#C7A56B]">{activeZone}</strong> ·{' '}
                <span className="font-mono-tabular">
                  {zoneTables.filter((t) => t.status === 'Available').length} Available Now
                </span>
              </span>
              <a href="#reserve" className="text-[#C7A56B] font-semibold hover:underline">
                Reserve in {activeZone} →
              </a>
            </div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-6 space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZone}
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.25 }}
                className="relative h-52 sm:h-60 rounded-xl overflow-hidden border border-white/15"
              >
                <img
                  src={zoneVisual.img}
                  alt={activeZone}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#C7A56B] font-medium">{zoneVisual.lighting}</div>
                    <div className="font-display text-xl font-semibold text-white">{activeZone}</div>
                    <div className="text-xs text-neutral-300">{zoneVisual.vibe}</div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <FloorBlueprintSvg activeZone={activeZone} onSelectZone={setActiveZone} />
          </SlideInRight>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 14: QR TABLE SIMULATOR + LIVE PHOTO MARQUEE PARADE
       * ================================================================== */}
      <section className="bg-white text-[#171717] py-16 md:py-20 border-y border-[#E9E0D3] overflow-hidden space-y-12">
        <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-stretch">
          <SlideInLeft className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -4 }}
              className="rounded-2xl bg-[#171717] text-white p-6 sm:p-8 flex flex-col justify-between gap-6 border border-[#2C2C2C] shadow-xl h-full"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#C7A56B] font-medium tracking-wider uppercase">
                  Tabletop QR Console
                </span>
                <span className="font-mono-tabular text-neutral-400">
                  Table {activeTableNumber} Active
                </span>
              </div>

              <div className="relative mx-auto w-52 h-52 rounded-2xl bg-[#222222] border border-[#C7A56B]/40 flex flex-col items-center justify-center overflow-hidden shadow-inner">
                <QrCode className="w-28 h-28 text-[#F8F5EF]" />
                <motion.div
                  animate={{ y: [-60, 60, -60] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-x-5 h-0.5 bg-[#C7A56B] shadow-[0_0_12px_#C7A56B]"
                />
                <span className="mt-3 font-mono-tabular text-[11px] text-[#C7A56B]">
                  SCAN FOR LIVE TABLE MENU
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
                <div className="text-xs">
                  <div className="font-semibold text-white">Zero App Download</div>
                  <div className="text-neutral-400">Customizations sync straight to KDS</div>
                </div>
                <button
                  onClick={() => setView('menu', { tableNumber: activeTableNumber })}
                  className="px-4 py-2 rounded-lg bg-[#C7A56B] text-[#171717] text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  Open Table {activeTableNumber}
                </button>
              </div>
            </motion.div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8E6F3E]">
                14 · Zero-App QR Table Service
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-balance">
                <TypewriterText text="Scan. Order. Track Live." cursorColor="#C7A56B" speedMs={32} />
              </h2>
              <p className="text-sm text-neutral-600 max-w-xl">
                Pick any table in our dining floor below to launch real-time QR ordering, kitchen queue tracking, and instant UPI billing.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {tables.slice(0, 12).map((t) => (
                <motion.button
                  key={t.id}
                  disabled={!t.qrActive}
                  whileHover={{ y: -4, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setActiveTableNumber(t.tableNumber);
                    setView('menu', { tableNumber: t.tableNumber });
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-40 ${
                    t.tableNumber === activeTableNumber
                      ? 'border-[#C7A56B] bg-[#171717] text-white shadow-md ring-2 ring-[#C7A56B]/50'
                      : 'border-[#E9E0D3] bg-[#F8F5EF] hover:border-[#C7A56B] text-[#171717]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-xs font-bold">Table {t.tableNumber}</span>
                    <span className="text-[10px] opacity-70">{t.capacity}p</span>
                  </div>
                  <div
                    className={`text-[10px] mt-1 truncate ${
                      t.tableNumber === activeTableNumber ? 'text-[#C7A56B]' : 'text-[#8E6F3E]'
                    }`}
                  >
                    {t.zone} · {t.status}
                  </div>
                </motion.button>
              ))}
            </div>
          </SlideInRight>
        </div>

        {/* Live Photo-Card Kinetic Marquee Parade */}
        <div className="relative flex overflow-hidden py-4 bg-[#F8F5EF] border-t border-[#E9E0D3]">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
            className="flex items-center gap-4 whitespace-nowrap shrink-0 pr-4"
          >
            {[...menuItems.slice(0, 8), ...menuItems.slice(0, 8)].map((m, i) => (
              <motion.button
                key={`${m.id}-${i}`}
                whileHover={{ y: -4, scale: 1.03 }}
                onClick={() => setView('menu', { tableNumber: activeTableNumber })}
                className="inline-flex items-center gap-3.5 bg-white border border-[#E9E0D3] rounded-xl p-2.5 pr-4 hover:border-[#C7A56B] transition-colors cursor-pointer shrink-0 shadow-xs"
              >
                <img
                  src={m.imageUrl || IMG_PANEER}
                  alt={m.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="text-left">
                  <div className="font-display text-base font-semibold text-[#171717] leading-tight">
                    {m.name}
                  </div>
                  <div className="font-mono-tabular text-xs text-[#8E6F3E]">
                    {m.categoryName} · {restaurant.currencySymbol}
                    {m.price}
                  </div>
                </div>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 15: GUEST VOICES, RESERVATIONS & GOOGLE MAPS CONCIERGE
       * ================================================================== */}
      <section id="reserve" className="bg-[#171717] text-white py-16 md:py-20">
        <div className="max-w-[1240px] mx-auto px-6 space-y-16">
          {/* Verified Guest Reflections */}
          <div className="space-y-8">
            <RevealRise className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C7A56B]">
                  15 · Voices, Reservations &amp; Directions
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold mt-1">
                  <TypewriterText text="Step Into Lavelle Road." cursorColor="#C7A56B" speedMs={32} />
                </h2>
              </div>

              {approvedReviews.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setReviewIdx((reviewIdx - 1 + approvedReviews.length) % approvedReviews.length)
                    }
                    aria-label="Previous review"
                    className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setReviewIdx((reviewIdx + 1) % approvedReviews.length)}
                    aria-label="Next review"
                    className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </RevealRise>

            <div className="grid lg:grid-cols-12 gap-8 items-stretch">
              <SlideInLeft className="lg:col-span-7 flex flex-col">
                {currentReview && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentReview.id}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.3 }}
                      className="flex-1 p-7 sm:p-8 rounded-2xl bg-white/5 border border-white/15 flex flex-col justify-between gap-5"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-script text-2xl text-[#C7A56B]">Guest Reflection</span>
                        <div className="flex items-center gap-1 text-[#C7A56B]">
                          {Array.from({ length: currentReview.overallRating }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                      </div>

                      <p className="font-display text-2xl sm:text-3xl text-[#F8F5EF] leading-snug">
                        &ldquo;{currentReview.comment}&rdquo;
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10 text-xs text-neutral-300">
                        <div className="flex items-center gap-3">
                          <img
                            src={IMG_PANEER}
                            alt={currentReview.dishHighlight || 'Signature Dish'}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-white/20"
                          />
                          <div>
                            <div className="font-semibold text-white">{currentReview.displayName}</div>
                            <div className="text-[#C7A56B]">
                              {currentReview.dishHighlight || 'Tasting Menu'} · Verified Guest
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-neutral-400">
                          {currentReview.overallRating}.0 / 5.0
                        </span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                )}
              </SlideInLeft>

              <SlideInRight className="lg:col-span-5 flex flex-col justify-between gap-3">
                {approvedReviews.slice(0, 3).map((rev, i) => {
                  const selected = rev.id === currentReview?.id;
                  return (
                    <motion.button
                      key={rev.id}
                      whileHover={{ y: -3, x: -3 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setReviewIdx(i)}
                      className={`w-full p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#C7A56B] text-[#171717] border-[#C7A56B] shadow-md'
                          : 'bg-white/5 text-white border-white/10 hover:border-[#C7A56B]/60 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{rev.displayName}</span>
                        <span className="font-mono-tabular">{rev.overallRating}.0 ★</span>
                      </div>
                      <p
                        className={`text-xs mt-1 line-clamp-1 ${
                          selected ? 'text-[#171717]/80' : 'text-neutral-400'
                        }`}
                      >
                        {rev.comment}
                      </p>
                    </motion.button>
                  );
                })}
              </SlideInRight>
            </div>
          </div>

          {/* Reservation Split */}
          <div className="grid lg:grid-cols-12 gap-10 items-stretch pt-8 border-t border-white/10">
            <SlideInLeft className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 h-56 shadow-sm">
                <img
                  src={IMG_AMBIENCE}
                  alt="Evening Dining Room at The Grand Bistro"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold">4 Distinct Seating Zones</div>
                    <div className="text-neutral-300 text-[11px]">
                      Indoor · Courtyard · Window · Private
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[#C7A56B] font-semibold">Valet Daily</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/15 flex items-center justify-between">
                <svg viewBox="0 0 180 64" className="w-40 h-14" fill="none" aria-hidden="true">
                  <circle cx="32" cy="32" r="24" stroke="#C7A56B" strokeWidth="1.5" />
                  <line x1="32" y1="32" x2="32" y2="16" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                  <line x1="32" y1="32" x2="44" y2="32" stroke="#C7A56B" strokeWidth="2" strokeLinecap="round" />
                  <text x="68" y="28" fill="#FFFFFF" fontSize="11" fontWeight="600">OPEN DAILY</text>
                  <text x="68" y="44" fill="#C7A56B" fontSize="10">12:00 – 23:30</text>
                </svg>
                <span className="text-xs font-medium text-neutral-300">15-Min Hold Grace</span>
              </div>
            </SlideInLeft>

            <SlideInRight className="lg:col-span-7">
              <form
                onSubmit={handleReservationSubmit}
                className="h-full p-6 sm:p-8 rounded-2xl bg-[#F8F5EF] text-[#171717] border border-[#E9E0D3] flex flex-col justify-between space-y-5 shadow-lg"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">Full Name *</label>
                    <input
                      required
                      value={resForm.customerName}
                      onChange={(e) => setResForm({ ...resForm, customerName: e.target.value })}
                      placeholder="e.g. Aditi Sharma"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] bg-white text-sm focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Contact Number *
                    </label>
                    <input
                      required
                      value={resForm.contactNumber}
                      onChange={(e) => setResForm({ ...resForm, contactNumber: e.target.value })}
                      placeholder="+91 98450 00000"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] bg-white text-sm focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={resForm.date}
                      onChange={(e) => setResForm({ ...resForm, date: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] bg-white text-sm focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">Time Slot *</label>
                    <select
                      value={resForm.timeSlot}
                      onChange={(e) => setResForm({ ...resForm, timeSlot: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] bg-white text-sm focus:outline-none focus:border-[#171717]"
                    >
                      {['12:30', '13:30', '14:30', '18:30', '19:30', '20:00', '20:30', '21:00', '21:30'].map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">Guests *</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      required
                      value={resForm.guestCount}
                      onChange={(e) => setResForm({ ...resForm, guestCount: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] bg-white text-sm focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">Seating *</label>
                    <select
                      value={resForm.seatingPreference}
                      onChange={(e) =>
                        setResForm({
                          ...resForm,
                          seatingPreference: e.target.value as typeof resForm.seatingPreference,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] bg-white text-sm focus:outline-none focus:border-[#171717]"
                    >
                      {['Indoor', 'Outdoor', 'Family Dining', 'Private Dining', 'Window Seating'].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Special Occasion / Dietary Note
                    </label>
                    <input
                      value={resForm.additionalRequest}
                      onChange={(e) => setResForm({ ...resForm, additionalRequest: e.target.value })}
                      placeholder="Anniversary candle setup, allergy alerts, or quiet booth request"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] bg-white text-sm focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                </div>

                {resFeedback && (
                  <div
                    className={`p-3.5 rounded-lg text-sm flex items-start gap-2.5 ${
                      resFeedback.ok
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                        : 'bg-rose-50 text-rose-900 border border-rose-200'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resFeedback.msg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E9E0D3]">
                  <span className="text-xs text-neutral-500">
                    Real-time overlap check · Live floor assignment
                  </span>
                  <button
                    type="submit"
                    disabled={resSubmitting}
                    className="px-6 py-3 rounded-lg bg-[#171717] text-white text-xs font-semibold hover:bg-[#2C2C2C] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {resSubmitting ? 'Checking Availability...' : 'Confirm Table Request'}
                  </button>
                </div>
              </form>
            </SlideInRight>
          </div>

          {/* Interactive Google Map + Structured Concierge Contact Cards */}
          <div id="location" className="grid lg:grid-cols-12 gap-8 items-stretch pt-8 border-t border-white/10">
            <SlideInLeft className="lg:col-span-7">
              <RestaurantMap
                name={restaurant.name}
                address={restaurant.address || ''}
                latitude={restaurant.latitude || 12.9716}
                longitude={restaurant.longitude || 77.5946}
                mapsUrl={restaurant.mapsUrl}
              />
            </SlideInLeft>

            <SlideInRight className="lg:col-span-5 flex flex-col justify-between bg-white/5 rounded-2xl border border-white/15 p-6 space-y-5">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#C7A56B]">
                  Guest Concierge
                </p>
                <h3 className="font-display text-2xl font-semibold text-white mt-1">
                  {restaurant.name}
                </h3>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3 text-sm text-neutral-200">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C7A56B] mt-1 shrink-0" />
                  <span className="text-xs leading-relaxed">{restaurant.address}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C7A56B] shrink-0" />
                  <span className="text-xs font-mono-tabular">{restaurant.phone}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 text-[#C7A56B] shrink-0" />
                  <span className="text-xs">WhatsApp Concierge: {restaurant.whatsapp}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C7A56B] shrink-0" />
                  <span className="text-xs">{restaurant.email}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#C7A56B] shrink-0" />
                  <span className="text-xs">{restaurant.openingHours}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400">
                <span className="inline-flex items-center gap-1.5">
                  <Instagram className="w-4 h-4 text-[#C7A56B]" /> @thegrandbistro.blr
                </span>
                <span>Complimentary Valet</span>
              </div>
            </SlideInRight>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#111111] text-[#E9E0D3] py-10 border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg text-white">{restaurant.name}</span>
            <span className="text-neutral-500">·</span>
            <span className="text-neutral-400">Powered by RestaurantOS</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-neutral-400">
            <button onClick={() => setView('menu', { tableNumber: '05' })} className="hover:text-white cursor-pointer">
              Table 05 QR Menu
            </button>
            <button onClick={() => setView('kitchen')} className="hover:text-white cursor-pointer">
              Kitchen Display
            </button>
            <button onClick={() => setView('waiter')} className="hover:text-white cursor-pointer">
              Waiter Portal
            </button>
            <button onClick={() => setView('cashier')} className="hover:text-white cursor-pointer">
              Cashier Desk
            </button>
            <button onClick={() => setView('admin')} className="hover:text-white cursor-pointer">
              Owner Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Table Selector Modal (QR Scan Simulator) */}
      {selectedTableModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl border border-[#E9E0D3]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#171717]">
                  Scan or Select Table QR
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Select any dining table to launch its live QR ordering session.
                </p>
              </div>
              <button
                onClick={() => setSelectedTableModalOpen(false)}
                className="p-2 rounded-lg hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {tables.map((t) => (
                <button
                  key={t.id}
                  disabled={!t.qrActive}
                  onClick={() => {
                    setActiveTableNumber(t.tableNumber);
                    setSelectedTableModalOpen(false);
                    setView('menu', { tableNumber: t.tableNumber });
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    t.tableNumber === '05'
                      ? 'border-[#C7A56B] bg-[#F8F5EF]'
                      : 'border-[#E9E0D3] hover:border-[#171717]'
                  } disabled:opacity-40`}
                >
                  <div className="font-mono-tabular text-sm font-semibold text-[#171717]">
                    Table {t.tableNumber}
                  </div>
                  <div className="text-[11px] text-neutral-500 truncate">{t.zone}</div>
                  <div className="text-[10px] text-[#8E6F3E] mt-1">{t.status}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Expanded MP4 Culinary Video Film Modal */}
      {videoModalUrl && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#171717] text-white rounded-2xl max-w-3xl w-full overflow-hidden border border-white/15">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="font-display text-xl">
                {restaurant.name} — Culinary Cinema
              </h3>
              <button
                onClick={() => setVideoModalUrl(null)}
                className="p-2 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <video
                src={videoModalUrl}
                controls
                autoPlay
                loop
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
