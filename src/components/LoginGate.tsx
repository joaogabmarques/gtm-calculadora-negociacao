import { useEffect, useRef, useState } from "react";

const DOMINIO_PERMITIDO = "lastro.co";
const CHAVE_SESSAO = "calcneg_sessao";
const VALIDADE_SESSAO_MS = 8 * 60 * 60 * 1000; // 8 horas

export type Sessao = { email: string; nome?: string; expiraEm: number };

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (resp: { credential: string }) => void }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}

export function obterSessao(): Sessao | null {
  try {
    const raw = sessionStorage.getItem(CHAVE_SESSAO);
    if (!raw) return null;
    const s = JSON.parse(raw) as Sessao;
    if (Date.now() > s.expiraEm) {
      sessionStorage.removeItem(CHAVE_SESSAO);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export function encerrarSessao() {
  sessionStorage.removeItem(CHAVE_SESSAO);
  window.google?.accounts.id.disableAutoSelect();
}

function decodificarJwt(credential: string): Record<string, unknown> | null {
  try {
    const payload = credential.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch {
    return null;
  }
}

export function LoginGate({ onLogin }: { onLogin: (s: Sessao) => void }) {
  const btnRef = useRef<HTMLDivElement>(null);
  const [erro, setErro] = useState<string | null>(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    if (!clientId || !btnRef.current) return;

    function handleCredential(resp: { credential: string }) {
      const payload = decodificarJwt(resp.credential);
      const email = typeof payload?.email === "string" ? payload.email : "";
      const verificado = payload?.email_verified === true;
      const hd = typeof payload?.hd === "string" ? payload.hd : "";
      const nome = typeof payload?.name === "string" ? payload.name : undefined;

      const dominioOk = hd === DOMINIO_PERMITIDO || email.toLowerCase().endsWith(`@${DOMINIO_PERMITIDO}`);
      if (!verificado || !dominioOk) {
        setErro(`Acesso restrito a contas @${DOMINIO_PERMITIDO}. Entre com a sua conta Lastro.`);
        window.google?.accounts.id.disableAutoSelect();
        return;
      }

      const sessao: Sessao = { email, nome, expiraEm: Date.now() + VALIDADE_SESSAO_MS };
      sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
      onLogin(sessao);
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      window.google?.accounts.id.initialize({ client_id: clientId, callback: handleCredential });
      if (btnRef.current) {
        window.google?.accounts.id.renderButton(btnRef.current, {
          theme: "outline",
          size: "large",
          text: "signin_with",
          shape: "pill",
          width: 280,
          locale: "pt-BR",
        });
      }
    };
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, [clientId, onLogin]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div
        className="w-full max-w-sm rounded-2xl border p-8 text-center space-y-6"
        style={{ background: "var(--bg-elevated)", borderColor: "var(--border-default)", borderRadius: "var(--radius-xl)" }}
      >
        <img src="/logo-lastro.png" alt="Lastro" className="h-9 mx-auto" />

        <div>
          <h1 className="text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--text-strong)" }}>
            Calculadora de Negociação Comercial
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-medium)" }}>
            Acesso restrito a contas <strong>@{DOMINIO_PERMITIDO}</strong>
          </p>
        </div>

        {clientId ? (
          <div ref={btnRef} className="flex justify-center" />
        ) : (
          <div
            className="text-sm rounded-lg px-4 py-3 text-left"
            style={{ background: "var(--status-warning-bg)", color: "var(--status-warning)" }}
          >
            Login não configurado: falta a variável de ambiente <code>VITE_GOOGLE_CLIENT_ID</code>. Veja a seção "SSO"
            no README do projeto.
            {import.meta.env.DEV && (
              <button
                type="button"
                onClick={() =>
                  onLogin({ email: "dev@lastro.co", nome: "Modo dev", expiraEm: Date.now() + VALIDADE_SESSAO_MS })
                }
                className="block mt-3 underline font-medium"
              >
                Continuar sem login (apenas em desenvolvimento local)
              </button>
            )}
          </div>
        )}

        {erro && (
          <p className="text-sm rounded-lg px-4 py-3" style={{ background: "var(--status-danger-bg)", color: "var(--status-danger)" }}>
            {erro}
          </p>
        )}
      </div>
    </div>
  );
}
