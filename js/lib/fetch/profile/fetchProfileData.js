async function fetchProfileData() {
  return normalizeProfileData(await fetchCurrentUser())
}
