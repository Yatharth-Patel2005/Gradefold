const fields = document.querySelector('#course-fields');
const display = document.querySelector('#course-grade');

function render(model) {
  const initial = [3, 2, 1];
  const controls = model.fields.map(({ label, options }, index) => {
    const row = document.createElement('div');
    row.className = 'field';
    const title = document.createElement('label');
    title.textContent = label;
    const input = document.createElement('select');
    input.id = 'course-field-' + index;
    title.htmlFor = input.id;
    for (const [value, text] of options) input.add(new Option(text, value));
    input.value = initial[index];
    row.append(title, input);
    fields.append(row);
    return input;
  });

  const error = model.modelMAE.toFixed(2);
  document.querySelector('#error-summary').textContent =
    'On held-out courses, estimates missed the recorded grade by ' + error + ' grade steps on average. For example, CC to BB is two steps.';
  document.querySelector('#test-result').textContent =
    'We held out each of the ' + model.courses + ' courses in turn. Across all ' + model.records + ' records, the average error was ' +
    error + ' grade steps. Always guessing the median grade of the training courses gave an error of ' +
    model.baselineMAE.toFixed(2) + ' steps. The model offers a small improvement over that simple guess.';

  function update() {
    const values = controls.map(input => Number(input.value));
    const score = model.weights.reduce((sum, weight, i) => sum + weight * values[i], model.intercept);
    const index = Math.min(model.grades.length - 1, Math.max(0, Math.round(score)));
    display.value = model.grades[index];
    const counts = model.countsByGpa[values[0]];
    const size = counts.reduce((total, n) => total + n, 0);
    const band = controls[0].selectedOptions[0].text;
    document.querySelector('#group-summary').textContent =
      size + ' students were in the selected GPA band (' + band + '). Counts are grouped by previous GPA only.';
    const entries = counts.map((count, i) => {
      const cell = document.createElement('div');
      const grade = document.createElement('strong');
      grade.textContent = model.grades[i];
      const amount = document.createElement('small');
      amount.textContent = count + (count === 1 ? ' student' : ' students');
      cell.append(grade, amount);
      return cell;
    });
    document.querySelector('#grade-counts').replaceChildren(...entries);
  }
  fields.addEventListener('change', update);
  update();
}

try {
  const response = await fetch(new URL('./cohort-model.json', import.meta.url));
  if (!response.ok) throw Error('Model unavailable');
  render(await response.json());
} catch {
  document.querySelector('#grade-caption').textContent = 'Could not load the course records. Reload to try again.';
}
