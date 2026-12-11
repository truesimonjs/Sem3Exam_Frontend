async function fetchPricesForPeriod(date = new Date(), period = 'day', area = 'dk1') {
  if (period !== 'day' && period !== 'week') {
    throw new RangeError(`Unsupported price period: ${period}`)
  }

  formatPowerPriceDate(date)

  if (period === 'day') {
    return fetchPowerPricesForDay(date, area)
  }

  const monday = new Date(date)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))

  return Promise.all(
    Array.from({ length: 7 }, (_, index) => {
      const currentDay = new Date(monday)
      currentDay.setDate(monday.getDate() + index)
      return fetchPowerPricesForDay(currentDay, area)
    }),
  )
}
