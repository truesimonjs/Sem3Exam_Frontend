function createChartData(hourlyPrices) {
  return {
    categories: hourlyPrices.map((_, hour) => `${String(hour).padStart(2, '0')}:00`),
    values: [...hourlyPrices],
  }
}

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

function formatChartWeekRange(date) {
  const start = new Date(date)
  const weekday = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - weekday)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)

  const formatRangeDate = (rangeDate) =>
    new Intl.DateTimeFormat('da-DK', {
      day: 'numeric',
      month: 'short',
    }).format(rangeDate)

  return `${formatRangeDate(start)} – ${formatRangeDate(end)}`
}
