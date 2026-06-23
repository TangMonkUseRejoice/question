import type { Survey, SurveyAnswers, ValidationError } from './types';

export function validateSurveyAnswers(survey: Survey, answers: SurveyAnswers): ValidationError[] {
  return survey.questions.flatMap(question => {
    const value = answers[question.id];

    if (question.required && isEmptyAnswer(value)) {
      return [{ questionId: question.id, message: '这是必答题' }];
    }

    if (question.type === 'text' && typeof value === 'string' && question.maxLength && value.length > question.maxLength) {
      return [{ questionId: question.id, message: `不能超过 ${question.maxLength} 个字符` }];
    }

    return [];
  });
}

export function getCompletionPercent(survey: Survey, answers: SurveyAnswers) {
  if (survey.questions.length === 0) {
    return 100;
  }

  const answered = survey.questions.filter(question => !isEmptyAnswer(answers[question.id])).length;
  return Math.round((answered / survey.questions.length) * 100);
}

function isEmptyAnswer(value: SurveyAnswers[string]) {
  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return value === undefined || value === '';
}
