import { PageHeader, StatusBadge } from '@questionnaire/admin-ui';
import type {
  LibraryModelRow,
  ModelFieldConfig,
  ModelItem,
  QuestionConfig,
  QuestionType,
  SurveyGroup
} from '@questionnaire/mock-api';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast
} from '@questionnaire/ui';
import { Plus, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAdminQuery } from '../../hooks/use-admin-query';
import {
  createModelItemApi,
  createQuestionConfigApi,
  fetchLibraryModels,
  fetchModelItemPage,
  fetchQuestionConfigPage,
  fetchSurveyGroups,
  fetchSurveySettings,
  fetchSurveys,
  publishSurveyApi,
  removeModelItemApi,
  removeQuestionConfigApi,
  updateModelItemApi,
  updateQuestionConfigApi,
  updateSurveySettingsApi
} from '../../services/admin-api';
import type { SurveyRecord, SurveySettings } from '../../services/admin-api';

type ModelDraft = {
  id?: string;
  sort: number;
  series: string;
  description: string;
  models: string[];
  fieldConfigs: ModelFieldConfig[];
  enabled: boolean;
};

type QuestionDraft = {
  id?: string;
  sort: number;
  groupId: string;
  title: string;
  type: QuestionType;
  options: string[];
  required: boolean;
  enabled: boolean;
};

const EMPTY_SURVEYS: SurveyRecord[] = [];
const EMPTY_MODEL_ITEMS = { records: [], total: 0, page: 1, pageSize: 100 };
const EMPTY_QUESTIONS = { records: [], total: 0, page: 1, pageSize: 100 };
const EMPTY_MODELS = { records: [], total: 0, page: 1, pageSize: 100 };
const EMPTY_GROUPS: SurveyGroup[] = [];
const DEFAULT_SETTINGS: SurveySettings = {
  requireContact: true,
  requireVerifyCode: true,
  identifyInviteLink: true
};

const BASE_FIELD_CONFIGS: ModelFieldConfig[] = [
  { name: '模型', enabled: true, required: true, options: [] },
  {
    name: 'Token',
    enabled: true,
    required: true,
    options: ['0–1000mil/天', '1000–3000mil/天', '3000–6000mil/天', '6000–10000mil/天', '>10000mil/天']
  },
  {
    name: 'TPM',
    enabled: true,
    required: true,
    options: ['0–500万', '500–1000万', '1000–2000万', '2000–3000万', '>3000万']
  },
  {
    name: 'RPM',
    enabled: true,
    required: true,
    options: ['0–300', '300–500', '500–800', '>800']
  },
  { name: '缓存能力', enabled: true, required: false, options: ['需要', '不需要', '不确定'] },
  {
    name: '场景',
    enabled: true,
    required: false,
    options: ['对话/客服', '代码', '内容生成', 'RAG/知识库', 'Agent', '数据处理', '其他']
  }
];

const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  single: '单选',
  multiple: '多选',
  text: '文本'
};

const QUESTION_OPTION_PRESETS = [
  '互联网/AI应用',
  '企业服务SaaS',
  '金融',
  '教育',
  '政企',
  'OpenAI',
  'Claude',
  'Gemini',
  'DeepSeek',
  '通义Qwen',
  '其他'
];

/**
 * 调研问卷配置页。
 */
