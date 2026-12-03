export function overviewMetrics(columns, width, category) {
  const gap = Math.min(14, width / (columns * 9))
  const coverWidth = Math.max(0, (width - gap * (columns - 1)) / columns)
  const fontSize = Math.min(11, Math.max(1, coverWidth * 0.17))
  const captionGap = Math.min(10, coverWidth * 0.1)
  const coverHeight = coverWidth * (category === 'music' ? 1 : 282 / 204)
  return { gap, fontSize, captionGap, cellHeight: coverHeight + captionGap + fontSize * 1.5 }
}

/** Pick the largest covers whose complete collection fits in the available viewport. */
export function fitAnnualColumns(count, width, height, category) {
  if (!count || !width || !height) return 3
  for (let columns = 1; columns <= count; columns += 1) {
    const metrics = overviewMetrics(columns, width, category)
    const rows = Math.ceil(count / columns)
    if (rows * metrics.cellHeight + (rows - 1) * metrics.gap <= height - 2) return columns
  }
  return count
}
