import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Dev-only endpoint for the on-page blog editor (src/components/BlogPost.tsx):
// writes the edited Markdown back to src/blog/content/. Not part of the build.
function blogEditor(): Plugin {
  const dir = resolve(__dirname, 'src/blog/content')
  return {
    name: 'blog-editor',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__blog/save', (req, res) => {
        // the custom header can't be sent cross-site without a CORS preflight
        if (req.method !== 'POST' || req.headers['x-blog-editor'] !== '1') {
          res.statusCode = 403
          return res.end('forbidden')
        }
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
          if (body.length > 1_000_000) req.destroy()
        })
        req.on('end', () => {
          try {
            const { file, content } = JSON.parse(body)
            if (typeof file !== 'string' || !/^[a-z0-9-]+\.(fi|en)\.md$/.test(file)) throw new Error('bad file name')
            if (typeof content !== 'string' || !content.startsWith('---\n')) throw new Error('bad content')
            writeFileSync(resolve(dir, file), content)
            res.end('ok')
          } catch (err) {
            res.statusCode = 400
            res.end(String(err instanceof Error ? err.message : err))
          }
        })
      })
    },
  }
}

// Relative base so the same build works both at the steellabs.io custom-domain root
// and at the https://tapioteras.github.io/steellabs-homepage/ fallback subpath.
export default defineConfig({
  plugins: [react(), blogEditor()],
  base: './',
})
