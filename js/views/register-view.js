// this is not a real registration form, just a placeholder

app.component("register-view", {
  data() {
    return {
      registration: {
        firstName: '',
        lastName: '',
        email: '',
        priceArea: 'DK1',
        password: '',
        acceptedTerms: false,
      },
      registrationMessage: '',
    };
  },
  methods: {
    submitRegistration() {
      this.registrationMessage = 'Oprettelse af konto er ikke tilgængelig endnu.'
    },
  },
  template: `
    <main class="register-view">
        <intro-message />

        <section class="register-side" aria-labelledby="register-heading">
          <div class="register-content">
            <form class="register-card" @submit.prevent="submitRegistration">
              <h1 id="register-heading">Opret din konto</h1>
              <p class="register-subtitle">Kom i gang på få minutter. Vi husker dine valg for dig.</p>

              <div class="row g-2 register-name-row">
                <div class="col-6">
                  <label for="register-first-name" class="form-label">Fornavn</label>
                  <input
                    id="register-first-name"
                    v-model="registration.firstName"
                    class="form-control"
                    name="firstName"
                    placeholder="Sofie"
                    autocomplete="given-name"
                    required
                  >
                </div>
                <div class="col-6">
                  <label for="register-last-name" class="form-label">Efternavn</label>
                  <input
                    id="register-last-name"
                    v-model="registration.lastName"
                    class="form-control"
                    name="lastName"
                    placeholder="Jensen"
                    autocomplete="family-name"
                    required
                  >
                </div>
              </div>

              <div class="register-field">
                <label for="register-email" class="form-label">E-mailadresse</label>
                <input
                  id="register-email"
                  v-model="registration.email"
                  class="form-control"
                  type="email"
                  name="email"
                  placeholder="navn@eksempel.dk"
                  autocomplete="email"
                  required
                >
              </div>

              <fieldset class="register-field">
                <legend class="form-label">Dit prisområde</legend>
                <div class="area-choices">
                  <label
                    class="area-choice"
                    :class="{ 'area-choice--selected': registration.priceArea === 'DK1' }"
                  >
                    <input
                      v-model="registration.priceArea"
                      class="area-radio"
                      type="radio"
                      name="priceArea"
                      value="DK1"
                    >
                    <span>
                      <strong>DK1</strong>
                      <small>Vestdanmark</small>
                    </span>
                  </label>
                  <label
                    class="area-choice"
                    :class="{ 'area-choice--selected': registration.priceArea === 'DK2' }"
                  >
                    <input
                      v-model="registration.priceArea"
                      class="area-radio"
                      type="radio"
                      name="priceArea"
                      value="DK2"
                    >
                    <span>
                      <strong>DK2</strong>
                      <small>Østdanmark</small>
                    </span>
                  </label>
                </div>
              </fieldset>

              <div class="register-field">
                <label for="register-password" class="form-label">Adgangskode</label>
                <input
                  id="register-password"
                  v-model="registration.password"
                  class="form-control"
                  type="password"
                  name="password"
                  placeholder="Mindst 8 tegn"
                  autocomplete="new-password"
                  minlength="8"
                  required
                >
              </div>

              <label class="terms-choice">
                <input
                  v-model="registration.acceptedTerms"
                  class="form-check-input"
                  type="checkbox"
                  name="acceptedTerms"
                  required
                >
                <span>Jeg accepterer vilkår og privatlivspolitik for Strøm-Alert.</span>
              </label>

              <button class="btn register-submit" type="submit">Opret konto</button>
              <p v-if="registrationMessage" class="register-message" role="status">
                {{ registrationMessage }}
              </p>

              <p class="login-prompt">
                Har du allerede en konto?
                <router-link to="/login">Log ind</router-link>
              </p>
            </form>

            <p class="register-provider">Priser leveres af Energi Data Service</p>
          </div>
        </section>
      </main>
  `,
});
