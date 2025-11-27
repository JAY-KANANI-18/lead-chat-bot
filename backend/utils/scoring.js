function calculateScore(data) {
  let score = 0;
  if (data.insurance_type) score += 1;
  if (data.urgency === 'Yes') score += 2;
  if (data.phone_valid) score += 1;
  return score;
}

module.exports = calculateScore;
