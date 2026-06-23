import {
  AdminCard,
  AdminShell,
  MetricCard,
  PageHeader,
  ResourceTable,
  RowActions,
  StatusBadge,
  TextAction,
  type NavGroup,
  type ResourceColumn
} from "@questionnaire/admin-ui"
import { summarizeSurveys, statusLabel, surveys } from "@questionnaire/survey-core"
import type { Survey } from "@questionnaire/survey-core"
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@questionnaire/ui"
import { BarChart3, ClipboardList, Eye, FileText, LayoutDashboard, Plus, Search, Send, Settings, Smartphone, Users } from "lucide-react"
import { useMemo, useState } from "react"

const navGroups: NavGroup[] = [
  {
    title: "工作台",
    items: [
      { title: "数据概览", href: "#dashboard", icon: LayoutDashboard },
      { title: "问卷管理", href: "#surveys", icon: ClipboardList, active: true }
    ]
  },
  {
    title: "系统",
    items: [
      { title: "用户与权限", href: "#users", icon: Users },
      { title: "系统设置", href: "#settings", icon: Settings }
    ]
  }
]

const statusTone: Record<Survey["status"], "success" | "warning" | "muted" | "info"> = {
  draft: "muted",
  published: "success",
  paused: "warning",
  closed: "info"
}

export function App() {
  const [keyword, setKeyword] = useState("")
  const summary = summarizeSurveys(surveys)
  const filteredSurveys = useMemo(
    () => surveys.filter((survey) => survey.title.includes(keyword) || survey.description.includes(keyword)),
    [keyword]
  )
  const selectedSurvey = filteredSurveys[0] ?? surveys[0]
  const columns: Array<ResourceColumn<Survey>> = [
    {
      key: "title",
      title: "标题",
      render: (survey) => (
        <div>
          <div className="font-medium">{survey.title}</div>
          <div className="mt-1 max-w-md truncate text-muted-foreground">{survey.description}</div>
        </div>
      )
    },
    {
      key: "status",
      title: "状态",
      render: (survey) => <StatusBadge tone={statusTone[survey.status]}>{statusLabel(survey.status)}</StatusBadge>
    },
    {
      key: "channel",
      title: "渠道",
      render: (survey) => (
        <div className="flex flex-wrap gap-1.5">
          {survey.channel.map((channel) => (
            <Badge key={channel} className="bg-background text-muted-foreground">
              {channel.toUpperCase()}
            </Badge>
          ))}
        </div>
      )
    },
    {
      key: "responses",
      title: "回收",
      render: (survey) => survey.responseCount.toLocaleString()
    },
    {
      key: "updatedAt",
      title: "更新",
      render: (survey) => survey.updatedAt
    },
    {
      key: "actions",
      title: "操作",
      render: () => (
        <RowActions>
          <TextAction>
            <Eye className="mr-2 h-4 w-4" />
            预览
          </TextAction>
        </RowActions>
      )
    }
  ]

  return (
    <AdminShell title="问卷管理系统" navGroups={navGroups}>
      <PageHeader
        title="问卷管理"
        description="复用 integration 管理台的侧栏、顶栏、资源表格与卡片布局，当前页面聚焦问卷业务。"
        actions={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            新建问卷
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            <MetricCard icon={FileText} label="问卷总数" value={summary.totalSurveys} />
            <MetricCard icon={Send} label="已发布" value={summary.publishedCount} />
            <MetricCard icon={Users} label="回收答卷" value={summary.totalResponses} />
            <MetricCard icon={BarChart3} label="草稿" value={summary.draftCount} />
          </div>

          <AdminCard
            title="问卷列表"
            description="管理发布状态、渠道和回收数据。"
            actions={
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="搜索问卷"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                />
              </div>
            }
          >
            <ResourceTable records={filteredSurveys} columns={columns} getRowKey={(survey) => survey.id} />
          </AdminCard>
        </section>

        <aside className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>答题端策略</CardTitle>
              <CardDescription>先做一套响应式 H5/PWA，覆盖 PC 与移动网页。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <Smartphone className="mt-0.5 h-4 w-4 text-primary" />
                <p>小程序后续建议用 Taro 或 uni-app 作为外壳，复用 `survey-core` 问卷 schema 与校验逻辑。</p>
              </div>
              <div className="rounded-md bg-muted p-3 text-foreground">
                当前问卷渲染层没有绑定浏览器存储或路由，迁移到小程序渲染器时只替换 UI 适配层。
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>问卷结构预览</CardTitle>
              <CardDescription>{selectedSurvey.title}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedSurvey.questions.map((question, index) => (
                <div key={question.id} className="rounded-md border bg-background p-3">
                  <div className="text-sm font-medium">
                    {index + 1}. {question.title}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">类型：{question.type}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </AdminShell>
  )
}
