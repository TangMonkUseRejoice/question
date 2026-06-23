import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@questionnaire/ui';
import { BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type LoginPageProps = {
  onLogin: () => void;
};

/**
 * mock 登录页。
 */
export function LoginPage({ onLogin }: LoginPageProps) {
  const navigate = useNavigate();

  return (
    <main className="grid min-h-screen place-items-center bg-muted/40 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <BarChart3 className="size-6" />
          </div>
          <CardTitle className="text-2xl">调研管理后台</CardTitle>
          <p className="text-sm text-muted-foreground">使用 mock 登录进入后台，后续接真实账号体系。</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="account">账号</Label>
            <Input id="account" defaultValue="admin" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input id="password" type="password" defaultValue="123456" />
          </div>
          <Button
            className="w-full"
            onClick={() => {
              onLogin();
              navigate('/dashboard');
            }}
          >
            登录
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
