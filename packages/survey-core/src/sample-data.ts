import type { Survey } from './types';

export const surveys: Survey[] = [
  {
    id: 'customer-satisfaction-2026',
    title: '客户满意度调研',
    description: '了解客户对产品体验、服务响应和后续需求的反馈。',
    status: 'published',
    channel: ['pc', 'h5'],
    updatedAt: '2026-06-18',
    responseCount: 1284,
    questions: [
      {
        id: 'role',
        type: 'single',
        title: '你的主要角色是？',
        required: true,
        options: [
          { id: 'role-owner', label: '业务负责人', value: 'owner' },
          { id: 'role-ops', label: '运营 / 管理员', value: 'ops' },
          { id: 'role-user', label: '一线使用者', value: 'user' }
        ]
      },
      {
        id: 'usage',
        type: 'multiple',
        title: '你主要使用哪些功能？',
        required: true,
        options: [
          { id: 'usage-dashboard', label: '数据看板', value: 'dashboard' },
          { id: 'usage-workflow', label: '流程管理', value: 'workflow' },
          { id: 'usage-export', label: '报表导出', value: 'export' },
          { id: 'usage-mobile', label: '移动端审批', value: 'mobile' }
        ]
      },
      {
        id: 'score',
        type: 'rating',
        title: '你愿意推荐给同事的程度？',
        required: true,
        min: 1,
        max: 5,
        minLabel: '不会推荐',
        maxLabel: '非常愿意'
      },
      {
        id: 'feedback',
        type: 'text',
        title: '还有哪些建议？',
        placeholder: '写下你最希望改进的地方',
        maxLength: 300
      }
    ]
  },
  {
    id: 'employee-pulse',
    title: '员工脉搏问卷',
    description: '每月收集团队状态和协作反馈。',
    status: 'draft',
    channel: ['pc', 'h5', 'miniapp'],
    updatedAt: '2026-06-12',
    responseCount: 0,
    questions: [
      {
        id: 'energy',
        type: 'rating',
        title: '本周工作能量如何？',
        required: true,
        min: 1,
        max: 5
      },
      {
        id: 'blocker',
        type: 'text',
        title: '当前最大的阻碍是什么？',
        maxLength: 200
      }
    ]
  },
  {
    id: 'event-registration',
    title: '活动报名表',
    description: '收集参会者信息与主题偏好。',
    status: 'paused',
    channel: ['h5'],
    updatedAt: '2026-05-28',
    responseCount: 342,
    questions: [
      {
        id: 'topic',
        type: 'single',
        title: '最想参加的主题？',
        required: true,
        options: [
          { id: 'topic-ai', label: 'AI 应用', value: 'ai' },
          { id: 'topic-growth', label: '增长运营', value: 'growth' },
          { id: 'topic-product', label: '产品管理', value: 'product' }
        ]
      }
    ]
  }
];
