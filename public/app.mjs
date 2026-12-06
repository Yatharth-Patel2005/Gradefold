import { forecast } from './predict.mjs';

const panels = {
  marks: [
    ['previous_cgpa', 'Previous CGPA', 7, 0, 10, 0.1, ' / 10'],
    ['internal_marks', 'Internal marks', 20, 0, 30, 1, ' / 30'],
    ['assignment_score', 'Assignment score', 75, 0, 100, 1, ' / 100'],
    ['practical_score', 'Practical score', 75, 0, 100, 1, ' / 100'],
    ['backlogs', 'Current backlogs', 0, 0, 10, 1, '']
  ],
  habits: [
    ['attendance', 'Attendance', 75, 0, 100, 1, '%'],
    ['study_hours', 'Daily study time', 2, 0, 12, 0.5, ' h'],
    ['classes_attended', 'Classes attended', 75, 0, 100, 1, '%'],
    ['assignment_completion', 'Assignment completion', 75, 0, 100, 1, '%']
  ],
  profile: [
    ['branch', 'Engineering branch', 'Computer Engineering', ['Civil Engineering', 'Computer Engineering', 'Information Technology', 'Mechanical Engineering', 'Electrical Engineering', 'Electronics Engineering']],
    ['semester', 'Semester', 6, [4, 5, 6, 7]],
    ['age', 'Age', 21, 17, 30, 1, ' years'],
    ['gender', 'Gender', 'Male', ['Male', 'Female', 'Other']]
  ]
};
const defaults = Object.fromEntries(Object.values(panels).flat().map(([key, , value]) => [key, value]));
const state = { ...defaults };
const tabs = [...document.querySelectorAll('[role="tab"]')];
const fields = document.querySelector('#fields');
const dialog = document.querySelector('#notes');
const status = document.querySelector('#status');
let active = 'marks';
let model;
let announcement;
let baseline = null;
const baselineButton = document.querySelector('#baseline');
baselineButton.addEventListener('click', () => {
  baseline = Number(document.querySelector('#percent').value);
  baselineButton.textContent = 'Replace baseline';
  update();
});

function update() {
  if (!model) return;
  const { percent, outcome } = forecast(model, state);
  const formatted = percent.toFixed(1);
  document.querySelector('#percent').value = formatted;
  document.querySelector('#fill').style.width = percent + '%';
  const badge = document.querySelector('#outcome');
  badge.textContent = outcome;
  badge.classList.toggle('risk', outcome === 'At Risk');
  baselineButton.disabled = false;
  if (baseline !== null) {
    const delta = Math.round((Number(formatted) - baseline) * 10) / 10;
    const difference = delta === 0 ? 'No change' : Math.abs(delta).toFixed(1) + ' percentage points ' + (delta > 0 ? 'higher' : 'lower');
    document.querySelector('#delta').textContent = difference + ' compared with your saved ' + baseline.toFixed(1) + '% forecast.';
  }
  clearTimeout(announcement);
  announcement = setTimeout(() => { status.textContent = 'Forecast ' + formatted + ' percent. ' + outcome + '.'; }, 350);
}

function makeField([key, title, initial, min, max, step, unit]) {
  const row = document.createElement('div');
  row.className = 'field';
  const label = document.createElement('label');
  label.htmlFor = key;
  label.textContent = title;
  if (Array.isArray(min)) {
    const select = document.createElement('select');
    select.id = key;
    min.forEach(value => select.add(new Option(value, value)));
    select.value = state[key];
    select.addEventListener('change', () => {
      state[key] = typeof initial === 'number' ? Number(select.value) : select.value;
      update();
    });
    row.append(label, select);
    return row;
  }
  const head = document.createElement('div');
  head.className = 'field-head';
  const readout = document.createElement('span');
  readout.className = 'readout';
  readout.setAttribute('aria-hidden', 'true');
  const number = document.createTextNode('');
  const suffix = document.createElement('small');
  suffix.textContent = unit;
  readout.append(number, suffix);
  head.append(label, readout);
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', id: key, min, max, step, value: state[key] });
  function sync() {
    const value = Number(input.value);
    number.nodeValue = key === 'previous_cgpa' ? value.toFixed(1) : String(value);
    input.setAttribute('aria-valuetext', number.nodeValue + unit);
    input.style.setProperty('--pct', (100 * (value - min) / (max - min)) + '%');
  }
  sync();
  input.addEventListener('input', () => {
    state[key] = Number(input.value);
    sync();
    update();
  });
  row.append(head, input);
  return row;
}

function switchPanel(name) {
  active = name;
  for (const tab of tabs) {
    const selected = tab.dataset.panel === name;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  fields.setAttribute('aria-labelledby', 'tab-' + name);
  fields.replaceChildren(...panels[name].map(makeField));
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => switchPanel(tab.dataset.panel));
  tab.addEventListener('keydown', event => {
    const targets = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const next = tabs[targets[event.key]];
    next.focus();
    switchPanel(next.dataset.panel);
  });
});
document.querySelector('#reset').addEventListener('click', () => {
  Object.assign(state, defaults);
  switchPanel(active);
  update();
});
for (const id of ['notes-side', 'notes-top']) {
  document.getElementById(id).addEventListener('click', () => dialog.showModal());
}
document.querySelector('#close').addEventListener('click', () => dialog.close());
switchPanel(active);
try {
  const response = await fetch(new URL('./model.json', import.meta.url));
  if (!response.ok) throw Error('Model unavailable');
  model = await response.json();
  update();
} catch {
  document.querySelector('.result-label').textContent = 'Forecast unavailable. Reload to try again.';
}
