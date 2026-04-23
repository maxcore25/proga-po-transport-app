'use client';

import { clearAuthTokens } from '@/shared/api';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';
import { LogOut } from 'lucide-react';
import { useLogout } from '../model/use-logout';
import { useAuthStore } from '@/features/auth';
import { useNavigate } from 'react-router-dom';

export const LogoutDropdownItem = () => {
  const navigate = useNavigate();
  const { mutate } = useLogout();
  const setUser = useAuthStore(s => s.setUser);

  const handleLogout = () => {
    mutate(undefined, {
      onSuccess: () => {
        clearAuthTokens();
        navigate('/login');
        setUser(null);
      },
    });
  };

  return (
    <DropdownMenuItem onClick={handleLogout}>
      <LogOut />
      Выйти
    </DropdownMenuItem>
  );
};
