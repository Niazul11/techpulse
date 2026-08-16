import React from 'react';

// 1. bKash Official Origami Bird & Typography Logo
export const BkashLogo: React.FC<{ className?: string; showText?: boolean }> = ({ 
  className = "h-4",
  showText = true 
}) => (
  <svg
    viewBox={showText ? "0 0 160 48" : "0 0 48 48"}
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="bKash"
  >
    {/* Origami Bird Symbol */}
    <path d="M30.5 5.5L14.2 24.8L28.8 39.4L32.5 5.5Z" fill="#DF146E" />
    <path d="M30.5 5.5L41.8 19.2L30.5 24.8V5.5Z" fill="#C11160" />
    <path d="M14.2 24.8L3.5 14.1L14.2 8.5V24.8Z" fill="#E73686" />
    <path d="M28.8 39.4L43.5 41.5L36.2 27.5L28.8 39.4Z" fill="#C11160" />
    {showText && (
      <text
        x="52"
        y="32"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="24"
        fontWeight="800"
        fill="#DF146E"
        letterSpacing="-0.5px"
      >
        bKash
      </text>
    )}
  </svg>
);

// 2. Nagad Official Flame & Typography Logo
export const NagadLogo: React.FC<{ className?: string; showText?: boolean }> = ({ 
  className = "h-4",
  showText = true 
}) => (
  <svg
    viewBox={showText ? "0 0 160 48" : "0 0 48 48"}
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Nagad"
  >
    {/* Nagad Flame Shape */}
    <circle cx="24" cy="24" r="18" fill="#F7941D" />
    <path
      d="M24 9C24 9 15 18 15 25.5C15 30.5 19 34.5 24 34.5C29 34.5 33 30.5 33 25.5C33 18 24 9 24 9Z"
      fill="#EE1C25"
    />
    <path
      d="M24 16C24 16 18.5 21.5 18.5 26C18.5 29 21 31.5 24 31.5C27 31.5 29.5 29 29.5 26C29.5 21.5 24 16 24 16Z"
      fill="#FFD200"
    />
    {showText && (
      <text
        x="50"
        y="32"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="23"
        fontWeight="800"
        fill="#ED1C24"
        letterSpacing="-0.5px"
      >
        nagad
      </text>
    )}
  </svg>
);

// 3. DBBL Rocket Official SVG Logo
export const RocketLogo: React.FC<{ className?: string; showText?: boolean }> = ({ 
  className = "h-4",
  showText = true 
}) => (
  <svg
    viewBox={showText ? "0 0 160 48" : "0 0 48 48"}
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Rocket"
  >
    {/* Purple Rounded Shield Background */}
    <rect x="4" y="4" width="40" height="40" rx="10" fill="#8C3494" />
    {/* Rocket Fuselage */}
    <path
      d="M24 10C24 10 30 18 30 26C30 29 28 31 24 32C20 31 18 29 18 26C18 18 24 10 24 10Z"
      fill="#FFFFFF"
    />
    {/* Rocket Center Window */}
    <circle cx="24" cy="21" r="3" fill="#8C3494" />
    {/* Left Thruster Fin */}
    <path d="M18 25L13 29L17 32L18 29Z" fill="#F8B133" />
    {/* Right Thruster Fin */}
    <path d="M30 25L35 29L31 32L30 29Z" fill="#F8B133" />
    {/* Flame Trail */}
    <path d="M22 32L24 38L26 32Z" fill="#EE1C25" />
    {showText && (
      <text
        x="50"
        y="32"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="22"
        fontWeight="800"
        fill="#8C3494"
        letterSpacing="-0.3px"
      >
        Rocket
      </text>
    )}
  </svg>
);

