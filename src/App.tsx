import { useCallback, useEffect, useRef, useState } from 'react'
import QRCodeStyling from 'qr-code-styling'
import PainelEstilo from './components/PainelEstilo'
import Historico from './components/Historico'
import Login from './components/Login'
import { baixarQR, montarOpcoes } from './lib/qr'
import { supabase } from './lib/supabase'
import { useSessao } from './lib/useSessao'
import { CONFIG_PADRAO, type ConfigQR, type RegistroQR } from './lib/tipos'

type Mensagem = { tipo: 'ok' | 'erro'; texto: string }

export default function App() {
  const { session, ehAdmin, carregando, sair } = useSessao()

  if (carregando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f5f2]">
        <p className="text-sm text-neutral-500">Carregando…</p>
      </div>
    )
  }

  if (!session) return <Login />

  if (!ehAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f5f2] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-bold text-neutral-900">Sem permissão</h1>
          <p className="mt-2 text-sm text-neutral-500">
            A conta <strong>{session.user.email}</strong> não é administradora do
            Grupo Fresh Food. Fale com um admin para liberar seu acesso.
          </p>
          <button
            type="button"
            onClick={() => void sair()}
            className="mt-6 w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            Sair
          </button>
        </div>
      </div>
    )
  }

  return <Gerador email={session.user.email ?? ''} sair={() => void sair()} />
}

