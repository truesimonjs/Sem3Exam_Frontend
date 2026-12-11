async function fetchLogin(credentials) {
  const response = await axios.post('https://sem3examapi-epe2azbde0gydud3.norwayeast-01.azurewebsites.net/api/auth/login', credentials)
  const token = response.data && response.data.token

  if (typeof token !== 'string' || token.length === 0) {
    throw new Error('The login endpoint returned an invalid response.')
  }

  return token
}
