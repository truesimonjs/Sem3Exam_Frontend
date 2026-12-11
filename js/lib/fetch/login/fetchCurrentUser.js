async function fetchCurrentUser() {
  const token = getAuthToken()
  if (!token) {
    throw new Error('An authentication token is required to fetch the current user.')
  }

  const response = await axios.get('https://sem3examapi-epe2azbde0gydud3.norwayeast-01.azurewebsites.net/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  const user = response.data

  if (!user || typeof user !== 'object' || Array.isArray(user)) {
    throw new Error('The current-user endpoint returned an invalid response.')
  }

  return user
}