// 4. Visa Official SVG
export const VisaLogo: React.FC<{ className?: string }> = ({ className = "h-3.5" }) => (
  <svg
    viewBox="0 0 96 32"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Visa"
  >
    <text
      x="4"
      y="24"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontSize="26"
      fontStyle="italic"
      fontWeight="900"
      fill="#1A1F71"
      letterSpacing="-0.5px"
    >
      VISA
    </text>
    <path d="M7 6L1 24H9L15 6H7Z" fill="#F7B600" opacity="0.9" />
  </svg>
);

// 5. Mastercard Official Circles SVG
export const MastercardLogo: React.FC<{ className?: string }> = ({ className = "h-4" }) => (
  <svg
    viewBox="0 0 68 40"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Mastercard"
  >
    <circle cx="22" cy="20" r="16" fill="#EB001B" />
    <circle cx="46" cy="20" r="16" fill="#F79E1B" />
    <path
      d="M34 9.6C37.8 12.3 40.3 16.9 40.3 22C40.3 27.1 37.8 31.7 34 34.4C30.2 31.7 27.7 27.1 27.7 22C27.7 16.9 30.2 12.3 34 9.6Z"
      fill="#FF5F00"
    />
  </svg>
);

// 6. American Express SVG
export const AmexLogo: React.FC<{ className?: string }> = ({ className = "h-4" }) => (
  <svg
    viewBox="0 0 60 36"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="American Express"
  >
    <rect width="60" height="36" rx="4" fill="#006FCF" />
    <text
      x="6"
      y="23"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontSize="13"
      fontWeight="900"
      fill="#FFFFFF"
      letterSpacing="0.5px"
    >
      AMEX
    </text>
  </svg>
);

interface PaymentBadgesGroupProps {
  className?: string;
  showCod?: boolean;
}

export const PaymentBadgesGroup: React.FC<PaymentBadgesGroupProps> = ({
  className = "flex flex-wrap gap-2 items-center",
  showCod = true,
}) => {
  return (
    <div className={className}>
      {/* 1. Cash on Delivery (Clean Text Pill) */}
      {showCod && (
        <span
          id="payment-cod-pill"
          className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200/90 text-[#1B1E23] font-semibold text-xs shadow-2xs inline-flex items-center hover:border-neutral-300 transition-colors"
        >
          Cash on Delivery
        </span>
      )}

      {/* 2. bKash Pill with Logo + Text */}
      <span
        id="payment-bkash-pill"
        className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200/90 shadow-2xs inline-flex items-center gap-1.5 hover:border-[#DF146E]/40 hover:bg-[#FFF5F8] transition-all cursor-default"
        title="bKash Mobile Financial Service"
      >
        <BkashLogo className="h-4 w-auto" showText={true} />
      </span>

      {/* 3. Nagad Pill with Logo + Text */}
      <span
        id="payment-nagad-pill"
        className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200/90 shadow-2xs inline-flex items-center gap-1.5 hover:border-[#ED1C24]/40 hover:bg-[#FFF5F5] transition-all cursor-default"
        title="Nagad Digital Financial Service"
      >
        <NagadLogo className="h-4 w-auto" showText={true} />
      </span>

      {/* 4. DBBL Rocket Pill with Logo + Text */}
      <span
        id="payment-rocket-pill"
        className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200/90 shadow-2xs inline-flex items-center gap-1.5 hover:border-[#8C3494]/40 hover:bg-[#FAF3FB] transition-all cursor-default"
        title="DBBL Rocket Mobile Banking"
      >
        <RocketLogo className="h-4 w-auto" showText={true} />
      </span>

      {/* 5. Visa & Mastercard Combo Pill */}
      <span
        id="payment-cards-pill"
        className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200/90 shadow-2xs inline-flex items-center gap-2 hover:border-[#2F54D6]/30 transition-all cursor-default"
        title="Visa / Mastercard Accepted"
      >
        <VisaLogo className="h-3.5 w-auto" />
        <span className="text-neutral-300 text-xs font-light">|</span>
        <MastercardLogo className="h-3.5 w-auto" />
      </span>
    </div>
  );
};
