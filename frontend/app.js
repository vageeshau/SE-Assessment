const API_BASE_URL = 'http://localhost:3001';

const eventsBody = document.getElementById('events-body');
const summaryOutput = document.getElementById('summary-output');
const eventsError = document.getElementById('events-error');
const formError = document.getElementById('form-error');
const formTitle = document.getElementById('form-title');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

let editingId = null;

async function fetchJson(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    // ignore JSON parse errors
  }
  if (!res.ok) {
    const message = (data && (data.error || data.errors && data.errors.join(', '))) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

async function loadEvents() {
  eventsError.textContent = '';
  try {
    const events = await fetchJson(`${API_BASE_URL}/events`);
    eventsBody.innerHTML = '';
    events.forEach((e) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${e.id}</td>
        <td>${e.name}</td>
        <td>${formatDate(e.start_time)}</td>
        <td>${formatDate(e.end_time)}</td>
        <td>
          <button data-id="${e.id}" data-action="edit">Edit</button>
          <button data-id="${e.id}" data-action="delete" class="danger">Delete</button>
        </td>
      `;
      eventsBody.appendChild(tr);
    });
  } catch (err) {
    eventsError.textContent = err.message;
  }
}

async function loadSummary() {
  try {
    const summary = await fetchJson(`${API_BASE_URL}/events/summary`);

    if (!summary || !Array.isArray(summary.mergedIntervals) || summary.mergedIntervals.length === 0) {
      summaryOutput.textContent = 'No schedule data yet. Create some events to see the analysis.';
      return;
    }

    const lines = [];
    lines.push(`Total events: ${summary.totalEvents}`);
    lines.push(`Max overlapping events at any time: ${summary.maxConcurrent}`);
    lines.push(`Total duration (minutes across merged intervals): ${summary.totalDurationMinutes}`);
    lines.push('Merged schedule blocks:');

    summary.mergedIntervals.forEach((iv, idx) => {
      const start = new Date(iv.start);
      const end = new Date(iv.end);
      lines.push(
        `  ${idx + 1}. ${start.toLocaleString(undefined, {
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        })}  →  ${end.toLocaleString(undefined, {
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        })}`
      );
    });

    summaryOutput.textContent = lines.join('\n');
  } catch (err) {
    summaryOutput.textContent = `Error loading schedule analysis: ${err.message}`;
  }
}

function resetForm() {
  const form = document.getElementById('event-form');
  form.reset();
  editingId = null;
  formTitle.textContent = 'Create Event';
  cancelEditBtn.style.display = 'none';
  formError.textContent = '';
}

document.getElementById('event-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.textContent = '';

  const name = document.getElementById('name').value.trim();
  const description = document.getElementById('description').value.trim();
  const startTimeRaw = document.getElementById('startTime').value;
  const endTimeRaw = document.getElementById('endTime').value;

  if (!name || !startTimeRaw || !endTimeRaw) {
    formError.textContent = 'Please fill in all required fields.';
    return;
  }

  const payload = {
    name,
    description: description || null,
    startTime: new Date(startTimeRaw).toISOString(),
    endTime: new Date(endTimeRaw).toISOString()
  };

  try {
    if (editingId) {
      await fetchJson(`${API_BASE_URL}/events/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } else {
      await fetchJson(`${API_BASE_URL}/events`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    resetForm();
    await loadEvents();
    await loadSummary();
  } catch (err) {
    formError.textContent = err.message;
  }
});

cancelEditBtn.addEventListener('click', () => {
  resetForm();
});

eventsBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');

  if (action === 'delete') {
    if (!confirm('Delete this event?')) return;
    try {
      await fetchJson(`${API_BASE_URL}/events/${id}`, { method: 'DELETE' });
      await loadEvents();
      await loadSummary();
    } catch (err) {
      eventsError.textContent = err.message;
    }
  } else if (action === 'edit') {
    try {
      const evt = await fetchJson(`${API_BASE_URL}/events/${id}`);
      document.getElementById('name').value = evt.name || '';
      document.getElementById('description').value = evt.description || '';

      const start = new Date(evt.start_time);
      const end = new Date(evt.end_time);
      const toLocalInput = (d) => {
        const pad = (n) => String(n).padStart(2, '0');
        const yyyy = d.getFullYear();
        const mm = pad(d.getMonth() + 1);
        const dd = pad(d.getDate());
        const hh = pad(d.getHours());
        const mi = pad(d.getMinutes());
        return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
      };
      document.getElementById('startTime').value = toLocalInput(start);
      document.getElementById('endTime').value = toLocalInput(end);

      editingId = id;
      formTitle.textContent = 'Edit Event';
      cancelEditBtn.style.display = 'inline-block';
      formError.textContent = '';
    } catch (err) {
      eventsError.textContent = err.message;
    }
  }
});

loadEvents();
loadSummary();

