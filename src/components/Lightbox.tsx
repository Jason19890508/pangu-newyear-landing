/**
 * 全屏图片预览：双指缩放 / 滚轮缩放 / 双击放大 / 拖动平移 / ESC 或点关闭
 * 用于「查看完整海报」与二维码放大。
 */
import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface Props { src: string; alt: string; hint?: string; onClose: () => void; }

const MIN = 1;
const MAX = 4;

export default function Lightbox({ src, alt, hint, onClose }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const st = useRef({ scale: 1, tx: 0, ty: 0, pointers: new Map<number, { x: number; y: number }>(), startDist: 0, startScale: 1, lastTap: 0 });

  const apply = useCallback(() => {
    const el = imgRef.current;
    if (!el) return;
    const { scale, tx, ty } = st.current;
    el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
  }, []);

  const clamp = useCallback(() => {
    const el = imgRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const s = st.current;
    const maxX = Math.max(0, (el.offsetWidth * s.scale - wrap.clientWidth) / 2);
    const maxY = Math.max(0, (el.offsetHeight * s.scale - wrap.clientHeight) / 2);
    s.tx = Math.max(-maxX, Math.min(maxX, s.tx));
    s.ty = Math.max(-maxY, Math.min(maxY, s.ty));
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const s = st.current;
      s.scale = Math.max(MIN, Math.min(MAX, s.scale * (e.deltaY < 0 ? 1.12 : 0.89)));
      if (s.scale === 1) { s.tx = 0; s.ty = 0; }
      clamp();
      apply();
    };
    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, [apply, clamp]);

  const onDown = (e: React.PointerEvent) => {
    const s = st.current;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (s.pointers.size === 2) {
      const p = [...s.pointers.values()];
      s.startDist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
      s.startScale = s.scale;
    }
    if (s.pointers.size === 1) {
      const now = Date.now();
      if (now - s.lastTap < 280) {
        s.scale = s.scale > 1.2 ? 1 : 2.4;
        if (s.scale === 1) { s.tx = 0; s.ty = 0; }
        clamp();
        apply();
      }
      s.lastTap = now;
    }
  };

  const onMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.pointers.has(e.pointerId)) return;
    const prev = s.pointers.get(e.pointerId)!;
    s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (s.pointers.size === 2) {
      const p = [...s.pointers.values()];
      const dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
      s.scale = Math.max(MIN, Math.min(MAX, s.startScale * (dist / s.startDist)));
      clamp();
      apply();
      return;
    }
    if (s.pointers.size === 1 && s.scale > 1) {
      s.tx += e.clientX - prev.x;
      s.ty += e.clientY - prev.y;
      clamp();
      apply();
    }
  };

  const onUp = (e: React.PointerEvent) => {
    const s = st.current;
    s.pointers.delete(e.pointerId);
    if (s.scale <= 1.02) { s.scale = 1; s.tx = 0; s.ty = 0; apply(); }
  };

  return createPortal(
    <div
      ref={wrapRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <img ref={imgRef} src={src} alt={alt} draggable={false} />
      <button type="button" className="lightbox-close" aria-label="关闭预览" onClick={onClose}>
        <X size={20} />
      </button>
      {hint && <div className="lightbox-tip">{hint}</div>}
    </div>,
    document.body,
  );
}
