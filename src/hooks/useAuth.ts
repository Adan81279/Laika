// src/hooks/useAuth.ts
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ROLE_PERMISSIONS, Permission } from '../constants/roles';

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  const hasPermission = (permission: Permission): boolean => {
    if (!ctx.user) return false;
    const perms = ROLE_PERMISSIONS[ctx.user.role];
    return perms ? perms[permission] : false;
  };

  const isAdmin = ctx.user?.role === 'admin';
  const isUser = ctx.user?.role === 'user';
  const isGuest = ctx.user?.role === 'guest';

  return { ...ctx, hasPermission, isAdmin, isUser, isGuest };
};
