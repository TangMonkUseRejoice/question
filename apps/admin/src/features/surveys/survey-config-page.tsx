import { Badge, Button, Card, CardContent, CardHeader, Input, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@questionnaire/ui';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAdminQuery } from '../../hooks/use-admin-query';
import { fetchModelItems, fetchSurveys } from '../../services/admin-api';
import type { ModelItem, SurveyRecord } from '../../services/admin-api';

const EMPTY_SURVEYS: SurveyRecord[] = [];
const EMPTY_MODEL_ITEMS: ModelItem[] = [];

/**
 * 问卷配置页占位，下一轮继续完善。
 */
export function SurveyConfigPage() {
  const navigate = useNavigate();
  const params = useParams();
  const surveysQuery = useAdminQuery({
    queryKey: ['surveys'],
    queryFn: signal => fetchSurveys({ signal }),
    initialData: EMPTY_SURVEYS
  });
  const modelItemsQuery = useAdminQuery({
    queryKey: ['survey-model-items'],
    queryFn: signal => fetchModelItems({ signal }),
    initialData: EMPTY_MODEL_ITEMS
  });
  const survey = useMemo(() => {
    return surveysQuery.data.find(item => item.id === params.surveyId) ?? surveysQuery.data[0];
  }, [params.surveyId, surveysQuery.data]);
  const pageError = surveysQuery.error ?? modelItemsQuery.error;

  return (
    <div className="space-y-5">
      {pageError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {pageError.message}
        </div>
      ) : null}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <button className="mb-1 text-sm text-primary" onClick={() => navigate('/surveys')}>
            问卷列表
          </button>
          <h1 className="text-2xl font-semibold tracking-normal">问卷配置</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            当前问卷：{survey?.name ?? '加载中'}。本页下一轮继续对齐原型完善。
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">预览 H5</Button>
          <Button>发布</Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex gap-2">
            <Button>添加模型项</Button>
            <Input className="ml-auto w-64" placeholder="搜索系列名" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {['模型系列', '候选模型', '启用字段', '状态', '操作'].map(title => (
                  <TableHead key={title}>{title}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {modelItemsQuery.loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    正在加载模型配置...
                  </TableCell>
                </TableRow>
              ) : modelItemsQuery.data.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.series}</TableCell>
                  <TableCell>{item.models.join(' / ')}</TableCell>
                  <TableCell>{item.fields.join(' / ')}</TableCell>
                  <TableCell><Badge>{item.enabled ? '已启用' : '已停用'}</Badge></TableCell>
                  <TableCell><Button variant="ghost" className="h-8 px-2">编辑</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
