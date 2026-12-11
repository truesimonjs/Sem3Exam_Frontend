function createQuarterHourlyTooltipRows(prices, startQuarterHour) {
  return prices
    .map((price, index) => {
      if (!Number.isFinite(price)) return ''

      return `
        <li>
          <span>${formatChartQuarterHour(startQuarterHour + index)}–${formatChartQuarterHour(
            startQuarterHour + index + 1,
          )}</span>
          <strong>${formatChartPrice(price)} kr./kWh</strong>
        </li>`
    })
    .join('')
}

function createHourlyTooltipRows(prices) {
  return prices
    .map((price, hour) => {
      if (!Number.isFinite(price)) return ''

      return `
        <li>
          <span>${formatChartHour(hour)}:00–${formatChartHour((hour + 1) % 24)}:00</span>
          <strong>${formatChartPrice(price)} kr./kWh</strong>
        </li>`
    })
    .join('')
}
