import { act, renderHook, waitFor } from '@testing-library/react';
import { http as mswHttp, HttpResponse } from 'msw';
import { useLoginViewModel } from '@/features/auth/viewmodels/useLoginViewModel';
import { API, server } from '../setup/msw';
import { wrapper } from '../setup/render';
import { router } from '../setup/router';

const sessaoCandidato = {
  usuario: { id: 'u1', email: 'ana@teste.com', papel: 'CANDIDATE' },
  perfil: {
    id: 'p1', nomeCompleto: 'Ana Souza', telefone: null, areaProfissional: null, competencias: [], objetivos: null,
    momentoCarreira: null, perfilCompleto: false,
  },
};

async function submeter(result: { current: ReturnType<typeof useLoginViewModel> }, email: string, senha: string) {
  act(() => {
    result.current.form.setValue('email', email);
    result.current.form.setValue('senha', senha);
  });
  await act(async () => {
    await result.current.onSubmit();
  });
}

describe('useLoginViewModel', () => {
  it('entra e vai para o destino da área do papel', async () => {
    server.use(mswHttp.post(`${API}/auth/login`, () => HttpResponse.json(sessaoCandidato)));
    const { result } = renderHook(() => useLoginViewModel('/candidato/perfil'), { wrapper: wrapper() });
    await submeter(result, 'ana@teste.com', 'senha-segura');
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/candidato/perfil'));
  });

  it('401 mostra mensagem clara e não navega', async () => {
    server.use(
      mswHttp.post(`${API}/auth/login`, () => HttpResponse.json({ code: 'UNAUTHENTICATED', message: 'x' }, { status: 401 })),
    );
    const { result } = renderHook(() => useLoginViewModel(), { wrapper: wrapper() });
    await submeter(result, 'ana@teste.com', 'errada');
    await waitFor(() => expect(result.current.erro).toBe('E-mail ou senha incorretos.'));
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('valida no cliente antes de chamar a API', async () => {
    const { result } = renderHook(() => useLoginViewModel(), { wrapper: wrapper() });
    await submeter(result, 'nao-e-email', '');
    expect(result.current.erros.email?.message).toBe('E-mail inválido.');
    expect(result.current.erros.senha?.message).toBe('Informe sua senha.');
  });
});
