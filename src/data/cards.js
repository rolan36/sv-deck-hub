import cardData from './cards_full.json'

export const ALL_CARDS = cardData

const CDN_BASE = 'https://shadowverse-wb.com/uploads/card_image/chs'
const LOCAL_BASE = '/cards'

// 卡牌图片 URL（优先本地，fallback CDN）
export function getCardImageUrl(imageHash) {
  if (!imageHash) return ''
  return `${LOCAL_BASE}/${imageHash}.png`
}

// 卡牌缩略图 URL
export function getCardListImageUrl(imageHash) {
  if (!imageHash) return ''
  return `${LOCAL_BASE}/${imageHash}.png`
}
