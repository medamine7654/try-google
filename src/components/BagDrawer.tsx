import React from 'react';
import { Leaf, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ApothecaryImage } from './ApothecaryImage';

export const BagDrawer: React.FC = () => {
  const {
    isBagOpen,
    setIsBagOpen,
    bag,
    userPoints,
    redeemPoints,
    setRedeemPoints,
    bagSubtotal,
    bagEarnedPts,
    updateBagQty,
    removeFromBag,
    setView,
  } = useStore();

  if (!isBagOpen) return null;

  const canRedeem = userPoints >= 500;
  const discount = redeemPoints && canRedeem ? 5.0 : 0;
  const total = Math.max(0, bagSubtotal - discount);

  const handleCheckout = () => {
    setIsBagOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/50 backdrop-blur-[1px] flex items-end md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={() => setIsBagOpen(false)}
    >
      <div
        className="w-full max-w-md mx-auto md:mx-0 md:h-full bg-light-surface-container-lowest border-t md:border-t-0 md:border-l border-light-outline-variant rounded-t-lg md:rounded-none p-5 md:p-6 flex flex-col gap-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-light-primary" aria-hidden="true" />
            <h2
              id="bag-drawer-title"
              className="font-headline text-[20px] leading-[26px] font-semibold text-light-on-surface"
            >
              Your bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {bag.length === 0 ? (
          <div className="flex-1 py-10 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-light-surface-container-low border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                Your apothecary bag is empty
              </p>
              <p className="font-body text-[14px] text-light-on-surface-variant mt-1">
                Explore pharmacist-curated barrier care and seasonal solds.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsBagOpen(false);
                setView('storefront');
              }}
              className="mt-2 px-4 py-2 bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors"
            >
              Browse catalog
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 flex flex-col gap-3 max-h-64 md:max-h-none overflow-y-auto pr-1">
              {bag.map((item) => (
                <li
                  key={`${item.productId}-${item.sizeLabel}`}
                  className="flex items-center justify-between gap-3 py-2 border-b border-light-outline-variant last:border-b-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ApothecaryImage
                      src={item.image}
                      alt={item.name}
                      brand={item.brand}
                      className="w-12 h-12 rounded object-cover border border-light-outline-variant shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-[14px] font-semibold text-light-on-surface truncate">
                        {item.name}
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant">
                        {item.sizeLabel} · +{item.pts * item.qty} pts
                      </p>
                      <div className="mt-1.5 inline-flex items-center border border-light-outline-variant rounded bg-light-surface-container-low">
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.productId, item.sizeLabel, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center font-mono text-[12px] font-medium tabular-nums text-light-on-surface">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.productId, item.sizeLabel, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="font-mono text-[14px] font-medium text-light-on-surface tabular-nums">
                      €{(item.price * item.qty).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromBag(item.productId, item.sizeLabel)}
                      aria-label={`Remove ${item.name}`}
                      className="text-light-on-surface-variant hover:text-light-error transition-colors p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-4 pt-2">
              <label
                className={`flex items-center justify-between gap-3 p-3 bg-light-surface-container-low border border-light-outline-variant rounded ${
                  canRedeem ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Leaf className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-title text-[14px] font-semibold text-light-on-surface">
                      Redeem 500 Leaf Pts
                    </p>
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      {canRedeem
                        ? 'Save €5.00 on this order'
                        : `Need ${500 - userPoints} more pts to redeem`}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={redeemPoints && canRedeem}
                  disabled={!canRedeem}
                  onChange={(e) => setRedeemPoints(e.target.checked)}
                  className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
              </label>

              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant gap-4">
                <div>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    Total ·{' '}
                    <span className="font-mono text-light-primary tabular-nums">
                      +{bagEarnedPts} pts
                    </span>
                  </p>
                  <p className="font-mono text-[18px] leading-[24px] font-semibold text-light-on-surface tabular-nums">
                    €{total.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="px-5 py-2.5 bg-light-primary text-light-on-primary rounded border border-light-primary font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
                >
                  Proceed to checkout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
