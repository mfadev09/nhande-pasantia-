import React, { useState } from 'react';

interface NandeLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'color' | 'light';
  className?: string;
}

const MAIN_LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/logo_main_48e30804.png`;
const LIGHT_LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/logo_intro_5b9e191e.png`;

export const NandeLogo: React.FC<NandeLogoProps> = ({
  size = 'md',
  variant = 'color',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  const sizeClass =
    size === 'sm'
      ? 'h-7'
      : size === 'lg'
        ? 'h-11'
        : size === 'xl'
          ? 'h-14'
          : 'h-9';

  if (failed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-2xl shrink-0 px-3 font-semibold tracking-tight ${sizeClass} ${
          variant === 'light'
            ? 'bg-white/18 text-white border border-white/35'
            : 'accent-grad-br text-white'
        } ${className}`}
      >
        Ñande Pasantía
      </span>
    );
  }

  if (variant === 'light') {
    return (
      <span
        className={`relative inline-block aspect-[368/162] overflow-hidden shrink-0 select-none ${sizeClass} ${className}`}
      >
        <img
          src={LIGHT_LOGO_SRC}
          alt="Ñande Pasantía"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="nande-logo-light"
        />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-block aspect-[368/162] overflow-hidden shrink-0 select-none ${sizeClass} ${className}`}
    >
      <img
        src={MAIN_LOGO_SRC}
        alt="Ñande Pasantía"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="nande-logo-main dark:hidden"
      />
      <img
        src={LIGHT_LOGO_SRC}
        alt="Ñande Pasantía"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="nande-logo-light hidden dark:block"
      />
    </span>
  );
};
