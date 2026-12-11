function normalizeProfileData(data) {
  const profile = data.profile
  const priceThresholds = profile && profile.priceThresholds

  if (
    !profile ||
    typeof profile.username !== 'string' ||
    profile.username.trim().length === 0 ||
    typeof profile.priceArea !== 'string' ||
    !priceThresholds ||
    !Number.isFinite(priceThresholds.goodPrice) ||
    !Number.isFinite(priceThresholds.expensivePrice) ||
    priceThresholds.goodPrice >= priceThresholds.expensivePrice
  ) {
    throw new Error('The current-user endpoint returned invalid profile data.')
  }

  return {
    profile: {
      username: profile.username,
      priceArea: profile.priceArea,
    },
    priceThresholds: { ...priceThresholds },
  }
}
