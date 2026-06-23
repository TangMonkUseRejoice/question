import { Badge, Button, Card, CardContent, CardHeader, Input, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@questionnaire/ui';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminQuery } from '../../hooks/use-admin-query';
import { fetchSurveys } from '../../services/admin-api';
import type { SurveyRecord } from '../../services/admin-api';

const EMPTY_SURVEYS: SurveyRecord[] = [];

const STATUS_LABEL = {
  running: '进行中',
  ended: '已结束',
  draft: '草稿'
} as const;

/**
 * 问卷列表页，下一轮继续细化。
 */
export function SurveysPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const surveysQuery = useAdminQuery({
    queryKey: ['surveys'],
    queryFn: signal => fetchSurveys({ signal }),
    initialData: EMPTY_SURVEYS
  });
  const records = useMemo(() => {
    return surveysQuery.data.filter(survey => survey.name.includes(keyword));
  }, [keyword, surveysQuery.data]);
  const firstSurveyId = surveysQuery.data[0]?.id ?? '';

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">问卷列表</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            管理所有调研问卷；点击「配置」进入该问卷的配置页。
          </p>
        </div>
        <Button disabled={!firstSurveyId} onClick={() => navigate(`/surveys/${firstSurveyId}/config`)}>
          <Plus className="mr-2 size-4" />
          新建问卷
        </Button>
      </div>
      {surveysQuery.error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {surveysQuery.error.message}
        </div>
      ) : null}
      <Card>
        <CardHeader className="items-end">
          <Input
            className="w-72"
            placeholder="搜索问卷名称"
            value={keyword}
            onChange={event => setKeyword(event.target.value)}
          />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {['问卷名称', '调研周期', '状态', '参与数', '创建时间', '操作'].map(title => (
                  <TableHead key={title}>{title}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {surveysQuery.loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    正在加载问卷列表...
                  </TableCell>
                </TableRow>
              ) : records.map(survey => (
                <TableRow key={survey.id}>
                  <TableCell className="font-medium text-primary">{survey.name}</TableCell>
                  <TableCell>{survey.period}</TableCell>
                  <TableCell><Badge>{STATUS_LABEL[survey.status]}</Badge></TableCell>
                  <TableCell>{survey.participants}</TableCell>
                  <TableCell>{survey.createdAt}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      className="h-8 px-2"
                      onClick={() => navigate(`/surveys/${survey.id}/config`)}
                    >
                      配置
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
