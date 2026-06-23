import { Button, Checkbox, CheckboxGroup, Radio, RadioGroup, Text, Textarea, View } from "@tarojs/components"
import {
  getCompletionPercent,
  surveys,
  validateSurveyAnswers,
  type AnswerValue,
  type SurveyAnswers,
  type SurveyQuestion
} from "@questionnaire/survey-core"
import { useMemo, useState } from "react"
import "./index.css"

const survey = surveys.find((item) => item.status === "published") ?? surveys[0]

export default function IndexPage() {
  const [answers, setAnswers] = useState<SurveyAnswers>({})
  const [showErrors, setShowErrors] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const errors = useMemo(() => validateSurveyAnswers(survey, answers), [answers])
  const errorMap = new Map(errors.map((error) => [error.questionId, error.message]))
  const progress = getCompletionPercent(survey, answers)

  function updateAnswer(questionId: string, value: AnswerValue) {
    setAnswers((current) => ({ ...current, [questionId]: value }))
  }

  function submit() {
    setShowErrors(true)
    if (errors.length === 0) {
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <View className="page success-page">
        <View className="success-card">
          <Text className="success-icon">✓</Text>
          <Text className="success-title">提交成功</Text>
          <Text className="success-desc">感谢你的反馈，答卷已经进入回收统计。</Text>
          <Button className="primary-button" onClick={() => setSubmitted(false)}>
            返回问卷
          </Button>
        </View>
      </View>
    )
  }

  return (
    <View className="page">
      <View className="hero-card">
        <Text className="tag">Mini Program Shell</Text>
        <Text className="title">{survey.title}</Text>
        <Text className="desc">{survey.description}</Text>
        <View className="progress-row">
          <Text>完成度</Text>
          <Text>{progress}%</Text>
        </View>
        <View className="progress-track">
          <View className="progress-bar" style={{ width: `${progress}%` }} />
        </View>
      </View>

      <View className="question-list">
        {survey.questions.map((question, index) => (
          <QuestionBlock
            key={question.id}
            index={index}
            question={question}
            value={answers[question.id]}
            error={showErrors ? errorMap.get(question.id) : undefined}
            onChange={(value) => updateAnswer(question.id, value)}
          />
        ))}
      </View>

      <View className="submit-bar">
        <Button className="primary-button" onClick={submit}>
          提交答卷
        </Button>
      </View>
    </View>
  )
}

function QuestionBlock({
  index,
  question,
  value,
  error,
  onChange
}: {
  index: number
  question: SurveyQuestion
  value: AnswerValue | undefined
  error?: string
  onChange: (value: AnswerValue) => void
}) {
  return (
    <View className={`question-card ${error ? "question-card-error" : ""}`}>
      <View className="question-header">
        <Text className="question-index">{index + 1}</Text>
        <View className="question-title-wrap">
          <Text className="question-title">
            {question.title}
            {question.required ? <Text className="required">*</Text> : null}
          </Text>
          {question.description ? <Text className="question-desc">{question.description}</Text> : null}
        </View>
      </View>

      {question.type === "single" ? (
        <RadioGroup className="choice-list" onChange={(event) => onChange(event.detail.value)}>
          {question.options.map((option) => (
            <View key={option.id} className="choice-item">
              <Radio value={option.value} checked={value === option.value}>
                {option.label}
              </Radio>
            </View>
          ))}
        </RadioGroup>
      ) : null}

      {question.type === "multiple" ? (
        <CheckboxGroup
          className="choice-list"
          onChange={(event) => {
            onChange(event.detail.value)
          }}
        >
          {question.options.map((option) => (
            <View key={option.id} className="choice-item">
              <Checkbox value={option.value} checked={Array.isArray(value) && value.includes(option.value)}>
                {option.label}
              </Checkbox>
            </View>
          ))}
        </CheckboxGroup>
      ) : null}

      {question.type === "rating" ? (
        <View className="rating-list">
          {Array.from({ length: question.max - question.min + 1 }, (_, offset) => question.min + offset).map((score) => (
            <Button
              key={score}
              className={`rating-button ${value === score ? "rating-button-active" : ""}`}
              onClick={() => onChange(score)}
            >
              {score}
            </Button>
          ))}
        </View>
      ) : null}

      {question.type === "text" ? (
        <Textarea
          className="textarea"
          maxlength={question.maxLength ?? 500}
          placeholder={question.placeholder}
          value={typeof value === "string" ? value : ""}
          onInput={(event) => onChange(event.detail.value)}
        />
      ) : null}

      {error ? <Text className="error-text">{error}</Text> : null}
    </View>
  )
}
