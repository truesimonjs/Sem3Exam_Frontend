function createWeekChartData(date, weeklyPrices) {
  const firstDay = new Date(date)
  const daysSinceMonday = (firstDay.getDay() + 6) % 7
  firstDay.setDate(firstDay.getDate() - daysSinceMonday)

  const categories = []
  const values = []
  for (let day = 0; day < 7; day += 1) {
    const currentDay = new Date(firstDay)
    currentDay.setDate(firstDay.getDate() + day)
    const hourlyPrices = averageQuarterHourlyPrices(weeklyPrices[day] || [])
    const availablePrices = hourlyPrices.filter(Number.isFinite)
    const averagePrice = availablePrices.length
      ? availablePrices.reduce((total, price) => total + price, 0) / availablePrices.length
      : null
    const weekday = new Intl.DateTimeFormat('da-DK', { weekday: 'short' }).format(currentDay)

    categories.push(`${weekday} ${currentDay.getDate()}.`)
    values.push(averagePrice)
  }

  return { categories, values }
}
