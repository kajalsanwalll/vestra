
type FashionAvatarProps = {
  heightCm?: number | null;
};

export default function FashionAvatar({
  heightCm,
}: FashionAvatarProps) {
  return (
    <div className="relative flex h-[490px] w-full items-end justify-center overflow-hidden bg-[#EFEAE2] sm:h-[560px]">
      <div className="absolute bottom-8 h-12 w-52 rounded-[50%] bg-[#382C27]/10 blur-xl" />

      <svg
        viewBox="0 0 300 560"
        role="img"
        aria-label="Illustrated full-body fashion avatar"
        className="relative z-10 h-[94%] max-w-full"
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D9B9A2" />
            <stop offset="100%" stopColor="#B98F76" />
          </linearGradient>
          <linearGradient id="top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A99A89" />
            <stop offset="100%" stopColor="#827363" />
          </linearGradient>
        </defs>

        {/* Hair */}
        <path
          d="M111 62 Q111 17 150 17 Q190 17 190 65
             L187 112 Q179 137 150 137 Q119 137 112 111Z"
          fill="#49382F"
        />

        {/* Face */}
        <ellipse cx="150" cy="83" rx="30" ry="38" fill="url(#skin)" />
        <path
          d="M120 77 Q116 35 151 34 Q183 35 181 77
             Q168 58 151 59 Q132 58 120 77Z"
          fill="#49382F"
        />
        <path
          d="M139 88 Q143 91 147 88 M155 88 Q159 91 163 88"
          fill="none"
          stroke="#49382F"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M145 105 Q150 109 155 105"
          fill="none"
          stroke="#966D5B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Neck */}
        <path d="M138 113 L138 147 L162 147 L162 113Z" fill="url(#skin)" />

        {/* Arms */}
        <path
          d="M111 158 Q94 163 88 191 L69 304
             Q66 320 78 323 Q90 324 94 307
             L122 217 L128 169Z"
          fill="url(#skin)"
        />
        <path
          d="M189 158 Q206 163 212 191 L231 304
             Q234 320 222 323 Q210 324 206 307
             L178 217 L172 169Z"
          fill="url(#skin)"
        />

        {/* Top */}
        <path
          d="M119 139 Q133 147 150 147 Q167 147 181 139
             L205 164 L190 219 L184 302
             Q150 315 116 302 L110 219 L95 164Z"
          fill="url(#top)"
        />
        <path
          d="M119 139 Q150 164 181 139"
          fill="none"
          stroke="#D8CABC"
          strokeWidth="2"
        />

        {/* Waist */}
        <path
          d="M116 300 Q150 312 184 300 L189 329
             L111 329Z"
          fill="#D1C3B4"
        />

        {/* Trousers */}
        <path
          d="M111 326 L189 326 L184 443
             L176 520 L148 520 L145 385
             L139 520 L111 520 L116 443Z"
          fill="#62564D"
        />
        <path
          d="M150 329 L150 385"
          stroke="#A99A89"
          strokeWidth="1.5"
        />

        {/* Shoes */}
        <path
          d="M111 509 L139 509 L139 533
             Q131 542 102 536 Q99 529 111 509Z"
          fill="#49382F"
        />
        <path
          d="M176 509 L184 509 L198 533
             Q199 542 169 536 Q165 529 176 509Z"
          fill="#49382F"
        />

        {/* Hands */}
        <ellipse cx="78" cy="325" rx="9" ry="13" fill="url(#skin)" />
        <ellipse cx="222" cy="325" rx="9" ry="13" fill="url(#skin)" />
      </svg>

      {heightCm && (
        <span className="absolute bottom-5 right-5 text-[9px] uppercase tracking-[0.18em] text-[#82766D]">
          {heightCm} cm
        </span>
      )}
    </div>
  );
}
