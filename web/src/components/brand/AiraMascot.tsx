import { motion } from 'framer-motion';

interface AiraMascotProps {
  size?: 'sm' | 'md' | 'lg';
  mood?: 'happy' | 'listening' | 'alert';
  variant?: 'nurse' | 'classic';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-16 h-16',
  md: 'w-28 h-28 md:w-32 md:h-32',
  lg: 'w-56 h-56 md:w-64 md:h-64',
};

export function AiraMascot({
  size = 'lg',
  mood = 'happy',
  variant = 'nurse',
  className = '',
}: AiraMascotProps) {
  const visorAccent = mood === 'alert' ? '#EF4444' : mood === 'listening' ? '#38BDF8' : '#A78BFA';

  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className={`relative inline-flex items-center justify-center select-none ${SIZE_MAP[size]} ${className}`}
      aria-label="Hospital Receptionist Mascot"
    >
      <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-xl" fill="none">
        <defs>
          <linearGradient id="aira-body" x1="60" y1="70" x2="180" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6DFFF" />
          </linearGradient>
          <linearGradient id="aira-head" x1="55" y1="35" x2="185" y2="130" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EAE4FF" />
          </linearGradient>
          <linearGradient id="aira-visor" x1="75" y1="58" x2="165" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26285A" />
            <stop offset="100%" stopColor="#17193C" />
          </linearGradient>
          <linearGradient id="aira-primary" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#5B5BF0" />
          </linearGradient>
          <linearGradient id="aira-tablet" x1="78" y1="142" x2="150" y2="205" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C6FF6" />
            <stop offset="100%" stopColor="#5B5BF0" />
          </linearGradient>
        </defs>

        {/* Orbital Glow Ring (matches Staff Desk mascot halo) */}
        <ellipse
          cx="120"
          cy="176"
          rx="86"
          ry="24"
          transform="rotate(-12 120 176)"
          stroke="#C4B5FD"
          strokeOpacity="0.65"
          strokeWidth="4"
        />

        {/* Ground shadow */}
        <ellipse cx="120" cy="222" rx="52" ry="9" fill="#2E2A8C" fillOpacity="0.12" />

        {/* Headset headband */}
        <path
          d="M52 94C52 54 82 32 120 32C158 32 188 54 188 94"
          stroke="#7C6FF6"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Left & Right Ear Cups */}
        <rect x="40" y="76" width="19" height="36" rx="9.5" fill="url(#aira-primary)" />
        <rect x="181" y="76" width="19" height="36" rx="9.5" fill="url(#aira-primary)" />
        <circle cx="49" cy="94" r="5" fill={visorAccent} />
        <circle cx="191" cy="94" r="5" fill={visorAccent} />

        {/* Mic boom */}
        <path d="M52 108C56 125 74 128 96 125" stroke="#312E81" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="98" cy="125" r="4" fill={visorAccent} />

        {/* Robot Head */}
        <rect x="60" y="46" width="120" height="84" rx="36" fill="url(#aira-head)" stroke="#D7CEFF" strokeWidth="3" />

        {/* Nurse Cap with Purple Medical Cross (when variant='nurse') */}
        {variant === 'nurse' && (
          <g>
            <path
              d="M84 48C86 30 98 22 120 22C142 22 154 30 156 48Z"
              fill="#FFFFFF"
              stroke="#D7CEFF"
              strokeWidth="2.5"
            />
            <path
              d="M117 29h6v5h5v6h-5v5h-6v-5h-5v-6h5v-5Z"
              fill="#6C63FF"
            />
          </g>
        )}

        {/* Visor / Screen Face */}
        <rect x="75" y="61" width="90" height="54" rx="22" fill="url(#aira-visor)" />

        {/* Eyes */}
        {mood === 'listening' ? (
          <>
            <circle cx="102" cy="84" r="6" fill="#7DD3FC" />
            <circle cx="138" cy="84" r="6" fill="#7DD3FC" />
          </>
        ) : mood === 'alert' ? (
          <>
            <circle cx="102" cy="84" r="5.5" fill="#FCA5A5" />
            <circle cx="138" cy="84" r="5.5" fill="#FCA5A5" />
          </>
        ) : (
          <>
            <path d="M94 86C97 79 106 79 109 86" stroke="#A5F3FC" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M131 86C134 79 143 79 146 86" stroke="#A5F3FC" strokeWidth="4.5" strokeLinecap="round" />
          </>
        )}

        {/* Cheeks */}
        <circle cx="89" cy="95" r="4.5" fill="#F472B6" fillOpacity="0.45" />
        <circle cx="151" cy="95" r="4.5" fill="#F472B6" fillOpacity="0.45" />

        {/* Smile */}
        <path
          d={mood === 'alert' ? 'M109 101C114 97 126 97 131 101' : 'M108 97C114 104 126 104 132 97'}
          stroke="#FFFFFF"
          strokeWidth="3.8"
          strokeLinecap="round"
        />

        {/* Robot Body */}
        <rect x="72" y="132" width="96" height="76" rx="34" fill="url(#aira-body)" stroke="#D7CEFF" strokeWidth="3" />

        {/* Waving/Supporting Arms */}
        <motion.g
          animate={{ rotate: [0, 8, -4, 6, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
          style={{ originX: '170px', originY: '146px' }}
        >
          <path
            d="M168 144C189 134 202 118 196 106C191 97 179 104 173 118"
            fill="url(#aira-body)"
            stroke="#D7CEFF"
            strokeWidth="2.8"
          />
          <circle cx="195" cy="105" r="8" fill="#FFFFFF" stroke="#D7CEFF" strokeWidth="2.5" />
        </motion.g>

        <path
          d="M74 144C54 150 48 168 58 179C65 186 76 180 80 168"
          fill="url(#aira-body)"
          stroke="#D7CEFF"
          strokeWidth="2.8"
        />

        {variant === 'nurse' ? (
          /* Medical Clipboard / Tablet held in front like reference image */
          <g transform="rotate(-8 118 174)">
            <rect
              x="86"
              y="148"
              width="58"
              height="48"
              rx="10"
              fill="url(#aira-tablet)"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <rect x="103" y="143" width="24" height="8" rx="4" fill="#EDE9FE" />
            <path d="M112 162h6v6h6v6h-6v6h-6v-6h-6v-6h6v-6Z" fill="#FFFFFF" />
          </g>
        ) : (
          <g>
            <circle cx="120" cy="168" r="18" fill="#F2EEFF" stroke="#D9CFFF" strokeWidth="2" />
            <path
              d="M120 179s-10-6.2-12.5-11.7c-1.8-3.9 0-9.1 4.6-9.6 2.8-.3 5.3 1.2 7.9 3.9 2.6-2.7 5.1-4.2 7.9-3.9 4.6.5 6.4 5.7 4.6 9.6C130 172.8 120 179 120 179Z"
              fill="#FF5B8A"
            />
            <path d="M118.6 163.5h2.8v3h3v2.8h-3v3h-2.8v-3h-3v-2.8h3v-3Z" fill="#FFFFFF" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
