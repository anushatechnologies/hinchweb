import type { User } from '../types';
import { prefGet, prefSet, prefRemove } from './capacitorService';

const TOKEN_KEY = 'hinchmart_auth_token';
const USER_KEY = 'hinchmart_user';

let inMemoryToken: string | null = null;
let inMemoryUser: User | null = null;

export const tokenStorage = {
  /**
   * Hydrate synchronous in-memory & localStorage session cache from durable
   * Capacitor Preferences storage on native mobile launches.
   */
  async hydrateFromNative(): Promise<void> {
    try {
      const [nativeToken, nativeUserRaw] = await Promise.all([
        prefGet(TOKEN_KEY),
        prefGet(USER_KEY),
      ]);

      if (nativeToken && !inMemoryToken) {
        inMemoryToken = nativeToken;
        try {
          if (!localStorage.getItem(TOKEN_KEY)) {
            localStorage.setItem(TOKEN_KEY, nativeToken);
          }
        } catch {
          // ignore
        }
      }

      if (nativeUserRaw && !inMemoryUser) {
        try {
          inMemoryUser = JSON.parse(nativeUserRaw);
          if (!localStorage.getItem(USER_KEY)) {
            localStorage.setItem(USER_KEY, nativeUserRaw);
          }
        } catch {
          // ignore
        }
      }
    } catch {
      // non-fatal
    }
  },

  getAccessToken(): string | null {
    if (inMemoryToken) {
      return inMemoryToken;
    }
    try {
      const stored = localStorage.getItem(TOKEN_KEY);
      if (stored) {
        inMemoryToken = stored;
        return stored;
      }
    } catch {
      // In private browsing or storage disabled
    }
    return null;
  },

  setAccessToken(token: string | null): void {
    inMemoryToken = token;
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        void prefSet(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
        void prefRemove(TOKEN_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },

  clearAccessToken(): void {
    inMemoryToken = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
    void prefRemove(TOKEN_KEY);
  },

  getUser(): User | null {
    if (inMemoryUser) {
      return inMemoryUser;
    }
    try {
      const stored = localStorage.getItem(USER_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        inMemoryUser = parsed;
        return parsed;
      }
    } catch {
      // Ignore parse errors
    }
    return null;
  },

  setUser(user: User | null): void {
    inMemoryUser = user;
    try {
      if (user) {
        const serialized = JSON.stringify(user);
        localStorage.setItem(USER_KEY, serialized);
        void prefSet(USER_KEY, serialized);
      } else {
        localStorage.removeItem(USER_KEY);
        void prefRemove(USER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },

  clearUser(): void {
    inMemoryUser = null;
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      // Ignore storage errors
    }
    void prefRemove(USER_KEY);
  },

  clearSession(): void {
    this.clearAccessToken();
    this.clearUser();
  },

  hasToken(): boolean {
    return Boolean(this.getAccessToken());
  },
};
