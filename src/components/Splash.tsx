/** 水滴外形（viewBox 20×28） */
const DROP = "M10 1C10 1 2 11 2 18a8 8 0 0 0 16 0C18 11 10 1 10 1Z";

/**
 * 載入閘門 + 首次進站的加載畫面。
 *
 * 「準備好」＝ Hero 用到的自架中文字型（Ripple Display／Body／Name，等 <head> 的樣式表載完後 document.fonts.load）載入完成
 *   ＋ 首頁背景的魚畫出第一格（頁面沒有魚就不等）。一定等到兩者都好才進站，12 秒只是出錯時的保險。
 *   用 'A' 觸發而不是中文字：常用字檔（core）同時含英數與中文，'A' 就能載入整個 core；
 *   中文字會落進罕用字塊（ext）的整段 unicode-range，fonts.load 會連那些罕用字塊一起下載。
 * - 第一次進站（每個分頁工作階段一次）：顯示五滴水加載畫面，準備好且至少 2.5 秒後淡出。
 * - 之後的重新整理／再次進站：不顯示加載畫面，但整頁先透明（html.preparing），
 *   準備好才一次淡入，避免字型替換、Hero 動畫、魚晚出現造成的「卡一下」。
 * 進站時移除 html.gate、設 window.__entered 並發出 site-entered 事件（src/lib/entered.ts），
 * 非首屏的資源等這個訊號才開始載入，閘門期間頻寬全給 Hero。
 *
 * 加載畫面預設就是顯示（#splash 是 <body> 第一個元素），第一次繪製就是它，不會先閃過首頁。
 * 全部邏輯在 <head> 的同步 script（不用 next/script：beforeInteractive 不保證早於首次繪製）；
 * 只切 html 的 class，不改 React 擁有的 DOM，避免水合不一致。
 */
const headScript = `(function(){var h=document.documentElement,w=window;
var fontOk=false,koiOk=!!w.__koiReady,domOk=false,splash=true;
try{splash=!sessionStorage.getItem('splashed')}catch(e){splash=false}
h.classList.add(splash?'splashing':'preparing','gate');if(!splash)h.classList.add('no-splash');
var t0=Date.now(),done=false;
function finish(){if(done)return;done=true;
 h.classList.remove('gate');w.__entered=true;w.dispatchEvent(new Event('site-entered'));
 if(splash){try{sessionStorage.setItem('splashed','1')}catch(e){}
  var s=document.getElementById('splash');if(s)s.classList.add('splash-out');
  h.classList.remove('splashing');setTimeout(function(){h.classList.add('no-splash')},700)}
 else h.classList.remove('preparing')}
function check(){if(done||!fontOk||!koiOk||!domOk)return;
 setTimeout(finish,splash?Math.max(0,2500-(Date.now()-t0)):0)}
function fontDone(){fontOk=true;check()}
function loadFonts(){var f=document.fonts;if(!f||!f.load)return fontDone();
 Promise.all([f.load('900 1em "Ripple Display"','A'),f.load('400 1em "Ripple Body"','A'),f.load('400 1em "Ripple Name"','A')]).then(fontDone,fontDone)}
function afterCss(){var ls=[].slice.call(document.querySelectorAll('link[rel="stylesheet"]')),n=ls.length;
 function one(){if(--n===0)loadFonts()}if(!n)return loadFonts();
 ls.forEach(function(x){if(x.sheet)return one();x.addEventListener('load',one);x.addEventListener('error',one)})}
w.addEventListener('koi-ready',function(){koiOk=true;check()});
document.addEventListener('DOMContentLoaded',function(){domOk=true;if(!document.querySelector('[data-koi]'))koiOk=true;afterCss();check()});
setTimeout(finish,12000)})()`;

/** 放在 <head> 最前面（同步執行，早於 body 繪製） */
export function SplashHeadScript() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: headScript }} />
      {/* 沒有 JS 時不顯示加載畫面 */}
      <noscript>
        <style>{"#splash{display:none!important}"}</style>
      </noscript>
    </>
  );
}

/** 放在 <body> 最前面 */
export default function Splash() {
  return (
    <div id="splash" aria-hidden="true" suppressHydrationWarning>
      <div className="splash-inner">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} className="splash-drop" viewBox="0 0 20 28" style={{ "--i": i } as React.CSSProperties}>
            <defs>
              <clipPath id={`splash-drop-${i}`}>
                <path d={DROP} />
              </clipPath>
            </defs>
            <path className="drop-edge" d={DROP} />
            <g clipPath={`url(#splash-drop-${i})`}>
              <rect className="drop-water" x="0" y="0" width="20" height="28" />
            </g>
            <ellipse className="drop-shine" cx="7" cy="17" rx="1.4" ry="2.6" />
          </svg>
        ))}
      </div>
    </div>
  );
}
