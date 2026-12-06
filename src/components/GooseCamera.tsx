/**
 * 前導短片預留區的小插圖：一隻浮在水面上的中興鵝（白色、長脖子、橘嘴帶肉瘤），抱著老式電影攝影機在拍攝。
 * 純 SVG + CSS 動畫（globals.css 的 goose-*），沒有 JS；reduced-motion 時由全域規則停住。
 */
export default function GooseCamera({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 190" role="img" aria-label="一隻中興鵝拿著攝影機在拍攝" className={className}>
      {/* 鏡頭投出的光束 */}
      <path d="M222 112 L260 88 L260 150 Z" fill="url(#goose-beam)" className="goose-beam" />

      {/* 水面漣漪 */}
      <g fill="none" stroke="var(--color-glow)" strokeLinecap="round">
        <ellipse cx="110" cy="166" rx="96" ry="10" strokeOpacity=".18" />
        <ellipse cx="110" cy="166" rx="68" ry="7" strokeOpacity=".32" className="goose-ripple" />
        <ellipse cx="110" cy="166" rx="40" ry="4" strokeOpacity=".5" />
      </g>

      <g className="goose-bob">
        {/* 尾巴與身體 */}
        <path d="M42 130 L18 112 L26 126 L14 124 L38 142 Z" fill="#DCD8CE" />
        <ellipse cx="98" cy="140" rx="64" ry="28" fill="#F4F1EA" />
        {/* 長脖子（S 形往上） */}
        <path
          d="M108 132 Q104 104 116 84 Q124 70 124 56 L148 56 Q148 74 138 90 Q128 106 136 128 Z"
          fill="#F4F1EA"
        />
        {/* 頭 */}
        <ellipse cx="138" cy="50" rx="18" ry="16" fill="#F4F1EA" />
        {/* 嘴與額頭肉瘤 */}
        <path d="M152 46 Q168 47 177 55 Q168 61 152 58 Z" fill="#F08A3C" />
        <circle cx="153" cy="41" r="5.5" fill="#E8742A" />
        {/* 眼睛 */}
        <circle cx="144" cy="46" r="3" fill="#0b1a2c" />
        <circle cx="145" cy="45" r="0.9" fill="#fff" />

        {/* 攝影機：兩個片盤 */}
        <g className="goose-reel" style={{ transformOrigin: "168px 92px" }}>
          <circle cx="168" cy="92" r="12" fill="#1d3352" stroke="var(--color-glow)" strokeWidth="2" />
          <path d="M168 82 V102 M158 92 H178" stroke="var(--color-glow)" strokeWidth="1.5" strokeOpacity=".6" />
        </g>
        <g className="goose-reel" style={{ transformOrigin: "195px 92px" }}>
          <circle cx="195" cy="92" r="12" fill="#1d3352" stroke="var(--color-glow)" strokeWidth="2" />
          <path d="M195 82 V102 M185 92 H205" stroke="var(--color-glow)" strokeWidth="1.5" strokeOpacity=".6" />
        </g>
        {/* 機身 */}
        <rect x="152" y="102" width="56" height="34" rx="5" fill="#172b46" stroke="var(--color-glow)" strokeWidth="2" />
        {/* 鏡頭 */}
        <path d="M208 110 L224 104 L224 134 L208 128 Z" fill="#10213a" stroke="var(--color-glow)" strokeWidth="2" strokeLinejoin="round" />
        {/* REC 燈 */}
        <circle cx="162" cy="111" r="3" fill="#ff5a5a" className="goose-rec" />
        <text x="168" y="114" fontSize="8" fontFamily="ui-monospace, monospace" fill="var(--color-glow)" opacity=".8">
          REC
        </text>

        {/* 翅膀抱住機身 */}
        <path d="M98 130 Q122 110 160 120 Q170 126 162 134 Q138 148 106 144 Q92 138 98 130 Z" fill="#DCD8CE" />
        <path d="M112 136 Q130 132 150 130" stroke="#C7C2B6" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>

      <defs>
        <linearGradient id="goose-beam" x1="0" x2="1">
          <stop offset="0" stopColor="#8CC4EC" stopOpacity=".35" />
          <stop offset="1" stopColor="#8CC4EC" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
