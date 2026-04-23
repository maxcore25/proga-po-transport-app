'use client';

import { useGetMe } from '@/entities/user/model/use-get-me';
import { useAuthStore } from '@/features/auth';
import { ReactNode, useEffect } from 'react';

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isError } = useGetMe();
  const { setUser, reset } = useAuthStore();

  useEffect(() => {
    if (user) setUser(user);
  }, [user, setUser]);

  useEffect(() => {
    if (isError) {
      reset();
    }
  }, [isError, reset]);

  return children;
}
