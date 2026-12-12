import { useTranslation } from 'react-i18next';

interface HealthMateLogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  compact?: boolean;
}

export function HealthMateLogo({
  variant = 'dark',
  showTagline = true,
  compact = false,
}: HealthMateLogoProps) {
  const { t } = useTranslation();
  const titleColor = variant === 'light' ? 'text-white' : 'text-primary-dark';
  const taglineColor = variant === 'light' ? 'text-lavender-200/85' : 'text-slate-500';

  return (
    <div className="inline-flex items-center gap-2.5 select-none min-w-0">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#6C63FF] to-[#5B5BF0] shadow-md">
        <svg viewBox="0 0 40 40" className="h-5.5 w-5.5" fill="none" aria-hidden="true">
          <path
            d="M14.5 11.4c0-1.8 1.9-2.9 3.5-2l13.6 7.8c1.6.9 1.6 3.1 0 4L18 29c-1.6.9-3.5-.2-3.5-2V11.4Z"
            fill="#FFFFFF"
          />
          <rect x="10.2" y="13.2" width="2.8" height="12.8" rx="1.4" fill="#FFFFFF" fillOpacity="0.9" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight min-w-0">
          <div className={`font-display text-[14px] font-bold tracking-tight whitespace-nowrap ${titleColor}`}>
            {t('brand.name')}
          </div>
          {showTagline && (
            <div className={`text-[11px] font-medium tracking-wide ${taglineColor}`}>
              {t('brand.tagline')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
