const defaultPriceThresholds = Object.freeze({
  goodPrice: 0.8,
  expensivePrice: 1.4,
})

function getDefaultPriceThresholds() {
  return { ...defaultPriceThresholds }
}
