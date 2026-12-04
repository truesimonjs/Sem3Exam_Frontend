app.component("price-chart", {
  props: {
    hourlyPrices: { type: Array, required: true },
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
    selectedDayPrices() {
      return this.isSelectedDayToday
        ? this.hourlyPrices
        : createMockHourlyPrices(this.selectedDay);
    },
    chartData() {
      return this.activeView === 'week'
        ? createWeekChartData(this.weekDate)
        : createChartData(this.selectedDayPrices);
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
    chartDescription() {
      return this.activeView === 'week'
        ? `Demodata · gennemsnitspris pr. dag · ${this.formattedWeek} · kr./kWh`
        : `${this.isSelectedDayToday ? '' : 'Demodata · '}Pris pr. time · ${this.formattedDay} · kr./kWh`;
    },
  },
  methods: {
    formatPrice(value) {
      return Number(value).toFixed(2).replace('.', ',');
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
            columnWidth: this.activeView === 'week' ? '48%' : '65%',
            borderRadius: 3,
          },
        },
        colors: ['#07855f'],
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
          y: {
            formatter: (value) => `${this.formatPrice(value)} kr./kWh`,
          },
        },
      }
    },
    selectWeek(value) {
      const date = Array.isArray(value)
        ? value.find((item) => item instanceof Date)
        : value

      if (date instanceof Date) {
        this.activeView = 'week'
      }
    },
    selectDay(value) {
      if (value instanceof Date) {
        this.activeView = 'day'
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
            xaxis: {
              categories: data.categories,
              labels: {
                rotate: this.activeView === 'week' ? 0 : -45,
                style: { fontSize: '10px' },
              },
            },
            plotOptions: {
              bar: {
                columnWidth: this.activeView === 'week' ? '48%' : '65%',
              },
            },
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

        <div
          ref="chartElement"
          role="img"
          :aria-label="
            activeView === 'week'
              ? 'Gennemsnitlige strømpriser pr. dag for den valgte uge'
              : 'Strømpriser fordelt på timer for den valgte dag'
          "
        ></div>
      </section>
  `,
});
