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
      if (!this.dailyPrices || !this.priceThresholds) return null

      return createDashboardData(
        this.dailyPrices,
        this.currentQuarterHour,
        this.priceArea,
        this.priceThresholds,
      )
    },
  },
  async mounted() {
    this.currentQuarterHourTimer = setInterval(() => {
      const now = new Date()
      this.currentQuarterHour = Math.floor((now.getHours() * 60 + now.getMinutes()) / 15)
    }, 60_000)

    try {
      const data = await fetchDashboardData()
      this.priceArea = data.priceArea
      this.priceThresholds = data.priceThresholds
      this.dailyPrices = data.prices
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
