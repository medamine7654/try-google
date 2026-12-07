import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Leaf, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderRecord } from '../types/store';
import { ApothecaryImage } from './ApothecaryImage';

export const CheckoutView: React.FC = () => {
  const {
    bag,
    userPoints,
    redeemPoints,
    setRedeemPoints,
    bagSubtotal,
    bagEarnedPts,
    placeOrder,
    setView,
  } = useStore();

  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [address, setAddress] = useState('24 Rue Saint-Honoré, 75001 Paris');
  const [cardNumber, setCardNumber] = useState('•••• •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08 / 28');
  const [cardCvc, setCardCvc] = useState('842');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const canRedeem = userPoints >= 500;
  const shippingFee = fulfillment === 'delivery' ? 3.9 : 0;
  const discount = redeemPoints && canRedeem ? 5.0 : 0;
  const total = Math.max(0, bagSubtotal + shippingFee - discount);

  const displayItems = confirmedOrder ? confirmedOrder.items : bag;
  const displaySubtotal = confirmedOrder ? confirmedOrder.subtotal : bagSubtotal;
  const displayShipping = confirmedOrder ? confirmedOrder.shippingFee : shippingFee;
  const displayDiscount = confirmedOrder ? confirmedOrder.discount : discount;
  const displayTotal = confirmedOrder ? confirmedOrder.total : total;
  const displayPtsEarned = confirmedOrder ? confirmedOrder.ptsEarned : bagEarnedPts;

  const handlePay = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (bag.length === 0 || confirmedOrder) return;
    if (!cardNumber.trim() || !cardExpiry.trim() || !cardCvc.trim()) {
      setValidationError('Please complete your card number, expiry, and CVC.');
      return;
    }
    if (fulfillment === 'delivery' && !address.trim()) {
      setValidationError('Please enter a delivery street address.');
      return;
    }
    setValidationError(null);
    const record = placeOrder(fulfillment);
    setConfirmedOrder(record);
  };

  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col">
      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView('storefront')}
              aria-label="Back to storefront"
              className="inline-flex items-center justify-center w-9 h-9 bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <h1 className="font-title text-[16px] font-semibold text-light-on-surface">
              Checkout
            </h1>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-light-secondary-container text-light-on-secondary-container rounded-full border border-light-outline-variant">
            <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-mono text-[12px] font-medium tabular-nums">
              {userPoints.toLocaleString()} pts
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-8 pt-5 pb-28 md:pb-14">
        {bag.length === 0 && !confirmedOrder ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center flex flex-col items-center gap-3 max-w-lg mx-auto my-8">
            <h2 className="font-headline text-[22px] font-semibold text-light-on-surface">
              Your bag is empty
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              Add pharmacist-curated skincare or supplements before checking out.
            </p>
            <button
              type="button"
              onClick={() => setView('storefront')}
              className="mt-2 px-5 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors"
            >
              Return to storefront
            </button>
          </div>
        ) : (
          <form
            onSubmit={handlePay}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
          >
            {/* Left Column: Fulfillment & Payment */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {confirmedOrder && (
                <div className="p-4 bg-success-container text-on-success-container rounded border border-success/30 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-title text-[15px] font-semibold">
                        Order #{confirmedOrder.id} confirmed
                      </p>
                      <p className="font-body text-[13px]">
                        +{confirmedOrder.ptsEarned} Leaf Points added to your loyalty balance.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('storefront')}
                    className="px-3.5 py-2 bg-light-surface-container-lowest text-on-success-container rounded border border-success/30 font-label text-[12px] font-semibold whitespace-nowrap shrink-0 hover:bg-white"
                  >
                    Back to shop
                  </button>
                </div>
              )}

              {/* Delivery Method */}
              <section aria-label="Fulfillment method" className="flex flex-col gap-2.5">
                <h2 className="font-headline text-[20px] font-semibold text-light-on-surface">
                  Fulfillment
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={Boolean(confirmedOrder)}
                    aria-pressed={fulfillment === 'pickup'}
                    onClick={() => setFulfillment('pickup')}
                    className={`p-3.5 rounded bg-light-surface-container-lowest text-left flex flex-col gap-1 transition-colors ${
                      fulfillment === 'pickup'
                        ? 'border-2 border-light-primary'
                        : 'border border-light-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-title text-[14px] font-semibold ${
                          fulfillment === 'pickup'
                            ? 'text-light-primary'
                            : 'text-light-on-surface'
                        }`}
                      >
                        Store pickup
                      </span>
                      <span className="font-mono text-[12px] font-medium text-on-success-container bg-success-container px-1.5 py-0.5 rounded-sm">
                        Free
                      </span>
                    </div>
                    <span className="font-body text-[12px] text-light-on-surface-variant">
                      Ready in 2 hours
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(confirmedOrder)}
                    aria-pressed={fulfillment === 'delivery'}
                    onClick={() => setFulfillment('delivery')}
                    className={`p-3.5 rounded bg-light-surface-container-lowest text-left flex flex-col gap-1 transition-colors ${
                      fulfillment === 'delivery'
                        ? 'border-2 border-light-primary'
                        : 'border border-light-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-title text-[14px] font-semibold ${
                          fulfillment === 'delivery'
                            ? 'text-light-primary'
                            : 'text-light-on-surface'
                        }`}
                      >
                        Delivery
                      </span>
                      <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                        €3.90
                      </span>
                    </div>
                    <span className="font-body text-[12px] text-light-on-surface-variant">
                      Tomorrow by 6 PM
                    </span>
                  </button>
                </div>

                {fulfillment === 'delivery' && (
                  <div className="mt-1">
                    <label
                      htmlFor="delivery-address"
                      className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1"
                    >
                      Delivery address
                    </label>
                    <input
                      id="delivery-address"
                      type="text"
                      value={address}
                      disabled={Boolean(confirmedOrder)}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </div>
                )}
              </section>

              {/* Leaf Points Redemption */}
              <section aria-label="Loyalty points redemption">
                <label
                  className={`flex items-center justify-between gap-3 p-4 bg-light-surface-container-low border border-light-outline-variant rounded ${
                    canRedeem && !confirmedOrder
                      ? 'cursor-pointer'
                      : 'opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center shrink-0">
                      <Leaf className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-title text-[14px] font-semibold text-light-on-surface">
                        Redeem 500 Leaf Pts (-€5.00)
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant">
                        {canRedeem
                          ? `You still earn +${displayPtsEarned} pts on this order`
                          : `Available at 500 Leaf Pts (balance: ${userPoints} pts)`}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={confirmedOrder ? confirmedOrder.ptsRedeemed > 0 : redeemPoints && canRedeem}
                    disabled={!canRedeem || Boolean(confirmedOrder)}
                    onChange={(e) => setRedeemPoints(e.target.checked)}
                    className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary"
                  />
                </label>
              </section>

              {/* Payment Card */}
              <section
                aria-label="Payment details"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 md:p-5 flex flex-col gap-3.5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                    Payment
                  </h2>
                  <span className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    Encrypted
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="card-num"
                    className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1"
                  >
                    Card number
                  </label>
                  <input
                    id="card-num"
                    type="text"
                    value={cardNumber}
                    disabled={Boolean(confirmedOrder)}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="card-exp"
                      className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1"
                    >
                      Expiry
                    </label>
                    <input
                      id="card-exp"
                      type="text"
                      value={cardExpiry}
                      disabled={Boolean(confirmedOrder)}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="card-cvc"
                      className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1"
                    >
                      CVC
                    </label>
                    <input
                      id="card-cvc"
                      type="text"
                      value={cardCvc}
                      disabled={Boolean(confirmedOrder)}
                      onChange={(e) => setCardCvc(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[14px] focus:border-light-primary focus:outline-none"
                    />
                  </div>
                </div>

                {validationError && (
                  <p className="font-body text-[13px] text-light-error">{validationError}</p>
                )}
              </section>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-20">
              <section
                aria-label="Order summary"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 md:p-5 flex flex-col gap-4"
              >
                <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2.5">
                  <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                    Order summary
                  </h2>
                  <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                    {displayItems.reduce((sum, i) => sum + i.qty, 0)} items
                  </span>
                </div>

                <ul className="flex flex-col gap-3">
                  {displayItems.map((item) => (
                    <li
                      key={`${item.productId}-${item.sizeLabel}`}
                      className="flex items-center justify-between gap-3"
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
                            Qty {item.qty}
                            {item.promoBadge ? ` · ${item.promoBadge}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[14px] font-medium text-light-on-surface tabular-nums shrink-0">
                        €{(item.price * item.qty).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-1.5 text-[14px]">
                  <div className="flex items-center justify-between text-light-on-surface-variant">
                    <span>Subtotal</span>
                    <span className="font-mono text-[13px] tabular-nums">
                      €{displaySubtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-light-on-surface-variant">
                    <span>Fulfillment</span>
                    <span className="font-mono text-[13px] tabular-nums">
                      €{displayShipping.toFixed(2)}
                    </span>
                  </div>
                  {displayDiscount > 0 && (
                    <div className="flex items-center justify-between text-light-secondary">
                      <span>Leaf Points redeemed</span>
                      <span className="font-mono text-[13px] tabular-nums">
                        -€{displayDiscount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant font-title text-[16px] font-semibold text-light-on-surface">
                    <span>Total</span>
                    <span className="font-mono text-[16px] tabular-nums">
                      €{displayTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Desktop Pay Button */}
                <div className="hidden lg:flex flex-col gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={Boolean(confirmedOrder)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded border font-label text-[14px] font-semibold transition-colors ${
                      confirmedOrder
                        ? 'bg-light-primary text-light-on-primary border-light-primary opacity-70 cursor-default'
                        : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
                    }`}
                  >
                    {confirmedOrder ? 'Order placed' : `Pay €${displayTotal.toFixed(2)}`}
                  </button>
                  <p className="text-center font-mono text-[12px] text-light-primary tabular-nums">
                    Pharmacist-verified · +{displayPtsEarned} Leaf Pts
                  </p>
                </div>
              </section>
            </div>
          </form>
        )}
      </main>

      {/* Mobile Sticky Pay Footer */}
      {(bag.length > 0 || confirmedOrder) && (
        <footer className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Pharmacist-verified
            </p>
            <p className="font-mono text-[12px] font-medium text-light-primary tabular-nums">
              +{displayPtsEarned} Leaf Pts
            </p>
          </div>

          <button
            type="button"
            disabled={Boolean(confirmedOrder)}
            onClick={() => handlePay()}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border font-label text-[14px] font-semibold transition-colors ${
              confirmedOrder
                ? 'bg-light-primary text-light-on-primary border-light-primary opacity-70 cursor-default'
                : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
            }`}
          >
            {confirmedOrder ? 'Order placed' : `Pay €${displayTotal.toFixed(2)}`}
          </button>
        </footer>
      )}
    </div>
  );
};
