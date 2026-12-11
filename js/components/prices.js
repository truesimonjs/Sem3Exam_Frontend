app.component("price-summary", {
  props: {
    data: {
      type: Object,
      required: true,
    },
    currentPrice: {
      type: Object,
      required: true,
    },
  },
  template: `
    <section class="summary-cards" aria-label="Dagens oversigt">
        <section class="price-card" aria-label="Aktuel strømpris">
          <div class="price-card-main">
            <div class="price-label">PRISEN LIGE NU</div>
            <div class="price-value-row">
              <span class="price-value">{{ currentPrice.currentPrice }}</span>
              <span class="price-unit">kr./kWh</span>
            </div>
            <p class="price-period mb-0">
              Gælder kl. {{ currentPrice.currentPeriod }} · inkl. moms
            </p>
          </div>
          <div class="price-card-footer">
            <template v-if="currentPrice.priceDifferencePercent !== null">
              Prisen er
              <strong :class="{ 'price-difference--high': !currentPrice.isGoodPrice }">
                {{ currentPrice.priceDifferencePercent }} %
                {{ currentPrice.isGoodPrice ? 'lavere' : 'højere' }}
              </strong>
              end dagens gennemsnit.
            </template>
            <span v-else-if="currentPrice.currentPriceAvailable">
              Prisen er på niveau med dagens gennemsnit.
            </span>
            <span v-else>Ingen prisdata for dette interval.</span>
          </div>
        </section>

        <article class="summary-card summary-card--combined">
          <div class="summary-metric">
            <span class="summary-icon summary-icon--green" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <rect x="4" y="6" width="16" height="14" rx="2" />
                <path d="M8 4v4M16 4v4M4 10h16M8 14h3M8 17h6" />
              </svg>
            </span>
            <span class="summary-copy">
              <span class="summary-label">BILLIGSTE 15 MINUTTER</span>
              <strong class="summary-value">{{ data.cheapestPeriod }}</strong>
              <span class="summary-detail">Pris: {{ data.cheapestPrice }} kr./kWh</span>
              <details v-if="data.otherCheapestPeriods.length" class="summary-more">
                <summary>+{{ data.otherCheapestPeriods.length }} mere</summary>
                <ul>
                  <li v-for="period in data.otherCheapestPeriods" :key="period">{{ period }}</li>
                </ul>
              </details>
            </span>
          </div>
          <div class="summary-metric">
            <span class="summary-icon summary-icon--yellow" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 16h4l3-9 4 12 3-8h2" />
              </svg>
            </span>
            <span class="summary-copy">
              <span class="summary-label">DAGENS GENNEMSNIT</span>
              <strong class="summary-value">{{ data.averagePrice }} kr./kWh</strong>
              <span class="summary-detail">Beregnet fra dagens 15-minutterspriser</span>
            </span>
          </div>
        </article>

        <article class="summary-card summary-card--settings" aria-label="Prisindstillinger">
          <div class="summary-setting">
            <span class="summary-label">PRISOMRÅDE</span>
            <strong class="summary-setting-value">{{ currentPrice.priceArea }}</strong>
          </div>
          <div class="summary-setting">
            <span class="summary-label">GOD PRIS UNDER</span>
            <strong class="summary-setting-value summary-setting-value--good">
              {{ currentPrice.goodPrice }} kr./kWh
            </strong>
          </div>
          <div class="summary-setting">
            <span class="summary-label">DYR PRIS OVER</span>
            <strong class="summary-setting-value summary-setting-value--expensive">
              {{ currentPrice.expensivePrice }} kr./kWh
            </strong>
          </div>
        </article>

      </section>
  `,
});
