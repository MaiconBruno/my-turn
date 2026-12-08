import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { CookieOptions, Request, Response } from 'express';

export const SESSION_COOKIE = 'falqon_session';
export const SESSION_SECONDS = 8 * 60 * 60;

export interface SessionToken {
  /** Id do usuário. */
  sub: string;
  /** `USERS.session_version` no momento do login: trocar a senha encerra as outras sessões. */
  sv: number;
}

/** Cookie `httpOnly` com o JWT da sessão (ADR 0006). */
@Injectable()
export class SessionService {
  constructor(private readonly jwt: JwtService) {}

  async start(response: Response, userId: string, sessionVersion: number): Promise<void> {
    const token = await this.jwt.signAsync({ sub: userId, sv: sessionVersion });
    response.cookie(SESSION_COOKIE, token, {
      ...this.options(response.req),
      maxAge: SESSION_SECONDS * 1000,
    });
  }

  end(response: Response): void {
    response.clearCookie(SESSION_COOKIE, this.options(response.req));
  }

  async read(request: Request): Promise<SessionToken | null> {
    const token = (request.cookies as Record<string, string> | undefined)?.[SESSION_COOKIE];
    if (!token) return null;
    try {
      return await this.jwt.verifyAsync<SessionToken>(token);
    } catch {
      return null;
    }
  }

  private options(request: Request): CookieOptions {
    return { httpOnly: true, sameSite: 'lax', secure: request.secure, path: '/' };
  }
}
