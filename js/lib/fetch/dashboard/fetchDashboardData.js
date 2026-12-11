async function fetchDashboardData(date = new Date()) {
  let profileData
  if (getAuthToken()) {
    try {
      profileData = await fetchProfileData()
    } catch (error) {
      if (!error.response || error.response.status !== 401) throw error

      clearAuthSession()
      profileData = { profile: null, priceThresholds: getDefaultPriceThresholds() }
    }
  } else {
    profileData = { profile: null, priceThresholds: getDefaultPriceThresholds() }
  }

  const priceArea = profileData.profile ? profileData.profile.priceArea : 'DK1'
  const priceThresholds = profileData.priceThresholds
  const prices = await fetchPricesForPeriod(date, 'day', priceArea)
  const { goodPrice, expensivePrice } = priceThresholds

  if (
    !Number.isFinite(goodPrice) ||
    !Number.isFinite(expensivePrice) ||
    goodPrice >= expensivePrice ||
    !Array.isArray(prices) ||
    prices.length !== 96 ||
    prices.some((price) => price !== null && !Number.isFinite(price)) ||
    !prices.some(Number.isFinite)
  ) {
    throw new Error('Daily prices and profile thresholds must be valid.')
  }

  return { priceArea, priceThresholds, prices }
}