export function SurveyConfigPage() {
  const navigate = useNavigate();
  const params = useParams();
  const surveyId = params.surveyId;
  const toast = useToast();
  const [modelKeyword, setModelKeyword] = useState('');
  const [modelStatus, setModelStatus] = useState('all');
  const [questionKeyword, setQuestionKeyword] = useState('');
  const [questionGroupId, setQuestionGroupId] = useState('all');
  const [questionStatus, setQuestionStatus] = useState('all');

  const surveysQuery = useAdminQuery({
    queryKey: ['surveys'],
    queryFn: signal => fetchSurveys({ signal }),
    initialData: EMPTY_SURVEYS
  });
  const groupsQuery = useAdminQuery({
    queryKey: ['survey-groups', surveyId],
    queryFn: signal => fetchSurveyGroups(surveyId, { signal }),
    initialData: EMPTY_GROUPS
  });
  const modelsQuery = useAdminQuery({
    queryKey: ['survey-model-items', surveyId, modelKeyword, modelStatus],
    queryFn: signal => fetchModelItemPage({
      surveyId,
      keyword: modelKeyword,
      enabled: modelStatus,
      pageSize: 100
    }, { signal }),
    initialData: EMPTY_MODEL_ITEMS
  });
  const questionsQuery = useAdminQuery({
    queryKey: ['survey-questions', surveyId, questionKeyword, questionGroupId, questionStatus],
    queryFn: signal => fetchQuestionConfigPage({
      surveyId,
      keyword: questionKeyword,
      groupId: questionGroupId,
      enabled: questionStatus,
      pageSize: 100
    }, { signal }),
    initialData: EMPTY_QUESTIONS
  });
  const libraryModelsQuery = useAdminQuery({
    queryKey: ['library-models-for-config'],
    queryFn: signal => fetchLibraryModels({ pageSize: 100, enabled: 'true' }, { signal }),
    initialData: EMPTY_MODELS
  });
  const settingsQuery = useAdminQuery({
    queryKey: ['survey-settings', surveyId],
    queryFn: signal => fetchSurveySettings({ signal }),
    initialData: DEFAULT_SETTINGS
  });

  const survey = useMemo(() => {
    return surveysQuery.data.find(item => item.id === surveyId);
  }, [surveyId, surveysQuery.data]);

  const publish = async () => {
    if (!surveyId) return;
    await publishSurveyApi(surveyId);
    toast('问卷已发布');
    surveysQuery.refetch();
  };

  const updateSetting = async (input: Partial<SurveySettings>) => {
    await updateSurveySettingsApi(input);
    settingsQuery.refetch();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="问卷配置"
        description={`当前问卷：${survey?.name ?? '加载中'}。配置驱动 H5 实时渲染。`}
        actions={(
          <>
            <Button variant="outline" onClick={() => navigate('/surveys')}>
              问卷列表
            </Button>
            <Button variant="outline" onClick={() => toast('答题端预览入口待接入当前问卷配置')}>
              预览 H5
            </Button>
            <Button disabled={!survey} onClick={publish}>
              发布
            </Button>
          </>
        )}
      />
      <Tabs defaultValue="models">
        <TabsList>
          <TabsTrigger value="models">
            模型项 <Badge className="ml-1 bg-primary/10 text-primary">{modelsQuery.data.total}</Badge>
          </TabsTrigger>
          <TabsTrigger value="questions">
            通用题目 <Badge className="ml-1 bg-muted text-muted-foreground">{questionsQuery.data.total}</Badge>
          </TabsTrigger>
          <TabsTrigger value="settings">问卷设置</TabsTrigger>
        </TabsList>
        <TabsContent value="models">
          <ModelConfigPanel
            surveyId={surveyId}
            records={modelsQuery.data.records}
            libraryModels={libraryModelsQuery.data.records}
            keyword={modelKeyword}
            status={modelStatus}
            onKeywordChange={setModelKeyword}
            onStatusChange={setModelStatus}
            onRefetch={modelsQuery.refetch}
          />
        </TabsContent>
        <TabsContent value="questions">
          <QuestionConfigPanel
            surveyId={surveyId}
            records={questionsQuery.data.records}
            groups={groupsQuery.data}
            keyword={questionKeyword}
            groupId={questionGroupId}
            status={questionStatus}
            onKeywordChange={setQuestionKeyword}
            onGroupChange={setQuestionGroupId}
            onStatusChange={setQuestionStatus}
            onRefetch={questionsQuery.refetch}
          />
        </TabsContent>
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>问卷设置</CardTitle>
              <CardDescription>
                问卷分组来自新建问卷时填写的分组，排序决定答题端展示顺序。
              </CardDescription>
            </CardHeader>
            <CardContent className="max-w-2xl space-y-4">
              <GroupPreview groups={groupsQuery.data} />
              <SettingRow
                title="强制留资（手机号/邮箱必填）"
                description="关闭后联系方式变为选填。"
                enabled={settingsQuery.data.requireContact}
                onToggle={() => updateSetting({ requireContact: !settingsQuery.data.requireContact })}
              />
              <SettingRow
                title="提交需短信/邮箱验证码"
                description="用于防刷，并保证联系方式真实。"
                enabled={settingsQuery.data.requireVerifyCode}
                onToggle={() => updateSetting({ requireVerifyCode: !settingsQuery.data.requireVerifyCode })}
              />
              <SettingRow
                title="专属链接无感识别存量客户"
                description="链接带邀请签名参数，提交后可关联真实用量。"
                enabled={settingsQuery.data.identifyInviteLink}
                onToggle={() => updateSetting({ identifyInviteLink: !settingsQuery.data.identifyInviteLink })}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ModelConfigPanel({
  surveyId,
  records,
  libraryModels,
  keyword,
  status,
  onKeywordChange,
  onStatusChange,
  onRefetch
}: {
  surveyId?: string
  records: ModelItem[]
  libraryModels: LibraryModelRow[]
  keyword: string
  status: string
  onKeywordChange: (value: string) => void
  onStatusChange: (value: string) => void
  onRefetch: () => void
}) {
  const toast = useToast();
  const [draft, setDraft] = useState<ModelDraft | null>(null);
  const openCreate = () => setDraft(toModelDraft({ surveyId, sort: records.length + 1 } as ModelItem));
  const openEdit = (record: ModelItem) => setDraft(toModelDraft(record));
  const save = async (next: ModelDraft) => {
    const input = {
      surveyId,
      sort: next.sort,
      series: next.series,
      description: next.description,
      models: next.models,
      fieldConfigs: next.fieldConfigs,
      enabled: next.enabled
    };
    if (next.id) await updateModelItemApi(next.id, input);
    else await createModelItemApi(input);
    setDraft(null);
    onRefetch();
    toast('模型项已保存');
  };
  const remove = async (record: ModelItem) => {
    if (!window.confirm(`确认删除「${record.series}」配置？`)) return;
    await removeModelItemApi(record.id);
    onRefetch();
  };
  const toggleStatus = async (record: ModelItem) => {
    await updateModelItemApi(record.id, { enabled: !record.enabled });
    onRefetch();
  };

  return (
    <div className="space-y-3 rounded-lg border bg-background p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-2">
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            添加模型项
          </Button>
          <Button variant="outline" onClick={onRefetch}>刷新</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="w-52 pl-8"
              placeholder="搜索系列名"
              value={keyword}
              onChange={event => onKeywordChange(event.target.value)}
            />
          </div>
          <StatusSelect value={status} onChange={onStatusChange} />
          <Button onClick={onRefetch}>查询</Button>
          <Button
            variant="outline"
            onClick={() => {
              onKeywordChange('');
              onStatusChange('all');
            }}
          >
            重置
          </Button>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">排序</TableHead>
            <TableHead>模型系列</TableHead>
            <TableHead>候选模型</TableHead>
            <TableHead>启用字段</TableHead>
            <TableHead>状态</TableHead>
            <TableHead className="w-40">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map(record => (
            <TableRow key={record.id}>
              <TableCell>{record.sort}</TableCell>
              <TableCell>
                <div className="font-medium">{record.series}</div>
                {record.description ? (
                  <div className="mt-1 text-xs text-muted-foreground">{record.description}</div>
                ) : null}
              </TableCell>
              <TableCell>
                <TagList values={record.models} />
              </TableCell>
              <TableCell>
                <TagList values={record.fieldConfigs.filter(field => field.enabled).map(field => `${field.name}${field.required ? '*' : ''}`)} />
              </TableCell>
              <TableCell>
                <StatusBadge tone={record.enabled ? 'success' : 'muted'}>
                  {record.enabled ? '已启用' : '已停用'}
                </StatusBadge>
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button variant="ghost" className="h-8 px-2 text-primary" onClick={() => openEdit(record)}>编辑</Button>
                  <Button variant="ghost" className="h-8 px-2" onClick={() => toggleStatus(record)}>启停</Button>
                  <Button variant="ghost" className="h-8 px-2 text-destructive" onClick={() => remove(record)}>删除</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="text-xs text-muted-foreground">
        候选模型从「模型管理」读取，支持搜索勾选和手动追加；字段后带 * 表示 H5 必填。
      </p>
      <ModelDrawer
        draft={draft}
        libraryModels={libraryModels}
        onChange={setDraft}
        onClose={() => setDraft(null)}
        onSave={save}
      />
    </div>
  );
}

function ModelDrawer({
  draft,
  libraryModels,
  onChange,
  onClose,
  onSave
}: {
  draft: ModelDraft | null
  libraryModels: LibraryModelRow[]
  onChange: (value: ModelDraft | null) => void
  onClose: () => void
  onSave: (value: ModelDraft) => Promise<void>
}) {
  const [libraryKeyword, setLibraryKeyword] = useState('');
  const [manualModel, setManualModel] = useState('');
  const filteredModels = libraryModels.filter(model => {
    const keyword = libraryKeyword.trim().toLowerCase();
    if (!keyword) return true;

    return model.name.toLowerCase().includes(keyword) || model.vendorName.toLowerCase().includes(keyword);
  });
  if (!draft) return null;

  const update = (patch: Partial<ModelDraft>) => onChange({ ...draft, ...patch });
  const toggleModel = (name: string) => {
    const exists = draft.models.includes(name);
    update({ models: exists ? draft.models.filter(item => item !== name) : [...draft.models, name] });
  };
  const addManualModel = () => {
    const value = manualModel.trim();
    if (!value || draft.models.includes(value)) return;
    update({ models: [...draft.models, value] });
    setManualModel('');
  };
  const updateField = (index: number, patch: Partial<ModelFieldConfig>) => {
    const next = draft.fieldConfigs.map((field, fieldIndex) =>
      fieldIndex === index ? { ...field, ...patch } : field
    );
    update({ fieldConfigs: next });
  };
  const addFieldOption = (index: number, value: string) => {
    const option = value.trim();
    if (!option) return;
    const field = draft.fieldConfigs[index];
    updateField(index, { options: field.options.includes(option) ? field.options : [...field.options, option] });
  };

  return (
    <Sheet open={Boolean(draft)} onOpenChange={open => { if (!open) onClose(); }}>
      <SheetContent className="max-w-[560px]">
        <SheetHeader>
          <SheetTitle>{draft.id ? '编辑模型项' : '添加模型项'}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="grid grid-cols-[1fr_120px] gap-3">
            <Field label="模型系列名称" required>
              <Input value={draft.series} onChange={event => update({ series: event.target.value })} />
            </Field>
            <Field label="排序">
              <Input
                type="number"
                value={String(draft.sort)}
                onChange={event => update({ sort: Number(event.target.value) || 1 })}
              />
            </Field>
          </div>
          <Field label="系列说明（展示给客户）">
            <Input value={draft.description} onChange={event => update({ description: event.target.value })} />
          </Field>
          <Field label="候选模型">
            <div className="min-h-11 rounded-lg border p-2">
              <TagList values={draft.models} onRemove={value => toggleModel(value)} />
            </div>
            <div className="mt-2 rounded-lg border">
              <div className="relative border-b p-2">
                <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-8"
                  placeholder="搜索模型管理（模型名 / 厂商）"
                  value={libraryKeyword}
                  onChange={event => setLibraryKeyword(event.target.value)}
                />
              </div>
              <div className="max-h-44 overflow-y-auto p-2">
                {filteredModels.map(model => (
                  <label key={model.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
                    <input
                      type="checkbox"
                      checked={draft.models.includes(model.name)}
                      onChange={() => toggleModel(model.name)}
                    />
                    <span>{model.name}</span>
                    <span className="text-xs text-muted-foreground">{model.vendorName}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="mt-2 flex gap-2">
              <Input
                value={manualModel}
                placeholder="模型管理之外的可手动录入"
                onChange={event => setManualModel(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addManualModel();
                  }
                }}
              />
              <Button variant="outline" onClick={addManualModel}>手动添加</Button>
            </div>
          </Field>
          <Field label="启用字段与选项">
            <div className="space-y-3">
              {draft.fieldConfigs.map((field, index) => (
                <FieldConfigEditor
                  key={field.name}
                  field={field}
                  onChange={patch => updateField(index, patch)}
                  onAddOption={value => addFieldOption(index, value)}
                />
              ))}
            </div>
          </Field>
          <Field label="状态">
            <Select value={draft.enabled ? 'true' : 'false'} onValueChange={value => update({ enabled: value === 'true' })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="true">启用</SelectItem>
                <SelectItem value="false">停用</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <div className="flex justify-end gap-2 border-t p-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={() => onSave(draft)}>保存</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function QuestionConfigPanel({
  surveyId,
  records,
  groups,
  keyword,
  groupId,
  status,
  onKeywordChange,
  onGroupChange,
  onStatusChange,
  onRefetch
}: {
  surveyId?: string
  records: QuestionConfig[]
  groups: SurveyGroup[]
  keyword: string
  groupId: string
  status: string
  onKeywordChange: (value: string) => void
  onGroupChange: (value: string) => void
  onStatusChange: (value: string) => void
  onRefetch: () => void
}) {
  const toast = useToast();
  const [draft, setDraft] = useState<QuestionDraft | null>(null);
  const openCreate = () => setDraft({
    sort: records.length + 1,
    groupId: groups[0]?.id ?? '',
    title: '',
    type: 'single',
    options: [],
    required: true,
    enabled: true
  });
  const openEdit = (record: QuestionConfig) => setDraft({
    id: record.id,
    sort: record.sort,
    groupId: record.groupId,
    title: record.title,
    type: record.type,
    options: record.options,
    required: record.required,
    enabled: record.enabled
  });
  const save = async (next: QuestionDraft) => {
    const input = { ...next, surveyId };
    if (next.id) await updateQuestionConfigApi(next.id, input);
    else await createQuestionConfigApi(input);
    setDraft(null);
    onRefetch();
    toast('题目已保存');
  };
  const remove = async (record: QuestionConfig) => {
    if (!window.confirm(`确认删除题目「${record.title}」？`)) return;
    await removeQuestionConfigApi(record.id);
    onRefetch();
  };

  return (
    <div className="space-y-3 rounded-lg border bg-background p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-2">
          <Button disabled={groups.length === 0} onClick={openCreate}>
            <Plus className="size-4" />
            添加题目
          </Button>
          <Button variant="outline" onClick={onRefetch}>刷新</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <GroupSelect groups={groups} value={groupId} includeAll onChange={onGroupChange} />
          <Input
            className="w-52"
            placeholder="搜索题目"
            value={keyword}
            onChange={event => onKeywordChange(event.target.value)}
          />
          <StatusSelect value={status} onChange={onStatusChange} />
          <Button onClick={onRefetch}>查询</Button>
          <Button
            variant="outline"
            onClick={() => {
              onKeywordChange('');
              onGroupChange('all');
              onStatusChange('all');
            }}
          >
            重置
          </Button>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">排序</TableHead>
            <TableHead>所属分组</TableHead>
            <TableHead>题目</TableHead>
            <TableHead>题型</TableHead>
            <TableHead>选项</TableHead>
            <TableHead>必填</TableHead>
            <TableHead>状态</TableHead>
            <TableHead className="w-32">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map(record => (
            <TableRow key={record.id}>
              <TableCell>{record.sort}</TableCell>
              <TableCell>{record.group}</TableCell>
              <TableCell className="font-medium">{record.title}</TableCell>
              <TableCell>{QUESTION_TYPE_LABEL[record.type]}</TableCell>
              <TableCell><TagList values={record.options} /></TableCell>
              <TableCell>{record.required ? '必填' : '选填'}</TableCell>
              <TableCell>
                <StatusBadge tone={record.enabled ? 'success' : 'muted'}>
                  {record.enabled ? '已启用' : '已停用'}
                </StatusBadge>
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button variant="ghost" className="h-8 px-2 text-primary" onClick={() => openEdit(record)}>编辑</Button>
                  <Button variant="ghost" className="h-8 px-2 text-destructive" onClick={() => remove(record)}>删除</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <QuestionDrawer
        draft={draft}
        groups={groups}
        onChange={setDraft}
        onClose={() => setDraft(null)}
        onSave={save}
      />
    </div>
  );
}

function QuestionDrawer({
  draft,
  groups,
  onChange,
  onClose,
  onSave
}: {
  draft: QuestionDraft | null
  groups: SurveyGroup[]
  onChange: (value: QuestionDraft | null) => void
  onClose: () => void
  onSave: (value: QuestionDraft) => Promise<void>
}) {
  const [optionInput, setOptionInput] = useState('');
  if (!draft) return null;

  const update = (patch: Partial<QuestionDraft>) => onChange({ ...draft, ...patch });
  const addOption = (value: string) => {
    const option = value.trim();
    if (!option || draft.options.includes(option)) return;
    update({ options: [...draft.options, option] });
    setOptionInput('');
  };

  return (
    <Sheet open={Boolean(draft)} onOpenChange={open => { if (!open) onClose(); }}>
      <SheetContent className="max-w-[520px]">
        <SheetHeader>
          <SheetTitle>{draft.id ? '编辑题目' : '添加题目'}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="所属分组" required>
              <GroupSelect groups={groups} value={draft.groupId} onChange={value => update({ groupId: value })} />
            </Field>
            <Field label="题型">
              <Select value={draft.type} onValueChange={value => update({ type: value as QuestionType })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">单选</SelectItem>
                  <SelectItem value="multiple">多选</SelectItem>
                  <SelectItem value="text">文本</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="题目" required>
            <Input value={draft.title} onChange={event => update({ title: event.target.value })} />
          </Field>
          {draft.type !== 'text' ? (
            <Field label="选项内容">
              <div className="min-h-10 rounded-lg border p-2">
                <TagList
                  values={draft.options}
                  onRemove={value => update({ options: draft.options.filter(item => item !== value) })}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUESTION_OPTION_PRESETS.map(option => (
                  <Button key={option} variant="outline" className="h-7 px-2 text-xs" onClick={() => addOption(option)}>
                    {option}
                  </Button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <Input
                  value={optionInput}
                  placeholder="新增选项"
                  onChange={event => setOptionInput(event.target.value)}
                />
                <Button variant="outline" onClick={() => addOption(optionInput)}>添加</Button>
              </div>
            </Field>
          ) : null}
          <div className="grid grid-cols-3 gap-3">
            <Field label="排序">
              <Input
                type="number"
                value={String(draft.sort)}
                onChange={event => update({ sort: Number(event.target.value) || 1 })}
              />
            </Field>
            <SwitchSelect label="必填" value={draft.required} onChange={value => update({ required: value })} />
            <SwitchSelect label="启用" value={draft.enabled} onChange={value => update({ enabled: value })} />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t p-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={() => onSave(draft)}>保存</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FieldConfigEditor({
  field,
  onChange,
  onAddOption
}: {
  field: ModelFieldConfig
  onChange: (patch: Partial<ModelFieldConfig>) => void
  onAddOption: (value: string) => void
}) {
  const [optionInput, setOptionInput] = useState('');
  const add = () => {
    onAddOption(optionInput);
    setOptionInput('');
  };

  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="font-medium">{field.name}</div>
        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={field.enabled} onChange={event => onChange({ enabled: event.target.checked })} />
            启用
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={field.required} onChange={event => onChange({ required: event.target.checked })} />
            必填
          </label>
        </div>
      </div>
      {field.options.length > 0 ? (
        <div className="mt-2">
          <TagList values={field.options} onRemove={value => onChange({ options: field.options.filter(item => item !== value) })} />
        </div>
      ) : null}
      {field.name !== '模型' ? (
        <div className="mt-2 flex gap-2">
          <Input value={optionInput} placeholder="新增选项" onChange={event => setOptionInput(event.target.value)} />
          <Button variant="outline" onClick={add}>添加</Button>
        </div>
      ) : null}
    </div>
  );
}

function GroupPreview({ groups }: { groups: SurveyGroup[] }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-sm font-medium">题目分组顺序</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {groups.map(group => (
          <Badge key={group.id} className="bg-muted text-foreground">
            {group.sort}. {group.name}
          </Badge>
        ))}
      </div>
    </div>
  );
}

function SettingRow({
  title,
  description,
  enabled,
  onToggle
}: {
  title: string
  description: string
  enabled: boolean
  onToggle: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="mt-1 text-xs text-muted-foreground">{description}</div>
      </div>
      <Button variant={enabled ? 'default' : 'outline'} onClick={onToggle}>
        {enabled ? '已开启' : '已关闭'}
      </Button>
    </div>
  );
}

function StatusSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全部状态</SelectItem>
        <SelectItem value="true">已启用</SelectItem>
        <SelectItem value="false">已停用</SelectItem>
      </SelectContent>
    </Select>
  );
}

function GroupSelect({
  groups,
  value,
  includeAll = false,
  onChange
}: {
  groups: SurveyGroup[]
  value: string
  includeAll?: boolean
  onChange: (value: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={includeAll ? 'w-40' : undefined}><SelectValue /></SelectTrigger>
      <SelectContent>
        {includeAll ? <SelectItem value="all">全部分组</SelectItem> : null}
        {groups.map(group => (
          <SelectItem key={group.id} value={group.id}>
            {group.sort}. {group.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function SwitchSelect({
  label,
  value,
  onChange
}: {
  label: string
  value: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <Field label={label}>
      <Select value={value ? 'true' : 'false'} onValueChange={next => onChange(next === 'true')}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="true">是</SelectItem>
          <SelectItem value="false">否</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}

function Field({
  label,
  required,
  children
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </Label>
      {children}
    </div>
  );
}

function TagList({ values, onRemove }: { values: string[]; onRemove?: (value: string) => void }) {
  if (values.length === 0) return <span className="text-sm text-muted-foreground">—</span>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map(value => (
        <span key={value} className="inline-flex items-center gap-1 rounded bg-muted px-2 py-1 text-xs">
          {value}
          {onRemove ? (
            <button type="button" onClick={() => onRemove(value)}>
              <X className="size-3 text-muted-foreground" />
            </button>
          ) : null}
        </span>
      ))}
    </div>
  );
}

function toModelDraft(record: Partial<ModelItem>): ModelDraft {
  return {
    id: record.id,
    sort: record.sort ?? 1,
    series: record.series ?? '',
    description: record.description ?? '',
    models: record.models ?? [],
    fieldConfigs: record.fieldConfigs?.length ? record.fieldConfigs : BASE_FIELD_CONFIGS,
    enabled: record.enabled ?? true
  };
}
