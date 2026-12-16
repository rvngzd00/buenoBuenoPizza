import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { contact, snapshot } from './scripts/snapshot.js'

const { products, lv } = snapshot
const local = {
  host: '127.0.0.1',
  strictPort: true,
  headers: { 'X-Robots-Tag': 'noindex, nofollow' },
}
export default defineConfig({
  base: './',
  server: {
    ...local,
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/Buono_Buono_Development_Pack/{assets,commercial,research,design}/**',
        '**/restaurant.json',
        '**/reports/**',
      ],
    },
  },
  preview: local,
  define: { __CONTACT__: JSON.stringify(contact) },
  plugins: [
    react(),
    {
      name: 'snapshot-html',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return html
            .replaceAll('{{name}}', contact.name)
            .replace('{{phone}}', contact.phone)
            .replace('{{display}}', contact.phoneDisplay)
            .replace('{{address}}', contact.address)
            .replace('{{notice}}', lv.menu.notice)
            .replace('{{demo}}', lv.footer.demo)
            .replace('{{first}}', products.assets[products.featuredOrder[0]].src)
        },
      },
    },
  ],
})
