import { ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { AuthService } from '../src/auth/auth.service';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';

function createMockPrisma() {
  const users: any[] = [];
  const authProviders: any[] = [];
  const sessions: any[] = [];
  const refreshTokens: any[] = [];

  const prisma: any = {
    user: {
      findUnique: jest.fn(async ({ where }: any) => {
        return users.find(
          (u) =>
            (where.id && u.id === where.id) ||
            (where.email && u.email === where.email) ||
            (where.phone && u.phone === where.phone)
        ) || null;
      }),
      findFirst: jest.fn(async ({ where }: any) => {
        const or = where.OR || [];
        return users.find((u) =>
          or.some((cond: any) => (cond.email && u.email === cond.email) || (cond.phone && u.phone === cond.phone))
        ) || null;
      }),
      create: jest.fn(async ({ data }: any) => {
        const user = {
          id: `user-${users.length + 1}`,
          email: data.email ?? null,
          phone: data.phone ?? null,
          passwordHash: data.passwordHash ?? null,
          status: data.status || 'ACTIVE',
          profile: data.profile?.create
            ? { id: `prof-${users.length + 1}`, ...data.profile.create }
            : null,
        };
        users.push(user);
        if (data.authProviders?.create) {
          authProviders.push({
            id: `ap-${authProviders.length + 1}`,
            userId: user.id,
            ...data.authProviders.create,
          });
        }
        return user;
      }),
    },
    authProvider: {
      findUnique: jest.fn(async ({ where }: any) => {
        const key = where.provider_providerUserId;
        const found = authProviders.find(
          (ap) => ap.provider === key.provider && ap.providerUserId === key.providerUserId
        );
        if (!found) return null;
        return {
          ...found,
          user: users.find((u) => u.id === found.userId) || null,
        };
      }),
      create: jest.fn(async ({ data }: any) => {
        const ap = { id: `ap-${authProviders.length + 1}`, ...data };
        authProviders.push(ap);
        return ap;
      }),
    },
    userSession: {
      create: jest.fn(async ({ data }: any) => {
        const s = { id: `sess-${sessions.length + 1}`, ...data, revokedAt: null };
        sessions.push(s);
        return s;
      }),
      update: jest.fn(async ({ where, data }: any) => {
        const s = sessions.find((x) => x.id === where.id);
        if (s) Object.assign(s, data);
        return s;
      }),
      updateMany: jest.fn(async ({ where, data }: any) => {
        for (const s of sessions) {
          if (s.userId === where.userId && !s.revokedAt) Object.assign(s, data);
        }
      }),
    },
    refreshToken: {
      create: jest.fn(async ({ data }: any) => {
        const rt = { id: `rt-${refreshTokens.length + 1}`, ...data, revokedAt: null };
        refreshTokens.push(rt);
        return rt;
      }),
      findUnique: jest.fn(async ({ where }: any) => {
        const rt = refreshTokens.find((x) => x.tokenHash === where.tokenHash);
        if (!rt) return null;
        return {
          ...rt,
          session: sessions.find((s) => s.id === rt.sessionId),
          user: users.find((u) => u.id === rt.userId),
        };
      }),
      update: jest.fn(async ({ where, data }: any) => {
        const rt = refreshTokens.find((x) => x.id === where.id);
        if (rt) Object.assign(rt, data);
        return rt;
      }),
      updateMany: jest.fn(async ({ where, data }: any) => {
        for (const rt of refreshTokens) {
          if (rt.userId === where.userId && !rt.revokedAt) Object.assign(rt, data);
        }
      }),
    },
    $transaction: jest.fn(async (arg: any) => {
      if (typeof arg === 'function') return arg(prisma);
      return Promise.all(arg);
    }),
  };

  return { prisma, users };
}

describe('StoreMate Auth & Security (Phase 2)', () => {
  let authService: AuthService;
  let jwtService: JwtService;
  let mockDb: ReturnType<typeof createMockPrisma>;

  beforeEach(() => {
    mockDb = createMockPrisma();
    jwtService = new JwtService({});
    authService = new AuthService(mockDb.prisma, jwtService);
  });

  it('registers a user with Argon2id password hash and issues JWT tokens', async () => {
    const res = await authService.register({
      fullName: 'Arun Kumar',
      email: 'arun@storemate.in',
      phone: '9876543210',
      password: 'StrongPassword@123',
      district: 'Coimbatore',
    });

    expect(res.user.email).toBe('arun@storemate.in');
    expect(res.accessToken).toBeTruthy();
    expect(res.refreshToken).toBeTruthy();
    expect(mockDb.users[0].passwordHash).toMatch(/^\$argon2id\$/);
    expect(await argon2.verify(mockDb.users[0].passwordHash, 'StrongPassword@123')).toBe(true);
  });

  it('rejects duplicate email registration', async () => {
    await authService.register({
      fullName: 'Arun Kumar',
      email: 'dup@storemate.in',
      password: 'StrongPassword@123',
    });

    await expect(
      authService.register({
        fullName: 'Other User',
        email: 'dup@storemate.in',
        password: 'StrongPassword@123',
      })
    ).rejects.toThrow(ConflictException);
  });

  it('logs in with valid credentials and rejects invalid password', async () => {
    await authService.register({
      fullName: 'Priya',
      email: 'priya@storemate.in',
      password: 'MySecretPassword!1',
    });

    const ok = await authService.login({
      identifier: 'priya@storemate.in',
      password: 'MySecretPassword!1',
    });
    expect(ok.accessToken).toBeTruthy();

    await expect(
      authService.login({
        identifier: 'priya@storemate.in',
        password: 'WrongPassword',
      })
    ).rejects.toThrow(UnauthorizedException);
  });

  it('blocks login for suspended accounts', async () => {
    await authService.register({
      fullName: 'Suspended User',
      email: 'blocked@storemate.in',
      password: 'StrongPassword@123',
    });
    mockDb.users[0].status = 'SUSPENDED';

    await expect(
      authService.login({
        identifier: 'blocked@storemate.in',
        password: 'StrongPassword@123',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('rotates refresh tokens and revokes on logout', async () => {
    const reg = await authService.register({
      fullName: 'Karthik',
      email: 'karthik@storemate.in',
      password: 'StrongPassword@123',
    });

    const rotated = await authService.refresh(reg.refreshToken);
    expect(rotated.accessToken).toBeTruthy();
    expect(rotated.refreshToken).not.toBe(reg.refreshToken);

    // Old refresh token cannot be reused
    await expect(authService.refresh(reg.refreshToken)).rejects.toThrow(
      UnauthorizedException
    );

    await authService.logout(rotated.refreshToken);
    await expect(authService.refresh(rotated.refreshToken)).rejects.toThrow(
      UnauthorizedException
    );
  });

  it('verifies Google ID token using Google OAuth2Client and links/creates account', async () => {
    process.env.GOOGLE_CLIENT_IDS = 'test-google-client-id';
    jest
      .spyOn((authService as any).googleClient, 'verifyIdToken')
      .mockResolvedValue({
        getPayload: () => ({
          sub: 'google-sub-999',
          email: 'googleuser@storemate.in',
          email_verified: true,
          name: 'Google User',
          picture: 'https://example.com/pic.jpg',
        }),
      });

    const res = await authService.googleLogin('valid-google-id-token');
    expect(res.user.email).toBe('googleuser@storemate.in');
    expect(res.accessToken).toBeTruthy();
  });

  it('rejects unauthorized requests without Bearer token in JwtAuthGuard', async () => {
    const guard = new JwtAuthGuard(jwtService);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ headers: {} }),
      }),
    };
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });
});
