app.component("user-prices", {
  props: {
    data: {
      type: Object,
      required: true,
    },
  },
  template: `
    <section class="strom-view">
        <div class="container-fluid strom-content">
          <div class="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
            <div>
              <div class="strom-date">{{ data.date }}</div>
              <h1 class="strom-title mb-0">Dine strømpriser</h1>
            </div>
            <div class="area-badge">
              <span>Prisområde</span>
              <strong>DK1 · Vestdanmark</strong>
            </div>
          </div>

          <div class="row g-3">
            <div class="col-12 col-lg-7">
              <section class="price-card h-100" aria-label="Aktuel strømpris">
                <div class="price-card-main">
                  <div class="price-heading-row">
                    <div class="price-label">PRISEN LIGE NU</div>
                    <span
                      class="good-price-badge"
                      :class="{ 'good-price-badge--high': !data.isGoodPrice }"
                    >
                      <span
                        class="status-dot"
                        :class="{ 'status-dot--high': !data.isGoodPrice }"
                        aria-hidden="true"
                      ></span>
                      {{ data.isGoodPrice ? 'God pris' : 'Dyr pris' }}
                    </span>
                  </div>
                  <div class="price-value-row">
                    <span class="price-value">{{ data.currentPrice }}</span>
                    <span class="price-unit">kr./kWh</span>
                  </div>
                  <p class="price-period mb-0">
                    Gælder kl. {{ data.currentPeriod }} · inkl. moms
                  </p>
                </div>
                <div class="price-card-footer">
                  <template v-if="data.priceDifferencePercent !== null">
                    Prisen er
                    <strong>
                      {{ data.priceDifferencePercent }} %
                      {{ data.isGoodPrice ? 'lavere' : 'højere' }}
                    </strong>
                    end dagens gennemsnit.
                  </template>
                  <span v-else>Prisen er på niveau med dagens gennemsnit.</span>
                </div>
              </section>
            </div>

            <div class="col-12 col-lg-5">
              <section class="recommendation-card h-100" aria-label="Strøm anbefaling">
                <div class="recommendation-heading">
                  <span
                    class="green-light"
                    :class="{ 'green-light--high': !data.isGoodPrice }"
                    aria-hidden="true"
                  >
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                  <div>
                    <div class="recommendation-label">
                      {{ data.isGoodPrice ? 'STRØMLYSET ER GRØNT' : 'STRØMLYSET ER RØDT' }}
                    </div>
                    <h2 class="recommendation-title">
                      {{ data.isGoodPrice ? 'Godt tidspunkt at bruge strøm' : 'Vent med at bruge strøm' }}
                    </h2>
                  </div>
                </div>
                <p class="recommendation-description mb-0">
                  {{
                    data.isGoodPrice
                      ? 'Start opvaskemaskinen eller oplad bilen nu for at udnytte den lave pris.'
                      : 'Vent, hvis du kan, til strømprisen falder igen.'
                  }}
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>
  `,
});
