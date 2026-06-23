export type SurveyStatus = 'draft' | 'published' | 'paused' | 'closed'

export type QuestionType = 'single' | 'multiple' | 'text' | 'rating'

export type QuestionOption = {
  id: string
  label: string
  value: string
}

export type BaseQuestion = {
  id: string
  title: string
  description?: string
  required?: boolean
}

export type ChoiceQuestion = {
  type: 'single' | 'multiple'
  options: QuestionOption[]
} & BaseQuestion

export type TextQuestion = {
  type: 'text'
  placeholder?: string
  maxLength?: number
} & BaseQuestion

export type RatingQuestion = {
  type: 'rating'
  min: number
  max: number
  minLabel?: string
  maxLabel?: string
} & BaseQuestion

export type SurveyQuestion = ChoiceQuestion | TextQuestion | RatingQuestion

export type Survey = {
  id: string
  title: string
  description: string
  status: SurveyStatus
  channel: Array<'pc' | 'h5' | 'miniapp'>
  updatedAt: string
  responseCount: number
  questions: SurveyQuestion[]
}

export type AnswerValue = string | string[] | number

export type SurveyAnswers = Record<string, AnswerValue | undefined>

export type SurveySubmission = {
  surveyId: string
  submittedAt: string
  answers: SurveyAnswers
}

export type ValidationError = {
  questionId: string
  message: string
}
