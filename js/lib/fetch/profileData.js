const defaultPriceThresholds = Object.freeze({
  goodPrice: 0.8,
  expensivePrice: 1.4,
})

function getDefaultPriceThresholds() {
  return { ...defaultPriceThresholds }
}

async function fetchProfileData() {
  return normalizeProfileData(await fetchCurrentUser())
}

async function updateProfileData(profile, priceThresholds) {
  const token = getAuthToken()
  if (!token) {
    throw new Error('An authentication token is required to update the profile.')
  }

  const response = await axios.put(
    'https://sem3examapi-epe2azbde0gydud3.norwayeast-01.azurewebsites.net/api/auth/me',
    {
      username: profile.username,
      priceArea: profile.priceArea,
      priceThresholds: {
        goodPrice: priceThresholds.goodPrice,
        expensivePrice: priceThresholds.expensivePrice,
      },
    },
    { headers: { Authorization: `Bearer ${token}` } },
  )

  return normalizeProfileData(response.data)
}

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
