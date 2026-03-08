/**
 * REST client – Rest Assured style with TypeScript (axios).
 * Login first (Admin / admin123), then reuse session for Add/Delete.
 * Uses manual cookie handling (no extra deps).
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { BASE_URL, CREDENTIALS, MANUAL_COOKIE } from '../config/env';
import { log } from '../utils/logger';

export interface CandidateBody {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  contactNumber?: string;
  consentToKeepData?: boolean;
}

export interface CandidateRecord {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

function getCookieHeader(headers: Record<string, unknown>): string {
  const setCookie = headers['set-cookie'];
  if (!setCookie) return '';
  const parts = Array.isArray(setCookie) ? setCookie : [setCookie];
  return parts
    .map((s: unknown) => (typeof s === 'string' ? s.split(';')[0].trim() : ''))
    .filter(Boolean)
    .join('; ');
}

export class RestClient {
  private client: AxiosInstance;
  private cookieHeader: string = '';

  constructor(baseURL: string = BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      maxRedirects: 5,
      validateStatus: () => true,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });
  }

  private setCookiesFromResponse(headers: Record<string, unknown>): void {
    const newCookies = getCookieHeader(headers);
    if (newCookies) {
      this.cookieHeader = this.cookieHeader ? `${this.cookieHeader}; ${newCookies}` : newCookies;
      this.client.defaults.headers.common['Cookie'] = this.cookieHeader;
    }
  }

  /** Set session cookie manually (e.g. from browser after login). Used when ORANGEHRM_COOKIE is set. */
  setCookieManual(cookie: string): void {
    if (!cookie?.trim()) return;
    this.cookieHeader = cookie.trim();
    this.client.defaults.headers.common['Cookie'] = this.cookieHeader;
  }

  async login(): Promise<void> {
    if (MANUAL_COOKIE.trim()) {
      this.setCookieManual(MANUAL_COOKIE);
      log('AUTH', 'Using manual cookie (ORANGEHRM_COOKIE)');
      return;
    }
    log('AUTH', 'GET login page');
    const loginRes = await this.client.get('/web/index.php/auth/login');
    this.setCookiesFromResponse(loginRes.headers as Record<string, unknown>);

    const html = loginRes.data as string;
    const tokenMatch = html.match(/name="_token"\s+value="([^"]+)"/) || html.match(/name="_token" value="([^"]+)"/);
    if (!tokenMatch) throw new Error('CSRF token not found on login page');
    const token = tokenMatch[1];

    log('AUTH', 'POST credentials');
    const validateRes = await this.client.post(
      '/web/index.php/auth/validate',
      new URLSearchParams({
        username: CREDENTIALS.username,
        password: CREDENTIALS.password,
        _token: token,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    this.setCookiesFromResponse(validateRes.headers as Record<string, unknown>);
    if (validateRes.status >= 400) {
      throw new Error(`Login failed: ${validateRes.status} – ${JSON.stringify(validateRes.data)}`);
    }
    log('AUTH', 'OK – session cookie set');
  }

  /** Add candidate – POST /api/v2/recruitment/candidates */
  async addCandidate(body: CandidateBody): Promise<{ id: number }> {
    log('ADD', 'POST candidate', { name: `${body.firstName} ${body.lastName}` });
    const payload = {
      firstName: body.firstName,
      middleName: body.middleName ?? '',
      lastName: body.lastName,
      email: body.email,
      contactNumber: body.contactNumber ?? '',
      consentToKeepData: body.consentToKeepData ?? true,
    };
    const res: AxiosResponse<{ data: CandidateRecord }> = await this.client.post(
      '/web/index.php/api/v2/recruitment/candidates',
      payload
    );
    if (res.status >= 400) throw new Error(`Add candidate failed: ${res.status} – ${JSON.stringify(res.data)}`);
    const id = res.data?.data?.id;
    if (id == null) throw new Error('Add candidate: no id in response');
    log('ADD', 'Created', { id, name: `${body.firstName} ${body.lastName}` });
    return { id };
  }

  /** Get candidates list – GET /api/v2/recruitment/candidates */
  async getCandidates(limit: number = 50): Promise<CandidateRecord[]> {
    log('GET', 'Candidates list');
    const res = await this.client.get(
      `/web/index.php/api/v2/recruitment/candidates?limit=${limit}&sortField=candidate.dateTimeApplicantAdded&sortOrder=DESC`
    );
    if (res.status >= 400) throw new Error(`Get candidates failed: ${res.status}`);
    const data = res.data?.data;
    return Array.isArray(data) ? data : [];
  }

  /** Delete candidate(s) – DELETE /api/v2/recruitment/candidates */
  async deleteCandidate(id: number): Promise<void> {
    log('DELETE', 'Candidate', { id });
    const res = await this.client.delete('/web/index.php/api/v2/recruitment/candidates', {
      data: { ids: [id] },
    });
    if (res.status >= 400) throw new Error(`Delete failed: ${res.status} – ${JSON.stringify(res.data)}`);
    log('DELETE', 'OK', { id });
  }
}
