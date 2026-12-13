import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  PhoneCall,
  Plus,
  Star,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  IMG_AMBIENCE,
  IMG_DAL_NAAN,
  IMG_HERO,
  IMG_PANEER,
  IMG_RISOTTO,
} from '../../data/demoSeedData';
import { MenuItem } from '../../types/restaurant';
import { DishVisual } from '../DishVisual';
import {
  BotanicalGarnishSvg,
  BrushSplashSvg,
  BrushTearDividerSvg,
  GoldForkSvg,
  LeafBulletSvg,
  OrganicBlobSvg,
  PriceSealSvg,
  RevealRise,
  SageRibbonsBgSvg,
  SlideInLeft,
  SlideInRight,
  SpiceClusterSvg,
  SweepingWaveSplitSvg,
  TypewriterText,
  WaveDividerSvg,
} from './MotionPrimitives';

const addDishQuick = (
  addToCart: ReturnType<typeof useRestaurant>['addToCart'],
  dish: MenuItem,
) => {
  addToCart({
    cartItemId: `${dish.id}|Standard|||`,
    menuItemId: dish.id,
    name: dish.name,
    basePrice: dish.price,
    portionLabel: 'Standard',
    portionDelta: 0,
    customizations: [],
    addons: [],
    quantity: 1,
    specialInstructions: '',
    isVeg: dish.isVeg,
    prepTimeMinutes: dish.prepTimeMinutes,
  });
};

/* ============================================================================
 * SECTION 02: DIAGONAL CHAMPAGNE-RIBBON HERO (Unified Luxury Palette)
 * ========================================================================== */
