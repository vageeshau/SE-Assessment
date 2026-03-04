function mergeIntervals(intervals) {
  if (!Array.isArray(intervals) || intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const merged = [sorted[0]];

  for (let i = 1; i < sorted.length; i += 1) {
    const current = sorted[i];
    const last = merged[merged.length - 1];
    if (current.start <= last.end) {
      if (current.end > last.end) {
        last.end = current.end;
      }
    } else {
      merged.push({ ...current });
    }
  }
  return merged;
}

function computeMaxConcurrent(intervals) {
  if (!Array.isArray(intervals) || intervals.length === 0) return 0;
  const points = [];
  intervals.forEach((iv) => {
    points.push({ time: iv.start, delta: 1 });
    points.push({ time: iv.end, delta: -1 });
  });
  points.sort((a, b) => {
    if (a.time === b.time) {
      return a.delta - b.delta;
    }
    return a.time - b.time;
  });

  let current = 0;
  let max = 0;
  for (const p of points) {
    current += p.delta;
    if (current > max) max = current;
  }
  return max;
}

function computeEventSummary(events) {
  const intervals = (events || [])
    .filter((e) => e.start_time && e.end_time)
    .map((e) => ({
      id: e.id,
      name: e.name,
      start: new Date(e.start_time).getTime(),
      end: new Date(e.end_time).getTime()
    }))
    .filter((iv) => Number.isFinite(iv.start) && Number.isFinite(iv.end) && iv.start < iv.end);

  const merged = mergeIntervals(intervals.map(({ start, end }) => ({ start, end })));
  const totalDurationMs = merged.reduce((sum, iv) => sum + (iv.end - iv.start), 0);
  const maxConcurrent = computeMaxConcurrent(intervals);

  return {
    totalEvents: events.length,
    mergedIntervals: merged.map((iv) => ({
      start: new Date(iv.start).toISOString(),
      end: new Date(iv.end).toISOString()
    })),
    totalDurationMs,
    totalDurationMinutes: totalDurationMs / (1000 * 60),
    maxConcurrent
  };
}

module.exports = {
  mergeIntervals,
  computeMaxConcurrent,
  computeEventSummary
};

