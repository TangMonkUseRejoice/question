import { useState } from 'react';

/**
 * mock 登录状态，后续替换为真实 auth store。
 */
export function useAuth() {
  const [isAuthed, setIsAuthed] = useState(false);

  return {
    isAuthed,
    login: () => setIsAuthed(true),
    logout: () => setIsAuthed(false),
  };
}
