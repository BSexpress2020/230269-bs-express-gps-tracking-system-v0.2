
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // The third parameter '' means load all env vars regardless of prefix
  // Fix: Cast process to any to handle missing Node.js types context in some configurations
  const env = loadEnv(mode, (process as any).cwd(), '');

  return {
    plugins: [react()],
    base: './', // สำคัญสำหรับ GitHub Pages
    build: {
      outDir: 'dist',
      sourcemap: false
    },
    define: {
      // แทนที่ process.env.API_KEY ด้วยค่าจริงจาก environment variable (VITE_API_KEY)
      // การใช้ JSON.stringify จำเป็นเพื่อให้ค่าถูกแทนที่เป็น string ในโค้ด
      'process.env.API_KEY': JSON.stringify(env.VITE_API_KEY || process.env.API_KEY || '')
    }
  };
});
