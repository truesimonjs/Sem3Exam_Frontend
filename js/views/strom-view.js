app.component("strom-view", {
  data() {
    const now = new Date()
    return {
      dailyPrices: null,
      priceArea: null,
      priceThresholds: null,
      currentQuarterHour: Math.floor((now.getHours() * 60 + now.getMinutes()) / 15),
      loadError: null,
      currentQuarterHourTimer: null,
    };
  },
  computed: {
    dashboardData() {
      if (!this.dailyPrices) return null

      const prices = this.dailyPrices
      const availablePrices = prices.filter(Number.isFinite)
      if (availablePrices.length === 0) return null

      const hourlyPrices = averageQuarterHourlyPrices(prices)
      const availableHourlyPrices = hourlyPrices.filter(Number.isFinite)
      const averagePrice =
        availableHourlyPrices.reduce((total, price) => total + price, 0) / availableHourlyPrices.length
      const priceNow = prices[this.currentQuarterHour]
      const currentPriceAvailable = Number.isFinite(priceNow)
      const isGoodPrice = currentPriceAvailable && priceNow <= averagePrice

      const cheapestPrice = Math.min(...availablePrices)
      const cheapestIntervals = prices.reduce((intervals, price, index) => {
        if (price === cheapestPrice) intervals.push(index)
        return intervals
      }, [])

      const nextQuarterHour = (this.currentQuarterHour + 1) % 96
      const cheapestIndex = cheapestIntervals[0]
      const cheapestEndTime = cheapestIndex === 95
        ? '24:00'
        : this.formatQuarterHour(cheapestIndex + 1)
      const priceDifferencePercent =
        !currentPriceAvailable || averagePrice === 0
          ? null
          : Math.round((Math.abs(averagePrice - priceNow) / Math.abs(averagePrice)) * 100)

      const now = new Date()
      const weekday = new Intl.DateTimeFormat('da-DK', { weekday: 'long' }).format(now)
      const day = new Intl.DateTimeFormat('da-DK', { day: 'numeric' }).format(now)
      const month = new Intl.DateTimeFormat('da-DK', { month: 'long' }).format(now)

      return {
        userPrices: {
          date: `${weekday} ${day}. ${month}`.toLocaleUpperCase('da-DK'),
          priceArea: this.priceArea,
          goodPrice: this.formatPrice(this.priceThresholds.goodPrice),
          expensivePrice: this.formatPrice(this.priceThresholds.expensivePrice),
          currentPrice: this.formatPrice(priceNow),
          currentPriceAvailable,
          currentPeriod: `${this.formatQuarterHour(this.currentQuarterHour)}–${this.formatQuarterHour(
            nextQuarterHour,
          )}`,
          priceDifferencePercent,
          isGoodPrice,
        },
        priceSummary: {
          cheapestPeriod: `Kl. ${this.formatQuarterHour(cheapestIndex)}–${cheapestEndTime}`,
          cheapestPrice: this.formatPrice(cheapestPrice),
          otherCheapestPeriods: cheapestIntervals.slice(1).map((index) => {
            const endTime = index === 95 ? '24:00' : this.formatQuarterHour(index + 1)
            return `${this.formatQuarterHour(index)}–${endTime}`
          }),
          averagePrice: this.formatPrice(averagePrice),
        },
      }
    },
  },
  methods: {
    formatPrice(price) {
      return Number.isFinite(price) ? price.toFixed(2).replace('.', ',') : '—'
    },
    formatHour(hour) {
      return String(hour).padStart(2, '0');
    },
    formatQuarterHour(interval) {
      const normalizedInterval = interval % 96
      const hour = Math.floor(normalizedInterval / 4)
      const minute = (normalizedInterval % 4) * 15
      return `${this.formatHour(hour)}:${String(minute).padStart(2, '0')}`
    },
  },
  async mounted() {
    this.currentQuarterHourTimer = setInterval(() => {
      const now = new Date()
      this.currentQuarterHour = Math.floor((now.getHours() * 60 + now.getMinutes()) / 15)
    }, 60_000)

    try {
      const today = new Date()
      const profileData = getAuthToken()
        ? await fetchProfileData().catch((error) => {
            if (!error.response || error.response.status !== 401) throw error

            localStorage.removeItem('stromAlertToken')
            window.dispatchEvent(new Event('auth-state-changed'))
            return { profile: null, priceThresholds: getDefaultPriceThresholds() }
          })
        : { profile: null, priceThresholds: getDefaultPriceThresholds() }
      const priceArea = profileData.profile ? profileData.profile.priceArea : 'DK1'
      const prices = await fetchPricesForPeriod(today, 'day', priceArea)
      const { goodPrice, expensivePrice } = profileData.priceThresholds

      if (
        !Number.isFinite(goodPrice) ||
        !Number.isFinite(expensivePrice) ||
        goodPrice >= expensivePrice ||
        !Array.isArray(prices) ||
        prices.length !== 96 ||
        prices.some((price) => price !== null && !Number.isFinite(price)) ||
        !prices.some(Number.isFinite)
      ) {
        throw new Error('Daily prices and profile thresholds must be valid.')
      }


      this.priceArea = priceArea
      this.priceThresholds = profileData.priceThresholds
      this.dailyPrices = prices
    } catch (error) {
      console.error('Unable to load dashboard data', error)
      this.loadError = 'Strømdata kunne ikke indlæses. Prøv igen senere.'
    }
  },
  beforeUnmount() {
    clearInterval(this.currentQuarterHourTimer);
  },
  template: `
    <main class="strom-page">
        <div class="strom-page-content">
          <p v-if="loadError" class="load-message" role="alert">{{ loadError }}</p>
          <template v-else-if="dashboardData && dailyPrices">
            <user-prices :data="dashboardData.userPrices" />
            <price-summary
              :data="dashboardData.priceSummary"
              :current-price="dashboardData.userPrices"
            />
            <price-chart
              :quarter-hourly-prices="dailyPrices"
              :price-area="priceArea"
              :price-thresholds="priceThresholds"
            />
          </template>
          <p v-else class="load-message" role="status">Indlæser strømdata...</p>
        </div>
      </main>
  `,
});
