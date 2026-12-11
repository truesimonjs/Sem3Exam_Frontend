function createPriceChartOptions(data, settings) {
  const {
    chartColumnWidth,
    activeView,
    showQuarterHourly,
    quarterHourlyCategories,
    priceThresholds,
    tooltipState,
  } = settings

  return {
    chart: {
      type: 'bar',
      height: 260,
      toolbar: { show: false },
      fontFamily: 'inherit',
      foreColor: '#71817c',
    },
    series: [
      {
        name: 'Strømpris',
        data: data.values,
      },
    ],
    plotOptions: {
      bar: {
        horizontal: false,
        distributed: true,
        columnWidth: chartColumnWidth,
        borderRadius: 3,
      },
    },
    colors: data.values.map((price) => getChartPriceColor(price, priceThresholds)),
    legend: { show: false },
    dataLabels: { enabled: false },
    grid: {
      borderColor: '#e8eeeb',
      strokeDashArray: 0,
      padding: { left: 8, right: 8 },
    },
    xaxis: {
      categories: data.categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        rotate: activeView === 'week' ? 0 : -45,
        formatter: (value) =>
          activeView === 'day' &&
          showQuarterHourly &&
          value !== quarterHourlyCategories[0] &&
          !String(value).endsWith(':00')
            ? ''
            : value,
        style: { fontSize: '10px' },
      },
    },
    yaxis: {
      min: 0,
      labels: {
        formatter: formatChartPrice,
        style: { fontSize: '11px' },
      },
    },
    tooltip: {
      custom: (context) => createPriceChartTooltip(context, tooltipState),
    },
  }
}
