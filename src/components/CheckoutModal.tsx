import React, { useState } from 'react';
import {
  Banknote,
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  Tag,
  X,
} from 'lucide-react';
import {
  CartItem,
  FREE_SHIPPING_THRESHOLD_EGP,
  GOVERNORATES,
  OrderRecord,
  formatEgp,
} from '../data/artworks';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

type PaymentMethodId = 'vodafone_cash' | 'instapay' | 'card' | 'cod' | 'installments';

const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  extraNote: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'vodafone_cash',
    title: 'فودافون كاش والمحافظ الإلكترونية',
    subtitle: 'فودافون كاش · أورنج كاش · اتصالات كاش · WE Pay',
    extraNote: 'تأكيد فوري بدون رسوم إضافية',
    icon: Smartphone,
  },
  {
    id: 'instapay',
    title: 'إنستا باي (InstaPay)',
    subtitle: 'تحويل بنكي فوري بالجنيه المصري',
    extraNote: 'مجاني ١٠٠٪ — تحويل لحظي آمن',
    icon: Building2,
  },
  {
    id: 'card',
    title: 'بطاقة بنكية أو بطاقة ميزة',
    subtitle: 'Meeza · Visa · Mastercard',
    extraNote: 'دفع إلكتروني مشفّر وآمن',
    icon: CreditCard,
  },
  {
    id: 'cod',
    title: 'الدفع نقداً عند الاستلام',
    subtitle: 'ادفع للمندوب عند استلام لوحاتك ومعاينتها',
    extraNote: 'رسوم تحصيل عند الاستلام: ٢٥ ج.م',
    icon: Banknote,
  },
  {
    id: 'installments',
    title: 'تقسيط بدون فوائد (فاليو / سهولة)',
    subtitle: 'قسّط مشترياتك على ٦ أو ١٢ شهراً بالجنيه المصري',
    extraNote: '٠٪ فوائد للطلبات فوق ١,٠٠٠ ج.م',
    icon: CalendarClock,
  },
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  onClose,
  onOrderConfirmed,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateId, setGovernorateId] = useState(GOVERNORATES[0].id);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('vodafone_cash');

  // Payment-specific fields
  const [walletPhone, setWalletPhone] = useState('');
  const [instapayHandle, setInstapayHandle] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installmentMonths, setInstallmentMonths] = useState<6 | 12>(6);

  // Promo code
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((s, i) => s + i.unitPriceEgp * i.quantity, 0);
  const discountEgp = appliedPromo === 'RIWAQ10' ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = subtotal - discountEgp;
  const gov = GOVERNORATES.find((g) => g.id === governorateId) ?? GOVERNORATES[0];
  const shippingEgp = discountedSubtotal >= FREE_SHIPPING_THRESHOLD_EGP ? 0 : gov.shippingEgp;
  const codFeeEgp = paymentMethod === 'cod' ? 25 : 0;
  const totalEgp = discountedSubtotal + shippingEgp + codFeeEgp;
  const monthlyInstallment = Math.ceil(totalEgp / installmentMonths);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'RIWAQ10' || code === 'رواق10') {
      setAppliedPromo('RIWAQ10');
      setPromoMessage('تم تطبيق خصم ١٠٪ بنجاح!');
    } else {
      setAppliedPromo(null);
      setPromoMessage('كود الخصم غير صحيح — جرّب RIWAQ10 لخصم ١٠٪');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 3) {
      setError('يرجى إدخال الاسم بالكامل.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setError('يرجى إدخال رقم موبايل مصري صحيح (١١ رقماً يبدأ بـ 010 أو 011 أو 012 أو 015).');
      return;
    }
    if (address.trim().length < 8) {
      setError('يرجى إدخال عنوان التوصيل بالتفصيل (الشارع، رقم العمارة، الدور).');
      return;
    }

    if (paymentMethod === 'vodafone_cash') {
      const cleanWallet = (walletPhone || cleanPhone).replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanWallet)) {
        setError('يرجى إدخال رقم محفظة إلكترونية مصري صحيح.');
        return;
      }
    }
    if (paymentMethod === 'instapay' && instapayHandle.trim().length < 3) {
      setError('يرجى إدخال عنوان الدفع اللحظي الخاص بك في إنستا باي (مثال: ahmed@instapay).');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setError('يرجى إدخال بيانات البطاقة البنكية أو بطاقة ميزة كاملة.');
        return;
      }
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const methodObj = PAYMENT_METHODS.find((m) => m.id === paymentMethod)!;
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const order: OrderRecord = {
        orderNumber: `RQ-${randomNum}`,
        createdAt: new Date().toLocaleDateString('ar-EG', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        customerName: customerName.trim(),
        phone: cleanPhone,
        governorate: gov.name,
        address: address.trim(),
        paymentMethodId: paymentMethod,
        paymentMethodLabel:
          paymentMethod === 'installments'
            ? `${methodObj.title} (${installmentMonths} أشهر × ${formatEgp(monthlyInstallment)})`
            : methodObj.title,
        items: [...items],
        subtotalEgp: subtotal,
        discountEgp,
        shippingEgp,
        codFeeEgp,
        totalEgp,
        deliveryEstimate: gov.deliveryDays,
      };
      setSubmitting(false);
      setConfirmedOrder(order);
      onOrderConfirmed(order);
    }, 650);
  };

  const handleCloseAll = () => {
    setConfirmedOrder(null);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2E120D]/60"
      onClick={handleCloseAll}
    >
      <div
        className="relative w-full max-w-[980px] max-h-[92vh] overflow-y-auto warm-scroll border border-[var(--ink-35)] shadow-2xl"
        style={{ backgroundColor: 'var(--page)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="إتمام الطلب والدفع"
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-[var(--ink-15)] bg-[var(--page)]">
          <div>
            <h2 className="font-ruqaa font-bold text-2xl sm:text-3xl text-[var(--ink)]">
              {confirmedOrder ? 'تم تأكيد طلبك بنجاح' : 'إتمام الطلب والدفع بالجنيه المصري'}
            </h2>
            {!confirmedOrder && (
              <p className="text-xs text-[var(--ink-60)] mt-0.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[var(--accent)]" />
                معاملة آمنة · شحن مؤمّن لجميع محافظات مصر
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleCloseAll}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--ink)]/10"
            aria-label="إغلاق نافذة الدفع"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Receipt View after Confirmation */}
        {confirmedOrder ? (
          <div className="p-6 sm:p-10 max-w-[680px] mx-auto">
            <div className="flex flex-col items-center text-center pb-6 border-b border-[var(--ink-15)]">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
                style={{ backgroundColor: 'var(--chip-on)', color: 'var(--ink)' }}
              >
                <CheckCircle2 className="w-8 h-8 text-[var(--accent)]" />
              </div>
              <p className="font-mono-meta text-xs text-[var(--ink-60)]">
                رقم الطلب #{confirmedOrder.orderNumber} · {confirmedOrder.createdAt}
              </p>
              <h3 className="mt-1 font-ruqaa font-bold text-3xl text-[var(--ink)]">
                شكراً لك يا {confirmedOrder.customerName}
              </h3>
              <p className="mt-2 text-sm text-[var(--ink-60)] leading-relaxed">
                طلبك الآن قيد التجهيز والطباعة الأرشيفية في ورشة رواق الحكايات. سنتواصل معك عبر
                الرقم <span className="font-mono-meta text-[var(--ink)]">{confirmedOrder.phone}</span>{' '}
                قبل التسليم ({confirmedOrder.deliveryEstimate}).
              </p>
            </div>

            <div className="py-5 space-y-3 text-sm border-b border-[var(--ink-15)]">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-60)]">عنوان التوصيل:</span>
                <span className="font-medium text-left">
                  {confirmedOrder.governorate} — {confirmedOrder.address}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--ink-60)]">طريقة الدفع:</span>
                <span className="font-medium text-left">{confirmedOrder.paymentMethodLabel}</span>
              </div>
              {confirmedOrder.paymentMethodId === 'vodafone_cash' && (
                <div className="p-3.5 text-xs bg-[var(--band)] border border-[var(--ink-15)] leading-relaxed">
                  <strong>تعليمات التحويل السريع (فودافون كاش):</strong> تم حجز لوحاتك بنجاح.
                  سيصلك رابط تأكيد المحفظة على رقمك أو يمكنك التحويل على رقم المتجر الموحد{' '}
                  <span className="font-mono-meta font-semibold">010-2845-9910</span> مع ذكر رقم
                  الطلب <span className="font-mono-meta font-semibold">#{confirmedOrder.orderNumber}</span>.
                </div>
              )}
              {confirmedOrder.paymentMethodId === 'instapay' && (
                <div className="p-3.5 text-xs bg-[var(--band)] border border-[var(--ink-15)] leading-relaxed">
                  <strong>تعليمات إنستا باي (InstaPay):</strong> تم إرسال طلب دفع لحظي إلى حسابك.
                  عنوان المتجر الرسمي:{' '}
                  <span className="font-mono-meta font-semibold">riwaq.gallery@instapay</span>.
                </div>
              )}
            </div>

            <div className="py-5 space-y-2 text-sm">
              {confirmedOrder.items.map((item) => (
                <div key={item.key} className="flex justify-between gap-3">
                  <span>
                    {item.title} × {item.quantity}{' '}
                    <span className="text-xs text-[var(--ink-60)]">({item.sizeCode})</span>
                  </span>
                  <span className="font-mono-meta tabular-nums">
                    {formatEgp(item.unitPriceEgp * item.quantity)}
                  </span>
                </div>
              ))}
              {confirmedOrder.discountEgp > 0 && (
                <div className="flex justify-between text-xs text-[var(--accent)]">
                  <span>خصم الكود الترويجي</span>
                  <span className="font-mono-meta">− {formatEgp(confirmedOrder.discountEgp)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-[var(--ink-60)]">
                <span>الشحن ({confirmedOrder.governorate})</span>
                <span className="font-mono-meta">
                  {confirmedOrder.shippingEgp === 0 ? 'مجاني' : formatEgp(confirmedOrder.shippingEgp)}
                </span>
              </div>
              {confirmedOrder.codFeeEgp > 0 && (
                <div className="flex justify-between text-xs text-[var(--ink-60)]">
                  <span>رسوم الدفع عند الاستلام</span>
                  <span className="font-mono-meta">{formatEgp(confirmedOrder.codFeeEgp)}</span>
                </div>
              )}
              <div className="pt-3 mt-2 border-t border-[var(--ink-35)] flex justify-between font-bold text-base">
                <span>الإجمالي النهائي</span>
                <span className="font-mono-meta text-lg tabular-nums">
                  {formatEgp(confirmedOrder.totalEgp)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleCloseAll}
                className="px-8 py-3 font-ruqaa text-xl"
                style={{ backgroundColor: 'var(--ink)', color: 'var(--wall)' }}
              >
                العودة إلى رواق الحكايات
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form + Summary */
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left/Main Form Column */}
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-7 border-b lg:border-b-0 lg:border-l border-[var(--ink-15)]">
              {/* Step 1: Delivery info */}
              <div>
                <h3 className="font-ruqaa font-bold text-2xl mb-4">١. بيانات التوصيل في مصر</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">الاسم بالكامل</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثال: أحمد محمود عبد الرحمن"
                      className="w-full px-3.5 py-2.5 text-sm bg-white/70 border border-[var(--ink-35)] focus:outline-none focus:border-[var(--ink)]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">رقم الموبايل (مصر)</label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full px-3.5 py-2.5 text-sm text-right font-mono-meta bg-white/70 border border-[var(--ink-35)] focus:outline-none focus:border-[var(--ink)]"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1.5">المحافظة</label>
                    <select
                      value={governorateId}
                      onChange={(e) => setGovernorateId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white/80 border border-[var(--ink-35)] focus:outline-none focus:border-[var(--ink)]"
                    >
                      {GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} — شحن {g.shippingEgp} ج.م ({g.deliveryDays})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1.5">العنوان التفصيلي</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="الحي، الشارع، رقم العمارة، الشقة، وعلامة مميزة"
                      className="w-full px-3.5 py-2.5 text-sm bg-white/70 border border-[var(--ink-35)] focus:outline-none focus:border-[var(--ink)]"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Egyptian Payment Methods */}
              <div>
                <h3 className="font-ruqaa font-bold text-2xl mb-4">٢. اختر وسيلة الدفع المحلية</h3>
                <div className="space-y-2.5">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    const active = paymentMethod === method.id;
                    return (
                      <div
                        key={method.id}
                        className="border transition-colors"
                        style={{
                          borderColor: active ? 'var(--ink)' : 'var(--ink-15)',
                          backgroundColor: active ? 'var(--band)' : 'rgba(255,255,255,0.4)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className="w-full p-3.5 flex items-center gap-3.5 text-right"
                        >
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: active ? 'var(--ink)' : 'var(--mat)',
                              color: active ? 'var(--wall)' : 'var(--ink)',
                            }}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-sm">{method.title}</span>
                              <span className="text-[11px] text-[var(--ink-60)]">
                                {method.extraNote}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--ink-60)] mt-0.5">{method.subtitle}</p>
                          </div>
                        </button>

                        {/* Conditional sub-form for selected payment method */}
                        {active && (
                          <div className="px-4 pb-4 pt-1 border-t border-[var(--ink-15)]">
                            {method.id === 'vodafone_cash' && (
                              <div className="mt-2">
                                <label className="block text-xs mb-1 text-[var(--ink-60)]">
                                  رقم المحفظة الإلكترونية (فودافون / أورنج / اتصالات / WE)
                                </label>
                                <input
                                  type="tel"
                                  dir="ltr"
                                  value={walletPhone}
                                  onChange={(e) => setWalletPhone(e.target.value)}
                                  placeholder={phone || '010xxxxxxxx'}
                                  className="w-full px-3 py-2 text-sm text-right font-mono-meta bg-white/80 border border-[var(--ink-35)]"
                                />
                              </div>
                            )}

                            {method.id === 'instapay' && (
                              <div className="mt-2">
                                <label className="block text-xs mb-1 text-[var(--ink-60)]">
                                  عنوان إنستا باي الخاص بك (IPA) لإرسال طلب الدفع اللحظي
                                </label>
                                <input
                                  type="text"
                                  dir="ltr"
                                  value={instapayHandle}
                                  onChange={(e) => setInstapayHandle(e.target.value)}
                                  placeholder="username@instapay"
                                  className="w-full px-3 py-2 text-sm text-right font-mono-meta bg-white/80 border border-[var(--ink-35)]"
                                />
                              </div>
                            )}

                            {method.id === 'card' && (
                              <div className="mt-2 grid grid-cols-2 gap-3">
                                <div className="col-span-2">
                                  <label className="block text-xs mb-1 text-[var(--ink-60)]">
                                    رقم البطاقة (ميزة / فيزا / ماستركارد)
                                  </label>
                                  <input
                                    type="text"
                                    dir="ltr"
                                    maxLength={19}
                                    value={cardNumber}
                                    onChange={(e) =>
                                      setCardNumber(
                                        e.target.value
                                          .replace(/\D/g, '')
                                          .replace(/(.{4})/g, '$1 ')
                                          .trim()
                                      )
                                    }
                                    placeholder="5078 0300 1234 5678"
                                    className="w-full px-3 py-2 text-sm text-right font-mono-meta bg-white/80 border border-[var(--ink-35)]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs mb-1 text-[var(--ink-60)]">
                                    تاريخ الانتهاء
                                  </label>
                                  <input
                                    type="text"
                                    dir="ltr"
                                    maxLength={5}
                                    value={cardExpiry}
                                    onChange={(e) => setCardExpiry(e.target.value)}
                                    placeholder="08/28"
                                    className="w-full px-3 py-2 text-sm text-right font-mono-meta bg-white/80 border border-[var(--ink-35)]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs mb-1 text-[var(--ink-60)]">
                                    رمز الأمان CVV
                                  </label>
                                  <input
                                    type="password"
                                    dir="ltr"
                                    maxLength={4}
                                    value={cardCvv}
                                    onChange={(e) => setCardCvv(e.target.value)}
                                    placeholder="123"
                                    className="w-full px-3 py-2 text-sm text-right font-mono-meta bg-white/80 border border-[var(--ink-35)]"
                                  />
                                </div>
                              </div>
                            )}

                            {method.id === 'cod' && (
                              <p className="mt-2 text-xs text-[var(--ink-60)] leading-relaxed">
                                يمكنك فتح الطرد ومعاينة جودة الطباعة والإطار أمام المندوب قبل دفع
                                المبلغ نقداً. تُضاف رسوم تحصيل بسيطة قدرها ٢٥ ج.م.
                              </p>
                            )}

                            {method.id === 'installments' && (
                              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => setInstallmentMonths(6)}
                                  className="px-3 py-1.5 text-xs border transition-colors"
                                  style={{
                                    backgroundColor:
                                      installmentMonths === 6 ? 'var(--chip-on)' : 'white',
                                    borderColor: 'var(--ink-35)',
                                  }}
                                >
                                  ٦ أشهر × {formatEgp(Math.ceil(totalEgp / 6))} / شهرياً
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setInstallmentMonths(12)}
                                  className="px-3 py-1.5 text-xs border transition-colors"
                                  style={{
                                    backgroundColor:
                                      installmentMonths === 12 ? 'var(--chip-on)' : 'white',
                                    borderColor: 'var(--ink-35)',
                                  }}
                                >
                                  ١٢ شهراً × {formatEgp(Math.ceil(totalEgp / 12))} / شهرياً
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="p-3.5 text-xs sm:text-sm bg-[#C9392A]/10 border border-[var(--accent)] text-[var(--accent)]">
                  {error}
                </div>
              )}
            </div>

            {/* Right Summary Column */}
            <div
              className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between"
              style={{ backgroundColor: 'var(--band)' }}
            >
              <div>
                <h3 className="font-ruqaa font-bold text-2xl mb-4">ملخص الطلب</h3>

                <div className="space-y-3 max-h-[240px] overflow-y-auto warm-scroll pl-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--ink-15)] text-xs sm:text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--ink)]">{item.title}</p>
                        <p className="text-[11px] text-[var(--ink-60)] mt-0.5">
                          {item.sizeCode} · {item.frameLabel} · الكمية: {item.quantity}
                        </p>
                      </div>
                      <span className="font-mono-meta font-semibold tabular-nums shrink-0">
                        {formatEgp(item.unitPriceEgp * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Promo code input */}
                <div className="mt-5">
                  <label className="text-xs font-medium flex items-center gap-1.5 mb-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    <span>كود خصم (جرّب RIWAQ10 لخصم ١٠٪)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="RIWAQ10"
                      className="flex-1 px-3 py-2 text-xs font-mono-meta bg-white/80 border border-[var(--ink-35)]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-4 py-2 text-xs font-medium border border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--wall)] transition-colors"
                    >
                      تطبيق
                    </button>
                  </div>
                  {promoMessage && (
                    <p
                      className={`mt-1.5 text-xs ${
                        appliedPromo ? 'text-[#2E6F40] font-medium' : 'text-[var(--accent)]'
                      }`}
                    >
                      {promoMessage}
                    </p>
                  )}
                </div>

                {/* Totals breakdown */}
                <div className="mt-6 pt-4 border-t border-[var(--ink-35)] space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-60)]">المجموع الفرعي</span>
                    <span className="font-mono-meta tabular-nums">{formatEgp(subtotal)}</span>
                  </div>
                  {discountEgp > 0 && (
                    <div className="flex justify-between text-[#2E6F40] font-medium">
                      <span>خصم كود RIWAQ10 (١٠٪)</span>
                      <span className="font-mono-meta tabular-nums">− {formatEgp(discountEgp)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-60)]">الشحن ({gov.name})</span>
                    <span className="font-mono-meta tabular-nums">
                      {shippingEgp === 0 ? 'مجاني' : formatEgp(shippingEgp)}
                    </span>
                  </div>
                  {codFeeEgp > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[var(--ink-60)]">رسوم الدفع عند الاستلام</span>
                      <span className="font-mono-meta tabular-nums">{formatEgp(codFeeEgp)}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-[var(--ink-35)] flex justify-between items-baseline font-bold text-base">
                    <span>الإجمالي المستحق</span>
                    <span className="font-mono-meta text-2xl tabular-nums text-[var(--ink)]">
                      {formatEgp(totalEgp)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 w-full h-[54px] font-ruqaa text-2xl tracking-wide transition-colors disabled:opacity-60 hover:bg-[var(--add-hover)]"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                {submitting ? 'جاري تأكيد طلبك…' : `تأكيد الطلب — ${formatEgp(totalEgp)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
