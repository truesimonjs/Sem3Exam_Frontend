function getAuthToken() {
  return localStorage.getItem('stromAlertToken')
}

async function fetchLogin(credentials) {
  const response = await axios.post('https://sem3examapi-epe2azbde0gydud3.norwayeast-01.azurewebsites.net/api/auth/login', credentials)
  const token = response.data && response.data.token

  if (typeof token !== 'string' || token.length === 0) {
    throw new Error('The login endpoint returned an invalid response.')
  }

  return token
}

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
