const powerPriceApiUrl = 'https://sem3examapi-epe2azbde0gydud3.norwayeast-01.azurewebsites.net/api/PowerPrice'

async function fetchPowerPricesForDay(date, area) {
  if (typeof area !== 'string' || area.trim().length === 0) {
    throw new TypeError('A price area is required to retrieve power prices.')
  }

  const normalizedArea = encodeURIComponent(area.trim().toUpperCase())
  const response = await axios.get(
    `${powerPriceApiUrl}/${normalizedArea}/${formatPowerPriceDate(date)}`,
  )

  if (!Array.isArray(response.data)) {
    throw new Error('The power-price endpoint returned an invalid response.')
  }

  const records = response.data
    .map((record) => {
      const timeDK = record && (record.timeDK ?? record.TimeDK)
      const price = record && (record.dayAheadPriceDKK ?? record.DayAheadPriceDKK)
      const timestamp = new Date(timeDK)

      if (!Number.isFinite(timestamp.getTime()) || !Number.isFinite(price)) {
        throw new Error('The power-price endpoint returned invalid price records.')
      }

      return { timestamp, price: price / 1000 }
    })
    .sort((left, right) => left.timestamp - right.timestamp)

  const quarterHourlyPrices = Array(96).fill(null)
  records.forEach(({ timestamp, price }) => {
    if (
      timestamp.getFullYear() !== date.getFullYear() ||
      timestamp.getMonth() !== date.getMonth() ||
      timestamp.getDate() !== date.getDate()
    ) {
      return
    }

    const interval = timestamp.getHours() * 4 + Math.floor(timestamp.getMinutes() / 15)
    quarterHourlyPrices[interval] = price
  })

  return quarterHourlyPrices
}
