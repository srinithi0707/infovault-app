import { Request, Response } from 'express';
import {
  getCurrentUser,
  loginUser,
  logoutSession,
  refreshSession,
  registerUser,
  updateLanguagePreference,
} from '../services/auth.service';
import {
  languageSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
} from '../validation/schemas';

export async function registerController(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  const result = await registerUser(data);
  res.status(201).json(result);
}

export async function loginController(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const result = await loginUser(data);
  res.status(200).json(result);
}

export async function refreshController(req: Request, res: Response) {
  const { refreshToken } = refreshSchema.parse(req.body);
  const result = await refreshSession(refreshToken);
  res.status(200).json(result);
}

export async function logoutController(req: Request, res: Response) {
  const userId = req.authUser!.id;
  const refreshToken =
    typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : undefined;
  await logoutSession(userId, refreshToken);
  res.status(200).json({ ok: true });
}

export async function meController(req: Request, res: Response) {
  const user = await getCurrentUser(req.authUser!.id);
  res.status(200).json({ user });
}

export async function updateLanguageController(req: Request, res: Response) {
  const { preferredLanguage } = languageSchema.parse(req.body);
  const user = await updateLanguagePreference(req.authUser!.id, preferredLanguage);
  res.status(200).json({ user });
}
