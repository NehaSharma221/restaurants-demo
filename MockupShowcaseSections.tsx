import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  IMG_DAL_NAAN,
  IMG_DESSERT,
  IMG_PANEER,
  IMG_RISOTTO,
} from '../../data/demoSeedData';
import { MenuItem } from '../../types/restaurant';
import { DishVisual } from '../DishVisual';
import {
  BotanicalGarnishSvg,
  IngredientHelixSvg,
  RevealRise,
  SlideInLeft,
  SlideInRight,
  TypewriterText,
} from './MotionPrimitives';

/* Pure Culinary Food & Dining Motion Reels generated locally in public/assets/ */
export const VIDEO_HERO_CULINARY = '/assets/hero-culinary.mp4';
export const VIDEO_FOOD_PLATING = '/assets/food-plating.mp4';

/* ============================================================================
 * SECTION 07: THE INGREDIENT BALLET (Live Food Video + 2x2 Provenance Grid)
 * ========================================================================== */
export const IngredientBalletSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const videoShift = useTransform(scrollYProgress, [0, 1], [14, -14]);
  const [activeNote, setActiveNote] = useState(0);

  const ingredients = [
    {
      name: 'Kashmiri Saffron',
      origin: 'Pampore Harvest · 72hr Infusion',
      note: 'Steeped warm into clarified butter and creamy reductions for aromatic gold depth.',
      img: IMG_DAL_NAAN,
      variant: 'leaf' as const,
      intensity: 92,
    },
    {
      name: 'Heirloom Tomatoes',
      origin: '24-Hour Copper Reduction',
      note: 'Slow-simmered vine tomatoes balanced with roasted fenugreek and charred garlic.',
      img: IMG_PANEER,
      variant: 'tomato' as const,
      intensity: 88,
    },
    {
      name: 'Black Winter Truffle',
      origin: 'Umbrian Shavings · Finished Tableside',
      note: 'Shaved fresh onto aged Carnaroli risotto and wild mushroom emulsions.',
      img: IMG_RISOTTO,
      variant: 'mushroom' as const,
      intensity: 96,
    },
    {
      name: 'Binchotan Smoke',
      origin: 'White Oak Embers · 720°F',
      note: 'High-heat charcoal kiss sealing natural juices without heavy oils.',
      img: IMG_DESSERT,
      variant: 'leaf' as const,
      intensity: 90,
    },
  ];

  return (
    <section
      ref={containerRef}
      className="relative bg-[#F8F5EF] text-[#171717] py-16 md:py-24 overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-6">
        <RevealRise className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8E6F3E]">
              07 · The Ingredient Ballet
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-balance">
              <TypewriterText text="Every Element in Motion." cursorColor="#C7A56B" speedMs={34} />
            </h2>
          </div>
          <p className="text-sm text-neutral-600 max-w-sm">
            Watch the culinary plating stream alongside our four signature provenance pillars.
          </p>
        </RevealRise>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <SlideInLeft className="lg:col-span-5">
            <motion.div
              style={{ y: videoShift }}
              whileHover={{ y: -4 }}
              className="relative rounded-2xl overflow-hidden bg-[#171717] border border-[#E9E0D3] shadow-xl flex flex-col justify-between min-h-[460px] h-full"
            >
              <video
                src={VIDEO_FOOD_PLATING}
                poster={IMG_RISOTTO}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40" />
              <IngredientHelixSvg className="absolute right-3 top-3 w-28 h-36 opacity-55 pointer-events-none" />

              <div className="relative z-10 p-6 flex items-center justify-between text-xs text-[#E9E0D3]">
                <span className="font-medium tracking-wide uppercase text-[#C7A56B]">
                  Culinary Plating Film
                </span>
                <span className="font-mono-tabular">01 / Ingredient Craft</span>
              </div>

              <div className="relative z-10 p-6 space-y-2 text-white">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                  {ingredients[activeNote].name}
                </h3>
                <p className="text-xs text-[#E9E0D3]/90 leading-relaxed">
                  {ingredients[activeNote].note}
                </p>
              </div>
            </motion.div>
          </SlideInLeft>

          <SlideInRight className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="grid sm:grid-cols-2 gap-4 flex-1">
              {ingredients.map((ing, i) => {
                const isSelected = activeNote === i;
                return (
                  <motion.div
                    key={ing.name}
                    whileHover={{ y: -6, scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => setActiveNote(i)}
                    className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#171717] text-white border-[#C7A56B] ring-2 ring-[#C7A56B]/45 shadow-xl'
                        : 'bg-white text-[#171717] border-[#E9E0D3] hover:border-[#C7A56B] hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/20 shrink-0 bg-[#E9E0D3]">
                        <img
                          src={ing.img}
                          alt={ing.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <BotanicalGarnishSvg variant={ing.variant} className="w-9 h-9 shrink-0" />
                    </div>

                    <div className="space-y-1">
                      <p
                        className={`text-[11px] font-medium ${
                          isSelected ? 'text-[#C7A56B]' : 'text-[#8E6F3E]'
                        }`}
                      >
                        {ing.origin}
                      </p>
                      <h3 className="font-display text-xl font-semibold leading-snug">
                        {ing.name}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed ${
                          isSelected ? 'text-neutral-300' : 'text-neutral-600'
                        }`}
                      >
                        {ing.note}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-current/10 flex items-center justify-between text-[11px]">
                      <span className="opacity-75">Aromatic Balance</span>
                      <span className="font-mono-tabular font-semibold">
                        {ing.intensity}% Intensity
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="rounded-xl bg-white border border-[#E9E0D3] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-neutral-600">
                All aromatics roasted &amp; ground fresh each morning at 08:30 before lunch service.
              </span>
              <span className="font-mono-tabular font-semibold text-[#8E6F3E]">
                Zero Artificial Extracts
              </span>
            </div>
          </SlideInRight>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * SECTION 10: SIGNATURE ELIXIR & DESSERT SPOTLIGHT (Unified Luxury Theme)
 * ========================================================================== */
export const ElevatedSpotlightSection: React.FC = () => {
  const { restaurant, menuItems, addToCart, activeTableNumber, setView } = useRestaurant();

  const spotlightItems = React.useMemo(() => {
    const preferred = menuItems.filter(
      (m) => m.categoryName === 'Beverages' || m.categoryName === 'Desserts',
    );
    return (preferred.length >= 4 ? preferred : menuItems).slice(0, 4);
  }, [menuItems]);

  const [focusIdx, setFocusIdx] = useState(1);
  const [sizeOpt, setSizeOpt] = useState<'Regular' | 'Large (+₹60)'>('Regular');
  const [pairingOpt, setPairingOpt] = useState<'Standard' | 'Less Sweet' | 'Artisan Spice'>('Standard');
  const [addedMsg, setAddedMsg] = useState<string | null>(null);

  const focused = spotlightItems[focusIdx] || spotlightItems[0];
  if (!focused) return null;

  const handleAddSpotlight = (item: MenuItem) => {
    const delta = sizeOpt === 'Large (+₹60)' ? 60 : 0;
    addToCart({
      cartItemId: `${item.id}|${sizeOpt}|${pairingOpt}||`,
      menuItemId: item.id,
      name: item.name,
      basePrice: item.price,
      portionLabel: sizeOpt,
      portionDelta: delta,
      customizations: pairingOpt === 'Standard' ? [] : [pairingOpt],
      addons: [],
      quantity: 1,
      specialInstructions: '',
      isVeg: item.isVeg,
      prepTimeMinutes: item.prepTimeMinutes,
    });
    setAddedMsg(`Added ${item.name} to Table ${activeTableNumber}`);
    window.setTimeout(() => setAddedMsg(null), 2200);
  };

  return (
    <section className="relative overflow-hidden bg-[#F8F5EF] text-[#171717] py-16 md:py-20 border-t border-[#E9E0D3]">
      <div
        aria-hidden="true"
        className="absolute -top-24 right-8 w-[420px] h-[420px] rounded-full bg-[#EFE8DC]/90 pointer-events-none"
      />

      <div className="relative max-w-[1240px] mx-auto px-6 space-y-10">
        <RevealRise className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8E6F3E]">
              10 · Interactive Configurator
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#171717] mt-1 text-balance">
              <TypewriterText text="The finest hour of the evening." cursorColor="#C7A56B" speedMs={30} />
            </h2>
          </div>

          <button
            onClick={() => setView('menu', { tableNumber: activeTableNumber })}
            className="text-xs font-semibold text-[#8E6F3E] underline underline-offset-4 hover:text-[#171717] cursor-pointer whitespace-nowrap"
          >
            View All Elixirs &amp; Confections →
          </button>
        </RevealRise>

        {/* 4-Card Horizontal Deck with Center Charcoal/Gold Elevated Spotlight */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 items-center">
          {spotlightItems.map((item, idx) => {
            const isSelected = idx === focusIdx;
            if (isSelected) {
              return (
                <motion.div
                  layoutId="spotlight-active"
                  key={item.id}
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className="rounded-2xl bg-[#171717] text-white p-6 shadow-2xl border-2 border-[#C7A56B] space-y-4 lg:-my-3"
                >
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setFocusIdx((focusIdx - 1 + spotlightItems.length) % spotlightItems.length)}
                      aria-label="Previous selection"
                      className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#C7A56B] shadow-md">
                      <DishVisual
                        name={item.name}
                        category={item.categoryName}
                        imageUrl={item.imageUrl || IMG_DESSERT}
                        isVeg={item.isVeg}
                        className="w-full h-full"
                      />
                    </div>
                    <button
                      onClick={() => setFocusIdx((focusIdx + 1) % spotlightItems.length)}
                      aria-label="Next selection"
                      className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-semibold text-white">
                      {item.name}
                    </h3>
                    <p className="font-mono-tabular text-xs text-[#C7A56B] mt-0.5">
                      {restaurant.currencySymbol}
                      {item.price + (sizeOpt === 'Large (+₹60)' ? 60 : 0)}
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-white/15 pb-1.5">
                      <span className="text-neutral-400">Size</span>
                      <select
                        value={sizeOpt}
                        onChange={(e) => setSizeOpt(e.target.value as typeof sizeOpt)}
                        className="bg-transparent font-medium text-white focus:outline-none cursor-pointer"
                      >
                        <option value="Regular" className="text-[#171717]">Regular</option>
                        <option value="Large (+₹60)" className="text-[#171717]">Large (+₹60)</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/15 pb-1.5">
                      <span className="text-neutral-400">Finish</span>
                      <select
                        value={pairingOpt}
                        onChange={(e) => setPairingOpt(e.target.value as typeof pairingOpt)}
                        className="bg-transparent font-medium text-white focus:outline-none cursor-pointer"
                      >
                        <option value="Standard" className="text-[#171717]">Standard</option>
                        <option value="Less Sweet" className="text-[#171717]">Less Sweet</option>
                        <option value="Artisan Spice" className="text-[#171717]">Artisan Spice</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddSpotlight(item)}
                    className="w-full py-2.5 rounded-full bg-[#C7A56B] text-[#171717] text-xs font-bold tracking-wide hover:brightness-110 transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{addedMsg ? 'Added to Basket ✓' : 'ADD TO BASKET'}</span>
                  </button>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: idx < focusIdx ? -32 : 32 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setFocusIdx(idx)}
                className="rounded-2xl bg-white border border-[#E9E0D3] hover:border-[#C7A56B] p-5 cursor-pointer space-y-4 transition-all hover:shadow-lg"
              >
                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border border-[#E9E0D3]">
                  <DishVisual
                    name={item.name}
                    category={item.categoryName}
                    imageUrl={item.imageUrl || IMG_DESSERT}
                    isVeg={item.isVeg}
                    className="w-full h-full"
                  />
                </div>
                <div className="space-y-1 text-center">
                  <h3 className="font-semibold text-sm text-[#171717] truncate">{item.name}</h3>
                  <p className="text-[11px] text-neutral-500">
                    {item.categoryName} · {item.prepTimeMinutes}m prep
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-[#E9E0D3]/60 text-xs">
                  <span className="font-mono-tabular font-semibold">
                    {restaurant.currencySymbol}{item.price}
                  </span>
                  <span className="text-[#8E6F3E] font-semibold">Customize →</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
