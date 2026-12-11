function createDashboardData(prices, currentQuarterHour, priceArea, priceThresholds, date = new Date()) {
  if (!Array.isArray(prices) || !prices.some(Number.isFinite)) return null

  const hourlyPrices = []
  for (let index = 0; index < prices.length; index += 4) {
    const availablePrices = prices.slice(index, index + 4).filter(Number.isFinite)
    hourlyPrices.push(
      availablePrices.length
        ? availablePrices.reduce((total, price) => total + price, 0) / availablePrices.length
        : null,
    )
  }

  const availableHourlyPrices = hourlyPrices.filter(Number.isFinite)
  const averagePrice =
    availableHourlyPrices.reduce((total, price) => total + price, 0) /
    availableHourlyPrices.length
  const priceNow = prices[currentQuarterHour]
  const currentPriceAvailable = Number.isFinite(priceNow)
  const isGoodPrice = currentPriceAvailable && priceNow <= averagePrice
  const cheapestPrice = Math.min(...prices.filter(Number.isFinite))
  const cheapestIntervals = prices.reduce((intervals, price, index) => {
    if (price === cheapestPrice) intervals.push(index)
    return intervals
  }, [])

  const formatPrice = (price) =>
    Number.isFinite(price) ? price.toFixed(2).replace('.', ',') : '—'
  const formatQuarterHour = (interval) => {
    const normalizedInterval = interval % 96
    const hour = Math.floor(normalizedInterval / 4)
    const minute = (normalizedInterval % 4) * 15
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }
  const formatInterval = (index) => {
    const endTime = index === 95 ? '24:00' : formatQuarterHour(index + 1)
    return `${formatQuarterHour(index)}–${endTime}`
  }
  const weekday = new Intl.DateTimeFormat('da-DK', { weekday: 'long' }).format(date)
  const day = new Intl.DateTimeFormat('da-DK', { day: 'numeric' }).format(date)
  const month = new Intl.DateTimeFormat('da-DK', { month: 'long' }).format(date)
  const nextQuarterHour = (currentQuarterHour + 1) % 96
  const priceDifferencePercent =
    !currentPriceAvailable || averagePrice === 0
      ? null
      : Math.round((Math.abs(averagePrice - priceNow) / Math.abs(averagePrice)) * 100)

  return {
    userPrices: {
      date: `${weekday} ${day}. ${month}`.toLocaleUpperCase('da-DK'),
      priceArea,
      goodPrice: formatPrice(priceThresholds.goodPrice),
      expensivePrice: formatPrice(priceThresholds.expensivePrice),
      currentPrice: formatPrice(priceNow),
      currentPriceAvailable,
      currentPeriod: `${formatQuarterHour(currentQuarterHour)}–${formatQuarterHour(nextQuarterHour)}`,
      priceDifferencePercent,
      isGoodPrice,
    },
    priceSummary: {
      cheapestPeriod: `Kl. ${formatInterval(cheapestIntervals[0])}`,
      cheapestPrice: formatPrice(cheapestPrice),
      otherCheapestPeriods: cheapestIntervals.slice(1).map(formatInterval),
      averagePrice: formatPrice(averagePrice),
    },
  }
}
