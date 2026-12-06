export function forecast(model, student) {
  const encoded = Object.entries(model.schema.categories).flatMap(([field, values]) =>
    values.map(value => Number(student[field] === value))
  );
  const features = encoded.concat(model.schema.numeric.map(field => Number(student[field])));
  const score = ({ weights, bias }) => features.reduce((total, x, i) => total + x * weights[i], bias);
  const percent = Math.max(0, Math.min(100, score(model.regression)));
  return { percent, outcome: model.classification.labels[Number(score(model.classification) > 0)] };
}
