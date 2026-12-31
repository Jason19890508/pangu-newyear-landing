/**
 * PANGU SPORTS 元旦活动落地页（独立项目）
 *
 * 页面只完整展示原活动海报（7.webp）——海报里已包含品牌、标题、福利、注意事项、
 * 吉祥物与二维码，页面不再重复排一遍；文案以原海报为准。
 */
import { useEffect, useRef, useState } from 'react';
import { ChevronRight, FileText, Share2, Store } from 'lucide-react';
import FestiveCanvas from './components/FestiveCanvas';
import Lightbox from './components/Lightbox';
import ShareSheet from './components/ShareSheet';

const STORE_URL = 'https://www.mootostore.com/';
const DETAIL_URL = 'https://www.mootostore.com/product/P-1798686748388';

function Ribbon({ variant }: { variant: 'a' | 'b' | 'c' }) {
  const id = `panguRib-${variant}`;
  const d =
    variant === 'a'
      ? 'M-30 170 C 80 40, 200 250, 320 130 S 430 40, 470 100'
      : variant === 'b'
        ? 'M470 60 C 360 150, 300 -10, 170 80 S 40 210, -10 150'
        : 'M-20 120 C 100 210, 210 40, 330 140 S 440 240, 500 180';
  return (
    <svg className={`ribbon ribbon--${variant}`} viewBox="0 0 460 260" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff6a7c" />
          <stop offset="32%" stopColor="#d81b34" />
          <stop offset="68%" stopColor="#8e0a1f" />
          <stop offset="100%" stopColor="#ff8f9f" />
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth="38" strokeLinecap="round" opacity="0.92" />
      <path d={d} fill="none" stroke="rgba(255,214,214,0.42)" strokeWidth="7" strokeLinecap="round" />
      <path d={d} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Skyline() {
  return (
    <svg className="skyline" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="#050b26"
        d="M0 320V236h46v-26h30v26h34v-52h26v52h40v-18h36v-64h22v64h34v-30h44v30h30v-90h28v90h36v-44h40v44h34v-24h46v-70h26v70h38v-34h36v-118h10v-22h8v22h10v118h34v40h40v-64h30v64h36v-28h44v28h32v-84h26v84h40v-40h38v40h34v-20h44v20h40v-56h26v56h40v30z"
      />
    </svg>
  );
}

export default function App() {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; hint?: string } | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const shareRef = useRef<HTMLElement | null>(null);
  const pageUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : 'https://www.mootostore.com/newyear/';

  /* 分享区滚入视口时渐显 */
  useEffect(() => {
    const el = shareRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            el.classList.add('in');
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="app">
      <div className="bg" aria-hidden="true">
        <div className="dome" />
        <div className="beam beam--l" />
        <div className="beam beam--l2" />
        <div className="beam beam--c" />
        <div className="beam beam--r2" />
        <div className="beam beam--r" />
        <Skyline />
        <Ribbon variant="a" />
        <Ribbon variant="b" />
        <Ribbon variant="c" />
        <div className="orb orb--1" />
        <div className="orb orb--2" />
        <div className="orb orb--3" />
        <div className="orb orb--4" />
        <div className="orb orb--5" />
        <div className="orb orb--6" />
        <div className="orb orb--7" />
        <div className="orb orb--8" />
        <div className="vignette" />
      </div>

      <FestiveCanvas />

      <div className="content">
        {/* 顶部品牌区 */}
        <header className="topbar">
          <div className="logo-wrap">
            <img className="logo" src="./img/logo-white.png" alt="PANGU" width={420} height={302} />
          </div>
        </header>

        {/* 元旦主题视觉区 */}
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="year-mark" aria-hidden="true">2027</div>
          <div className="kicker">热转印 · 宠粉福利来袭</div>
          <h1 className="cn" aria-label="元旦快乐">
            {['元', '旦', '快', '乐'].map((ch, i) => (
              <span key={ch} style={{ ['--i' as string]: String(i) }}>
                {ch}
              </span>
            ))}
          </h1>
          <div className="en">Happy New Year</div>
          <div className="slogan">武道精神 · 热血成长</div>
        </section>

        {/* 活动详情：原素材整张展示，不裁切、不改字 */}
        <section className="poster-section">
          {/* 分享缩略图（MOOTO 元旦主题）：放在 DOM 第一张图，微信卡片抓图用 */}
          <img className="poster-emblem" src="./img/share-card.png" alt="MOOTO 元旦快乐" width={600} height={600} />
          <h2 className="poster-title">活动详情</h2>
          <button
            type="button"
            className="poster-frame"
            onClick={() =>
              setLightbox({
                src: './img/poster-full.jpg',
                alt: '盘固元旦武道福利盛典活动海报：热转印 宠粉福利来袭',
                hint: '双指缩放 · 双击放大 · 点击空白关闭',
              })
            }
            aria-label="点击放大查看活动详情"
          >
            <img
              src="./img/poster-full.webp"
              alt="盘固元旦武道福利盛典活动海报：热转印 宠粉福利来袭"
              width={900}
              height={2702}
              decoding="async"
            />
          </button>
          <p className="poster-tip">点击海报可放大查看 · 可双指缩放</p>
        </section>

        {/* 分享 */}
        <section className="share-block reveal" ref={shareRef}>
          <div className="share-title">分享给好友 · 一起过元旦</div>
          <p className="share-sub">发给一起练武的伙伴，或生成竖版卡片发朋友圈</p>
          <button type="button" className="share-btn" onClick={() => setShareOpen(true)}>
            <Share2 size={14} />
            分享活动
          </button>
        </section>
      </div>

      {/* 底部固定操作栏：左「查看详情」/ 右「查看店铺」 */}
      <nav className="bar" aria-label="活动操作">
        <a className="btn btn--detail" href={DETAIL_URL}>
          <FileText size={18} />
          查看详情
          <ChevronRight className="btn-arrow" size={16} />
        </a>
        <a className="btn btn--shop" href={STORE_URL}>
          <Store size={18} />
          查看店铺
          <ChevronRight className="btn-arrow" size={16} />
        </a>
      </nav>

      {lightbox && <Lightbox src={lightbox.src} alt={lightbox.alt} hint={lightbox.hint} onClose={() => setLightbox(null)} />}
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} url={pageUrl} />
    </div>
  );
}
