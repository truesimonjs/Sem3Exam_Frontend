app.component("strom-view", {
  data() {
    return {
      dailyPrices: null,
      currentHour: new Date().getHours(),
      loadError: null,
      currentHourTimer: null,
    };
  },
  computed: {
    dashboardData() {
      if (!this.dailyPrices) return null

      const prices = this.dailyPrices
      const averagePrice = prices.reduce((total, price) => total + price, 0) / prices.length
      const priceNow = prices[this.currentHour]
      const isGoodPrice = priceNow <= averagePrice

      let cheapestStartHour = 0
      let cheapestWindowAverage = Number.POSITIVE_INFINITY

      for (let hour = 0; hour < prices.length - 1; hour += 1) {
        const windowAverage = (prices[hour] + prices[hour + 1]) / 2
        if (windowAverage < cheapestWindowAverage) {
          cheapestStartHour = hour
          cheapestWindowAverage = windowAverage
        }
      }

      const nextHour = (this.currentHour + 1) % 24
      const cheapestEndHour = (cheapestStartHour + 2) % 24
      const priceDifferencePercent =
        averagePrice === 0
          ? null
          : Math.round((Math.abs(averagePrice - priceNow) / Math.abs(averagePrice)) * 100)

      const now = new Date()
      const weekday = new Intl.DateTimeFormat('da-DK', { weekday: 'long' }).format(now)
      const day = new Intl.DateTimeFormat('da-DK', { day: 'numeric' }).format(now)
      const month = new Intl.DateTimeFormat('da-DK', { month: 'long' }).format(now)

      return {
        userPrices: {
          date: `${weekday} ${day}. ${month}`.toLocaleUpperCase('da-DK'),
          currentPrice: this.formatPrice(priceNow),
          currentPeriod: `${this.formatHour(this.currentHour)}:00–${this.formatHour(nextHour)}:00`,
          priceDifferencePercent,
          isGoodPrice,
        },
        priceSummary: {
          cheapestPeriod: `Kl. ${this.formatHour(cheapestStartHour)}–${this.formatHour(cheapestEndHour)}`,
          cheapestPrice: this.formatPrice(cheapestWindowAverage),
          averagePrice: this.formatPrice(averagePrice),
        },
      }
    },
  },
  methods: {
    formatPrice(price) {
      return Number(price).toFixed(2).replace('.', ',');
    },
    formatHour(hour) {
      return String(hour).padStart(2, '0');
    },
  },
  async mounted() {
    this.currentHourTimer = setInterval(() => {
      this.currentHour = new Date().getHours()
    }, 60_000)

    try {
      const prices = await fetchTodaysPrices()
      if (
        !Array.isArray(prices) ||
        prices.length !== 24 ||
        prices.some((price) => !Number.isFinite(price))
      ) {
        throw new Error('Daily prices must contain one numeric price for each hour.')
      }

      this.dailyPrices = prices
    } catch (error) {
      console.error('Unable to load daily electricity prices', error)
      this.loadError = 'Strømdata kunne ikke indlæses. Prøv igen senere.'
    }
  },
  beforeUnmount() {
    clearInterval(this.currentHourTimer);
  },
  template: `
    <main class="strom-page">
        <div class="strom-page-content">
          <p v-if="loadError" class="load-message" role="alert">{{ loadError }}</p>
          <template v-else-if="dashboardData && dailyPrices">
            <user-prices :data="dashboardData.userPrices" />
            <price-chart :hourly-prices="dailyPrices" />
            <price-summary :data="dashboardData.priceSummary" />
          </template>
          <p v-else class="load-message" role="status">Indlæser strømdata...</p>
        </div>
      </main>
  `,
});
