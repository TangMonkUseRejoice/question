export type SurveyStatus = "draft" | "published" | "paused" | "closed"

export type QuestionType = "single" | "multiple" | "text" | "rating"

export interface QuestionOption {
  id: string
  label: string
  value: string
}

export interface BaseQuestion {
  id: string
  title: string
  description?: string
  required?: boolean
}

export interface ChoiceQuestion extends BaseQuestion {
  type: "single" | "multiple"
  options: QuestionOption[]
}

export interface TextQuestion extends BaseQuestion {
  type: "text"
  placeholder?: string
  maxLength?: number
}

export interface RatingQuestion extends BaseQuestion {
  type: "rating"
  min: number
  max: number
  minLabel?: string
  maxLabel?: string
}

export type SurveyQuestion = ChoiceQuestion | TextQuestion | RatingQuestion

export interface Survey {
  id: string
  title: string
  description: string
  status: SurveyStatus
  channel: Array<"pc" | "h5" | "miniapp">
  updatedAt: string
  responseCount: number
  questions: SurveyQuestion[]
}

export type AnswerValue = string | string[] | number

export type SurveyAnswers = Record<string, AnswerValue | undefined>

export interface SurveySubmission {
  surveyId: string
  submittedAt: string
  answers: SurveyAnswers
}

export interface ValidationError {
  questionId: string
  message: string
}
