app.component("profile-start-results", {
  data() {
    return {
      startResults: null,
      startError: null,
    }
  },
  methods: {
    formatPrice(price) {
      return Number(price).toFixed(2).replace(".", ",")
    },
    formatDifference(difference) {
      const sign = difference > 0 ? "+" : ""
      return `${sign}${this.formatPrice(difference)}`
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString("da-DK", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    },
    async loadStartResults() {
      try {
        this.startResults = await fetchStartResults()
      } catch (error) {
        console.error("Failed to fetch start endpoint results", error)
        this.startError = "Resultaterne kunne ikke indlæses. Prøv igen senere."
      }
    },
  },
  mounted() {
    this.loadStartResults()
  },
  template: `
    <div class="profile-start-results">
      <div class="section-heading">
        <h2>Resultater fra start</h2>
        <p>Daglige prisoversigter fra start-endpointet.</p>
      </div>
      <p v-if="startError" class="load-message" role="alert">{{ startError }}</p>
      <p v-else-if="startResults === null" class="load-message" role="status">
        Indlæser startresultater...
      </p>
      <p v-else-if="startResults.length === 0" class="load-message" role="status">
        Der er ingen startresultater at vise.
      </p>
      <div v-else class="table-responsive">
        <table class="table start-results-table">
          <thead>
            <tr>
              <th scope="col">Dato</th>
              <th scope="col">Dagsgennemsnit</th>
              <th scope="col">Aktuel pris</th>
              <th scope="col">Forskel</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="result in startResults" :key="result.id">
              <th scope="row">{{ formatDate(result.date) }}</th>
              <td>{{ formatPrice(result.dailyAverage) }} kr./MWh</td>
              <td>{{ formatPrice(result.currentPrice) }} kr./MWh</td>
              <td :class="result.difference > 0 ? 'difference--high' : 'difference--low'">
                {{ formatDifference(result.difference) }} kr./MWh
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
})