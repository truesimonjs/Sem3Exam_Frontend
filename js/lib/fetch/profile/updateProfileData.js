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
