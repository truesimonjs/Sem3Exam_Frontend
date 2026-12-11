function createQuarterHourlyChartData(quarterHourlyPrices, startIndex = 0) {
  const prices = quarterHourlyPrices.slice(startIndex)

  return {
    categories: prices.map((_, index) => {
      const quarterHour = startIndex + index
      const hour = Math.floor(quarterHour / 4)
      const minute = (quarterHour % 4) * 15
      return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    }),
    values: prices,
  }
}
