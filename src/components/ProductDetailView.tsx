import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
  Stethoscope,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ApothecaryImage } from './ApothecaryImage';

export const ProductDetailView: React.FC = () => {
  const {
    products,
    selectedProductId,
    setView,
    setIsBagOpen,
    totalBagCount,
    addToBag,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) ?? products[0];

  const [selectedSizeLabel, setSelectedSizeLabel] = useState(
    product.defaultSizeLabel || product.sizes[0]?.label || 'Standard'
  );
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedSizeLabel(product.defaultSizeLabel || product.sizes[0]?.label || 'Standard');
    setQty(1);
    setAddedFeedback(false);
  }, [product]);

  const activeSize =
    product.sizes.find((s) => s.label === selectedSizeLabel) ??
    product.sizes[0] ?? {
      label: product.defaultSizeLabel,
      price: product.price,
      oldPrice: product.oldPrice,
      pts: product.pts,
    };

  const lineTotal = activeSize.price * qty;
  const linePts = activeSize.pts * qty;
  const outOfStock = product.stock <= 0;

  const handleAddToBag = () => {
    if (outOfStock) return;
    addToBag(product, activeSize.label, qty);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 900);
  };

  const stockBadge =
    product.stock <= 0
      ? { label: 'Out of stock', cls: 'text-light-on-error-container bg-light-error-container' }
      : product.stock <= 8
      ? { label: `Low stock (${product.stock})`, cls: 'text-on-warning-container bg-warning-container' }
      : { label: 'In stock', cls: 'text-on-success-container bg-success-container' };

  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col">
      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView('storefront')}
              aria-label="Back to catalog"
              className="inline-flex items-center justify-center w-9 h-9 bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <p className="font-title text-[16px] font-semibold text-light-on-surface">
              Product details
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center justify-center w-9 h-9 bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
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
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-8 pt-5 pb-28 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
          {/* Product Media */}
          <section
            aria-label="Product photo"
            className="md:col-span-6 relative rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-low"
          >
            <ApothecaryImage
              src={product.image}
              alt={`${product.brand} ${product.name}`}
              brand={product.brand}
              category={product.category}
              className="w-full h-72 md:h-[440px] object-cover"
            />
            {(product.promoBadge || product.multiplierBadge) && (
              <div className="absolute top-3 left-3 flex items-center gap-2">
                {product.promoBadge && (
                  <span
                    role="status"
                    className={`inline-flex items-center px-2 py-0.5 rounded-sm font-label text-[12px] font-semibold ${
                      product.promoStyle === 'secondary-container'
                        ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant'
                        : 'bg-light-secondary text-light-on-secondary'
                    }`}
                  >
                    {product.promoBadge}
                  </span>
                )}
                {product.multiplierBadge && (
                  <span className="inline-flex items-center px-2 py-0.5 bg-light-surface-container-lowest text-light-primary rounded-sm border border-light-outline-variant font-mono text-[12px] font-medium tabular-nums">
                    {product.multiplierBadge}
                  </span>
                )}
              </div>
            )}
          </section>

          {/* Contiguous Purchase Module */}
          <div className="md:col-span-6 flex flex-col gap-6">
            {/* Title, Pricing & Leaf Points */}
            <section aria-label="Product overview" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-[12px] font-semibold text-light-secondary">
                  {product.brand}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-[12px] font-medium px-2 py-0.5 rounded-sm ${stockBadge.cls}`}
                >
                  {stockBadge.label}
                </span>
              </div>

              <h1 className="font-headline text-[24px] md:text-[30px] leading-[30px] md:leading-[36px] font-semibold text-light-on-surface text-balance">
                {product.fullName}
              </h1>

              <div className="flex items-baseline justify-between gap-4 pt-2 border-t border-light-outline-variant">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-on-surface tabular-nums">
                    €{activeSize.price.toFixed(2)}
                  </span>
                  {activeSize.oldPrice && (
                    <span className="font-mono text-[14px] text-light-on-surface-variant line-through tabular-nums">
                      €{activeSize.oldPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-light-secondary-container text-light-on-secondary-container rounded-full border border-light-outline-variant">
                  <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-mono text-[12px] font-medium tabular-nums">
                    +{linePts} Leaf Pts
                  </span>
                </div>
              </div>
            </section>

            {/* Format / Size Selector */}
            <section aria-label="Select size" className="flex flex-col gap-2">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Format / Size
              </span>
              <div className="grid grid-cols-2 gap-3">
                {product.sizes.map((size) => {
                  const selected = size.label === activeSize.label;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedSizeLabel(size.label)}
                      className={`px-3 py-2.5 rounded bg-light-surface-container-lowest flex items-center justify-between transition-colors ${
                        selected
                          ? 'border-2 border-light-primary text-light-primary'
                          : 'border border-light-outline-variant text-light-on-surface hover:border-light-primary/60'
                      }`}
                    >
                      <span className="font-title text-[14px] font-semibold">{size.label}</span>
                      <span
                        className={`font-mono text-[12px] font-medium tabular-nums ${
                          selected ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        €{size.price.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Desktop Purchase Bar (Hidden on mobile where sticky footer handles it) */}
            <div className="hidden md:flex items-center gap-3 pt-1">
              <div className="inline-flex items-center border border-light-outline-variant rounded bg-light-surface-container-lowest">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-9 text-center font-mono text-[14px] font-medium text-light-on-surface tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-11 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToBag}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 h-11 rounded border font-label text-[14px] font-semibold transition-colors ${
                  outOfStock
                    ? 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant cursor-not-allowed'
                    : addedFeedback
                    ? 'bg-success text-on-success border-success'
                    : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
                }`}
              >
                {addedFeedback && <Check className="w-4 h-4" aria-hidden="true" />}
                <span>
                  {outOfStock
                    ? 'Out of stock'
                    : addedFeedback
                    ? 'Added to bag'
                    : `Add to bag · €${lineTotal.toFixed(2)}`}
                </span>
              </button>
            </div>

            {/* Pharmacist Notes & Actives */}
            <section
              aria-label="Pharmacist guidance"
              className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <h2 className="font-title text-[14px] font-semibold text-light-on-surface">
                  Pharmacist note
                </h2>
              </div>
              <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant text-pretty">
                {product.pharmacistNote}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-light-outline-variant">
                {product.actives.map((act) => (
                  <div key={act.code}>
                    <p className="font-label text-[12px] font-semibold text-light-on-surface">
                      {act.code}
                    </p>
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      {act.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3 flex items-center gap-3">
        <div className="inline-flex items-center border border-light-outline-variant rounded bg-light-surface-container-lowest">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="w-9 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="w-8 text-center font-mono text-[14px] font-medium text-light-on-surface tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            aria-label="Increase quantity"
            className="w-9 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToBag}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border font-label text-[14px] font-semibold transition-colors ${
            outOfStock
              ? 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant cursor-not-allowed'
              : addedFeedback
              ? 'bg-success text-on-success border-success'
              : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
          }`}
        >
          {addedFeedback && <Check className="w-4 h-4" aria-hidden="true" />}
          <span>
            {outOfStock
              ? 'Out of stock'
              : addedFeedback
              ? 'Added to bag'
              : `Add to bag · €${lineTotal.toFixed(2)}`}
          </span>
        </button>
      </footer>
    </div>
  );
};
