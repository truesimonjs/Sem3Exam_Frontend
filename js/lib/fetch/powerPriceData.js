const powerPriceApiUrl = 'https://sem3examapi-epe2azbde0gydud3.norwayeast-01.azurewebsites.net/api/PowerPrice'

function formatPowerPriceDate(date) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
    throw new TypeError('A valid date is required to retrieve power prices.')
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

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
