app.component("update-profile", {
  props: {
    profile: { type: Object, required: true },
    priceThresholds: { type: Object, required: true },
  },
  emits: ["profile-updated"],
  data() {
    return {
      formProfile: { ...this.profile },
      formThresholds: { ...this.priceThresholds },
      isSaving: false,
      changesSaved: false,
      saveError: null,
    };
  },
  methods: {
    formatPrice(price) {
      return Number(price).toFixed(2).replace(".", ",");
    },
    markUnsaved() {
      this.changesSaved = false;
      this.saveError = null;
    },
    async saveChanges() {
      this.markUnsaved();
      if (this.formThresholds.goodPrice >= this.formThresholds.expensivePrice) {
        this.saveError = "Den gode pris skal være lavere end den dyre pris.";
        return;
      }

      this.isSaving = true;
      try {
        const updated = await updateProfileData(this.formProfile, this.formThresholds);
        this.formProfile = { ...updated.profile };
        this.formThresholds = { ...updated.priceThresholds };
        this.changesSaved = true;
        this.$emit("profile-updated", updated);
      } catch (error) {
        console.error("Unable to update profile", error);
        this.saveError = "Profilændringer kunne ikke gemmes. Prøv igen senere.";
      } finally {
        this.isSaving = false;
      }
    },
  },
  template: `
    <form class="profile-settings-form" @submit.prevent="saveChanges">
      <section class="profile-settings-section" aria-labelledby="profile-area-heading">
        <div class="section-heading">
          <h2 id="profile-area-heading">Prisområde</h2>
          <p>Vælg dit prisområde.</p>
        </div>

        <div class="row g-3">
          <div class="col-12 col-md-6">
            <label for="price-area" class="form-label">Vælg prisområde</label>
            <select
              id="price-area"
              v-model="formProfile.priceArea"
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

      <section class="profile-settings-section" aria-labelledby="profile-thresholds-heading">
        <div class="section-heading">
          <h2 id="profile-thresholds-heading">Dine prisgrænser</h2>
          <p>Vælg hvornår strømlyset skal skifte farve.</p>
        </div>

        <div class="threshold-grid">
          <div class="threshold-control">
            <div class="threshold-label-row">
              <label for="good-price" class="form-label">God pris er under</label>
              <output for="good-price" class="threshold-value threshold-value--good">
                {{ formatPrice(formThresholds.goodPrice) }} kr./kWh
              </output>
            </div>
            <input
              id="good-price"
              v-model.number="formThresholds.goodPrice"
              class="form-range price-range"
              name="goodPrice"
              type="range"
              min="0"
              max="1.6"
              step="0.05"
              :aria-valuetext="\`\${formatPrice(formThresholds.goodPrice)} kr. per kWh\`"
              @input="markUnsaved"
            >
          </div>

          <div class="threshold-control">
            <div class="threshold-label-row">
              <label for="expensive-price" class="form-label">Dyr pris er over</label>
              <output for="expensive-price" class="threshold-value threshold-value--expensive">
                {{ formatPrice(formThresholds.expensivePrice) }} kr./kWh
              </output>
            </div>
            <input
              id="expensive-price"
              v-model.number="formThresholds.expensivePrice"
              class="form-range price-range"
              name="expensivePrice"
              type="range"
              min="0"
              max="4.5"
              step="0.05"
              :aria-valuetext="\`\${formatPrice(formThresholds.expensivePrice)} kr. per kWh\`"
              @input="markUnsaved"
            >
          </div>
        </div>

        <div class="price-scale" role="img" aria-label="Prisniveau fra god over middel til dyr">
          <span>God</span>
          <span>Middel</span>
          <span>Dyr</span>
        </div>
      </section>

      <p v-if="saveError" class="load-message" role="alert">{{ saveError }}</p>
      <div class="form-actions">
        <button class="btn save-button" type="submit" :disabled="isSaving">
          {{ isSaving ? "Gemmer..." : "Gem ændringer" }}
        </button>
        <span v-if="changesSaved" class="save-feedback" role="status">
          Ændringer gemt.
        </span>
      </div>
    </form>
  `,
});