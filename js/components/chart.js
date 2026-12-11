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
      const start = new Date(this.weekDate)
      const weekday = (start.getDay() + 6) % 7
      start.setDate(start.getDate() - weekday)
      const end = new Date(start)
      end.setDate(start.getDate() + 6)

      const formatRangeDate = (date) =>
        new Intl.DateTimeFormat('da-DK', {
          day: 'numeric',
          month: 'short',
        }).format(date)

      return `${formatRangeDate(start)} – ${formatRangeDate(end)}`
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
    formatPrice(value) {
      return Number(value).toFixed(2).replace('.', ',');
    },
    formatHour(hour) {
      return String(hour % 24).padStart(2, '0')
    },
    formatQuarterHour(interval) {
      const normalizedInterval = interval % 96
      const hour = Math.floor(normalizedInterval / 4)
      const minute = (normalizedInterval % 4) * 15
      return `${this.formatHour(hour)}:${String(minute).padStart(2, '0')}`
    },
    getPriceLevel(price) {
      if (!Number.isFinite(price)) return 'Ingen prisdata'
      if (price < this.priceThresholds.goodPrice) return 'God pris'
      if (price > this.priceThresholds.expensivePrice) return 'Dyr pris'
      return 'Middel pris'
    },
    getPriceColor(price) {
      const priceLevel = this.getPriceLevel(price)
      if (priceLevel === 'God pris') return '#07855f'
      if (priceLevel === 'Dyr pris') return '#d74b4b'
      return '#d78a00'
    },
    createQuarterHourlyTooltipRows(prices, startQuarterHour) {
      return prices
        .map(
          (price, index) => Number.isFinite(price) ? `
            <li>
              <span>${this.formatQuarterHour(startQuarterHour + index)}–${this.formatQuarterHour(
                startQuarterHour + index + 1,
              )}</span>
              <strong>${this.formatPrice(price)} kr./kWh</strong>
            </li>` : '',
        )
        .join('')
    },
    createHourlyTooltipRows(prices) {
      return prices
        .map(
          (price, hour) => Number.isFinite(price) ? `
            <li>
              <span>${this.formatHour(hour)}:00–${this.formatHour((hour + 1) % 24)}:00</span>
              <strong>${this.formatPrice(price)} kr./kWh</strong>
            </li>` : '',
        )
        .join('')
    },
    createTooltip({ series, seriesIndex, dataPointIndex }) {
      const price = series[seriesIndex][dataPointIndex]
      if (!Number.isFinite(price)) return ''

      const label = this.chartData.categories[dataPointIndex]
      if (this.activeView === 'week') {
        const dayPrices = this.selectedWeekPrices[dataPointIndex] || []
        const hourlyPrices = averageQuarterHourlyPrices(dayPrices)

        return `
          <div class="price-chart-tooltip">
            <h3>${label}</h3>
            <p class="price-chart-tooltip-summary">Dagsgennemsnit: ${this.formatPrice(price)} kr./kWh</p>
            <strong>Gennemsnit pr. time</strong>
            <ul>${this.createHourlyTooltipRows(hourlyPrices)}</ul>
          </div>`
      }

      const dayPrices = this.displayedDayPrices
      const [firstHour, firstMinute] = this.showQuarterHourly
        ? this.quarterHourlyChartData.categories[0].split(':').map(Number)
        : [0, 0]
      const startQuarterHour = this.showQuarterHourly
        ? firstHour * 4 + firstMinute / 15 + dataPointIndex
        : dataPointIndex * 4
      const hourStart = Math.floor(startQuarterHour / 4) * 4
      const hourlyPrices = dayPrices.slice(hourStart, hourStart + 4)
      const availableHourlyPrices = hourlyPrices.filter(Number.isFinite)
      const hourlyAverage = availableHourlyPrices.length
        ? availableHourlyPrices.reduce((total, quarterPrice) => total + quarterPrice, 0) /
          availableHourlyPrices.length
        : null
      const summary = this.showQuarterHourly
        ? `Pris i intervallet: ${this.formatPrice(price)} kr./kWh<br>Gennemsnit for timen: ${
            hourlyAverage === null ? '—' : `${this.formatPrice(hourlyAverage)} kr./kWh`
          }`
        : `Timegennemsnit: ${this.formatPrice(price)} kr./kWh`

      return `
        <div class="price-chart-tooltip">
          <h3>${label}</h3>
          <p class="price-chart-tooltip-summary">${summary}</p>
          <strong>Priser hvert 15. minut</strong>
          <ul>${this.createQuarterHourlyTooltipRows(hourlyPrices, hourStart)}</ul>
        </div>`
    },
    createChartOptions(data) {
      return {
        chart: {
          type: 'bar',
          height: 260,
          toolbar: { show: false },
          fontFamily: 'inherit',
          foreColor: '#71817c',
        },
        series: [
          {
            name: 'Strømpris',
            data: data.values,
          },
        ],
        plotOptions: {
          bar: {
            horizontal: false,
            distributed: true,
            columnWidth: this.chartColumnWidth,
            borderRadius: 3,
          },
        },
        colors: data.values.map((price) => this.getPriceColor(price)),
        legend: { show: false },
        dataLabels: { enabled: false },
        grid: {
          borderColor: '#e8eeeb',
          strokeDashArray: 0,
          padding: { left: 8, right: 8 },
        },
        xaxis: {
          categories: data.categories,
          axisBorder: { show: false },
          axisTicks: { show: false },
          labels: {
            rotate: this.activeView === 'week' ? 0 : -45,
            formatter: (value) =>
              this.activeView === 'day' &&
              this.showQuarterHourly &&
              value !== this.quarterHourlyChartData.categories[0] &&
              !String(value).endsWith(':00')
                ? ''
                : value,
            style: { fontSize: '10px' },
          },
        },
        yaxis: {
          min: 0,
          labels: {
            formatter: this.formatPrice,
            style: { fontSize: '11px' },
          },
        },
        tooltip: {
          custom: (context) => this.createTooltip(context),
        },
      }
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

          this.priceChart.updateOptions({
            series: [{ name: 'Strømpris', data: data.values }],
            colors: data.values.map((price) => this.getPriceColor(price)),
            plotOptions: {
              bar: {
                columnWidth: this.chartColumnWidth,
              },
            },
            xaxis: {
              categories: data.categories,
              labels: {
                rotate: this.activeView === 'week' ? 0 : -45,
                formatter: (value) =>
                  this.activeView === 'day' &&
                  this.showQuarterHourly &&
                  value !== this.quarterHourlyChartData.categories[0] &&
                  !String(value).endsWith(':00')
                    ? ''
                    : value,
                style: { fontSize: '10px' },
              },
            },
          })
        },
        deep: true,
    },
    priceThresholds: {
      handler() {
        if (!this.priceChart) return
        this.priceChart.updateOptions({
          colors: this.chartData.values.map((price) => this.getPriceColor(price)),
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
