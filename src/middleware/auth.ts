import type { NextFunction, Request, Response } from 'express';
import {
  getStore,
  isAdminRoleOrEmail,
  isRegisteredProfileComplete,
  verifySessionToken,
} from '../server/store.ts';

export interface AuthenticatedContextUser {
  uid: string;
  email: string;
  name: string;
  phone: string;
  role: string;
  isProfileComplete: boolean;
  authSource: 'session';
}

export interface AuthRequest extends Request {
  user?: AuthenticatedContextUser;
}

export async function resolveBearerUser(token: string): Promise<AuthenticatedContextUser | null> {
  const session = verifySessionToken(token);
  if (!session) return null;

  const store = getStore();
  const record = store.users.find((u) => u.uid === session.uid);
  if (record && record.status === 'suspended') {
    throw new Error('ACCOUNT_SUSPENDED');
  }

  const email = record?.email ?? session.email;
  const name = record?.displayName ?? session.displayName;
  const phone = record?.phone ?? session.phone;
  const role = record?.role ?? session.role;

  return {
    uid: session.uid,
    email,
    name,
    phone,
    role,
    isProfileComplete: isRegisteredProfileComplete({ email, displayName: name, phone }),
    authSource: 'session',
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please register or sign in to continue.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token is empty.' });
    return;
  }

  try {
    const resolved = await resolveBearerUser(token);
    if (!resolved) {
      res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
      return;
    }
    req.user = resolved;
    next();
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCOUNT_SUSPENDED') {
      res.status(403).json({ error: 'Your account has been suspended by an administrator.' });
      return;
    }
    console.error('Token verification failed:', error);
    res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
  }
};

export const requireRegisteredProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.user?.isProfileComplete) {
      res.status(403).json({
        code: 'PROFILE_INCOMPLETE',
        error: 'Please complete your registration with Full Name, Email, and Phone Number before accessing this feature.',
      });
      return;
    }
    next();
  });
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.user || !isAdminRoleOrEmail(req.user.role, req.user.email)) {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    next();
  });
};
