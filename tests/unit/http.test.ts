import { http as mswHttp, HttpResponse } from 'msw';
import { z } from 'zod';
import { http } from '@/shared/lib/http';
import { ApiError, fieldErrors } from '@/shared/models/api';
import { API, server } from '../setup/msw';

describe('cliente HTTP', () => {
  it('envia X-Requested-With e JSON, e valida a resposta', async () => {
    let headers: Headers | undefined;
    server.use(
      mswHttp.post(`${API}/eco`, async ({ request }) => {
        headers = request.headers;
        return HttpResponse.json({ ok: true, extra: 'ignorado' });
      }),
    );
    const out = await http('/eco', z.object({ ok: z.boolean() }), { method: 'POST', body: { a: 1 } });
    expect(out).toEqual({ ok: true });
    expect(headers?.get('x-requested-with')).toBe('XMLHttpRequest');
    expect(headers?.get('content-type')).toBe('application/json');
  });

  it('converte { code, message, details } em ApiError', async () => {
    server.use(
      mswHttp.post(`${API}/x`, () =>
        HttpResponse.json({ code: 'VALIDATION_ERROR', message: 'Dados inválidos.', details: [{ campo: 'email', mensagem: 'E-mail inválido.' }] }, { status: 422 }),
      ),
    );
    const err = (await http('/x', null, { method: 'POST', body: {} }).catch((e: unknown) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(422);
    expect(err.code).toBe('VALIDATION_ERROR');
    expect(fieldErrors(err)).toEqual({ email: 'E-mail inválido.' });
  });

  it('resposta fora do contrato vira CONTRACT_MISMATCH', async () => {
    server.use(mswHttp.get(`${API}/y`, () => HttpResponse.json({ ok: 'sim' })));
    await expect(http('/y', z.object({ ok: z.boolean() }))).rejects.toMatchObject({ code: 'CONTRACT_MISMATCH' });
  });

  it('204 devolve undefined', async () => {
    server.use(mswHttp.post(`${API}/z`, () => new HttpResponse(null, { status: 204 })));
    await expect(http('/z', null, { method: 'POST' })).resolves.toBeUndefined();
  });
});
