# PANGU SPORTS 元旦活动落地页（独立项目）

独立于 Mootostore 主站的单页 H5 落地页，移动端 / Pad 优先，可直接部署到任意静态托管或对象存储。

## 目录
- `src/App.tsx` —— 页面结构（品牌区 / 元旦标题 / 福利① / 福利② / 注意事项 / 分享 / 底部固定按钮）
- `src/styles.css` —— 全部样式（深海军蓝 + 皇家红 + 香槟金）
- `src/components/FestiveCanvas.tsx` —— 烟花 + 金色粒子（单 Canvas，rAF）
- `src/components/Lightbox.tsx` —— 全屏图片预览（双指缩放 / 双击放大 / ESC 关闭）
- `src/components/ShareSheet.tsx` —— 分享弹层（二维码 / 复制链接 / 1080×1440 竖版卡片）
- `public/img/` —— 由原海报裁切的素材（PANGU 标志、WKF/IJF 徽章、二维码、成品照片、吉祥物）
- `assets-src/` —— 用户提供的原始素材（海报原图 / 元旦海报 / 二维码）

## 文案
严格按活动海报（热转印 宠粉福利来袭）原文，未改字、未漏字：
- 福利①｜下单满额赠：购买道服 常服类产品满469元，获得免费热转印1次
- 福利②｜互动即赠：店铺5★好评返图，截图私信客服，获得免费热转印1次
- 注意事项 4 条（与海报一致）

## 链接
- 查看详情（左）→ https://www.mootostore.com/product/P-1798686748388
- 查看店铺（右）→ https://www.mootostore.com/

## 运行
```bash
npm install
npm run dev      # 本地开发
npm run build    # 产出 dist/（base 为相对路径，可放在任意目录）
npm run preview
```
