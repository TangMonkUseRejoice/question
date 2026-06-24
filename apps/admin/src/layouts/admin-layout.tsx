import { AdminShell, type NavGroup } from '@questionnaire/admin-ui';
import { BarChart3, Building2, ClipboardList, Cpu } from 'lucide-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

type AdminLayoutProps = {
  onLogout: () => void;
};

/**
 * 后台授权后的公共布局。
 */
export function AdminLayout({ onLogout }: AdminLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isSurveyPage = location.pathname.startsWith('/surveys');
  const isModelPage = location.pathname.startsWith('/models');
  let headerTitle = '数据看板';
  if (isSurveyPage) headerTitle = '问卷管理';
  else if (isModelPage) headerTitle = '模型管理';
  const navGroups: NavGroup[] = [
    {
      title: '管理员',
      items: [
        { title: '模型厂商', href: '/models/vendors', icon: Building2, active: location.pathname === '/models/vendors', onSelect: () => navigate('/models/vendors') },
        { title: '模型管理', href: '/models', icon: Cpu, active: location.pathname === '/models', onSelect: () => navigate('/models') }
      ]
    },
    {
      title: '调研管理',
      items: [
        {
          title: '数据看板',
          href: '/dashboard',
          icon: BarChart3,
          active: location.pathname === '/dashboard',
          onSelect: () => navigate('/dashboard')
        },
        {
          title: '问卷管理',
          href: '/surveys',
          icon: ClipboardList,
          active: isSurveyPage,
          onSelect: () => navigate('/surveys')
        }
      ]
    }
  ];

  return (
    <AdminShell
      title="智算云途"
      navGroups={navGroups}
      headerTitle={headerTitle}
      userName="admin"
      onLogout={onLogout}
    >
      <Outlet />
    </AdminShell>
  );
}
