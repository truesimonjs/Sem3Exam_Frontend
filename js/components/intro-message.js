app.component("intro-message", {
  template: `
    <aside class="login-promo">
        <router-link class="login-brand" to="/" aria-label="Strøm-Alert – gå til forsiden">
          <span class="login-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M13.2 2 4.7 13h5.8l-.8 9L19.3 11h-5.8l-.3-9Z" />
            </svg>
          </span>
          <span>Strøm-Alert</span>
        </router-link>

        <div class="login-promo-copy">
          <p class="login-eyebrow">BRUG STRØMMEN SMARTE</p>
          <h1>Se hvornår strømmen er billigst.</h1>
          <p class="login-promo-description">
            Vi holder øje med priserne for dig, så du nemt kan flytte dit forbrug til de billigste timer.
          </p>
        </div>

        <p class="login-promo-footer">
          Aktuelle priser <span aria-hidden="true">·</span> Ingen teknisk viden nødvendig
        </p>
      </aside>
  `,
});
