function averageQuarterHourlyPrices(quarterHourlyPrices) {
  const pricesPerHour = 4
  const hourlyPrices = []

  for (let index = 0; index < quarterHourlyPrices.length; index += pricesPerHour) {
    const hourPrices = quarterHourlyPrices.slice(index, index + pricesPerHour)
    const availablePrices = hourPrices.filter(Number.isFinite)
    const averagePrice = availablePrices.length
      ? availablePrices.reduce((total, price) => total + price, 0) / availablePrices.length
      : null
    hourlyPrices.push(averagePrice)
  }

  return hourlyPrices
}
