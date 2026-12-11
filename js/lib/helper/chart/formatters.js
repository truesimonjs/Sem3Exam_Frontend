function formatChartPrice(value) {
  return Number.isFinite(value) ? value.toFixed(2).replace('.', ',') : '—'
}

function formatChartHour(hour) {
  return String(hour % 24).padStart(2, '0')
}

function formatChartQuarterHour(interval) {
  const normalizedInterval = ((interval % 96) + 96) % 96
  const hour = Math.floor(normalizedInterval / 4)
  const minute = (normalizedInterval % 4) * 15
  return `${formatChartHour(hour)}:${String(minute).padStart(2, '0')}`
}

function getChartPriceLevel(price, priceThresholds) {
  if (!Number.isFinite(price)) return 'Ingen prisdata'
  if (price < priceThresholds.goodPrice) return 'God pris'
  if (price > priceThresholds.expensivePrice) return 'Dyr pris'
  return 'Middel pris'
}

function getChartPriceColor(price, priceThresholds) {
  const priceLevel = getChartPriceLevel(price, priceThresholds)
  if (priceLevel === 'God pris') return '#07855f'
  if (priceLevel === 'Dyr pris') return '#d74b4b'
  return '#d78a00'
}
