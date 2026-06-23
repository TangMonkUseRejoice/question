import {
  getCompletionPercent,
  surveys,
  validateSurveyAnswers,
  type AnswerValue,
  type SurveyAnswers,
  type SurveyQuestion
} from '@questionnaire/survey-core';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Label, Progress, Textarea, cn } from '@questionnaire/ui';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';

const survey = surveys.find(item => item.status === 'published') ?? surveys[0];

export function App() {
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [submitted, setSubmitted] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const errors = useMemo(() => validateSurveyAnswers(survey, answers), [answers]);
  const errorMap = new Map(errors.map(error => [error.questionId, error.message]));
  const progress = getCompletionPercent(survey, answers);

  function updateAnswer(questionId: string, value: AnswerValue) {
    setAnswers(current => ({ ...current, [questionId]: value }));
  }

  function submit() {
    setShowErrors(true);
    if (errors.length === 0) {
      setSubmitted(true);
    }
  }

  if (submitted) {
    return (
      <main className="grid min-h-screen place-items-center bg-muted/40 px-4 py-10">
        <Card className="w-full max-w-lg">
          <CardContent className="flex flex-col items-center p-8 text-center">
            <div className="mb-4 rounded-full bg-green-50 p-3 text-green-700">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h1 className="text-2xl font-semibold">提交成功</h1>
            <p className="mt-2 text-sm text-muted-foreground">感谢你的反馈，答卷已经进入回收统计。</p>
            <Button className="mt-6" onClick={() => setSubmitted(false)}>
              返回问卷
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/40">
      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-6 lg:grid-cols-[320px_1fr] lg:py-10">
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <Card>
            <CardHeader>
              <Badge className="mb-2 w-fit bg-background text-muted-foreground">H5 / PC Responsive</Badge>
              <CardTitle className="text-2xl leading-tight">{survey.title}</CardTitle>
              <CardDescription>{survey.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">完成度</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>
              <div className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                当前答题端采用一套响应式 Web。小程序端可复用 `survey-core`，用 Taro/uni-app 重做输入控件即可。
              </div>
            </CardContent>
          </Card>
        </aside>

        <div className="space-y-4">
          {survey.questions.map((question, index) => (
            <QuestionCard
              key={question.id}
              index={index}
              question={question}
              value={answers[question.id]}
              error={showErrors ? errorMap.get(question.id) : undefined}
              onChange={value => updateAnswer(question.id, value)}
            />
          ))}

          <div className="flex flex-col gap-3 rounded-lg border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">提交前请确认必填项已完成。</p>
            <Button onClick={submit}>
              提交答卷
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

function QuestionCard({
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
    <Card className={cn(error && 'border-destructive')}>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-medium">
            {index + 1}
          </div>
          <div>
            <CardTitle className="leading-snug">
              {question.title}
              {question.required ? <span className="ml-1 text-destructive">*</span> : null}
            </CardTitle>
            {question.description ? <CardDescription>{question.description}</CardDescription> : null}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {question.type === 'single' ? (
          <div className="grid gap-2">
            {question.options.map(option => (
              <Choice
                key={option.id}
                checked={value === option.value}
                label={option.label}
                type="radio"
                onChange={() => onChange(option.value)}
              />
            ))}
          </div>
        ) : null}

        {question.type === 'multiple' ? (
          <div className="grid gap-2">
            {question.options.map(option => {
              const selected = Array.isArray(value) ? value : [];
              return (
                <Choice
                  key={option.id}
                  checked={selected.includes(option.value)}
                  label={option.label}
                  type="checkbox"
                  onChange={() =>
                    onChange(
                      selected.includes(option.value)
                        ? selected.filter(item => item !== option.value)
                        : [...selected, option.value]
                    )
                  }
                />
              );
            })}
          </div>
        ) : null}

        {question.type === 'rating' ? (
          <div className="space-y-3">
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: question.max - question.min + 1 }, (_, offset) => question.min + offset).map(score => (
                <button
                  key={score}
                  type="button"
                  className={cn(
                    'h-12 rounded-md border text-sm font-medium transition-colors',
                    value === score ? 'border-primary bg-primary text-primary-foreground' : 'bg-background hover:bg-accent'
                  )}
                  onClick={() => onChange(score)}
                >
                  {score}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{question.minLabel ?? question.min}</span>
              <span>{question.maxLabel ?? question.max}</span>
            </div>
          </div>
        ) : null}

        {question.type === 'text' ? (
          <Textarea
            maxLength={question.maxLength}
            placeholder={question.placeholder}
            value={typeof value === 'string' ? value : ''}
            onChange={event => onChange(event.target.value)}
          />
        ) : null}

        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </CardContent>
    </Card>
  );
}

function Choice({
  checked,
  label,
  type,
  onChange
}: {
  checked: boolean
  label: string
  type: 'radio' | 'checkbox'
  onChange: () => void
}) {
  return (
    <Label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border bg-background px-3 py-2 transition-colors hover:bg-accent">
      <input className="size-4 accent-current" type={type} checked={checked} onChange={onChange} />
      <span>{label}</span>
    </Label>
  );
}
