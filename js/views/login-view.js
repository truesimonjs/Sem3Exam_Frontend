app.component("login-view", {
  data() {
    return {
      credentials: { username: '', password: '', rememberMe: false },
      isLoading: false,
      loginMessage: '',
    };
  },
  methods: {
    async submitLogin() {
      this.isLoading = true
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        const token = await fetchLogin(this.credentials)
        localStorage.setItem('stromAlertToken', token)
        window.dispatchEvent(new Event('auth-state-changed'))
        await this.$router.push('/');
      } catch (error) {
        if (error.response && error.response.status === 401) {
          this.loginMessage = 'Ugyldig brugernavn eller adgangskode.'
        } else {
          this.loginMessage = 'Der opstod en fejl. Prøv igen senere.'
        }
      } finally {
        this.isLoading = false
      }
    },
    showPasswordRecoveryMessage() {
      this.loginMessage = 'Nulstilling af adgangskode er ikke tilgængelig endnu.'
    },
  },
  template: `
    <main class="login-view">
        <intro-message />

        <section class="login-side" aria-labelledby="login-heading">
          <div class="login-content">
            <form class="login-card" @submit.prevent="submitLogin">
              <h2 id="login-heading">Velkommen tilbage</h2>
              <p class="login-subtitle">Log ind for at se dine strømpriser og indstillinger.</p>

              <div class="login-field">
                <label for="login-username" class="form-label">Brugernavn</label>
                <input
                  id="login-username"
                  v-model="credentials.username"
                  class="form-control"
                  type="text"
                  name="username"
                  placeholder="Indtast dit brugernavn"
                  autocomplete="username"
                  required
                >
              </div>

              <div class="login-field">
                <label for="login-password" class="form-label">Adgangskode</label>
                <input
                  id="login-password"
                  v-model="credentials.password"
                  class="form-control"
                  type="password"
                  name="password"
                  placeholder="Indtast din adgangskode"
                  autocomplete="current-password"
                  required
                >
              </div>

              <div class="login-options">
                <label class="remember-option">
                  <input v-model="credentials.rememberMe" class="form-check-input" type="checkbox">
                  <span>Husk mig</span>
                </label>
                <button class="recovery-button" type="button" @click="showPasswordRecoveryMessage">
                  Glemt adgangskode?
                </button>
              </div>

              <button v-if="!isLoading" class="btn login-submit" type="submit">Log ind</button>
              <button v-else class="btn login-submit" type="button" disabled>
                <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                Indlæser...
              </button>
              <p v-if="loginMessage" class="login-message" role="status">{{ loginMessage }}</p>

              <p class="signup-prompt">
                Har du ikke en konto?
                <router-link to="/register">Opret dig gratis</router-link>
              </p>
            </form>

            <p class="login-provider">Priser leveres af Energi Data Service</p>
          </div>
        </section>
      </main>
  `,
});
