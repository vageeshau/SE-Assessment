const {
  mergeIntervals,
  computeMaxConcurrent,
  computeEventSummary
} = require('../src/algorithms/eventSummary');

describe('eventSummary algorithm', () => {
  test('mergeIntervals merges overlapping and adjacent intervals', () => {
    const intervals = [
      { start: 1, end: 5 },
      { start: 3, end: 7 },
      { start: 8, end: 10 }
    ];
    const merged = mergeIntervals(intervals);
    expect(merged).toEqual([
      { start: 1, end: 7 },
      { start: 8, end: 10 }
    ]);
  });

  test('computeMaxConcurrent handles overlaps correctly', () => {
    const intervals = [
      { start: 1, end: 5 },
      { start: 2, end: 6 },
      { start: 4, end: 8 }
    ];
    const max = computeMaxConcurrent(intervals);
    expect(max).toBe(3);
  });

  test('computeEventSummary returns merged intervals and counts', () => {
    const base = new Date('2024-01-01T00:00:00Z').getTime();
    const events = [
      {
        id: 1,
        name: 'A',
        start_time: new Date(base).toISOString(),
        end_time: new Date(base + 60 * 60 * 1000).toISOString()
      },
      {
        id: 2,
        name: 'B',
        start_time: new Date(base + 30 * 60 * 1000).toISOString(),
        end_time: new Date(base + 90 * 60 * 1000).toISOString()
      }
    ];
    const summary = computeEventSummary(events);
    expect(summary.totalEvents).toBe(2);
    expect(summary.mergedIntervals.length).toBe(1);
    expect(summary.maxConcurrent).toBe(2);
    // total duration should be 90 minutes
    expect(Math.round(summary.totalDurationMinutes)).toBe(90);
  });
});

