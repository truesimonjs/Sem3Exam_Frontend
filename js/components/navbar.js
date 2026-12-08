app.component("app-navbar", {
  data() {
    return {
      isAuthenticated: Boolean(getAuthToken()),
      currentUser: null,
    }
  },
  methods: {
    async refreshAuthState() {
      const token = getAuthToken()
      this.isAuthenticated = Boolean(token)
      this.currentUser = null
      if (!token) return

      try {
        const user = await fetchCurrentUser()
        if (
          !user.profile ||
          typeof user.profile.username !== 'string' ||
          typeof user.profile.priceArea !== 'string'
        ) {
          throw new Error('The current-user endpoint returned invalid profile data.')
        }

        this.currentUser = user.profile
      } catch (error) {
        console.error('Unable to load current user for the navbar', error)
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('stromAlertToken')
          this.isAuthenticated = false
          if (this.$route.name === 'profil') {
            await this.$router.replace('/login')
          }
        }
      }
    },
    async logout() {
      localStorage.removeItem('stromAlertToken')
      this.isAuthenticated = false
      this.currentUser = null
      window.dispatchEvent(new Event('auth-state-changed'))
      await this.$router.push('/login')
    },
  },
  mounted() {
    window.addEventListener('auth-state-changed', this.refreshAuthState)
    this.refreshAuthState()
  },
  beforeUnmount() {
    window.removeEventListener('auth-state-changed', this.refreshAuthState)
  },
  template: `
    <header>
        <nav class="navbar navbar-expand-md bg-white border-bottom" aria-label="Main navigation">
          <div class="container-fluid navbar-content">
            <router-link class="navbar-brand d-flex align-items-center gap-2 me-0" to="/">
              <span class="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13.2 2 4.7 13h5.8l-.8 9L19.3 11h-5.8l-.3-9Z" />
                </svg>
              </span>
              <span>Strøm-Alert</span>
            </router-link>

            <button
              class="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#mainNavbar"
              aria-controls="mainNavbar"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span class="navbar-toggler-icon"></span>
            </button>

            <div id="mainNavbar" class="collapse navbar-collapse">
              <div class="navbar-nav mx-auto">
                <router-link class="nav-link" to="/" exact-active-class="active">Strømpriser</router-link>
                <router-link class="nav-link" to="/profil" active-class="active">Min profil</router-link>
              </div>

              <div class="navbar-user-actions">
                <router-link v-if="!isAuthenticated" class="btn logout-button" to="/login">
                  Log ind
                </router-link>
                <button v-else class="btn logout-button" type="button" @click="logout">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M10 17v3H5V4h5v3M14 7l5 5-5 5M19 12H9" />
                  </svg>
                  <span>Log ud</span>
                </button>
                <div v-if="isAuthenticated && currentUser" class="profile-summary d-flex align-items-center gap-2">
                  <div class="text-md-end">
                    <div class="profile-name">{{ currentUser.username }}</div>
                    <div class="profile-location">{{ currentUser.priceArea }}</div>
                  </div>
                  <span class="profile-avatar" :aria-label="currentUser.username">
                    {{ currentUser.username.slice(0, 2).toUpperCase() }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>
  `,
});
