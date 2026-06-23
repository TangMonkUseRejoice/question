import { AdminShell, type NavGroup } from '@questionnaire/admin-ui';
import { BarChart3, ClipboardList } from 'lucide-react';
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
  const navGroups: NavGroup[] = [
    {
      title: '调研管理',
      items: [
        {
          title: '数据看板',
          href: '/dashboard',
          icon: BarChart3,
          active: location.pathname === '/dashboard',
          onSelect: () => navigate('/dashboard'),
        },
        {
          title: '问卷管理',
          href: '/surveys',
          icon: ClipboardList,
          active: isSurveyPage,
          onSelect: () => navigate('/surveys'),
        },
      ],
    },
  ];

  return (
    <AdminShell
      title="智算云途"
      navGroups={navGroups}
      headerTitle={isSurveyPage ? '问卷管理' : '数据看板'}
      userName="admin"
      onLogout={onLogout}
    >
      <Outlet />
    </AdminShell>
  );
}
