/**
 * 分享弹层：微信扫码 / 复制链接 / 下载竖版卡片（直接用原活动海报）/ 发送图片（移动端系统分享）
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Download, Link2, Share2, X } from 'lucide-react';

/** 竖版卡片 = 原活动海报（完整、不裁切） */
const POSTER_PREVIEW = './img/poster-full.webp';
const POSTER_FILE = './img/poster-full.jpg';
const POSTER_NAME = '盘固元旦武道福利盛典海报.jpg';

export default function ShareSheet({ open, onClose, url }: { open: boolean; onClose: () => void; url: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = POSTER_FILE;
    a.download = POSTER_NAME;
    a.click();
  };

  const shareFile = async () => {
    try {
      const blob = await (await fetch(POSTER_FILE)).blob();
      const file = new File([blob], POSTER_NAME, { type: 'image/jpeg' });
      const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
      if (nav.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: '盘固元旦武道福利盛典' });
      else download();
    } catch {
      /* 用户取消 */
    }
  };

  if (!open) return null;

  return createPortal(
    <div className="sheet-mask" role="dialog" aria-modal="true" aria-label="分享" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="sheet-title">分享活动</div>
          <button type="button" className="sheet-close" aria-label="关闭" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          <div className="sheet-qr">
            <QRCodeSVG value={url} size={132} level="M" fgColor="#0a1740" bgColor="#ffffff" />
          </div>
          <div className="sheet-info">
            微信扫一扫二维码即可打开活动页；<br />
            在微信里打开后，点右上角「···」选择「发送给朋友」或「分享到朋友圈」。
          </div>
        </div>

        <div className="sheet-actions">
          <button type="button" className="sheet-btn primary" onClick={copy}>
            {copied ? <Check size={14} /> : <Link2 size={14} />} {copied ? '已复制' : '复制链接'}
          </button>
          <button type="button" className="sheet-btn" onClick={download}>
            <Download size={14} /> 下载竖版卡片
          </button>
          <button type="button" className="sheet-btn" onClick={shareFile}>
            <Share2 size={14} /> 发送图片
          </button>
        </div>

        {/* 微信图文卡片预览（朋友圈 / 聊天里发出去就是这个样子） */}
        <div className="sheet-wx">
          <div className="sheet-wx-label">朋友圈 / 聊天 · 图文卡片预览</div>
          <div className="sheet-wx-card">
            <img src="./img/share-card.jpg" alt="MOOTO 元旦" />
            <div className="sheet-wx-text">
              <div className="sheet-wx-title">盘固元旦武道福利盛典 · 热转印宠粉福利来袭</div>
              <div className="sheet-wx-desc">
                购买道服、常服类产品满469元，获得免费热转印1次；店铺5★好评返图，截图私信客服，再获免费热转印1次。
              </div>
            </div>
          </div>
          <div className="sheet-wx-tip">在微信里打开本页 → 点右上角「···」→ 分享到朋友圈，即显示为上方图文卡片</div>
        </div>

        <div className="sheet-card">
          <img src={POSTER_PREVIEW} alt="盘固元旦武道福利盛典海报" />
          <div className="sheet-info" style={{ marginTop: 0 }}>
            竖版卡片直接使用原活动海报（完整、不裁切），可保存后发朋友圈 / 小红书配图。
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
