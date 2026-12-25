import { execSync } from 'node:child_process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function run(cmd) {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return ''
  }
}

// Identifica cada build por el commit del que sale y su fecha, para poder decir
// "esto se desplegó el día X" si alguien pregunta por qué algo cambió.
const commit = run('git rev-parse --short HEAD') || process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'dev'
const commitDate = run('git log -1 --format=%cI') || new Date().toISOString()

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_COMMIT__: JSON.stringify(commit),
    __APP_BUILD_DATE__: JSON.stringify(commitDate),
  },
})
