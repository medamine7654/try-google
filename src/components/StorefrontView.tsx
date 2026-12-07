import React, { useMemo, useState } from 'react';
import {
  Check,
  Leaf,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_BANNER_IMAGE } from '../data/initialData';
import { Product } from '../types/store';
import { ApothecaryImage } from './ApothecaryImage';

type CategoryFilter = 'all' | 'skincare' | 'supplements' | 'suncare' | 'solds';

export const StorefrontView: React.FC = () => {
  const {
    products,
    deals,
    events,
    orders,
    userPoints,
    totalBagCount,
    storefrontTab,
    setStorefrontTab,
    setView,
    setIsBagOpen,
    openProductDetail,
    addToBag,
    toggleEventReservation,
  } = useStore();

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        categoryFilter === 'all' ||
        (categoryFilter === 'solds' && p.isSold) ||
        p.category.toLowerCase() === categoryFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, categoryFilter, searchQuery]);

  const handleQuickAdd = (product: Product) => {
    addToBag(product, product.defaultSizeLabel, 1);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 900);
  };

  const featuredEvent = events[0];

  const handleNavDeals = () => {
    setStorefrontTab('deals');
    setCategoryFilter('solds');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavCatalog = () => {
    setStorefrontTab('catalog');
    setCategoryFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeDeals = deals.filter((d) => d.active);
  const ptsProgress = Math.min(100, Math.round(((userPoints % 500) / 500) * 100));
  const ptsToNextReward = 500 - (userPoints % 500);

  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col">
      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={handleNavCatalog}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-[18px] font-semibold text-light-on-surface tracking-tight">
              Verdant Apothecary
            </span>
          </button>

          {/* Zone 2: Desktop Nav Links */}
          <nav
            aria-label="Storefront navigation"
            className="hidden md:flex items-center gap-6 text-[14px] font-semibold"
          >
            <button
              type="button"
              onClick={handleNavCatalog}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                storefrontTab === 'catalog'
                  ? 'border-light-primary text-light-primary'
                  : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={handleNavDeals}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                storefrontTab === 'deals'
                  ? 'border-light-primary text-light-primary'
                  : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Deals &amp; Solds
            </button>
            <button
              type="button"
              onClick={() => setStorefrontTab('loyalty')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                storefrontTab === 'loyalty'
                  ? 'border-light-primary text-light-primary'
                  : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Leaf Loyalty
            </button>
            <button
              type="button"
              onClick={() => {
                setView('backoffice');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Backoffice
            </button>
          </nav>

          {/* Zone 3: Primary Action & Loyalty Balance */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setStorefrontTab('loyalty')}
              aria-label={`Leaf Points balance: ${userPoints.toLocaleString()} points`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-light-secondary-container text-light-on-secondary-container rounded-full border border-light-outline-variant hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
            >
              <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono text-[12px] font-medium tabular-nums">
                {userPoints.toLocaleString()} pts
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors shrink-0"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span
                role="status"
                className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-5 h-5 px-1 bg-light-secondary text-light-on-secondary rounded-full font-mono text-[11px] font-medium tabular-nums"
              >
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 pt-5 pb-24 md:pb-14 flex flex-col gap-7">
        {storefrontTab === 'loyalty' ? (
          /* Leaf Loyalty & Storefront Account Panel */
          <section aria-label="Leaf Loyalty membership" className="flex flex-col gap-6">
            <div className="bg-light-primary text-light-on-primary rounded-lg border border-light-outline-variant p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col gap-2">
                <div className="inline-flex items-center gap-2 text-light-inverse-primary font-label text-[12px] font-semibold">
                  <Leaf className="w-4 h-4" aria-hidden="true" />
                  <span>Leaf Loyalty Member</span>
                </div>
                <h1 className="font-headline text-[30px] md:text-[36px] leading-tight font-semibold tabular-nums">
                  {userPoints.toLocaleString()} Leaf Points
                </h1>
                <p className="font-body text-[14px] text-light-on-primary/85 max-w-xl">
                  Redeem 500 pts for €5.00 off any apothecary order. Earn 1 pt per €1 spent, or 2x
                  points on Winter Sold essentials.
                </p>
              </div>
              <div className="bg-light-primary-container border border-white/15 rounded p-4 min-w-[240px] flex flex-col gap-2">
                <div className="flex items-center justify-between text-[12px] font-mono tabular-nums">
                  <span>Next €5.00 reward</span>
                  <span>{ptsToNextReward} pts away</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-light-secondary-container transition-all duration-200"
                    style={{ width: `${ptsProgress}%` }}
                  />
                </div>
                <p className="font-body text-[12px] text-light-on-primary/80">
                  {userPoints >= 500
                    ? `${Math.floor(userPoints / 500)} reward voucher(s) ready at checkout`
                    : 'Earn points at checkout or in-store workshops'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upcoming In-store Events */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
                <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-3">
                  <h2 className="font-headline text-[20px] font-semibold text-light-on-surface">
                    In-store events &amp; clinics
                  </h2>
                  <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                    {events.length} scheduled
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {events.map((evt) => {
                    const spotsLeft = Math.max(0, evt.seatsTotal - evt.seatsBooked);
                    return (
                      <div
                        key={evt.id}
                        className="p-3.5 bg-light-surface-container-low border border-light-outline-variant rounded flex items-center justify-between gap-3"
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-[12px]">
                            <span className="px-2 py-0.5 bg-light-tertiary-container text-light-on-tertiary-container rounded-sm font-label font-semibold">
                              {evt.badge}
                            </span>
                            <span className="font-mono text-light-primary tabular-nums">
                              +{evt.pts} Leaf Pts
                            </span>
                          </div>
                          <h3 className="font-title text-[15px] font-semibold text-light-on-surface">
                            {evt.title}
                          </h3>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            {evt.dateTime} · {spotsLeft} spots left
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleEventReservation(evt.id)}
                          disabled={!evt.reserved && spotsLeft === 0}
                          className={`shrink-0 px-3 py-2 rounded border font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                            evt.reserved
                              ? 'bg-success-container text-on-success-container border-success/30'
                              : 'bg-light-surface-container-lowest text-light-primary border-light-outline-variant hover:border-light-primary'
                          }`}
                        >
                          {evt.reserved ? 'Reserved' : spotsLeft === 0 ? 'Full' : 'Reserve'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Orders & Staff Portal Link */}
              <div className="flex flex-col gap-5">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
                  <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-3">
                    <h2 className="font-headline text-[20px] font-semibold text-light-on-surface">
                      Recent orders
                    </h2>
                    <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {orders.length} orders
                    </span>
                  </div>
                  <ul className="divide-y divide-light-outline-variant">
                    {orders.slice(0, 4).map((ord) => (
                      <li
                        key={ord.id}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                            Order #{ord.id}
                          </p>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            {ord.createdAt} ·{' '}
                            {ord.fulfillment === 'pickup' ? 'Store pickup' : 'Delivery'} ·{' '}
                            {ord.items.reduce((s, i) => s + i.qty, 0)} item(s)
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-[14px] font-medium text-light-on-surface tabular-nums">
                            €{ord.total.toFixed(2)}
                          </p>
                          <p className="font-mono text-[12px] text-light-primary tabular-nums">
                            +{ord.ptsEarned} pts
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-title text-[14px] font-semibold text-light-on-surface">
                      Pharmacist &amp; Staff Workspace
                    </p>
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      Manage articles, launch seasonal solds, and schedule events.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setView('backoffice');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 bg-light-primary text-light-on-primary rounded font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
                  >
                    Open Backoffice
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Editorial Hero Deal Banner */}
            <section
              aria-label="Seasonal promotion"
              className="relative rounded-lg overflow-hidden border border-light-outline-variant bg-light-primary min-h-[190px] md:min-h-[250px]"
            >
              <img
                src={HERO_BANNER_IMAGE}
                alt="Winter barrier skincare serums and botanicals"
                referrerPolicy="no-referrer"
                className="w-full h-48 md:h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-light-primary via-light-primary/75 to-light-primary/20 p-5 md:p-8 flex flex-col justify-end gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 bg-light-secondary text-light-on-secondary rounded-sm font-label text-[12px] font-semibold">
                    Winter Sold · -20%
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 bg-light-surface-container-lowest text-light-primary rounded-sm font-mono text-[12px] font-medium tabular-nums">
                    2x Leaf Pts
                  </span>
                </div>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                  <div>
                    <h1 className="font-headline text-[24px] md:text-[34px] leading-tight font-semibold text-light-on-primary text-balance max-w-xl">
                      Barrier repair essentials
                    </h1>
                    <p className="font-body text-[13px] md:text-[15px] text-light-on-primary/90 text-pretty max-w-xl mt-1">
                      Pharmacist-curated ceramides and thermal hydration through Dec 20.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('solds')}
                    className="self-start md:self-auto px-4 py-2 bg-light-surface-container-lowest text-light-primary rounded border border-light-outline-variant font-label text-[13px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
                  >
                    Shop winter sold
                  </button>
                </div>
              </div>
            </section>

            {/* Active Deals Banner Strip when on Deals tab */}
            {storefrontTab === 'deals' && activeDeals.length > 0 && (
              <section aria-label="Active campaigns" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeDeals.map((deal) => (
                  <article
                    key={deal.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-sm font-label text-[12px] font-semibold ${
                          deal.type === 'Seasonal Sold'
                            ? 'bg-light-secondary text-light-on-secondary'
                            : 'bg-light-secondary-container text-light-on-secondary-container'
                        }`}
                      >
                        {deal.type}
                      </span>
                      <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                        {deal.schedule}
                      </span>
                    </div>
                    <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                      {deal.title}
                    </h2>
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      {deal.description}
                    </p>
                  </article>
                ))}
              </section>
            )}

            {/* Category Filter Tabs & Search */}
            <section
              aria-label="Product categories"
              className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-light-outline-variant pb-1"
            >
              <div
                role="tablist"
                aria-label="Storefront categories"
                className="flex items-center gap-5 overflow-x-auto"
              >
                {(
                  [
                    { id: 'all', label: 'All items' },
                    { id: 'skincare', label: 'Skincare' },
                    { id: 'supplements', label: 'Supplements' },
                    { id: 'suncare', label: 'Suncare' },
                    { id: 'solds', label: 'Deals & Solds' },
                  ] as const
                ).map((tab) => {
                  const active = categoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategoryFilter(tab.id)}
                      className={`pb-2.5 border-b-2 font-label text-[13px] md:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'border-light-primary text-light-primary'
                          : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-64 pb-2 md:pb-1">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-2.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles or brand"
                  aria-label="Search articles or brand"
                  className="w-full pl-9 pr-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                />
              </div>
            </section>

            {/* Product Catalog Grid */}
            <section aria-label="Store catalog" className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-headline text-[20px] md:text-[24px] font-semibold text-light-on-surface">
                  Storefront catalog
                </h2>
                <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'article' : 'articles'}
                </span>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center flex flex-col items-center gap-3">
                  <SlidersHorizontal
                    className="w-6 h-6 text-light-on-surface-variant"
                    aria-hidden="true"
                  />
                  <p className="font-title text-[16px] font-semibold text-light-on-surface">
                    No matching articles found
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 items-stretch gap-3 md:gap-5">
                  {filteredProducts.map((product) => {
                    const justAdded = recentlyAddedId === product.id;
                    const outOfStock = product.stock <= 0;
                    return (
                      <article
                        key={product.id}
                        className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => openProductDetail(product.id)}
                            className="w-full text-left block group"
                          >
                            <div className="relative bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden">
                              <ApothecaryImage
                                src={product.image}
                                alt={product.name}
                                brand={product.brand}
                                category={product.category}
                                className="w-full h-36 md:h-52 object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                              />
                              {product.promoBadge && (
                                <span
                                  className={`absolute top-2 left-2 px-1.5 py-0.5 rounded-sm font-label text-[11px] md:text-[12px] font-semibold ${
                                    product.promoStyle === 'secondary-container'
                                      ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant'
                                      : 'bg-light-secondary text-light-on-secondary'
                                  }`}
                                >
                                  {product.promoBadge}
                                </span>
                              )}
                            </div>
                            <div className="p-3 md:p-4 flex flex-col gap-1.5">
                              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                                {product.brand}
                              </span>
                              <h3 className="font-title text-[14px] md:text-[15px] font-semibold text-light-on-surface leading-snug group-hover:text-light-primary transition-colors">
                                {product.name}
                              </h3>
                              <div className="flex items-baseline justify-between gap-1 pt-1">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="font-mono text-[14px] md:text-[15px] font-medium text-light-on-surface tabular-nums">
                                    €{product.price.toFixed(2)}
                                  </span>
                                  {product.oldPrice && (
                                    <span className="font-mono text-[12px] text-light-on-surface-variant line-through tabular-nums">
                                      €{product.oldPrice.toFixed(2)}
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums">
                                  +{product.pts} pts
                                </span>
                              </div>
                            </div>
                          </button>
                        </div>
                        <footer className="px-3 pb-3 md:px-4 md:pb-4">
                          <button
                            type="button"
                            disabled={outOfStock}
                            onClick={() => handleQuickAdd(product)}
                            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border font-label text-[12px] md:text-[13px] font-semibold transition-colors ${
                              outOfStock
                                ? 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant cursor-not-allowed'
                                : justAdded
                                ? 'bg-success text-on-success border-success'
                                : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
                            }`}
                          >
                            {justAdded && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                            <span>
                              {outOfStock ? 'Out of stock' : justAdded ? 'Added' : 'Add to bag'}
                            </span>
                          </button>
                        </footer>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* In-Store Event Spotlight */}
            {featuredEvent && (
              <section aria-label="Upcoming store event">
                <article className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 md:p-5 flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-light-tertiary-container text-light-on-tertiary-container rounded-sm font-label text-[12px] font-semibold">
                        {featuredEvent.badge}
                      </span>
                      <span className="font-mono text-[12px] text-light-primary tabular-nums">
                        +{featuredEvent.pts} Leaf Pts
                      </span>
                    </div>
                    <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                      {featuredEvent.title}
                    </h3>
                    <p className="font-body text-[12px] md:text-[13px] text-light-on-surface-variant">
                      {featuredEvent.dateTime} ·{' '}
                      {Math.max(0, featuredEvent.seatsTotal - featuredEvent.seatsBooked)} spots
                      left
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleEventReservation(featuredEvent.id)}
                    className={`shrink-0 px-3.5 py-2 rounded border font-label text-[12px] md:text-[13px] font-semibold transition-colors whitespace-nowrap ${
                      featuredEvent.reserved
                        ? 'bg-success-container text-on-success-container border-success/30'
                        : 'bg-light-surface-container-lowest text-light-primary border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {featuredEvent.reserved ? 'Reserved' : 'Reserve'}
                  </button>
                </article>
              </section>
            )}
          </>
        )}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-light-outline-variant bg-light-surface-container-lowest">
        <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between gap-4 text-[13px] text-light-on-surface-variant">
          <div className="flex items-center gap-2">
            <span className="font-headline font-semibold text-light-on-surface">
              Verdant Apothecary
            </span>
            <span aria-hidden="true">·</span>
            <span>Pharmacist-curated dermo-cosmetics &amp; supplements</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setView('backoffice');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-label font-semibold text-light-primary hover:underline"
            >
              Staff Backoffice
            </button>
            <button
              type="button"
              onClick={() => setStorefrontTab('loyalty')}
              className="font-label font-semibold text-light-on-surface-variant hover:text-light-on-surface"
            >
              Leaf Loyalty Program
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (4 tabs matching Stitch) */}
      <nav
        aria-label="Primary mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-2 grid grid-cols-4 gap-2"
      >
        <button
          type="button"
          onClick={handleNavCatalog}
          className={`flex flex-col items-center gap-0.5 ${
            storefrontTab === 'catalog'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <Store className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-semibold">Catalog</span>
        </button>
        <button
          type="button"
          onClick={handleNavDeals}
          className={`flex flex-col items-center gap-0.5 ${
            storefrontTab === 'deals'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <Tag className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-semibold">Deals</span>
        </button>
        <button
          type="button"
          onClick={() => setStorefrontTab('loyalty')}
          className={`flex flex-col items-center gap-0.5 ${
            storefrontTab === 'loyalty'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <Leaf className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-semibold">Loyalty</span>
        </button>
        <button
          type="button"
          onClick={() => setIsBagOpen(true)}
          className="flex flex-col items-center gap-0.5 text-light-on-surface-variant hover:text-light-on-surface"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {totalBagCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary font-mono text-[10px] leading-4 text-center tabular-nums">
                {totalBagCount}
              </span>
            )}
          </div>
          <span className="font-label text-[11px] font-semibold">Bag</span>
        </button>
      </nav>
    </div>
  );
};
