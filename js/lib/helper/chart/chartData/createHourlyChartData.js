function createChartData(hourlyPrices) {
  return {
    categories: hourlyPrices.map((_, hour) => `${String(hour).padStart(2, '0')}:00`),
    values: [...hourlyPrices],
  }
}
