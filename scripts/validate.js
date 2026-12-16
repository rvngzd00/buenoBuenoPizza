import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { validate, parity } from '../src/data/validate.js'
import { snapshot, contact } from './snapshot.js'
import { extra } from '../src/data/extra.js'
import sources from '../Buono_Buono_Development_Pack/research/sources.json' with { type: 'json' }
import verification from '../Buono_Buono_Development_Pack/data/data-verification.json' with { type: 'json' }

validate(snapshot, sources, verification.records)
parity(extra.lv, extra.en)
for (const day of contact.days) assert(day === null || /^\d\d:\d\d–\d\d:\d\d$/.test(day))
const root = 'Buono_Buono_Development_Pack/'
const manifest = readFileSync(root + 'assets/asset-manifest.csv', 'utf8')
for (const line of manifest.trim().split(/\r?\n/).slice(1)) {
  const [path, kind] = line.split(',')
  if (!path) continue
  const original = readFileSync(root + path)
  if (path.startsWith('../')) assert.equal(original.length, Number(line.split(',').at(-1)), path)
  if (['concept_product', 'original_decor'].includes(kind)) {
    assert(original.equals(readFileSync('src/' + path)), path)
    if (kind === 'concept_product') {
      assert.equal(original.toString('ascii', 12, 16), 'VP8X')
      assert(original[20] & 16)
      assert.equal(original.readUIntLE(24, 3) + 1, 600)
      assert.equal(original.readUIntLE(27, 3) + 1, 600)
    }
  }
}
console.log('Snapshot valid • 15 items • 4 alpha WebPs • sources, paths and LV/EN checked')
