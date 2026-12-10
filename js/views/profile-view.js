app.component("profile-view", {
  data() {
    return {
      profile: null,
      priceThresholds: null,
      profileError: null,
      startResults: null,
      startError: null,
      activeTab: "settings",
    };
  },
  methods: {
    formatPrice(price) {
      return Number(price).toFixed(2).replace(".", ",");
    },
    formatDifference(difference) {
      const sign = difference > 0 ? "+" : "";
      return `${sign}${this.formatPrice(difference)}`;
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString("da-DK", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },
    async handleProfileUpdated(data) {
      this.profile = data.profile;
      this.priceThresholds = data.priceThresholds;
      window.dispatchEvent(new Event('auth-state-changed'));
      await this.$router.push({ name: 'home' });
    },
    async loadProfile() {
      try {
        const data = await fetchProfileData();
        this.profile = data.profile;
        this.priceThresholds = data.priceThresholds;
      } catch (error) {
        console.error("Unable to load profile data", error);
        this.profileError = "Profiloplysninger kunne ikke indlæses. Prøv igen senere.";
      }
    },
    async loadStartResults() {
      try {
        this.startResults = await fetchStartResults();
      } catch (error) {
        console.error("Failed to fetch start endpoint results", error);
        this.startError = "Resultaterne kunne ikke indlæses. Prøv igen senere.";
      }
    },
  },
  mounted() {
    this.loadProfile();
    this.loadStartResults();
  },
  template: `
    <main class="profile-page">
      <header class="profile-page-heading">
        <h1>Min profil</h1>
        <p>Administrer dine oplysninger, prisgrænser og startresultater.</p>
      </header>

      <div class="profile-layout">
        <nav class="profile-tabs" role="tablist" aria-label="Profilindstillinger" aria-orientation="vertical">
          <button
            id="profile-settings-tab"
            class="profile-tab"
            :class="{ 'profile-tab--active': activeTab === 'settings' }"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'settings'"
            aria-controls="profile-settings-panel"
            @click="activeTab = 'settings'"
          >Brugerindstillinger</button>
          <button
            id="profile-results-tab"
            class="profile-tab"
            :class="{ 'profile-tab--active': activeTab === 'results' }"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'results'"
            aria-controls="profile-results-panel"
            @click="activeTab = 'results'"
          >Startresultater</button>
        </nav>

        <div class="profile-panels">
          <section
            id="profile-settings-panel"
            class="profile-card"
            role="tabpanel"
            aria-labelledby="profile-settings-tab"
            tabindex="0"
            v-show="activeTab === 'settings'"
          >
            <update-profile
              v-if="profile && priceThresholds"
              :profile="profile"
              :price-thresholds="priceThresholds"
              @profile-updated="handleProfileUpdated"
            />
            <p v-else-if="profileError" class="load-message" role="alert">{{ profileError }}</p>
            <p v-else class="load-message" role="status">Indlæser profiloplysninger...</p>
          </section>

          <section
            id="profile-results-panel"
            class="profile-card"
            role="tabpanel"
            aria-labelledby="profile-results-tab"
            tabindex="0"
            v-show="activeTab === 'results'"
          >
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
          </section>
        </div>
      </div>
    </main>
  `,
});
