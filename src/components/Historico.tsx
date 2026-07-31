import type { RegistroQR } from '../lib/tipos'

interface Props {
  itens: RegistroQR[]
  carregando: boolean
  idAtual: string | null
  aoAbrir: (item: RegistroQR) => void
  aoExcluir: (item: RegistroQR) => void
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Historico({ itens, carregando, idAtual, aoAbrir, aoExcluir }: Props) {
  if (carregando) {
    return <p className="text-sm text-neutral-500">Carregando QR Codes salvos…</p>
  }

  if (itens.length === 0) {
    return (
      <p className="text-sm text-neutral-500">
        Nenhum QR Code salvo ainda. Monte um ao lado e clique em “Salvar no banco”.
      </p>
    )
  }

  return (
    <ul className="divide-y divide-neutral-100">
      {itens.map((item) => (
        <li
          key={item.id}
          className={`flex items-center gap-3 py-3 ${item.id === idAtual ? 'bg-emerald-50/60 -mx-3 rounded-lg px-3' : ''}`}
        >
          <span
            className="h-9 w-9 shrink-0 rounded-lg border border-neutral-200"
            style={{
              background: item.config.usarGradiente
                ? `linear-gradient(135deg, ${item.config.corPontos}, ${item.config.corGradiente})`
                : item.config.corPontos,
            }}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-neutral-800">{item.titulo}</p>
            <p className="truncate text-xs text-neutral-500">
              {item.conteudo} · {formatarData(item.criado_em)}
              {item.config.logoDataUrl ? ' · com logo' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => aoAbrir(item)}
            className="rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-200"
          >
            Abrir
          </button>
          <button
            type="button"
            onClick={() => aoExcluir(item)}
            className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
            title="Excluir"
          >
            Excluir
          </button>
        </li>
      ))}
    </ul>
  )
}
