function createPriceChartTooltip(
  { series, seriesIndex, dataPointIndex },
  {
    chartData,
    activeView,
    selectedWeekPrices,
    displayedDayPrices,
    showQuarterHourly,
    quarterHourlyCategories,
  },
) {
  const price = series[seriesIndex][dataPointIndex]
  if (!Number.isFinite(price)) return ''

  const label = chartData.categories[dataPointIndex]
  if (activeView === 'week') {
    const dayPrices = selectedWeekPrices[dataPointIndex] || []
    const hourlyPrices = averageQuarterHourlyPrices(dayPrices)

    return `
      <div class="price-chart-tooltip">
        <h3>${label}</h3>
        <p class="price-chart-tooltip-summary">Dagsgennemsnit: ${formatChartPrice(price)} kr./kWh</p>
        <strong>Gennemsnit pr. time</strong>
        <ul>${createHourlyTooltipRows(hourlyPrices)}</ul>
      </div>`
  }

  const dayPrices = displayedDayPrices
  const [firstHour, firstMinute] = showQuarterHourly && quarterHourlyCategories.length
    ? quarterHourlyCategories[0].split(':').map(Number)
    : [0, 0]
  const startQuarterHour = showQuarterHourly
    ? firstHour * 4 + firstMinute / 15 + dataPointIndex
    : dataPointIndex * 4
  const hourStart = Math.floor(startQuarterHour / 4) * 4
  const quarterHourlyPrices = dayPrices.slice(hourStart, hourStart + 4)
  const availableHourlyPrices = quarterHourlyPrices.filter(Number.isFinite)
  const hourlyAverage = availableHourlyPrices.length
    ? availableHourlyPrices.reduce((total, quarterPrice) => total + quarterPrice, 0) /
      availableHourlyPrices.length
    : null
  const summary = showQuarterHourly
    ? `Pris i intervallet: ${formatChartPrice(price)} kr./kWh<br>Gennemsnit for timen: ${
        hourlyAverage === null ? '—' : `${formatChartPrice(hourlyAverage)} kr./kWh`
      }`
    : `Timegennemsnit: ${formatChartPrice(price)} kr./kWh`

  return `
    <div class="price-chart-tooltip">
      <h3>${label}</h3>
      <p class="price-chart-tooltip-summary">${summary}</p>
      <strong>Priser hvert 15. minut</strong>
      <ul>${createQuarterHourlyTooltipRows(quarterHourlyPrices, hourStart)}</ul>
    </div>`
}