function Gerador({ email, sair }: { email: string; sair: () => void }) {
  const [titulo, setTitulo] = useState('')
  const [conteudo, setConteudo] = useState('')
  const [cfg, setCfg] = useState<ConfigQR>(CONFIG_PADRAO)
  const [idAtual, setIdAtual] = useState<string | null>(null)
  const [registros, setRegistros] = useState<RegistroQR[]>([])
  const [carregandoLista, setCarregandoLista] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)

  const areaQR = useRef<HTMLDivElement>(null)
  const qr = useRef<QRCodeStyling | null>(null)

  const avisar = useCallback((tipo: Mensagem['tipo'], texto: string) => {
    setMensagem({ tipo, texto })
    window.setTimeout(() => setMensagem(null), 4000)
  }, [])

  // Instancia o QR uma única vez e o reanexa ao contêiner do preview.
  useEffect(() => {
    if (!qr.current) qr.current = new QRCodeStyling(montarOpcoes(conteudo, cfg))
    if (areaQR.current) {
      areaQR.current.innerHTML = ''
      qr.current.append(areaQR.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    qr.current?.update(montarOpcoes(conteudo, cfg))
  }, [conteudo, cfg])

  const carregarLista = useCallback(async () => {
    setCarregandoLista(true)
    const { data, error } = await supabase
      .from('qrcodes')
      .select('*')
      .order('criado_em', { ascending: false })
    if (error) {
      avisar('erro', `Não foi possível carregar o histórico: ${error.message}`)
    } else {
      setRegistros((data as RegistroQR[]) ?? [])
    }
    setCarregandoLista(false)
  }, [avisar])

  useEffect(() => {
    void carregarLista()
  }, [carregarLista])

  function aoMudarCfg(patch: Partial<ConfigQR>) {
    setCfg((atual) => ({ ...atual, ...patch }))
  }

  function novoQR() {
    setTitulo('')
    setConteudo('')
    setCfg(CONFIG_PADRAO)
    setIdAtual(null)
  }

  function abrirRegistro(item: RegistroQR) {
    setTitulo(item.titulo)
    setConteudo(item.conteudo)
    setCfg({ ...CONFIG_PADRAO, ...item.config })
    setIdAtual(item.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function salvar(comoNovo: boolean) {
    if (!conteudo.trim()) {
      avisar('erro', 'Preencha o conteúdo do QR Code antes de salvar.')
      return
    }
    setSalvando(true)
    const registro = {
      titulo: titulo.trim() || 'QR Code sem título',
      conteudo: conteudo.trim(),
      config: cfg,
    }
    const consulta =
      !comoNovo && idAtual
        ? supabase.from('qrcodes').update(registro).eq('id', idAtual).select().single()
        : supabase.from('qrcodes').insert(registro).select().single()
    const { data, error } = await consulta
    setSalvando(false)
    if (error) {
      avisar('erro', `Erro ao salvar: ${error.message}`)
      return
    }
    setIdAtual((data as RegistroQR).id)
    avisar('ok', !comoNovo && idAtual ? 'QR Code atualizado.' : 'QR Code salvo no banco.')
    void carregarLista()
  }

  async function excluir(item: RegistroQR) {
    if (!window.confirm(`Excluir “${item.titulo}”? Essa ação não pode ser desfeita.`)) return
    const { error } = await supabase.from('qrcodes').delete().eq('id', item.id)
    if (error) {
      avisar('erro', `Erro ao excluir: ${error.message}`)
      return
    }
    if (idAtual === item.id) setIdAtual(null)
    avisar('ok', 'QR Code excluído.')
    void carregarLista()
  }

  return (
    <div className="min-h-screen bg-[#f4f5f2] text-neutral-900">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Gerador de QR Code</h1>
            <p className="text-sm text-neutral-500">
              Grupo Fresh Food · estilos modernos, logo central e histórico no banco
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={novoQR}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              + Novo QR Code
            </button>
            <div className="border-l border-neutral-200 pl-3 text-right">
              <p className="max-w-44 truncate text-xs text-neutral-500">{email}</p>
              <button
                type="button"
                onClick={sair}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      {mensagem && (
        <div
          className={`fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
            mensagem.tipo === 'ok' ? 'bg-emerald-600' : 'bg-red-600'
          }`}
        >
          {mensagem.texto}
        </div>
      )}

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold">Conteúdo</h2>
            <div className="space-y-4">
              <label className="block text-sm text-neutral-700">
                Título (para o histórico)
                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex.: Cardápio da loja Center Norte"
                  className="mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                />
              </label>
              <label className="block text-sm text-neutral-700">
                Conteúdo do QR Code (URL ou texto)
                <textarea
                  value={conteudo}
                  onChange={(e) => setConteudo(e.target.value)}
                  placeholder="https://…"
                  rows={2}
                  className="mt-1 block w-full resize-y rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold">Aparência</h2>
            <PainelEstilo
              cfg={cfg}
              aoMudar={aoMudarCfg}
              aoErro={(texto) => avisar('erro', texto)}
            />
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold">QR Codes salvos</h2>
            <Historico
              itens={registros}
              carregando={carregandoLista}
              idAtual={idAtual}
              aoAbrir={abrirRegistro}
              aoExcluir={excluir}
            />
          </section>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold">Pré-visualização</h2>
            <div
              className={`flex items-center justify-center rounded-xl border border-neutral-200 p-4 ${
                cfg.fundoTransparente ? 'xadrez' : ''
              }`}
              style={cfg.fundoTransparente ? undefined : { backgroundColor: cfg.corFundo }}
            >
              <div ref={areaQR} className="[&_svg]:h-auto [&_svg]:max-w-full" />
            </div>
            {!conteudo.trim() && (
              <p className="mt-2 text-center text-xs text-neutral-400">
                Mostrando conteúdo de exemplo — preencha o campo “Conteúdo”.
              </p>
            )}

            <div className="mt-5 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => baixarQR(conteudo, cfg, titulo, 'png')}
                  className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700"
                >
                  Baixar PNG
                </button>
                <button
                  type="button"
                  onClick={() => baixarQR(conteudo, cfg, titulo, 'svg')}
                  className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                >
                  Baixar SVG
                </button>
              </div>
              <button
                type="button"
                disabled={salvando}
                onClick={() => salvar(false)}
                className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {salvando ? 'Salvando…' : idAtual ? 'Atualizar no banco' : 'Salvar no banco'}
              </button>
              {idAtual && (
                <button
                  type="button"
                  disabled={salvando}
                  onClick={() => salvar(true)}
                  className="w-full rounded-lg border border-emerald-600 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
                >
                  Salvar como cópia
                </button>
              )}
              <p className="text-center text-xs text-neutral-400">
                Downloads em alta resolução (1024 px), prontos para impressão.
                {cfg.fundoTransparente ? (
                  <> Fundo: <strong className="text-emerald-600">transparente</strong>.</>
                ) : (
                  <>
                    {' '}
                    Fundo: <strong>cor sólida</strong> — para exportar sem fundo,
                    marque “Fundo transparente” em Aparência.
                  </>
                )}
              </p>
            </div>
          </section>
        </aside>
      </main>
    </div>
  )
}
