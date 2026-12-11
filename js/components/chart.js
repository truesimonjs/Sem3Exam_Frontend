app.component("price-chart", {
  props: {
    quarterHourlyPrices: { type: Array, required: true },
    priceArea: { type: String, required: true },
    priceThresholds: { type: Object, required: true },
  },
  data() {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (today.getDay() + 6) % 7);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return {
      selectedWeek: [monday, sunday],
      selectedDay: today,
      activeView: 'day',
      showQuarterHourly: false,
      selectedDayPrices: null,
      selectedWeekPrices: null,
      isLoadingPrices: false,
      priceLoadError: null,
      priceRequestId: 0,
      priceChart: null,
    };
  },
  computed: {
    weekDate() {
      const value = Array.isArray(this.selectedWeek)
        ? this.selectedWeek.find((date) => date instanceof Date)
        : this.selectedWeek

      return value instanceof Date ? value : new Date()
    },
    isSelectedDayToday() {
      const now = new Date()
      return (
        this.selectedDay.getFullYear() === now.getFullYear() &&
        this.selectedDay.getMonth() === now.getMonth() &&
        this.selectedDay.getDate() === now.getDate()
      )
    },
    displayedDayPrices() {
      return this.isSelectedDayToday
        ? this.quarterHourlyPrices
        : this.selectedDayPrices || []
    },
    quarterHourlyChartData() {
      const quarterHourlyPrices = this.displayedDayPrices
      const now = new Date()
      const currentQuarterHour = Math.floor((now.getHours() * 60 + now.getMinutes()) / 15)

      return createQuarterHourlyChartData(
        quarterHourlyPrices,
        this.isSelectedDayToday ? currentQuarterHour : 0,
      )
    },
    chartData() {
      return this.activeView === 'week'
        ? createWeekChartData(this.weekDate, this.selectedWeekPrices || [])
        : this.showQuarterHourly
          ? this.quarterHourlyChartData
          : createChartData(averageQuarterHourlyPrices(this.displayedDayPrices));
    },
    formattedDay() {
      return new Intl.DateTimeFormat('da-DK', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(this.selectedDay);
    },
    formattedWeek() {
      return formatChartWeekRange(this.weekDate)
    },
    chartTitle() {
      return this.activeView === 'week' ? 'Prisudvikling for ugen' : 'Prisudvikling for dagen';
    },
    chartColumnWidth() {
      if (this.activeView === 'week') return '48%'
      return this.showQuarterHourly ? '35%' : '65%'
    },
    chartDescription() {
      return this.activeView === 'week'
        ? `Gennemsnitspris pr. dag · ${this.formattedWeek} · kr./kWh`
        : `${
            this.showQuarterHourly ? 'Pris hvert 15. minut' : 'Pris pr. time'
          } · ${this.formattedDay} · kr./kWh`;
    },
  },
  methods: {
    createChartOptions(data) {
      return createPriceChartOptions(data, {
        chartColumnWidth: this.chartColumnWidth,
        activeView: this.activeView,
        showQuarterHourly: this.showQuarterHourly,
        quarterHourlyCategories: this.quarterHourlyChartData.categories,
        priceThresholds: this.priceThresholds,
        tooltipState: {
          chartData: this.chartData,
          activeView: this.activeView,
          selectedWeekPrices: this.selectedWeekPrices || [],
          displayedDayPrices: this.displayedDayPrices,
          showQuarterHourly: this.showQuarterHourly,
          quarterHourlyCategories: this.quarterHourlyChartData.categories,
        },
      })
    },
    selectWeek(value) {
      const date = Array.isArray(value)
        ? value.find((item) => item instanceof Date)
        : value

      if (date instanceof Date) {
        this.activeView = 'week'
        this.loadWeekPrices(date)
      }
    },
    selectDay(value) {
      if (value instanceof Date) {
        this.activeView = 'day'
        this.loadDayPrices(value)
      }
    },
    async loadDayPrices(date) {
      const requestId = ++this.priceRequestId
      if (
        date.getFullYear() === new Date().getFullYear() &&
        date.getMonth() === new Date().getMonth() &&
        date.getDate() === new Date().getDate()
      ) {
        this.selectedDayPrices = this.quarterHourlyPrices
        this.priceLoadError = null
        this.isLoadingPrices = false
        return
      }

      this.isLoadingPrices = true
      this.selectedDayPrices = null
      this.priceLoadError = null

      try {
        const prices = await fetchPricesForPeriod(date, 'day', this.priceArea)
        if (requestId !== this.priceRequestId) return
        this.selectedDayPrices = prices
        if (!prices.some(Number.isFinite)) {
          this.priceLoadError = 'Ingen prisdata for den valgte dag.'
        }
      } catch (error) {
        if (requestId !== this.priceRequestId) return
        console.error('Unable to load prices for selected day', error)
        this.priceLoadError = 'Prisdata kunne ikke indlæses for den valgte dag.'
      } finally {
        if (requestId === this.priceRequestId) this.isLoadingPrices = false
      }
    },
    async loadWeekPrices(date) {
      const requestId = ++this.priceRequestId
      this.isLoadingPrices = true
      this.selectedWeekPrices = null
      this.priceLoadError = null

      try {
        const prices = await fetchPricesForPeriod(date, 'week', this.priceArea)
        if (requestId !== this.priceRequestId) return
        this.selectedWeekPrices = prices
        if (prices.every((dayPrices) => !dayPrices.some(Number.isFinite))) {
          this.priceLoadError = 'Ingen prisdata for den valgte uge.'
        }
      } catch (error) {
        if (requestId !== this.priceRequestId) return
        console.error('Unable to load prices for selected week', error)
        this.priceLoadError = 'Prisdata kunne ikke indlæses for den valgte uge.'
      } finally {
        if (requestId === this.priceRequestId) this.isLoadingPrices = false
      }
    },
  },
  async mounted() {
    if (!this.$refs.chartElement) return;
    this.priceChart = Vue.markRaw(new ApexCharts(this.$refs.chartElement, this.createChartOptions(this.chartData)));
    await this.priceChart.render();
  },
  watch: {
    chartData: {
      handler(data) {
          if (!this.priceChart) return

          const options = this.createChartOptions(data)
          this.priceChart.updateOptions({
            series: options.series,
            colors: options.colors,
            plotOptions: options.plotOptions,
            xaxis: options.xaxis,
            tooltip: options.tooltip,
          })
        },
        deep: true,
    },
    priceThresholds: {
      handler() {
        if (!this.priceChart) return
        this.priceChart.updateOptions({
          colors: this.chartData.values.map((price) =>
            getChartPriceColor(price, this.priceThresholds),
          ),
        })
      },
      deep: true,
    },
  },
  beforeUnmount() {
    if (this.priceChart) {
      this.priceChart.destroy();
    }
  },
  template: `
    <section class="price-history-card" aria-labelledby="price-history-title">
        <div class="price-history-heading">
          <div>
            <h2 id="price-history-title">{{ chartTitle }}</h2>
            <p>{{ chartDescription }}</p>
          </div>
        </div>

        <div class="picker-grid">
          <label class="picker-field">
            <span>Vælg uge</span>
            <vue-date-picker
              v-model="selectedWeek"
              week-picker
              auto-apply
              :enable-time-picker="false"
              :clearable="false"
              format="dd/MM/yyyy"
              aria-label="Vælg uge til prisoversigt"
              @update:model-value="selectWeek"
            />
          </label>
          <label class="picker-field">
            <span>Vælg dag</span>
            <vue-date-picker
              v-model="selectedDay"
              auto-apply
              :enable-time-picker="false"
              :clearable="false"
              format="dd/MM/yyyy"
              aria-label="Vælg dag til prisoversigt"
              @update:model-value="selectDay"
            />
          </label>
        </div>

        <label v-if="activeView === 'day'" class="quarter-hour-toggle">
          <input v-model="showQuarterHourly" type="checkbox">
          <span>Vis priser hvert 15. minut</span>
        </label>

        <p v-if="isLoadingPrices" class="load-message" role="status">Indlæser prisdata...</p>
        <p v-else-if="priceLoadError" class="load-message" role="status">{{ priceLoadError }}</p>
        <div
          ref="chartElement"
          role="img"
          :aria-label="
            activeView === 'week'
              ? 'Gennemsnitlige strømpriser pr. dag for den valgte uge'
              : showQuarterHourly
                ? 'Strømpriser fordelt på 15-minutters intervaller for den valgte dag'
                : 'Strømpriser fordelt på timer for den valgte dag'
          "
        ></div>
      </section>
  `,
});
