const { validateEventPayload } = require('../src/validation');

describe('validateEventPayload', () => {
  test('rejects missing name', () => {
    const { valid, errors } = validateEventPayload({
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 1000).toISOString()
    });
    expect(valid).toBe(false);
    expect(errors).toContain('Name is required');
  });

  test('rejects invalid dates and ordering', () => {
    const { valid, errors } = validateEventPayload({
      name: 'Test',
      startTime: 'invalid',
      endTime: 'also-invalid'
    });
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes('startTime'))).toBe(true);
    expect(errors.some((e) => e.includes('endTime'))).toBe(true);
  });

  test('accepts valid payload and parses dates', () => {
    const start = new Date(Date.now() + 5 * 60 * 1000);
    const end = new Date(Date.now() + 65 * 60 * 1000);
    const result = validateEventPayload({
      name: 'Valid',
      description: 'desc',
      startTime: start.toISOString(),
      endTime: end.toISOString()
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.parsed.name).toBe('Valid');
    expect(result.parsed.start).toBeInstanceOf(Date);
    expect(result.parsed.end).toBeInstanceOf(Date);
  });

  test('rejects start times in the past', () => {
    const start = new Date(Date.now() - 60 * 60 * 1000);
    const end = new Date(Date.now() + 60 * 60 * 1000);
    const { valid, errors } = validateEventPayload({
      name: 'Past start',
      startTime: start.toISOString(),
      endTime: end.toISOString()
    });
    expect(valid).toBe(false);
    expect(errors).toContain('startTime must not be in the past');
  });
});

