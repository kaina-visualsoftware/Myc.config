import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { ProvedorAutenticacao } from './aplicacao/autenticacao';
import { configuracaoPresente } from './raiz-composicao';
import { TelaConfiguracao } from './componentes/Estado';
import './index.css';

// Recupera automaticamente quando uma aba antiga tenta carregar chunks removidos
// por uma publicação mais recente do GitHub Pages. O limite evita loops de reload.
window.addEventListener('vite:preloadError', (evento) => {
  const erro = evento as Event & {
    payload?: { message?: string; url?: string };
  };
  evento.preventDefault();

  const recurso = erro.payload?.url ?? erro.payload?.message ?? 'chunk-desconhecido';
  const chave = `myc.config:falha-chunk:${recurso}`;

  try {
    const ultimaTentativa = Number(sessionStorage.getItem(chave) ?? 0);
    if (Date.now() - ultimaTentativa < 15_000) {
      console.error('Não foi possível carregar um recurso após atualizar a página.', erro.payload);
      return;
    }

    sessionStorage.setItem(chave, String(Date.now()));

    // O parâmetro força uma nova requisição do HTML, preservando a rota/hash atual.
    const urlAtualizada = new URL(window.location.href);
    urlAtualizada.searchParams.set('_asset_reload', String(Date.now()));
    window.location.replace(urlAtualizada.toString());
  } catch {
    // Se o armazenamento da sessão estiver bloqueado, evita recargas infinitas.
    console.error('Falha ao carregar um recurso da aplicação.', erro.payload);
  }
});

const clienteConsulta = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 60_000,
      gcTime: 30 * 60_000,
    },
  },
});

ReactDOM.createRoot(document.getElementById('raiz') as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={clienteConsulta}>
      {configuracaoPresente() ? <ProvedorAutenticacao>
        <HashRouter>
          <App />
        </HashRouter>
      </ProvedorAutenticacao> : <TelaConfiguracao />}
    </QueryClientProvider>
  </React.StrictMode>,
);
