app.component("profile-view", {
  data() {
    return {
      profile: null,
      priceThresholds: null,
      profileError: null,
      activeTab: "settings",
    };
  },
  methods: {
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
  },
  mounted() {
    this.loadProfile();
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
            <profile-start-results />
          </section>
        </div>
      </div>
    </main>
  `,
});
