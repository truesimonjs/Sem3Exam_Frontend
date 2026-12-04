app.component("price-summary", {
  props: {
    data: {
      type: Object,
      required: true,
    },
  },
  template: `
    <section class="summary-cards" aria-label="Dagens oversigt">
        <article class="summary-card">
          <span class="summary-icon summary-icon--green" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="4" y="6" width="16" height="14" rx="2" />
              <path d="M8 4v4M16 4v4M4 10h16M8 14h3M8 17h6" />
            </svg>
          </span>
          <span class="summary-copy">
            <span class="summary-label">DAGENS BILLIGSTE</span>
            <strong class="summary-value">{{ data.cheapestPeriod }}</strong>
            <span class="summary-detail">Fra {{ data.cheapestPrice }} kr./kWh</span>
          </span>
        </article>

        <article class="summary-card">
          <span class="summary-icon summary-icon--yellow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 16h4l3-9 4 12 3-8h2" />
            </svg>
          </span>
          <span class="summary-copy">
            <span class="summary-label">DAGENS GENNEMSNIT</span>
            <strong class="summary-value">{{ data.averagePrice }} kr./kWh</strong>
            <span class="summary-detail">Beregnet fra dagens timepriser</span>
          </span>
        </article>

        <article class="summary-card">
          <span class="summary-icon summary-icon--gray" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="5" y="5" width="14" height="14" rx="3" />
              <circle cx="12" cy="12" r="3.5" />
            </svg>
          </span>
          <span class="summary-copy">
            <span class="summary-label">RASPBERRY PI</span>
            <strong class="summary-value">Forbundet</strong>
            <span class="summary-detail">Opdateret for 1 min. siden</span>
          </span>
        </article>
      </section>
  `,
});
