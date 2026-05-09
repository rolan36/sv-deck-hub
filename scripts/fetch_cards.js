// 从官方 API 抓取全量卡牌数据，保存为 JSON
// 用法: node scripts/fetch_cards.js

import https from 'https'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const BASE = 'https://shadowverse-wb.com'
const LANG = 'chs'
const FORMAT = 2 // 2=无限环境

// class: 0=Neutral, 1=Elf, 2=Royal, 3=Witch, 4=Dragon, 5=Nightmare, 6=Bishop, 7=Nemesis
const CLASS_MAP = {
  0: { name: '中立', en: 'Neutral' },
  1: { name: '精灵', en: 'Forest' },
  2: { name: '皇家护卫', en: 'Sword' },
  3: { name: '巫师', en: 'Rune' },
  4: { name: '龙族', en: 'Dragon' },
  5: { name: '梦魇', en: 'Shadow' },
  6: { name: '主教', en: 'Haven' },
  7: { name: '超越者', en: 'Portal' },
}

const TYPE_MAP = { 1: '从者', 2: '护符', 3: '护符', 4: '法术' }
const RARITY_MAP = { 1: '铜', 2: '银', 3: '金', 4: '虹' }

function fetch(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: { Lang: LANG },
    }, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try { resolve(JSON.parse(data)) }
        catch (e) { reject(new Error(`Parse error: ${e.message}\nData: ${data.slice(0, 200)}`)) }
      })
    })
    req.on('error', reject)
  })
}

async function main() {
  const allCards = []
  const classes = [0, 1, 2, 3, 4, 5, 6, 7]

  for (const classId of classes) {
    const cls = CLASS_MAP[classId]
    console.log(`Fetching class ${classId} (${cls.name})...`)

    try {
      const res = await fetch(`${BASE}/web/DeckBuilder/cards?class=${classId}&battle_format=${FORMAT}`)
      if (res.error_code) {
        console.error(`  Error: ${res.error_code} - ${res.error_message || 'unknown'}`)
        continue
      }

      const details = res.data?.card_details || {}
      const count = Object.keys(details).length
      console.log(`  Got ${count} cards`)

      for (const [cardId, card] of Object.entries(details)) {
        const c = card.common
        allCards.push({
          id: Number(cardId),
          base_card_id: c.base_card_id,
          card_resource_id: c.card_resource_id || 0,
          name: c.name,
          name_ruby: c.name_ruby || '',
          cost: c.cost,
          type: c.type,
          type_name: TYPE_MAP[c.type] || '未知',
          class: c.class,
          class_name: CLASS_MAP[c.class]?.name || '未知',
          class_en: CLASS_MAP[c.class]?.en || 'Unknown',
          rarity: c.rarity,
          rarity_name: RARITY_MAP[c.rarity] || '未知',
          atk: c.atk || 0,
          life: c.life || 0,
          tribes: c.tribes || [],
          skill_text: (c.skill_text || '').replace(/<color=Keyword>/g, '').replace(/<\/color>/g, ''),
          flavour_text: (c.flavour_text || '').replace(/<color=Keyword>/g, '').replace(/<\/color>/g, ''),
          card_set_id: c.card_set_id,
          cv: c.cv || '',
          illustrator: c.illustrator || '',
          card_image_hash: c.card_image_hash || '',
          card_banner_image_hash: c.card_banner_image_hash || '',
          deck_enabled_num: c.deck_enabled_num || 3,
          is_token: c.is_token || false,
          is_include_rotation: c.is_include_rotation || false,
          evo: card.evo || null,
        })
      }
    } catch (e) {
      console.error(`  Failed: ${e.message}`)
    }

    // 间隔避免被限流
    await new Promise(r => setTimeout(r, 500))
  }

  // 按 class + cost 排序
  allCards.sort((a, b) => a.class - b.class || a.cost - b.cost || a.id - b.id)

  const outputPath = join(__dirname, '..', 'src', 'data', 'cards_full.json')
  fs.writeFileSync(outputPath, JSON.stringify(allCards, null, 2), 'utf-8')
  console.log(`\nDone! Saved ${allCards.length} cards to src/data/cards_full.json`)

  // 输出统计
  const stats = {}
  for (const c of allCards) {
    const key = `${c.class} - ${c.class_name}`
    stats[key] = (stats[key] || 0) + 1
  }
  console.log('\nCard count by class:')
  for (const [k, v] of Object.entries(stats)) {
    console.log(`  ${k}: ${v}`)
  }
}

main().catch(console.error)
