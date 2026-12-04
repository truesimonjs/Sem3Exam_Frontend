app.component("profile-view", {
  data() {
    return {
      profile: null,
      priceThresholds: null,
      profileError: null,
      startResults: null,
      startError: null,
      activeTab: "settings",
      changesSaved: false,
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
    saveChanges() {
      this.changesSaved = true;
    },
    markUnsaved() {
      this.changesSaved = false;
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
            id="profile-thresholds-tab"
            class="profile-tab"
            :class="{ 'profile-tab--active': activeTab === 'thresholds' }"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'thresholds'"
            aria-controls="profile-thresholds-panel"
            @click="activeTab = 'thresholds'"
          >Prisgrænser</button>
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
            <form v-if="profile && priceThresholds" @submit.prevent="saveChanges">
              <div class="section-heading">
                <h2>Personlige oplysninger</h2>
                <p>De oplysninger, der er knyttet til din konto.</p>
              </div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label for="first-name" class="form-label">Fornavn</label>
                  <input
                    id="first-name"
                    v-model="profile.firstName"
                    class="form-control"
                    name="firstName"
                    autocomplete="given-name"
                    required
                    @input="markUnsaved"
                  >
                </div>
                <div class="col-12 col-md-6">
                  <label for="last-name" class="form-label">Efternavn</label>
                  <input
                    id="last-name"
                    v-model="profile.lastName"
                    class="form-control"
                    name="lastName"
                    autocomplete="family-name"
                    required
                    @input="markUnsaved"
                  >
                </div>
                <div class="col-12">
                  <label for="email" class="form-label">E-mailadresse</label>
                  <input
                    id="email"
                    v-model="profile.email"
                    class="form-control"
                    name="email"
                    type="email"
                    autocomplete="email"
                    required
                    @input="markUnsaved"
                  >
                </div>
                <div class="col-12">
                  <label for="price-area" class="form-label">Prisområde</label>
                  <select
                    id="price-area"
                    v-model="profile.priceArea"
                    class="form-select"
                    name="priceArea"
                    @change="markUnsaved"
                  >
                    <option value="DK1">DK1 · Vestdanmark</option>
                    <option value="DK2">DK2 · Østdanmark</option>
                  </select>
                </div>
              </div>

              <div class="form-actions">
                <button class="btn save-button" type="submit">Gem ændringer</button>
                <span v-if="changesSaved" class="save-feedback" role="status">
                  Ændringer gemt lokalt.
                </span>
              </div>
            </form>
            <p v-else-if="profileError" class="load-message" role="alert">{{ profileError }}</p>
            <p v-else class="load-message" role="status">Indlæser profiloplysninger...</p>
          </section>

          <section
            id="profile-thresholds-panel"
            class="profile-card"
            role="tabpanel"
            aria-labelledby="profile-thresholds-tab"
            tabindex="0"
            v-show="activeTab === 'thresholds'"
          >
            <form v-if="priceThresholds" @submit.prevent="saveChanges">
              <div class="section-heading">
                <h2>Dine prisgrænser</h2>
                <p>Vælg hvornår strømlyset skal skifte farve.</p>
              </div>

              <div class="threshold-control">
                <div class="threshold-label-row">
                  <label for="good-price" class="form-label">God pris er under</label>
                  <output for="good-price" class="threshold-value threshold-value--good">
                    {{ formatPrice(priceThresholds.goodPrice) }} kr./kWh
                  </output>
                </div>
                <input
                  id="good-price"
                  v-model.number="priceThresholds.goodPrice"
                  class="form-range price-range"
                  name="goodPrice"
                  type="range"
                  min="0"
                  max="1.6"
                  step="0.05"
                  :aria-valuetext="\`\${formatPrice(priceThresholds.goodPrice)} kr. per kWh\`"
                  @input="markUnsaved"
                >
              </div>

              <div class="threshold-control">
                <div class="threshold-label-row">
                  <label for="expensive-price" class="form-label">Dyr pris er over</label>
                  <output for="expensive-price" class="threshold-value threshold-value--expensive">
                    {{ formatPrice(priceThresholds.expensivePrice) }} kr./kWh
                  </output>
                </div>
                <input
                  id="expensive-price"
                  v-model.number="priceThresholds.expensivePrice"
                  class="form-range price-range"
                  name="expensivePrice"
                  type="range"
                  min="0"
                  max="4.5"
                  step="0.05"
                  :aria-valuetext="\`\${formatPrice(priceThresholds.expensivePrice)} kr. per kWh\`"
                  @input="markUnsaved"
                >
              </div>

              <div class="price-scale" role="img" aria-label="Prisniveau fra god over middel til dyr">
                <span>God</span>
                <span>Middel</span>
                <span>Dyr</span>
              </div>

              <div class="form-actions">
                <button class="btn save-button" type="submit">Gem ændringer</button>
                <span v-if="changesSaved" class="save-feedback" role="status">
                  Ændringer gemt lokalt.
                </span>
              </div>
            </form>
            <p v-else-if="profileError" class="load-message" role="alert">{{ profileError }}</p>
            <p v-else class="load-message" role="status">Indlæser prisgrænser...</p>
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
