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
            <div class="strom-heading-note">
              <span>DAGENS OVERBLIK</span>
              <p>Aktuel pris, billigste kvarter og dagens gennemsnit.</p>
            </div>
          </div>

        </div>
      </section>
  `,
});
