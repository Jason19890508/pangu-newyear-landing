import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// PANGU SPORTS 元旦活动落地页 —— 独立静态站点，base 用相对路径，可放在任意子目录/对象存储
export default defineConfig({
  plugins: [react()],
  base: './',
});