export const FreshFoodMockupSection: React.FC = () => {
  const { restaurant, menuItems, activeTableNumber, setView, addToCart } = useRestaurant();
  const [selectedPlate, setSelectedPlate] = useState(0);
  const [added, setAdded] = useState(false);

  const plates = React.useMemo(() => {
    const picks = [
      menuItems.find((m) => m.id === 'item-truffle-risotto'),
      menuItems.find((m) => m.id === 'item-paneer-tikka'),
      menuItems.find((m) => m.id === 'item-dal-makhani'),
    ].filter((x): x is MenuItem => Boolean(x));
    return picks.length === 3 ? picks : menuItems.slice(0, 3);
  }, [menuItems]);

  const active = plates[selectedPlate] || plates[0];
  if (!active) return null;

  return (
    <section className="relative overflow-hidden bg-[#F8F5EF] text-[#171717] py-16 md:py-22 border-b border-[#E9E0D3]">
      <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
        {/* Left 6 Columns: Slides in from Left */}
        <SlideInLeft className="lg:col-span-6 relative min-h-[380px] sm:min-h-[440px] flex items-center justify-center">
          <SageRibbonsBgSvg className="absolute inset-0 w-full h-full pointer-events-none" />

          <motion.div
            animate={{ y: [0, -8, 0], rotate: [0, 6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-6 left-6 z-20"
          >
            <BotanicalGarnishSvg variant="leaf" className="w-10 h-10" />
          </motion.div>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-6 left-1/3 z-20"
          >
            <BotanicalGarnishSvg variant="mushroom" className="w-9 h-9" />
          </motion.div>
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [0, -8, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-4 right-10 z-20"
          >
            <BotanicalGarnishSvg variant="tomato" className="w-10 h-10" />
          </motion.div>

          <div className="relative z-10 w-full max-w-[460px] h-[360px] sm:h-[410px]">
            {plates.map((plate, i) => {
              const positions = [
                'top-0 left-2 sm:left-4 w-44 h-44 sm:w-48 sm:h-48',
                'top-16 right-2 sm:right-4 w-44 h-44 sm:w-52 sm:h-52',
                'bottom-2 left-10 sm:left-16 w-40 h-40 sm:w-44 sm:h-44',
              ];
              const isSelected = selectedPlate === i;
              return (
                <motion.button
                  key={plate.id}
                  onClick={() => setSelectedPlate(i)}
                  whileHover={{ y: -8, scale: 1.07, rotate: 4 }}
                  whileTap={{ scale: 0.96 }}
                  animate={{
                    scale: isSelected ? 1.06 : 0.96,
                    y: isSelected ? -4 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 240, damping: 18 }}
                  className={`absolute rounded-full p-2 bg-white shadow-2xl cursor-pointer transition-all ${
                    positions[i]
                  } ${isSelected ? 'ring-4 ring-[#C7A56B] z-20' : 'z-10 hover:ring-2 hover:ring-[#C7A56B]/60'}`}
                >
                  <DishVisual
                    name={plate.name}
                    category={plate.categoryName}
                    imageUrl={plate.imageUrl}
                    isVeg={plate.isVeg}
                    className="w-full h-full rounded-full"
                  />
                </motion.button>
              );
            })}
          </div>
        </SlideInLeft>

        {/* Right 6 Columns: Slides in from Right */}
        <SlideInRight className="lg:col-span-6 space-y-5 lg:pl-8 text-center lg:text-left">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8E6F3E]">
            02 · Fresh Seasonal Craft
          </p>

          <div className="space-y-1">
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#171717] uppercase">
              <TypewriterText text="FRESH CRAFT" cursorColor="#C7A56B" speedMs={40} />
            </h2>
            <p className="font-script text-4xl sm:text-5xl text-[#8E6F3E] -mt-1">
              for discerning palates
            </p>
          </div>

          <motion.div
            whileHover={{ y: -5, scale: 1.015 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setSelectedPlate((selectedPlate + 1) % plates.length)}
            className="p-5 rounded-2xl bg-white border border-[#E9E0D3] hover:border-[#C7A56B] hover:shadow-lg transition-all cursor-pointer max-w-md mx-auto lg:mx-0 text-left space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#8E6F3E]">{active.categoryName}</span>
              <span className="font-mono-tabular font-bold text-[#171717]">
                {restaurant.currencySymbol}{active.price}
              </span>
            </div>
            <div className="font-display text-2xl font-bold text-[#171717]">{active.name}</div>
            <p className="text-xs text-neutral-600 line-clamp-2">{active.description}</p>
          </motion.div>

          <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <button
              onClick={() => {
                addDishQuick(addToCart, active);
                setAdded(true);
                window.setTimeout(() => setAdded(false), 1800);
              }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#171717] text-white text-xs font-bold tracking-wider uppercase hover:bg-[#2A2A2A] shadow-lg transition-all cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 text-[#C7A56B]" />
              <span>{added ? 'Added to Cart ✓' : 'ORDER PLATE NOW'}</span>
            </button>
            <button
              onClick={() => setView('menu', { tableNumber: activeTableNumber })}
              className="px-6 py-3.5 rounded-full border border-[#C7A56B] text-[#171717] text-xs font-bold uppercase hover:bg-[#C7A56B]/15 transition-colors cursor-pointer"
            >
              Full Menu
            </button>
          </div>
        </SlideInRight>
      </div>
    </section>
  );
};

/* ============================================================================
 * SECTION 03: ARTISAN KITCHEN BOX & CONCIERGE FORM (Unified Palette)
 * ========================================================================== */
export const TastingBoxMockupSection: React.FC = () => {
  const [boxForm, setBoxForm] = useState({ name: '', phone: '', email: '' });
  const [sent, setSent] = useState(false);
  const [activePillar, setActivePillar] = useState(0);

  const pillars = [
    'Chef-curated tasting notes with transparent sourcing',
    'Single-origin spices & farm herbs harvested every morning',
    'Instant QR table pairing that syncs straight to the pass',
    'Warm tableside hospitality tailored to every dietary wish',
  ];

  const handleBoxRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boxForm.name.trim()) return;
    setSent(true);
    setBoxForm({ name: '', phone: '', email: '' });
    window.setTimeout(() => setSent(false), 3200);
  };

  return (
    <section className="relative overflow-hidden bg-white text-[#171717] py-16 md:py-22 border-b border-[#E9E0D3]">
      <div className="max-w-[1240px] mx-auto px-6 space-y-12">
        <RevealRise className="text-center space-y-2">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8E6F3E]">
            03 · Provenance &amp; Craftsmanship
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#171717] uppercase">
            <TypewriterText text="WHAT'S INSIDE OUR KITCHEN?" cursorColor="#C7A56B" speedMs={32} />
          </h2>
        </RevealRise>

        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left 6 Columns: Slides in from Left */}
          <SlideInLeft className="lg:col-span-6 space-y-7">
            <ul className="space-y-3">
              {pillars.map((text, idx) => {
                const selected = activePillar === idx;
                return (
                  <motion.li
                    key={text}
                    whileHover={{ y: -3, x: 4 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setActivePillar(idx)}
                    className={`flex items-start gap-3 text-sm p-3 rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#F8F5EF] border-[#C7A56B] text-[#171717] shadow-sm font-medium'
                        : 'bg-transparent border-transparent text-neutral-700 hover:bg-[#F8F5EF]/60 hover:border-[#E9E0D3]'
                    }`}
                  >
                    <LeafBulletSvg className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{text}</span>
                  </motion.li>
                );
              })}
            </ul>

            <div className="space-y-3">
              <p className="font-script text-3xl sm:text-4xl text-[#8E6F3E] pl-2">
                let&apos;s curate your evening
              </p>

              <form
                onSubmit={handleBoxRequest}
                className="relative rounded-3xl bg-[#F8F5EF] p-6 sm:p-7 shadow-[0_18px_45px_rgba(23,23,23,0.06)] border border-[#E9E0D3] space-y-4 max-w-md"
              >
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    1. Your full name:
                  </label>
                  <input
                    required
                    value={boxForm.name}
                    onChange={(e) => setBoxForm({ ...boxForm, name: e.target.value })}
                    placeholder="Ananya Deshmukh"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E9E0D3] text-sm focus:outline-none focus:border-[#C7A56B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    2. Preferred table or phone:
                  </label>
                  <input
                    required
                    value={boxForm.phone}
                    onChange={(e) => setBoxForm({ ...boxForm, phone: e.target.value })}
                    placeholder="+91 98450 22110 · Courtyard"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E9E0D3] text-sm focus:outline-none focus:border-[#C7A56B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    3. Chef&apos;s tasting note / email:
                  </label>
                  <input
                    type="email"
                    value={boxForm.email}
                    onChange={(e) => setBoxForm({ ...boxForm, email: e.target.value })}
                    placeholder="guest@example.com"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E9E0D3] text-sm focus:outline-none focus:border-[#C7A56B]"
                  />
                </div>

                {sent && (
                  <div className="p-2.5 rounded-xl bg-[#171717] text-[#F8F5EF] text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#C7A56B] shrink-0" />
                    <span>Concierge note sent to Maitre D&apos; desk.</span>
                  </div>
                )}

                <div className="pt-2 flex justify-center">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold tracking-wider uppercase hover:bg-[#2B2B2B] shadow-md cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#C7A56B]" />
                    <span>SEND US</span>
                  </button>
                </div>
              </form>
            </div>
          </SlideInLeft>

          {/* Right 6 Columns: Slides in from Right */}
          <SlideInRight className="lg:col-span-6 relative">
            <div className="relative rounded-3xl bg-[#F8F5EF] border border-[#E9E0D3] p-5 sm:p-7 shadow-inner overflow-hidden">
              <div className="grid grid-cols-12 gap-4 items-center">
                <motion.div
                  whileHover={{ y: -6, rotate: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActivePillar((activePillar + 1) % pillars.length)}
                  className="col-span-7 rounded-2xl overflow-hidden border-4 border-white shadow-xl cursor-pointer"
                >
                  <img
                    src={IMG_DAL_NAAN}
                    alt="Handcrafted Bistro Platter"
                    referrerPolicy="no-referrer"
                    className="w-full h-56 sm:h-64 object-cover"
                  />
                </motion.div>
                <div className="col-span-5 space-y-4">
                  <motion.div
                    whileHover={{ y: -5, scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActivePillar((activePillar + 2) % pillars.length)}
                    className="rounded-2xl overflow-hidden border-4 border-white shadow-lg cursor-pointer"
                  >
                    <img
                      src={IMG_PANEER}
                      alt="Charcoal Skewer Prep"
                      referrerPolicy="no-referrer"
                      className="w-full h-28 object-cover"
                    />
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="p-3.5 rounded-2xl bg-white border border-[#E9E0D3] text-xs space-y-1 shadow-sm"
                  >
                    <div className="font-semibold text-[#8E6F3E]">08:30 Prep Cycle</div>
                    <p className="text-[11px] text-neutral-600 leading-snug">
                      Fresh basil, smoked paprika, cold-pressed oils &amp; stone-milled flours.
                    </p>
                  </motion.div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#E2D6C3] flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#171717]">
                  <BotanicalGarnishSvg variant="leaf" className="w-5 h-5" /> Direct Farm Harvest
                </span>
                <span className="font-mono-tabular text-[11px] text-[#8E6F3E] font-semibold">
                  Zero Frozen Batches · Plated Fresh
                </span>
              </div>
            </div>
          </SlideInRight>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * SECTION 04: SWEEPING ORGANIC DIAGONAL WAVE (Unified Ivory & Champagne)
 * ========================================================================== */
export const OrganicWaveSplitSection: React.FC = () => {
  const { restaurant, menuItems, addToCart, activeTableNumber, setView } = useRestaurant();

  const bowls = React.useMemo(() => {
    const chosen = [
      menuItems.find((m) => m.id === 'item-dessert-tart'),
      menuItems.find((m) => m.id === 'item-truffle-risotto'),
      menuItems.find((m) => m.id === 'item-paneer-tikka'),
      menuItems.find((m) => m.id === 'item-dal-makhani'),
    ].filter((x): x is MenuItem => Boolean(x));
    return chosen.length === 4 ? chosen : menuItems.slice(0, 4);
  }, [menuItems]);

  const [focusIdx, setFocusIdx] = useState(1);
  const [added, setAdded] = useState(false);
  const focusDish = bowls[focusIdx] || bowls[0];
  if (!focusDish) return null;

  return (
    <section className="relative overflow-hidden bg-[#F8F5EF] text-[#171717] py-16 md:py-24 border-b border-[#E9E0D3]">
      <SweepingWaveSplitSvg className="absolute inset-0 w-full h-full pointer-events-none" />

      <div className="relative max-w-[1240px] mx-auto px-6 space-y-14">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <SlideInLeft className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8E6F3E]">
              04 · Organic Culinary Flow
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-balance">
              <TypewriterText text="Silky Textures, Layered Tableside." cursorColor="#C7A56B" speedMs={32} />
            </h2>
            <p className="text-sm text-neutral-600 max-w-sm">
              Select any tasting bowl along our sweeping curve to inspect flavor balance and order instantly.
            </p>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
            {bowls.map((bowl, i) => {
              const isFocus = i === focusIdx;
              const offsetClass =
                i === 0
                  ? 'sm:-translate-y-4'
                  : i === 1
                  ? 'sm:translate-y-3'
                  : i === 2
                  ? 'sm:-translate-y-2'
                  : 'sm:translate-y-6';
              return (
                <motion.button
                  key={bowl.id}
                  onClick={() => setFocusIdx(i)}
                  whileHover={{ y: -8, scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  className={`p-3.5 rounded-2xl bg-white border transition-all cursor-pointer text-center shadow-lg ${offsetClass} ${
                    isFocus
                      ? 'border-[#C7A56B] ring-2 ring-[#C7A56B] -translate-y-1'
                      : 'border-[#E9E0D3] hover:border-[#C7A56B]'
                  }`}
                >
                  <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-[#F8F5EF] shadow-inner">
                    <DishVisual
                      name={bowl.name}
                      category={bowl.categoryName}
                      imageUrl={bowl.imageUrl}
                      isVeg={bowl.isVeg}
                      className="w-full h-full rounded-full"
                    />
                  </div>
                  <p className="text-xs font-semibold mt-2.5 truncate">{bowl.name}</p>
                  <p className="font-mono-tabular text-[11px] text-[#8E6F3E]">
                    {restaurant.currencySymbol}{bowl.price}
                  </p>
                </motion.button>
              );
            })}
          </SlideInRight>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <SlideInLeft className="lg:col-span-6">
            <motion.div
              whileHover={{ y: -5 }}
              className="h-full rounded-3xl bg-white border border-[#E9E0D3] p-6 sm:p-8 shadow-sm grid sm:grid-cols-12 gap-5 items-center hover:border-[#C7A56B] transition-colors"
            >
              <div className="sm:col-span-5 rounded-2xl overflow-hidden border border-[#E9E0D3] h-48 sm:h-full">
                <img
                  src={IMG_AMBIENCE}
                  alt="Editorial Dining Room"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6F3E]">
                  Artisan Tasting Note
                </span>
                <h3 className="font-display text-2xl font-bold leading-snug">
                  Balanced acidity, warm caramelization &amp; table warmth.
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Designed for effortless multi-course sharing—pair crisp starters with our copper-pot mains and artisanal finales.
                </p>
                <button
                  onClick={() => setView('menu', { tableNumber: activeTableNumber })}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] hover:text-[#8E6F3E] cursor-pointer"
                >
                  <span>Open Interactive Menu</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-6">
            <motion.div
              whileHover={{ y: -5 }}
              className="h-full rounded-3xl bg-[#171717] text-white border border-[#2C2C2C] p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-center gap-6"
            >
              <motion.div
                key={focusDish.id}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="w-40 h-40 rounded-full overflow-hidden border-4 border-[#C7A56B]/50 shadow-xl shrink-0"
              >
                <DishVisual
                  name={focusDish.name}
                  category={focusDish.categoryName}
                  imageUrl={focusDish.imageUrl}
                  isVeg={focusDish.isVeg}
                  className="w-full h-full rounded-full"
                />
              </motion.div>

              <div className="space-y-3 flex-1 text-center sm:text-left">
                <div className="text-xs font-semibold text-[#C7A56B]">
                  Selected Bowl · {focusDish.prepTimeMinutes}m prep
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {focusDish.name}
                </h3>
                <p className="text-xs text-neutral-300 leading-relaxed line-clamp-2">
                  {focusDish.description}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                  <button
                    onClick={() => {
                      addDishQuick(addToCart, focusDish);
                      setAdded(true);
                      window.setTimeout(() => setAdded(false), 1800);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C7A56B] text-[#171717] text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{added ? 'Added to Cart ✓' : `Add · ${restaurant.currencySymbol}${focusDish.price}`}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </SlideInRight>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * SECTION 05: ORGANIC FLUID ZIG-ZAG (Unified Champagne & Charcoal)
 * ========================================================================== */
export const OrganicFluidMenuSection: React.FC = () => {
  const { restaurant, menuItems, addToCart, activeTableNumber, setView } = useRestaurant();
  const [addedId, setAddedId] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  const dishes = React.useMemo(() => {
    const picks = [
      menuItems.find((m) => m.id === 'item-truffle-risotto'),
      menuItems.find((m) => m.id === 'item-paneer-tikka'),
      menuItems.find((m) => m.id === 'item-dal-makhani'),
    ].filter((x): x is MenuItem => Boolean(x));
    return picks.length === 3 ? picks : menuItems.slice(0, 3);
  }, [menuItems]);

  const [heroPlate, rowA, rowB] = dishes;
  if (!heroPlate || !rowA || !rowB) return null;

  const quickAdd = (d: MenuItem) => {
    setSelectedRow(d.id);
    addDishQuick(addToCart, d);
    setAddedId(d.id);
    window.setTimeout(() => setAddedId(null), 1800);
  };

  return (
    <section className="relative overflow-hidden bg-[#EFE8DC] text-[#171717]">
      <div className="max-w-[1240px] mx-auto px-6 py-16 md:py-20 grid lg:grid-cols-12 gap-10 items-center">
        <SlideInLeft className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8E6F3E]">
            05 · Artisanal Organic Curves
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] text-[#171717] text-balance">
            <TypewriterText text="Handcrafted Plates & Bold Aromas" cursorColor="#C7A56B" speedMs={32} />
          </h2>
          <p className="text-sm text-neutral-700 max-w-md leading-relaxed">
            Fluid organic plating inspired by warm limestone tables—every course shaped by slow heat and fresh herbs.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => quickAdd(heroPlate)}
              className="px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold tracking-wider uppercase hover:bg-[#2C2C2C] cursor-pointer"
            >
              {addedId === heroPlate.id ? 'Added ✓' : `Order ${heroPlate.name.split(' ')[0]}`}
            </button>
            <button
              onClick={() => setView('menu', { tableNumber: activeTableNumber })}
              className="px-5 py-2.5 rounded-full border border-[#C7A56B] text-xs font-semibold hover:bg-[#C7A56B]/15 cursor-pointer"
            >
              Explore Menu
            </button>
          </div>
        </SlideInLeft>

        <SlideInRight className="lg:col-span-6 relative flex items-center justify-center">
          <OrganicBlobSvg fill="#D8C3A0" className="w-72 h-72 sm:w-88 sm:h-88 opacity-85" />
          <motion.div
            whileHover={{ rotate: 4, scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => quickAdd(heroPlate)}
            className="absolute w-64 h-64 sm:w-76 sm:h-76 rounded-full overflow-hidden border-4 border-white shadow-2xl cursor-pointer"
          >
            <DishVisual
              name={heroPlate.name}
              category={heroPlate.categoryName}
              imageUrl={heroPlate.imageUrl || IMG_RISOTTO}
              isVeg={heroPlate.isVeg}
              className="w-full h-full rounded-full"
            />
          </motion.div>
        </SlideInRight>
      </div>

      <WaveDividerSvg fill="#F8F5EF" />

      <div className="bg-[#F8F5EF] py-14 space-y-14">
        <div className="max-w-[1160px] mx-auto px-6 space-y-16">
          <RevealRise className="text-center space-y-1">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
              Most Savoured Creations
            </h3>
            <p className="text-xs text-neutral-500">Click any plate to highlight and add directly to your table cart</p>
          </RevealRise>

          {/* Row A */}
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <SlideInLeft className="md:col-span-6">
              <motion.div
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setSelectedRow(rowA.id)}
                className={`p-6 rounded-2xl border bg-white space-y-3 cursor-pointer transition-all ${
                  selectedRow === rowA.id
                    ? 'border-[#C7A56B] ring-2 ring-[#C7A56B]/50 shadow-lg'
                    : 'border-[#E9E0D3] hover:border-[#C7A56B]'
                }`}
              >
                <div className="inline-flex items-center gap-2 text-[#8E6F3E]">
                  <LeafBulletSvg className="w-6 h-6" />
                  <span className="text-xs font-semibold uppercase tracking-wider">{rowA.categoryName}</span>
                </div>
                <h4 className="font-display italic text-3xl sm:text-4xl font-bold text-[#171717]">
                  {rowA.name}
                </h4>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{rowA.description}</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    quickAdd(rowA);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#171717] text-white text-xs font-semibold hover:bg-[#2C2C2C] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C7A56B]" />
                  <span>
                    {addedId === rowA.id ? 'Added to Cart ✓' : `Add · ${restaurant.currencySymbol}${rowA.price}`}
                  </span>
                </button>
              </motion.div>
            </SlideInLeft>

            <SlideInRight className="md:col-span-6 relative flex items-center justify-center">
              <OrganicBlobSvg variant="peach" fill="#DFCEB2" className="w-64 h-64 opacity-90" />
              <motion.div
                whileHover={{ scale: 1.06, y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => quickAdd(rowA)}
                className="absolute w-52 h-52 rounded-full overflow-hidden border-4 border-white shadow-xl cursor-pointer"
              >
                <DishVisual
                  name={rowA.name}
                  category={rowA.categoryName}
                  imageUrl={rowA.imageUrl || IMG_PANEER}
                  isVeg={rowA.isVeg}
                  className="w-full h-full rounded-full"
                />
              </motion.div>
            </SlideInRight>
          </div>

          {/* Row B */}
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <SlideInLeft className="md:col-span-6 relative flex items-center justify-center order-2 md:order-1">
              <OrganicBlobSvg variant="terracotta" fill="#D5BC91" className="w-64 h-64 opacity-85" />
              <motion.div
                whileHover={{ scale: 1.06, y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => quickAdd(rowB)}
                className="absolute w-52 h-52 rounded-full overflow-hidden border-4 border-white shadow-xl cursor-pointer"
              >
                <DishVisual
                  name={rowB.name}
                  category={rowB.categoryName}
                  imageUrl={rowB.imageUrl || IMG_DAL_NAAN}
                  isVeg={rowB.isVeg}
                  className="w-full h-full rounded-full"
                />
              </motion.div>
            </SlideInLeft>

            <SlideInRight className="md:col-span-6 order-1 md:order-2">
              <motion.div
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setSelectedRow(rowB.id)}
                className={`p-6 rounded-2xl border bg-white space-y-3 cursor-pointer transition-all ${
                  selectedRow === rowB.id
                    ? 'border-[#C7A56B] ring-2 ring-[#C7A56B]/50 shadow-lg'
                    : 'border-[#E9E0D3] hover:border-[#C7A56B]'
                }`}
              >
                <div className="inline-flex items-center gap-2 text-[#8E6F3E]">
                  <LeafBulletSvg className="w-6 h-6" />
                  <span className="text-xs font-semibold uppercase tracking-wider">{rowB.categoryName}</span>
                </div>
                <h4 className="font-display italic text-3xl sm:text-4xl font-bold text-[#171717]">
                  {rowB.name}
                </h4>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{rowB.description}</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    quickAdd(rowB);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#171717] text-white text-xs font-semibold hover:bg-[#2C2C2C] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C7A56B]" />
                  <span>
                    {addedId === rowB.id ? 'Added to Cart ✓' : `Add · ${restaurant.currencySymbol}${rowB.price}`}
                  </span>
                </button>
              </motion.div>
            </SlideInRight>
          </div>
        </div>
      </div>

      <WaveDividerSvg fill="#171717" />
    </section>
  );
};

/* ============================================================================
 * SECTION 06: CHARCOAL & WARM IVORY TORN-PAPER BRUSH (Unified Luxury Theme)
 * ========================================================================== */
export const SlateTealBrushSection: React.FC = () => {
  const { restaurant, menuItems, addToCart, activeTableNumber, setView } = useRestaurant();
  const [slideIdx, setSlideIdx] = useState(0);
  const [added, setAdded] = useState(false);

  const featured = React.useMemo(() => {
    const picks = [
      menuItems.find((m) => m.id === 'item-chef-herb-rack-lamb'),
      menuItems.find((m) => m.id === 'item-truffle-risotto'),
      menuItems.find((m) => m.id === 'item-paneer-tikka'),
    ].filter((x): x is MenuItem => Boolean(x));
    return picks.length >= 2 ? picks : menuItems.slice(0, 3);
  }, [menuItems]);

  const current = featured[slideIdx] || featured[0];
  if (!current) return null;

  return (
    <section className="relative overflow-hidden">
      {/* Top Deep Charcoal Hero Band */}
      <div className="bg-[#171717] text-[#F8F5EF] pt-14 pb-10">
        <div className="max-w-[1240px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <SlideInLeft className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C7A56B]">
              06 · Charcoal &amp; Gold Craft
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.02] text-[#F8F5EF] text-balance">
              <TypewriterText text={current.name} cursorColor="#C7A56B" speedMs={34} />
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 max-w-md leading-relaxed">
              {current.description}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                onClick={() => {
                  addDishQuick(addToCart, current);
                  setAdded(true);
                  window.setTimeout(() => setAdded(false), 1800);
                }}
                className="px-6 py-2.5 rounded-full bg-[#C7A56B] text-[#171717] text-xs font-bold tracking-wider uppercase hover:brightness-110 shadow-lg cursor-pointer"
              >
                {added ? 'Added ✓' : `Order · ${restaurant.currencySymbol}${current.price}`}
              </button>

              <div className="flex items-center gap-2">
                {featured.map((f, i) => (
                  <button
                    key={f.id}
                    onClick={() => setSlideIdx(i)}
                    aria-label={`Select ${f.name}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      i === slideIdx ? 'w-7 bg-[#C7A56B]' : 'w-2.5 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-6 flex justify-center">
            <motion.div
              key={current.id}
              initial={{ scale: 0.9, rotate: -6, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              whileHover={{ scale: 1.04, y: -6 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSlideIdx((slideIdx + 1) % featured.length)}
              transition={{ type: 'spring', stiffness: 160, damping: 18 }}
              className="w-68 h-68 sm:w-80 sm:h-80 rounded-full p-2.5 bg-[#222222] border border-[#C7A56B]/40 shadow-2xl overflow-hidden cursor-pointer"
            >
              <DishVisual
                name={current.name}
                category={current.categoryName}
                imageUrl={current.imageUrl || IMG_HERO}
                isVeg={current.isVeg}
                className="w-full h-full rounded-full"
              />
            </motion.div>
          </SlideInRight>
        </div>
      </div>

      {/* Jagged Torn-Paper Edge Transition */}
      <BrushTearDividerSvg topColor="#171717" bottomColor="#F8F5EF" />

      {/* Warm Ivory Canvas */}
      <div className="bg-[#F8F5EF] text-[#171717] py-16 space-y-16">
        <div className="max-w-[1160px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
          <SlideInLeft className="lg:col-span-6 relative flex items-center justify-center gap-4">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <GoldForkSvg className="w-12 sm:w-14 h-48 shrink-0" />
            </motion.div>

            <div className="relative flex items-center justify-center">
              <OrganicBlobSvg variant="peach" fill="#E5D7BE" className="w-60 h-60" />
              <motion.div
                whileHover={{ scale: 1.06, y: -4 }}
                whileTap={{ scale: 0.97 }}
                className="absolute w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-xl"
              >
                <img
                  src={IMG_PANEER}
                  alt="The Art of Tasting"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-6 space-y-4">
            <p className="font-display text-sm uppercase tracking-[0.2em] text-[#8E6F3E]">
              The Art of Precision
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#171717] text-balance">
              Balanced Smoke, Velvet &amp; Char.
            </h3>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed max-w-md">
              Every garnish is rested to room temperature before touching cold ceramic or warm stone—preserving crisp edges and layered warmth.
            </p>
            <button
              onClick={() => setView('menu', { tableNumber: activeTableNumber })}
              className="px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#2B2B2B] cursor-pointer"
            >
              Reserve &amp; Order
            </button>
          </SlideInRight>
        </div>

        {/* Centered Charcoal Brush Splash Finale */}
        <div className="max-w-[1160px] mx-auto px-6 text-center space-y-8">
          <RevealRise>
            <h3 className="font-display italic text-3xl sm:text-4xl font-bold tracking-wide text-[#171717]">
              WE GREET EVERY SENSE
            </h3>
          </RevealRise>

          <div className="grid md:grid-cols-12 gap-6 items-center">
            <SlideInLeft className="md:col-span-3">
              <motion.div
                whileHover={{ y: -5 }}
                className="text-left md:text-right space-y-1 p-4 rounded-xl bg-white border border-[#E9E0D3] hover:border-[#C7A56B] transition-colors shadow-xs"
              >
                <p className="text-xs font-bold text-[#8E6F3E]">01 · Mineral Finish</p>
                <p className="text-xs text-neutral-700">
                  Maldon sea salt crystals &amp; cold-pressed extra virgin drizzle.
                </p>
              </motion.div>
            </SlideInLeft>

            <RevealRise className="md:col-span-6 relative flex items-center justify-center">
              <BrushSplashSvg fill="#171717" className="w-72 sm:w-88 h-48" />
              <motion.div
                whileHover={{ scale: 1.06, rotate: 3 }}
                className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-4 border-[#F8F5EF] shadow-2xl"
              >
                <img
                  src={IMG_RISOTTO}
                  alt="Signature Plated Delicacy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </RevealRise>

            <SlideInRight className="md:col-span-3">
              <motion.div
                whileHover={{ y: -5 }}
                className="text-left space-y-1 p-4 rounded-xl bg-white border border-[#E9E0D3] hover:border-[#C7A56B] transition-colors shadow-xs"
              >
                <p className="text-xs font-bold text-[#8E6F3E]">02 · Aromatic Smoke</p>
                <p className="text-xs text-neutral-700">
                  Binchotan finish paired with organic olive oil emulsions.
                </p>
              </motion.div>
            </SlideInRight>
          </div>
        </div>
      </div>

      <div className="bg-[#171717] text-[#F8F5EF] py-5 px-6 border-b border-white/10">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <span>Evening Seating Open Until 23:30 · Lavelle Road</span>
          <a
            href="#reserve"
            className="px-5 py-2 rounded-full bg-[#C7A56B] text-[#171717] font-bold hover:brightness-110"
          >
            Book Table →
          </a>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * SECTION 09: HERITAGE PLATTER & DUAL CHAMPAGNE CARDS (Unified Theme)
 * ========================================================================== */
export const BiryaniDualShowcaseSection: React.FC = () => {
  const { restaurant, menuItems, addToCart, activeTableNumber, setView } = useRestaurant();
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState<string | null>(null);

  const heroDish = menuItems.find((m) => m.id === 'item-butter-chicken') || menuItems[0];
  const dualPair = React.useMemo(() => {
    const picks = [
      menuItems.find((m) => m.id === 'item-dal-makhani'),
      menuItems.find((m) => m.id === 'item-paneer-tikka'),
    ].filter((x): x is MenuItem => Boolean(x));
    return picks.length === 2 ? picks : menuItems.slice(1, 3);
  }, [menuItems]);

  const quickAdd = (dish: MenuItem) => {
    setActiveCard(dish.id);
    addDishQuick(addToCart, dish);
    setAddedId(dish.id);
    window.setTimeout(() => setAddedId(null), 1800);
  };

  if (!heroDish) return null;

  return (
    <section className="relative overflow-hidden bg-[#EFE8DC] text-[#171717] pt-16 border-t border-[#E9E0D3]">
      <div className="max-w-[1180px] mx-auto px-6 pb-14 grid lg:grid-cols-12 gap-10 items-center">
        <SlideInLeft className="lg:col-span-6 relative flex flex-col items-center">
          <SpiceClusterSvg className="w-52 h-28 -mb-6 z-0" />
          <motion.div
            whileHover={{ rotate: -1, scale: 1.03, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => quickAdd(heroDish)}
            className="relative z-10 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border-4 border-white -rotate-3 cursor-pointer"
          >
            <img
              src={IMG_DAL_NAAN}
              alt={heroDish.name}
              referrerPolicy="no-referrer"
              className="w-full h-64 sm:h-72 object-cover"
            />
          </motion.div>
        </SlideInLeft>

        <SlideInRight className="lg:col-span-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-script text-3xl text-[#8E6F3E]">
                09 · Royal Spice Signature
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-[#171717]">
                <TypewriterText text={heroDish.name} cursorColor="#C7A56B" speedMs={32} />
              </h2>
            </div>

            <PriceSealSvg
              price={heroDish.price}
              oldPrice={heroDish.price + 60}
              currency={restaurant.currencySymbol}
              bg="#171717"
              text="#C7A56B"
              className="w-20 h-20 shrink-0"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <div className="flex text-[#C7A56B]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="font-mono-tabular font-bold">{heroDish.rating || 4.8}</span>
            <span className="underline">1,100+ Guest Reviews</span>
          </div>

          <motion.div
            whileHover={{ y: -4 }}
            className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E9E0D3] shadow-xs space-y-1.5 max-w-lg"
          >
            <div className="text-[11px] font-bold tracking-wider uppercase text-[#8E6F3E]">
              VISHAL KELKAR – VERIFIED DINER
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              &ldquo;The kitchen delivered an extraordinary evening with rich slow-simmered gravies, aromatic saffron spices, and crisp tandoor finish.&rdquo;
            </p>
          </motion.div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => quickAdd(heroDish)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#2C2C2C] cursor-pointer shadow-sm"
            >
              <span>{addedId === heroDish.id ? 'Added to Cart ✓' : 'ORDER NOW'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C7A56B]" />
            </button>
            <button
              onClick={() => setView('menu', { tableNumber: activeTableNumber })}
              className="px-6 py-2.5 rounded-full border border-[#C7A56B] bg-white text-[#171717] text-xs font-bold hover:bg-[#C7A56B]/15 cursor-pointer"
            >
              EXPLORE MORE
            </button>
          </div>
        </SlideInRight>
      </div>

      <WaveDividerSvg fill="#FFFFFF" />

      <div className="bg-white py-12 pb-18">
        <div className="max-w-[1060px] mx-auto px-6 grid md:grid-cols-2 gap-10">
          {dualPair.map((dish, idx) => {
            const isSel = activeCard === dish.id;
            const Wrapper = idx % 2 === 0 ? SlideInLeft : SlideInRight;
            return (
              <Wrapper key={dish.id} className="relative pt-16">
                <motion.div
                  whileHover={{ y: -8, scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setActiveCard(dish.id)}
                  className={`rounded-3xl bg-[#F8F5EF] text-[#171717] p-7 pt-20 shadow-md border transition-all cursor-pointer space-y-4 ${
                    isSel ? 'border-[#C7A56B] ring-2 ring-[#C7A56B]/60 shadow-xl' : 'border-[#E9E0D3] hover:border-[#C7A56B]'
                  }`}
                >
                  <div className="absolute top-0 left-6 right-6 flex items-center justify-between">
                    <div className="w-40 h-28 rounded-2xl overflow-hidden shadow-xl border-4 border-white -rotate-3 bg-white">
                      <DishVisual
                        name={dish.name}
                        category={dish.categoryName}
                        imageUrl={dish.imageUrl || IMG_PANEER}
                        isVeg={dish.isVeg}
                        className="w-full h-full"
                      />
                    </div>

                    <PriceSealSvg
                      price={dish.price}
                      oldPrice={dish.price + 50}
                      currency={restaurant.currencySymbol}
                      bg="#171717"
                      text="#C7A56B"
                      className="w-18 h-18"
                    />
                  </div>

                  <div>
                    <p className="font-script text-2xl text-[#8E6F3E]">{dish.categoryName}</p>
                    <h3 className="font-display text-3xl font-extrabold leading-tight">
                      {dish.name}
                    </h3>
                  </div>

                  <p className="text-xs text-neutral-700 leading-relaxed line-clamp-3">
                    {dish.description}
                  </p>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        quickAdd(dish);
                      }}
                      className="px-6 py-2 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#2C2C2C] cursor-pointer shadow-xs"
                    >
                      {addedId === dish.id ? 'ADDED ✓' : 'ORDER NOW'}
                    </button>
                  </div>
                </motion.div>
              </Wrapper>
            );
          })}
        </div>
      </div>
    </section>
  );
};
