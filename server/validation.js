// server/validation.js

/**
 * Validates a competition pack data structure before session launch
 */
function validatePack(pack) {
  const errors = [];

  if (!pack || typeof pack !== 'object') {
    return { valid: false, errors: ['Pack must be a valid JSON object.'] };
  }

  if (!pack.id) errors.push('Pack is missing "id".');
  if (!pack.version) errors.push('Pack is missing "version".');
  if (!Array.isArray(pack.rounds)) errors.push('Pack must contain a "rounds" array.');

  if (pack.rounds) {
    if (pack.rounds.length < 4) {
      errors.push(`Pack must have at least 4 rounds (found ${pack.rounds.length}).`);
    }

    let totalRegularQuestions = 0;
    pack.rounds.forEach((round, rIndex) => {
      const roundNum = round.roundNumber || (rIndex + 1);
      if (!round.title) errors.push(`Round ${roundNum} is missing title.`);

      if (roundNum <= 3) {
        if (!Array.isArray(round.questions)) {
          errors.push(`Round ${roundNum} must have a questions array.`);
        } else {
          totalRegularQuestions += round.questions.length;
          round.questions.forEach((q, qIndex) => {
            if (!q.id) errors.push(`Round ${roundNum} Question ${qIndex + 1} is missing "id".`);
            if (!q.type) errors.push(`Question ${q.id || qIndex + 1} is missing "type".`);
            if (!q.answer) errors.push(`Question ${q.id || qIndex + 1} is missing "answer".`);
            if (!q.tell) errors.push(`Question ${q.id || qIndex + 1} is missing "tell".`);

            if (roundNum === 1 && !q.mediaId) {
              errors.push(`Round 1 Question ${q.id} must specify "mediaId".`);
            }
            if (roundNum === 2) {
              if (!q.passageA || !q.passageB) {
                errors.push(`Round 2 Question ${q.id} must have both "passageA" and "passageB".`);
              }
            }
            if (roundNum === 3 && !q.mediaId) {
              errors.push(`Round 3 Question ${q.id} must specify "mediaId" for audio playback.`);
            }
          });
        }
      } else if (roundNum === 4) {
        // Showdown
        if (!round.prompt) errors.push('Round 4 Showdown is missing creative writing "prompt".');
        if (!round.backupAiResponse) errors.push('Round 4 Showdown is missing "backupAiResponse".');
      } else if (roundNum === 5) {
        // Tiebreaker
        if (!Array.isArray(round.questions) || round.questions.length !== 5) {
          errors.push(`Round 5 Tiebreaker must have exactly 5 questions (found ${Array.isArray(round.questions) ? round.questions.length : 0}).`);
        } else {
          round.questions.forEach((q, qIndex) => {
            if (!q.id) errors.push(`Round 5 Question ${qIndex + 1} is missing "id".`);
            if (!q.type) errors.push(`Question ${q.id || qIndex + 1} is missing "type".`);
            if (!q.answer) errors.push(`Question ${q.id || qIndex + 1} is missing "answer".`);
            if (!q.tell) errors.push(`Question ${q.id || qIndex + 1} is missing "tell".`);
          });
        }
      }
    });

    if (totalRegularQuestions < 18) {
      errors.push(`Pack should contain at least 18 regular scored questions (found ${totalRegularQuestions}).`);
    }
  }

  // Check practice question
  if (!pack.practiceQuestion) {
    errors.push('Pack is missing unscored "practiceQuestion".');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validates submission parameters
 */
function validateSubmissionPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, reason: 'Invalid payload.' };
  }
  if (!payload.questionId || typeof payload.questionId !== 'string') {
    return { valid: false, reason: 'Missing questionId.' };
  }
  if (!payload.chosenOption || typeof payload.chosenOption !== 'string') {
    return { valid: false, reason: 'Missing chosenOption.' };
  }
  return { valid: true };
}

module.exports = {
  validatePack,
  validateSubmissionPayload
};
