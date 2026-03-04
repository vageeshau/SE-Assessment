function parseDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

function validateEventPayload(payload) {
  const errors = [];

  if (!payload || typeof payload !== 'object') {
    return { valid: false, errors: ['Invalid body'] };
  }

  const { name, startTime, endTime, description } = payload;

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('Name is required');
  }

  const start = parseDate(startTime);
  const end = parseDate(endTime);

  if (!start) {
    errors.push('startTime must be a valid date string');
  }
  if (!end) {
    errors.push('endTime must be a valid date string');
  }

  if (start && end && start >= end) {
    errors.push('startTime must be before endTime');
  }

  const now = new Date();
  if (start && start < now) {
    errors.push('startTime must not be in the past');
  }

  if (description != null && typeof description !== 'string') {
    errors.push('description must be a string if provided');
  }

  return {
    valid: errors.length === 0,
    errors,
    parsed: errors.length === 0 ? { name: name.trim(), start, end, description: description || null } : null
  };
}

module.exports = {
  parseDate,
  validateEventPayload
};

