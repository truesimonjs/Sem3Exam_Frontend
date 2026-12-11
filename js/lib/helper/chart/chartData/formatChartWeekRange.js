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
