app.component("profile-view", {
  data() {
    return {
      profile: null,
      priceThresholds: null,
      loadError: null,
      changesSaved: false,
    };
  },
  methods: {
    formatPrice(price) {
      return price.toFixed(2).replace('.', ',');
    },
    saveChanges() {
      this.changesSaved = true
    },
    markUnsaved() {
      this.changesSaved = false
    },
  },
  async mounted() {
    try {
      const data = await fetchProfileData()
      this.profile = data.profile
      this.priceThresholds = data.priceThresholds
    } catch (error) {
      console.error('Unable to load profile data', error)
      this.loadError = 'Profiloplysninger kunne ikke indlæses. Prøv igen senere.'
    }
  },
  template: `
    <main class="profile-page">
        <p v-if="loadError" class="load-message" role="alert">{{ loadError }}</p>
        <form
          v-else-if="profile && priceThresholds"
          class="profile-card"
          @submit.prevent="saveChanges"
        >
          <section aria-labelledby="personal-info-heading">
            <div class="section-heading">
              <h1 id="personal-info-heading">Personlige oplysninger</h1>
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
          </section>

          <section class="threshold-section" aria-labelledby="price-threshold-heading">
            <div class="section-heading">
              <h2 id="price-threshold-heading">Dine prisgrænser</h2>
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
          </section>

          <div class="form-actions">
            <button class="btn save-button" type="submit">Gem ændringer</button>
            <span v-if="changesSaved" class="save-feedback" role="status">
              Ændringer gemt lokalt.
            </span>
          </div>
        </form>
        <p v-else class="load-message" role="status">Indlæser profiloplysninger...</p>
      </main>
  `,
});
