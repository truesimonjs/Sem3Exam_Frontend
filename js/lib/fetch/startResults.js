async function fetchStartResults() {
  const response = await axios.get("http://localhost:5219/api/Start");
  if (!Array.isArray(response.data)) {
    throw new Error("The start endpoint returned an invalid daily price summary list.");
  }

  const results = response.data.map((item) => ({
    id: item && (item.id ?? item.Id),
    dailyAverage: item && (item.dailyAverage ?? item.DailyAverage),
    currentPrice: item && (item.currentPrice ?? item.CurrentPrice),
    difference: item && (item.difference ?? item.Difference),
    date: item && (item.date ?? item.Date),
  }));
  if (
    results.some((item) =>
      !Number.isInteger(item.id) ||
      !Number.isFinite(item.dailyAverage) ||
      !Number.isFinite(item.currentPrice) ||
      !Number.isFinite(item.difference) ||
      typeof item.date !== "string" ||
      Number.isNaN(Date.parse(item.date))
    )
  ) {
    throw new Error("The start endpoint returned an invalid daily price summary list.");
  }

  return results;
}
