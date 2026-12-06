/**
 * 策展理念「尋歸而覓屬」四個面向的配圖：線條動畫（純 SVG，裝飾用 aria-hidden）。
 * 0 水可以去任何地方：蜿蜒河道流動，一滴水沿河而行
 * 1 人：兩滴水落在不同處，漣漪擴散、彼此交會（擦肩而過）
 * 2 土地：島嶼與地層，水波晃動，地上長出小芽
 * 3 情感：一點光從小島出發，沿水流往上游
 * 動態：CSS 類別（belong-*，在 globals.css）＋ SMIL animateMotion；
 * prefers-reduced-motion 時 CSS 動畫停止、移動中的元素隱藏（.belong-mover）。
 */

const STROKE = "var(--color-glow)";

function River() {
  const d = "M20 30 C 80 20, 60 80, 120 80 S 170 140, 220 130 S 200 180, 150 185";
  return (
    <>
      <path d={d} fill="none" stroke={STROKE} strokeOpacity="0.18" strokeWidth="14" strokeLinecap="round" />
      <path d={d} fill="none" stroke={STROKE} strokeOpacity="0.55" strokeWidth="1.5" className="belong-flow" />
      <path d={d} fill="none" stroke={STROKE} strokeOpacity="0.25" strokeWidth="1" transform="translate(0 6)" className="belong-flow belong-flow-slow" />
      <g className="belong-mover">
        <path d="M0 -9c-3 4.5-5 7.5-5 10.5a5 5 0 0 0 10 0C5 -1.5 3 -4.5 0 -9z" fill={STROKE}>
          <animateMotion dur="7s" repeatCount="indefinite" path={d} />
        </path>
      </g>
    </>
  );
}

function Crossing() {
  const rings = (cx: number, cy: number, delay: number) =>
    [0, 1, 2].map((i) => (
      <ellipse
        key={`${cx}-${i}`}
        cx={cx}
        cy={cy}
        rx="80"
        ry="26"
        fill="none"
        stroke={STROKE}
        strokeWidth="1.2"
        className="belong-ripple"
        style={{ animationDelay: `${delay + i * 1.3}s` }}
      />
    ));
  return (
    <>
      {/* 水面 */}
      {[70, 120, 170].map((y) => (
        <line key={y} x1="10" x2="230" y1={y} y2={y} stroke={STROKE} strokeOpacity="0.07" />
      ))}
      {rings(85, 105, 0)}
      {rings(160, 125, 0.65)}
      <circle cx="85" cy="105" r="3" fill={STROKE} className="animate-breathe" />
      <circle cx="160" cy="125" r="3" fill={STROKE} className="animate-breathe" style={{ animationDelay: "1.2s" }} />
    </>
  );
}

function Land() {
  return (
    <>
      {/* 島嶼輪廓與地層 */}
      <path d="M30 140 C 60 90, 95 60, 125 62 S 185 95, 212 140 Z" fill={STROKE} fillOpacity="0.06" stroke={STROKE} strokeOpacity="0.6" strokeWidth="1.5" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${50 + i * 12} ${140 - i * 0} C ${80 + i * 8} ${112 - i * 14}, ${160 - i * 8} ${112 - i * 14}, ${192 - i * 12} 140`}
          fill="none"
          stroke={STROKE}
          strokeOpacity={0.18 + i * 0.08}
          strokeDasharray="3 5"
        />
      ))}
      {/* 小芽 */}
      <g className="belong-sprout" style={{ transformOrigin: "125px 62px" }}>
        <path d="M125 62 V 44" stroke={STROKE} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M125 50 C 116 46, 113 40, 114 36 C 120 37, 124 42, 125 50 Z" fill={STROKE} fillOpacity="0.7" />
        <path d="M125 46 C 133 42, 136 36, 135 32 C 129 33, 126 38, 125 46 Z" fill={STROKE} fillOpacity="0.5" />
      </g>
      {/* 水波 */}
      {[150, 162, 174].map((y, i) => (
        <path
          key={y}
          d={`M-20 ${y} q 15 -6 30 0 t 30 0 t 30 0 t 30 0 t 30 0 t 30 0 t 30 0 t 30 0 t 30 0`}
          fill="none"
          stroke={STROKE}
          strokeOpacity={0.5 - i * 0.12}
          strokeWidth="1.2"
          className="belong-wave"
          style={{ animationDelay: `${i * -1.1}s` }}
        />
      ))}
    </>
  );
}

function Upstream() {
  const d = "M120 175 C 90 150, 150 130, 120 105 S 90 60, 125 30";
  return (
    <>
      {/* 小島 */}
      <path d="M85 182 C 100 168, 140 168, 155 182 Z" fill={STROKE} fillOpacity="0.12" stroke={STROKE} strokeOpacity="0.5" />
      {/* 水流 */}
      <path d={d} fill="none" stroke={STROKE} strokeOpacity="0.15" strokeWidth="12" strokeLinecap="round" />
      <path d={d} fill="none" stroke={STROKE} strokeOpacity="0.5" strokeWidth="1.2" className="belong-flow belong-flow-up" />
      {/* 上方的光 */}
      <circle cx="125" cy="24" r="16" fill={STROKE} fillOpacity="0.08" className="animate-breathe" />
      {/* 往上游的一點光 */}
      <g className="belong-mover">
        <circle r="9" fill={STROKE} fillOpacity="0.18">
          <animateMotion dur="6s" repeatCount="indefinite" path={d} />
        </circle>
        <circle r="3.2" fill={STROKE}>
          <animateMotion dur="6s" repeatCount="indefinite" path={d} />
        </circle>
      </g>
    </>
  );
}

const ARTS = [River, Crossing, Land, Upstream];

export default function BelongArt({ index, className = "" }: { index: number; className?: string }) {
  const Art = ARTS[index % ARTS.length];
  return (
    <div aria-hidden className={`belong-art pointer-events-none select-none ${className}`}>
      <svg viewBox="0 0 240 200" className="h-auto w-full">
        <Art />
      </svg>
    </div>
  );
}
