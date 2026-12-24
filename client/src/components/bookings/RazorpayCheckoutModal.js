import React, { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  MdAccountBalance,
  MdAccountBalanceWallet,
  MdCheckCircle,
  MdClose,
  MdCreditCard,
  MdLock,
  MdQrCode2,
  MdTimer,
  MdVerified,
  MdVerifiedUser,
} from "react-icons/md";

/* Real Payment Logos Cropped from Official Sheet */
const LogoImg = ({ src, alt, className = "h-5 w-5 object-contain shrink-0" }) => (
  <img src={src} alt={alt} className={className} />
);

const GPayIcon = () => <LogoImg src="/payment-logos/gpay.png" alt="GPay" />;
const PhonePeIcon = () => <LogoImg src="/payment-logos/phonepe.png" alt="PhonePe" />;
const PaytmIcon = () => (
  <LogoImg src="/payment-logos/paytm.png" alt="Paytm" className="h-4 w-auto object-contain shrink-0" />
);
const BhimIcon = () => <LogoImg src="/payment-logos/bhim.png" alt="BHIM" />;

const UPI_APPS = [
  { name: "Google Pay", short: "GPay", Icon: GPayIcon },
  { name: "PhonePe", short: "PhonePe", Icon: PhonePeIcon },
  { name: "Paytm", short: "Paytm", Icon: PaytmIcon },
  { name: "BHIM UPI", short: "BHIM", Icon: BhimIcon },
];

const PAYMENT_TABS = [
  { id: "UPI", label: "UPI / QR", icon: MdQrCode2, sub: "GPay, PhonePe, Paytm" },
  { id: "CARD", label: "Card", icon: MdCreditCard, sub: "Visa, Mastercard, RuPay" },
  { id: "NETBANKING", label: "Netbanking", icon: MdAccountBalance, sub: "All Indian Banks" },
  { id: "WALLET", label: "Wallet", icon: MdAccountBalanceWallet, sub: "Paytm, Amazon Pay" },
];

const BANKS = [
  { name: "HDFC Bank", logo: "/payment-logos/hdfc.png" },
  { name: "SBI", logo: "/payment-logos/sbi.png" },
  { name: "ICICI Bank", logo: "/payment-logos/icici.png" },
  { name: "Axis Bank", logo: "/payment-logos/axis.png" },
  { name: "Kotak Mahindra Bank", logo: "/payment-logos/kotak.png" },
];

const WALLETS = [
  { name: "Paytm Wallet", Icon: PaytmIcon },
  { name: "PhonePe Wallet", Icon: PhonePeIcon },
  { name: "Amazon Pay", Icon: () => <LogoImg src="/payment-logos/amazonpay.png" alt="Amazon Pay" /> },
];

