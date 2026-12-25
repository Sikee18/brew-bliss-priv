import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  signInDemoStaff,
  signInStaff,
  signOutStaff,
  subscribeAuthState,
} from '../services/dataService';
import type { StaffUser, UserRole } from '../types/models';

interface AuthContextType {
  user: StaffUser | null;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  signIn: (email: string, password: string) => Promise<StaffUser>;
  signInDemo: (role: UserRole) => StaffUser;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeAuthState((nextUser, isLoading) => {
      setUser(nextUser);
      setLoading(isLoading);
    });
    return unsub;
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      loading,
      isAdmin: user?.role === 'admin' && user.active,
      isStaff: Boolean(user && user.active && (user.role === 'admin' || user.role === 'reception')),
      signIn: signInStaff,
      signInDemo: signInDemoStaff,
      signOut: signOutStaff,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
