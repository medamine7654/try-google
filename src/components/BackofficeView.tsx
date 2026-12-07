import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Leaf,
  Package,
  Plus,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BackofficePanel,
  DealCampaign,
  Product,
  ProductCategory,
  StoreEvent,
} from '../types/store';
import { ApothecaryImage } from './ApothecaryImage';

type ModalMode =
  | { kind: 'closed' }
  | { kind: 'create-article' }
  | { kind: 'edit-article'; product: Product }
  | { kind: 'create-deal' }
  | { kind: 'edit-deal'; deal: DealCampaign }
  | { kind: 'create-event' }
  | { kind: 'edit-event'; event: StoreEvent };

export const BackofficeView: React.FC = () => {
  const {
    products,
    deals,
    events,
    orders,
    userPoints,
    activeArticleCount,
    activeDealCount,
    leafMembersCount,
    backofficePanel,
    setBackofficePanel,
    setView,
    createArticle,
    updateArticle,
    createDeal,
    updateDeal,
    createEvent,
    updateEvent,
    resetDemoData,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [modal, setModal] = useState<ModalMode>({ kind: 'closed' });

  // Form states for modal
  const [formTitle, setFormTitle] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Skincare');
  const [formPrice, setFormPrice] = useState('');
  const [formPts, setFormPts] = useState('15');
  const [formStock, setFormStock] = useState('25');
  const [formPromo, setFormPromo] = useState('');
  const [formSchedule, setFormSchedule] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formDealType, setFormDealType] = useState<'Seasonal Sold' | 'Bundle Deal'>('Seasonal Sold');
  const [formDealActive, setFormDealActive] = useState(true);
  const [formEventBadge, setFormEventBadge] = useState<'Store Event' | 'Workshop' | 'Consultation'>('Workshop');
  const [formSeatsTotal, setFormSeatsTotal] = useState('15');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const openCreateArticle = () => {
    setFormTitle('');
    setFormBrand('Bioderma');
    setFormCategory('Skincare');
    setFormPrice('14.90');
    setFormPts('15');
    setFormStock('30');
    setFormPromo('');
    setModal({ kind: 'create-article' });
  };

  const openEditArticle = (product: Product) => {
    setFormTitle(product.name);
    setFormBrand(product.brand);
    setFormCategory(product.category);
    setFormPrice(product.price.toFixed(2));
    setFormPts(String(product.pts));
    setFormStock(String(product.stock));
    setFormPromo(product.promoBadge ?? '');
    setModal({ kind: 'edit-article', product });
  };

  const openCreateDeal = () => {
    setFormTitle('');
    setFormDealType('Seasonal Sold');
    setFormPrice('-20%');
    setFormPts('20');
    setFormSchedule('Dec 20–31');
    setFormDesc('');
    setFormDealActive(true);
    setModal({ kind: 'create-deal' });
  };

  const openEditDeal = (deal: DealCampaign) => {
    setFormTitle(deal.title);
    setFormDealType(deal.type);
    setFormPrice(deal.discountLabel);
    setFormPts(String(deal.bonusPts));
    setFormSchedule(deal.schedule);
    setFormDesc(deal.description);
    setFormDealActive(deal.active);
    setModal({ kind: 'edit-deal', deal });
  };

  const openCreateEvent = () => {
    setFormTitle('');
    setFormEventBadge('Workshop');
    setFormSchedule('Sat, Dec 26 · 10:30 AM');
    setFormSeatsTotal('15');
    setFormPts('50');
    setModal({ kind: 'create-event' });
  };

  const openEditEvent = (evt: StoreEvent) => {
    setFormTitle(evt.title);
    setFormEventBadge(evt.badge);
    setFormSchedule(evt.dateTime);
    setFormSeatsTotal(String(evt.seatsTotal));
    setFormPts(String(evt.pts));
    setModal({ kind: 'edit-event', event: evt });
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modal.kind === 'create-article') {
      const priceVal = parseFloat(formPrice) || 14.9;
      const ptsVal = parseInt(formPts, 10) || 15;
      const stockVal = parseInt(formStock, 10) || 20;
      createArticle({
        name: formTitle,
        brand: formBrand,
        category: formCategory,
        price: priceVal,
        pts: ptsVal,
        stock: stockVal,
        isSold: Boolean(formPromo.trim()),
        promoBadge: formPromo.trim() || undefined,
      });
      setBackofficePanel('articles');
    } else if (modal.kind === 'edit-article') {
      const priceVal = parseFloat(formPrice) || modal.product.price;
      const ptsVal = parseInt(formPts, 10) || modal.product.pts;
      const stockVal = Math.max(0, parseInt(formStock, 10) || 0);
      const promo = formPromo.trim();
      updateArticle(modal.product.id, {
        name: formTitle.trim() || modal.product.name,
        fullName: formTitle.trim() || modal.product.fullName,
        brand: formBrand.trim() || modal.product.brand,
        category: formCategory,
        price: priceVal,
        pts: ptsVal,
        stock: stockVal,
        isSold: Boolean(promo),
        promoBadge: promo || undefined,
      });
    } else if (modal.kind === 'create-deal') {
      createDeal({
        title: formTitle,
        type: formDealType,
        discountLabel: formPrice,
        bonusPts: parseInt(formPts, 10) || 15,
        schedule: formSchedule,
        description: formDesc,
      });
      setBackofficePanel('deals');
    } else if (modal.kind === 'edit-deal') {
      updateDeal(modal.deal.id, {
        title: formTitle.trim() || modal.deal.title,
        type: formDealType,
        discountLabel: formPrice.trim() || modal.deal.discountLabel,
        bonusPts: parseInt(formPts, 10) || modal.deal.bonusPts,
        schedule: formSchedule.trim() || modal.deal.schedule,
        description: formDesc.trim() || modal.deal.description,
        active: formDealActive,
      });
    } else if (modal.kind === 'create-event') {
      createEvent({
        title: formTitle,
        badge: formEventBadge,
        dateTime: formSchedule,
        seatsTotal: Math.max(1, parseInt(formSeatsTotal, 10) || 15),
        pts: parseInt(formPts, 10) || 50,
      });
      setBackofficePanel('events');
    } else if (modal.kind === 'edit-event') {
      updateEvent(modal.event.id, {
        title: formTitle.trim() || modal.event.title,
        badge: formEventBadge,
        dateTime: formSchedule.trim() || modal.event.dateTime,
        seatsTotal: Math.max(modal.event.seatsBooked, parseInt(formSeatsTotal, 10) || 15),
        pts: parseInt(formPts, 10) || modal.event.pts,
      });
    }
    setModal({ kind: 'closed' });
  };

  const navItems: { id: BackofficePanel; label: string; icon: React.ReactNode }[] = [
    { id: 'articles', label: 'Articles', icon: <Package className="w-4 h-4" aria-hidden="true" /> },
    { id: 'deals', label: 'Deals & Solds', icon: <Tag className="w-4 h-4" aria-hidden="true" /> },
    { id: 'events', label: 'Events', icon: <Calendar className="w-4 h-4" aria-hidden="true" /> },
    { id: 'loyalty', label: 'Leaf Loyalty', icon: <Leaf className="w-4 h-4" aria-hidden="true" /> },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-light-surface">
      {/* Persistent Left Sidebar (Desktop) */}
      <aside className="hidden md:flex md:min-h-screen w-60 shrink-0 bg-light-surface-container-low border-r border-light-outline-variant flex-col justify-between p-4">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-headline text-[16px] font-semibold text-light-on-surface leading-none">
                Verdant
              </p>
              <p className="font-label text-[12px] font-semibold text-light-on-surface-variant mt-0.5">
                Store Backoffice
              </p>
            </div>
          </div>

          <nav aria-label="Backoffice navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = backofficePanel === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBackofficePanel(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded font-label text-[14px] font-semibold text-left transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <button
            type="button"
            onClick={() => {
              setView('storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-[13px] font-semibold hover:border-light-primary transition-colors"
          >
            <span>Open Storefront</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="border-t border-light-outline-variant pt-4 px-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center font-label text-[12px] font-semibold shrink-0">
              CL
            </div>
            <div className="min-w-0">
              <p className="font-title text-[14px] font-semibold text-light-on-surface truncate">
                Claire Laurent
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                Lead Pharmacist
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Backoffice Header Bar */}
      <div className="md:hidden bg-light-surface-container-low border-b border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center">
            <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="font-headline text-[16px] font-semibold text-light-on-surface">
            Verdant Backoffice
          </span>
        </div>
        <button
          type="button"
          onClick={() => setView('storefront')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-[12px] font-semibold"
        >
          <span>Storefront</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-4 md:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-[24px] md:text-[34px] leading-tight font-semibold text-light-on-surface">
              Store management
            </h1>
            <p className="font-body text-[14px] md:text-[15px] text-light-on-surface-variant mt-0.5">
              Publish articles, launch seasonal solds, and schedule in-store events.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={openCreateDeal}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-light-surface-container-lowest text-light-primary rounded border border-light-outline-variant font-label text-[13px] md:text-[14px] font-semibold hover:border-light-primary transition-colors whitespace-nowrap shrink-0"
            >
              <Tag className="w-4 h-4" aria-hidden="true" />
              <span>New deal / sold</span>
            </button>

            <button
              type="button"
              onClick={
                backofficePanel === 'events' ? openCreateEvent : openCreateArticle
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-[13px] md:text-[14px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {backofficePanel === 'events' ? 'Schedule event' : 'Create article'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full flex flex-col gap-7">
          {/* KPI Strip */}
          <section
            aria-label="Store metrics"
            className="grid grid-cols-2 lg:grid-cols-4 items-stretch gap-4 md:gap-6"
          >
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3">
              <header className="flex items-baseline justify-between gap-2">
                <h2 className="font-title text-[14px] font-semibold text-light-on-surface-variant">
                  Active articles
                </h2>
                <span className="font-mono text-[12px] font-medium bg-success-container text-on-success-container px-2 py-0.5 rounded-sm tabular-nums whitespace-nowrap">
                  +{products.length} featured
                </span>
              </header>
              <p className="font-headline text-[30px] md:text-[34px] leading-[40px] font-semibold text-light-on-surface tabular-nums">
                {activeArticleCount}
              </p>
            </article>

            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3">
              <header className="flex items-baseline justify-between gap-2">
                <h2 className="font-title text-[14px] font-semibold text-light-on-surface-variant">
                  Deals &amp; Solds
                </h2>
                <span className="font-mono text-[12px] font-medium bg-light-secondary-container text-light-on-secondary-container px-2 py-0.5 rounded-sm tabular-nums whitespace-nowrap">
                  Live
                </span>
              </header>
              <p className="font-headline text-[30px] md:text-[34px] leading-[40px] font-semibold text-light-on-surface tabular-nums">
                {activeDealCount}
              </p>
            </article>

            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3">
              <header className="flex items-baseline justify-between gap-2">
                <h2 className="font-title text-[14px] font-semibold text-light-on-surface-variant">
                  Store events
                </h2>
                <span className="font-mono text-[12px] font-medium bg-light-tertiary-container text-light-on-tertiary-container px-2 py-0.5 rounded-sm tabular-nums whitespace-nowrap">
                  This month
                </span>
              </header>
              <p className="font-headline text-[30px] md:text-[34px] leading-[40px] font-semibold text-light-on-surface tabular-nums">
                {events.length}
              </p>
            </article>

            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3">
              <header className="flex items-baseline justify-between gap-2">
                <h2 className="font-title text-[14px] font-semibold text-light-on-surface-variant">
                  Leaf Members
                </h2>
                <span className="font-mono text-[12px] font-medium bg-success-container text-on-success-container px-2 py-0.5 rounded-sm tabular-nums whitespace-nowrap">
                  +18%
                </span>
              </header>
              <p className="font-headline text-[30px] md:text-[34px] leading-[40px] font-semibold text-light-on-surface tabular-nums">
                {leafMembersCount.toLocaleString()}
              </p>
            </article>
          </section>

          {/* Tabbed Management Workspace */}
          <section aria-label="Catalog and campaign management" className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-outline-variant">
              <div
                role="tablist"
                aria-label="Management modules"
                className="flex items-center gap-6 md:gap-8 overflow-x-auto"
              >
                {(
                  [
                    { id: 'articles', label: 'Articles catalog' },
                    { id: 'deals', label: 'Deals & Solds' },
                    { id: 'events', label: 'Store events' },
                    { id: 'loyalty', label: 'Leaf Loyalty' },
                  ] as const
                ).map((tab) => {
                  const active = backofficePanel === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setBackofficePanel(tab.id)}
                      className={`pb-3 border-b-2 font-label text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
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

              {backofficePanel === 'articles' && (
                <div className="relative w-full sm:w-64 pb-2.5 sm:pb-2">
                  <Search
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-2.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter SKU or article"
                    aria-label="Filter SKU or article"
                    className="w-full pl-9 pr-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Panel 1: Articles Table */}
            {backofficePanel === 'articles' && (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                        Article
                      </th>
                      <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                        Category
                      </th>
                      <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                        Price
                      </th>
                      <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                        Leaf Pts
                      </th>
                      <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                        Stock
                      </th>
                      <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center font-body text-[14px] text-light-on-surface-variant"
                        >
                          No articles match "{searchQuery}".
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((prod) => (
                        <tr
                          key={prod.id}
                          className="hover:bg-light-surface-container-low transition-colors"
                        >
                          <td className="px-4 py-3 flex items-center gap-3 min-w-[240px]">
                            <ApothecaryImage
                              src={prod.image}
                              alt={prod.name}
                              brand={prod.brand}
                              category={prod.category}
                              className="w-10 h-10 rounded object-cover border border-light-outline-variant shrink-0"
                            />
                            <div>
                              <p className="font-title text-[14px] font-semibold text-light-on-surface">
                                {prod.name}
                              </p>
                              <p className="font-mono text-[12px] text-light-on-surface-variant">
                                {prod.sku} · {prod.brand}
                              </p>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-body text-[14px] text-light-on-surface-variant whitespace-nowrap">
                            {prod.category}
                          </td>
                          <td className="px-4 py-3 font-mono text-[14px] font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                            €{prod.price.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 font-mono text-[12px] font-medium text-light-primary tabular-nums whitespace-nowrap">
                            +{prod.pts} pts
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {prod.promoBadge ? (
                              <span className="inline-flex px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container rounded-sm font-label text-[12px] font-semibold">
                                {prod.promoBadge}
                              </span>
                            ) : prod.stock <= 0 ? (
                              <span className="inline-flex px-2 py-0.5 bg-light-error-container text-light-on-error-container rounded-sm font-label text-[12px] font-semibold">
                                Out of stock
                              </span>
                            ) : prod.stock <= 8 ? (
                              <span className="inline-flex px-2 py-0.5 bg-warning-container text-on-warning-container rounded-sm font-label text-[12px] font-semibold">
                                Low stock ({prod.stock})
                              </span>
                            ) : (
                              <span className="inline-flex px-2 py-0.5 bg-success-container text-on-success-container rounded-sm font-label text-[12px] font-semibold">
                                In stock ({prod.stock})
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditArticle(prod)}
                              className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-[12px] font-semibold text-light-primary hover:border-light-primary transition-colors"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Panel 2: Deals & Solds */}
            {backofficePanel === 'deals' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch gap-5">
                {deals.map((deal) => (
                  <article
                    key={deal.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-2">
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
                      <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                        {deal.title}
                      </h3>
                      <p className="font-body text-[13px] text-light-on-surface-variant">
                        {deal.description}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-light-outline-variant flex items-center justify-between">
                      <span
                        className={`font-mono text-[12px] font-medium tabular-nums ${
                          deal.active ? 'text-success' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {deal.active ? 'Active' : 'Paused'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditDeal(deal)}
                        className="font-label text-[12px] font-semibold text-light-primary hover:underline"
                      >
                        Manage
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Panel 3: Store Events */}
            {backofficePanel === 'events' && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch gap-5">
                  {events.map((evt) => (
                    <article
                      key={evt.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 bg-light-tertiary-container text-light-on-tertiary-container rounded-sm font-label text-[12px] font-semibold">
                            {evt.badge}
                          </span>
                          <span className="font-mono text-[12px] text-light-primary tabular-nums">
                            +{evt.pts} Leaf Pts
                          </span>
                        </div>
                        <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                          {evt.title}
                        </h3>
                        <p className="font-body text-[13px] text-light-on-surface-variant">
                          {evt.dateTime} · {evt.seatsBooked}/{evt.seatsTotal} seats booked
                        </p>
                      </div>
                      <div className="pt-2.5 border-t border-light-outline-variant flex items-center justify-between">
                        <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                          {evt.location}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditEvent(evt)}
                          className="font-label text-[12px] font-semibold text-light-primary hover:underline"
                        >
                          Edit event
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* Panel 4: Leaf Loyalty & Orders Ledger */}
            {backofficePanel === 'loyalty' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                    <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                      Leaf Points configuration
                    </h2>
                    <span className="font-mono text-[12px] text-success">Active</span>
                  </div>
                  <div className="flex flex-col gap-3 text-[14px]">
                    <div className="flex items-center justify-between py-2 border-b border-light-outline-variant">
                      <span className="text-light-on-surface-variant">Standard earn rate</span>
                      <span className="font-mono font-medium text-light-on-surface tabular-nums">
                        1 pt / €1.00
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-light-outline-variant">
                      <span className="text-light-on-surface-variant">Winter Sold multiplier</span>
                      <span className="font-mono font-medium text-light-primary tabular-nums">
                        2× Leaf Pts
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-light-outline-variant">
                      <span className="text-light-on-surface-variant">Voucher redemption</span>
                      <span className="font-mono font-medium text-light-on-surface tabular-nums">
                        500 pts = €5.00
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-light-on-surface-variant">Current storefront member</span>
                      <span className="font-mono font-medium text-light-secondary tabular-nums">
                        {userPoints.toLocaleString()} pts
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="mt-2 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:border-light-outline font-label text-[12px] font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset catalog &amp; demo data</span>
                  </button>
                </div>

                <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
                  <div className="px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
                    <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                      Recent storefront orders
                    </h2>
                    <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {orders.length} total
                    </span>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead className="border-b border-light-outline-variant">
                      <tr>
                        <th className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant">
                          Order
                        </th>
                        <th className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant">
                          Fulfillment
                        </th>
                        <th className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant">
                          Total
                        </th>
                        <th className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                          Leaf Pts
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {orders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-light-surface-container-low">
                          <td className="px-4 py-3">
                            <p className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                              #{ord.id}
                            </p>
                            <p className="font-body text-[12px] text-light-on-surface-variant">
                              {ord.createdAt}
                            </p>
                          </td>
                          <td className="px-4 py-3 font-body text-[13px] text-light-on-surface-variant">
                            {ord.fulfillment === 'pickup' ? 'Store pickup' : 'Delivery'}
                          </td>
                          <td className="px-4 py-3 font-mono text-[13px] text-light-on-surface tabular-nums">
                            €{ord.total.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 font-mono text-[12px] text-light-primary tabular-nums text-right">
                            +{ord.ptsEarned} pts
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Create / Edit Modal */}
      {modal.kind !== 'closed' && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setModal({ kind: 'closed' })}
        >
          <div
            className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-[20px] font-semibold text-light-on-surface">
                {modal.kind === 'create-article' && 'Create new article'}
                {modal.kind === 'edit-article' && 'Edit article'}
                {modal.kind === 'create-deal' && 'Create new deal / sold'}
                {modal.kind === 'edit-deal' && 'Manage deal / sold'}
                {modal.kind === 'create-event' && 'Schedule store event'}
                {modal.kind === 'edit-event' && 'Edit store event'}
              </h2>
              <button
                type="button"
                onClick={() => setModal({ kind: 'closed' })}
                aria-label="Close modal"
                className="w-8 h-8 inline-flex items-center justify-center rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="bo-item-title"
                  className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                >
                  Title / Name
                </label>
                <input
                  id="bo-item-title"
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={
                    modal.kind.includes('article')
                      ? 'e.g. Bioderma Sensibio H2O 500ml'
                      : modal.kind.includes('deal')
                      ? 'e.g. Winter Ceramide Bundle'
                      : 'e.g. Barrier Care Consultation'
                  }
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                />
              </div>

              {(modal.kind === 'create-article' || modal.kind === 'edit-article') && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bo-item-brand"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Brand
                      </label>
                      <input
                        id="bo-item-brand"
                        type="text"
                        required
                        value={formBrand}
                        onChange={(e) => setFormBrand(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bo-item-category"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Category
                      </label>
                      <select
                        id="bo-item-category"
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                      >
                        <option value="Skincare">Skincare</option>
                        <option value="Supplements">Supplements</option>
                        <option value="Suncare">Suncare</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="bo-item-price"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Price (€)
                      </label>
                      <input
                        id="bo-item-price"
                        type="number"
                        step="0.01"
                        required
                        value={formPrice}
                        onChange={(e) => setFormPrice(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bo-item-pts"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Leaf Points
                      </label>
                      <input
                        id="bo-item-pts"
                        type="number"
                        required
                        value={formPts}
                        onChange={(e) => setFormPts(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bo-item-stock"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Stock qty
                      </label>
                      <input
                        id="bo-item-stock"
                        type="number"
                        required
                        value={formStock}
                        onChange={(e) => setFormStock(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="bo-item-promo"
                      className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                    >
                      Promo tag (optional, e.g. -20% Sold)
                    </label>
                    <input
                      id="bo-item-promo"
                      type="text"
                      value={formPromo}
                      onChange={(e) => setFormPromo(e.target.value)}
                      placeholder="Leave empty for standard pricing"
                      className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                    />
                  </div>
                </>
              )}

              {(modal.kind === 'create-deal' || modal.kind === 'edit-deal') && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bo-deal-type"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Campaign type
                      </label>
                      <select
                        id="bo-deal-type"
                        value={formDealType}
                        onChange={(e) =>
                          setFormDealType(e.target.value as 'Seasonal Sold' | 'Bundle Deal')
                        }
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                      >
                        <option value="Seasonal Sold">Seasonal Sold</option>
                        <option value="Bundle Deal">Bundle Deal</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="bo-deal-schedule"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Schedule
                      </label>
                      <input
                        id="bo-deal-schedule"
                        type="text"
                        value={formSchedule}
                        onChange={(e) => setFormSchedule(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bo-deal-discount"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Discount (e.g. -25%)
                      </label>
                      <input
                        id="bo-deal-discount"
                        type="text"
                        required
                        value={formPrice}
                        onChange={(e) => setFormPrice(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bo-deal-pts"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Bonus Leaf Points
                      </label>
                      <input
                        id="bo-deal-pts"
                        type="number"
                        required
                        value={formPts}
                        onChange={(e) => setFormPts(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="bo-deal-desc"
                      className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                    >
                      Description
                    </label>
                    <input
                      id="bo-deal-desc"
                      type="text"
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="Applies to selected barrier repair articles"
                      className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  {modal.kind === 'edit-deal' && (
                    <label className="flex items-center gap-2 font-label text-[13px] font-semibold text-light-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formDealActive}
                        onChange={(e) => setFormDealActive(e.target.checked)}
                        className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                      />
                      <span>Campaign active on Storefront</span>
                    </label>
                  )}
                </>
              )}

              {(modal.kind === 'create-event' || modal.kind === 'edit-event') && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bo-evt-badge"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Event format
                      </label>
                      <select
                        id="bo-evt-badge"
                        value={formEventBadge}
                        onChange={(e) =>
                          setFormEventBadge(
                            e.target.value as 'Store Event' | 'Workshop' | 'Consultation'
                          )
                        }
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                      >
                        <option value="Store Event">Store Event</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Consultation">Consultation</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="bo-evt-dt"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Date &amp; time
                      </label>
                      <input
                        id="bo-evt-dt"
                        type="text"
                        required
                        value={formSchedule}
                        onChange={(e) => setFormSchedule(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bo-evt-seats"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Total seats
                      </label>
                      <input
                        id="bo-evt-seats"
                        type="number"
                        required
                        value={formSeatsTotal}
                        onChange={(e) => setFormSeatsTotal(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bo-evt-pts"
                        className="block font-label text-[12px] font-semibold text-light-on-surface mb-1"
                      >
                        Leaf Points reward
                      </label>
                      <input
                        id="bo-evt-pts"
                        type="number"
                        required
                        value={formPts}
                        onChange={(e) => setFormPts(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModal({ kind: 'closed' })}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary border border-light-primary font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors"
                >
                  {modal.kind.startsWith('edit') ? 'Save changes' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