const RazorpayCheckoutModal = ({
  isOpen,
  amount = 0,
  title = "Book It Booking",
  subtitle = "Bengaluru Civic & Theatre Portal",
  customerName = "Guest",
  customerPhone = "9845123456",
  customerEmail = "citizen@bookit.in",
  onClose,
  onSuccess,
}) => {
  const [method, setMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("vinay@okaxis");
  const [upiApp, setUpiApp] = useState("Google Pay");
  const [cardNumber, setCardNumber] = useState("4532 8910 2241 7788");
  const [cardExpiry, setCardExpiry] = useState("09/29");
  const [cardCvv, setCardCvv] = useState("418");
  const [cardHolder, setCardHolder] = useState(customerName || "Card Holder");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [selectedWallet, setSelectedWallet] = useState("Paytm Wallet");
  const [stage, setStage] = useState("select"); // select | processing | success
  const [txId, setTxId] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(599);

  const orderId = useMemo(
    () => `order_${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, amount]
  );

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(599);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  // Merchant UPI QR pointing to Vinay Kadaganchi's Paytm UPI (6363374357@ptaxis)
  const upiQrString = `upi://pay?pa=6363374357@ptaxis&pn=Vinay%20Kadaganchi&am=${Number(
    amount || 0
  ).toFixed(2)}&cu=INR&tn=${encodeURIComponent(orderId)}`;

  const handlePayNow = (e) => {
    if (e) e.preventDefault();
    if (stage !== "select") return;
    setStage("processing");

    const generatedPayId = `pay_${Math.random().toString(36).slice(2, 11).toUpperCase()}`;
    setTxId(generatedPayId);

    setTimeout(() => {
      setStage("success");
      setTimeout(() => {
        onSuccess?.({
          paymentId: generatedPayId,
          orderId,
          paymentMethod:
            method === "UPI"
              ? `UPI (${upiApp})`
              : method === "CARD"
              ? `Card •••• ${cardNumber.slice(-4)}`
              : method === "NETBANKING"
              ? `Netbanking (${selectedBank})`
              : selectedWallet,
          amount,
          paidAt: new Date().toISOString(),
        });
        setStage("select");
      }, 900);
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-4">
      <div className="animate-apple-pop grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl border border-white/20 bg-white text-slate-900 shadow-2xl md:grid-cols-12">
        {/* LEFT COLUMN: Razorpay Navy Merchant & Order Summary */}
        <div className="flex flex-col justify-between bg-gradient-to-b from-[#072654] via-[#0B3B82] to-[#0A2540] p-5 text-white md:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 p-1.5 ring-1 ring-white/25">
                  <img
                    src="/bookit-logo.png"
                    alt="Book It"
                    className="h-6 w-auto object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-display text-sm font-extrabold">Book It</span>
                    <MdVerified className="h-4 w-4 text-sky-400" />
                  </div>
                  <p className="text-[10px] text-blue-200">Razorpay Trusted Business</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (stage === "select") onClose?.();
                }}
                className="rounded-lg p-1 text-blue-200 hover:bg-white/15 hover:text-white md:hidden"
                aria-label="Close"
              >
                <MdClose className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-blue-200">
                Payable Amount
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-white">
                ₹{Number(amount || 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-2 text-xs font-semibold text-blue-100">{title}</p>
              <p className="mt-0.5 text-[11px] text-blue-200/80">{subtitle}</p>
              <p className="mt-2 font-mono-code text-[10px] text-blue-300">{orderId}</p>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-black/20 p-3 text-xs">
              <div className="flex items-center justify-between text-blue-100">
                <span>Customer</span>
                <span className="font-bold text-white">{customerName}</span>
              </div>
              <div className="flex items-center justify-between text-blue-100">
                <span>Contact</span>
                <span className="font-mono-code text-[11px] text-white">{customerPhone}</span>
              </div>
              <div className="flex items-center justify-between text-blue-100">
                <span>Session Expires</span>
                <span className="inline-flex items-center gap-1 font-mono-code text-[11px] font-bold text-amber-300">
                  <MdTimer className="h-3.5 w-3.5" /> {mins}:{secs}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 hidden items-center justify-between border-t border-white/15 pt-3 text-[10px] text-blue-200 md:flex">
            <span className="inline-flex items-center gap-1">
              <MdVerifiedUser className="h-3.5 w-3.5 text-emerald-400" /> 256-bit SSL Secured
            </span>
            <span className="font-mono-code font-bold text-white">RAZORPAY UPI</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Clean White Authentic Razorpay Payment Sheet */}
        <div className="flex flex-col justify-between bg-[#F8FAFC] p-5 md:col-span-7">
          <div className="hidden items-center justify-between border-b border-slate-200 pb-3 md:flex">
            <div>
              <h4 className="font-display text-sm font-extrabold text-slate-900">
                Cards, UPI &amp; More
              </h4>
              <p className="text-[11px] text-slate-500">{customerEmail}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (stage === "select") onClose?.();
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-800"
              aria-label="Close payment"
            >
              <MdClose className="h-5 w-5" />
            </button>
          </div>

          {stage === "processing" && (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-[#1D4ED8]" />
              <h4 className="mt-4 font-display text-base font-extrabold text-slate-900">
                Authorizing Payment...
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Connecting securely to {method === "UPI" ? upiApp : method} for ₹
                {Number(amount || 0).toLocaleString("en-IN")}
              </p>
            </div>
          )}

          {stage === "success" && (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <MdCheckCircle className="h-10 w-10" />
              </div>
              <h4 className="mt-4 font-display text-lg font-extrabold text-emerald-700">
                Payment Successful!
              </h4>
              <p className="mt-1 font-mono-code text-xs font-bold text-slate-700">
                Payment ID: {txId}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">Issuing your verified Book It pass...</p>
            </div>
          )}

          {stage === "select" && (
            <form onSubmit={handlePayNow} className="mt-3 flex flex-1 flex-col justify-between space-y-4">
              {/* Method Switcher */}
              <div className="grid grid-cols-4 gap-1.5">
                {PAYMENT_TABS.map((t) => {
                  const Icon = t.icon;
                  const active = method === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setMethod(t.id)}
                      className={`flex flex-col items-center rounded-xl border p-2 text-center transition ${
                        active
                          ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] shadow-sm"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="mt-1 text-[11px] font-bold">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Method Body */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                {method === "UPI" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                    {/* Real UPI App Buttons + UPI ID */}
                    <div className="space-y-3 sm:col-span-6">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          Recommended UPI Apps
                        </p>
                        <div className="mt-1.5 grid grid-cols-2 gap-2">
                          {UPI_APPS.map(({ name, short, Icon }) => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => setUpiApp(name)}
                              className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition ${
                                upiApp === name
                                  ? "border-[#1D4ED8] bg-blue-50 text-slate-900 ring-1 ring-[#1D4ED8]"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {short !== "Paytm" && <Icon />}
                              {short === "Paytm" ? <PaytmIcon /> : <span className="whitespace-nowrap">{short}</span>}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          Or Pay via UPI ID / Number
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okaxis"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Vinay Kadaganchi Authentic Paytm UPI QR Card */}
                    <div className="flex flex-col items-center sm:col-span-6">
                      <div className="w-full max-w-[205px] overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-b from-[#00BAF2] via-[#00BAF2] to-[#002970] p-2.5 shadow-md">
                        <div className="flex flex-col items-center rounded-xl bg-white px-3 py-2.5">
                          <div className="mb-1.5 flex items-center gap-1 text-[11px] font-extrabold">
                            <span className="text-[#002970]">Pay</span>
                            <span className="-ml-1 text-[#00BAF2]">tm</span>
                            <span className="text-rose-500">♥</span>
                            <span className="italic text-slate-900">UPI</span>
                          </div>
                          <QRCodeSVG
                            value={upiQrString}
                            size={112}
                            bgColor="#FFFFFF"
                            fgColor="#0F172A"
                            level="M"
                          />
                          <p className="mt-1.5 text-[11px] font-extrabold text-slate-900">
                            Vinay Kadaganchi
                          </p>
                          <p className="font-mono-code text-[9px] font-bold text-slate-600">
                            6363374357@ptaxis
                          </p>
                        </div>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 text-[9px] font-bold text-slate-500">
                        <span>Scan with any UPI</span>
                        <PaytmIcon />
                        <PhonePeIcon />
                        <GPayIcon />
                        <BhimIcon />
                      </div>
                    </div>
                  </div>
                )}

                {method === "CARD" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        Enter Card Details
                      </span>
                      <div className="flex items-center gap-2">
                        <img src="/payment-logos/visa.png" alt="VISA" className="h-3.5 w-auto object-contain" />
                        <img src="/payment-logos/mastercard.png" alt="Mastercard" className="h-4 w-auto object-contain" />
                        <img src="/payment-logos/rupay.png" alt="RuPay" className="h-3.5 w-auto object-contain" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono-code text-xs font-bold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500">
                          Expiry (MM/YY)
                        </label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono-code text-xs font-bold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500">
                          CVV
                        </label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono-code text-xs font-bold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {method === "NETBANKING" && (
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Select Your Bank
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {BANKS.map((bank) => (
                        <button
                          key={bank.name}
                          type="button"
                          onClick={() => setSelectedBank(bank.name)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                            selectedBank === bank.name
                              ? "border-[#1D4ED8] bg-blue-50 text-slate-900 ring-1 ring-[#1D4ED8]"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <img src={bank.logo} alt={bank.name} className="h-5 w-5 shrink-0 object-contain" />
                          <span className="whitespace-nowrap">{bank.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {method === "WALLET" && (
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Choose Wallet
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {WALLETS.map(({ name, Icon }) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setSelectedWallet(name)}
                          className={`flex flex-1 min-w-[130px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                            selectedWallet === name
                              ? "border-[#1D4ED8] bg-blue-50 text-slate-900 ring-1 ring-[#1D4ED8]"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <Icon />
                          <span className="whitespace-nowrap">{name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0B3B82] py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:from-[#2563EB] hover:to-[#1D4ED8]"
                >
                  <MdLock className="h-4 w-4" />
                  {method === "UPI"
                    ? `Pay ₹${Number(amount || 0).toLocaleString("en-IN")} via ${upiApp}`
                    : `Pay ₹${Number(amount || 0).toLocaleString("en-IN")} Now`}
                </button>
                <p className="mt-2 text-center text-[10px] font-semibold text-slate-500">
                  Scan QR above with GPay / PhonePe / Paytm to pay{" "}
                  <strong className="text-slate-700">6363374357@ptaxis</strong>, or click Pay to
                  confirm instantly.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RazorpayCheckoutModal;
