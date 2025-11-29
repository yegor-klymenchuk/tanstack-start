import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import viteTsConfigPaths from 'vite-tsconfig-paths'
import tailwindcss from '@tailwindcss/vite'

const config = defineConfig({
  plugins: [
    devtools(),
    // nitro(),
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart({
      prerender: {
        // Enable prerendering
        enabled: true,

        // Enable if you need pages to be at `/page/index.html` instead of `/page.html`
        autoSubfolderIndex: true,

        // Automatically discover and prerender static routes
        autoStaticPathsDiscovery: true,

        // Extract links from HTML and prerender them too
        crawlLinks: true,

        // Filter the routes to prerender
        filter: ({ path }) => path.startsWith('/demo/start/ssr/static'),

        // Don't fail the build if prerendering errors occur
        failOnError: false,

        // Callback when page is successfully rendered
        onSuccess: ({ page }) => {
          console.log(`✓ Prerendered ${page.path}`)
        },
      },
      sitemap: {
        host: 'https://localhost:3000',
      },
    }),
    viteReact(),
  ],
})

export default config
