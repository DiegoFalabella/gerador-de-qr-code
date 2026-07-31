import type {
  ConfigQR,
  NivelCorrecao,
  TipoCantoPonto,
  TipoCantoQuadrado,
  TipoPontos,
} from '../lib/tipos'

const TIPOS_PONTOS: { valor: TipoPontos; rotulo: string }[] = [
  { valor: 'square', rotulo: 'Quadrado' },
  { valor: 'dots', rotulo: 'Bolinhas' },
  { valor: 'rounded', rotulo: 'Arredondado' },
  { valor: 'extra-rounded', rotulo: 'Extra arredondado' },
  { valor: 'classy', rotulo: 'Elegante' },
  { valor: 'classy-rounded', rotulo: 'Elegante suave' },
]

const TIPOS_CANTO_QUADRADO: { valor: TipoCantoQuadrado; rotulo: string }[] = [
  { valor: 'square', rotulo: 'Quadrado' },
  { valor: 'extra-rounded', rotulo: 'Arredondado' },
  { valor: 'dot', rotulo: 'Círculo' },
]

const TIPOS_CANTO_PONTO: { valor: TipoCantoPonto; rotulo: string }[] = [
  { valor: 'square', rotulo: 'Quadrado' },
  { valor: 'dot', rotulo: 'Círculo' },
]

const NIVEIS: { valor: NivelCorrecao; rotulo: string }[] = [
  { valor: 'L', rotulo: 'L — baixo (7%)' },
  { valor: 'M', rotulo: 'M — médio (15%)' },
  { valor: 'Q', rotulo: 'Q — alto (25%)' },
  { valor: 'H', rotulo: 'H — máximo (30%)' },
]

const LIMITE_LOGO_BYTES = 1024 * 1024

function Rotulo({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-500 uppercase">
      {children}
    </span>
  )
}

function Pills<T extends string>({
  opcoes,
  valor,
  aoEscolher,
}: {
  opcoes: { valor: T; rotulo: string }[]
  valor: T
  aoEscolher: (v: T) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          onClick={() => aoEscolher(o.valor)}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            valor === o.valor
              ? 'bg-emerald-600 text-white'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  )
}

function SeletorCor({
  valor,
  aoMudar,
  titulo,
}: {
  valor: string
  aoMudar: (v: string) => void
  titulo: string
}) {
  return (
    <label className="flex items-center gap-2">
      <input
        type="color"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        className="h-9 w-9 cursor-pointer rounded-lg border border-neutral-300 bg-white p-0.5"
      />
      <span className="text-sm text-neutral-700">{titulo}</span>
      <span className="font-mono text-xs text-neutral-400">{valor}</span>
    </label>
  )
}

interface Props {
  cfg: ConfigQR
  aoMudar: (patch: Partial<ConfigQR>) => void
  aoErro: (mensagem: string) => void
}

export default function PainelEstilo({ cfg, aoMudar, aoErro }: Props) {
  async function aoEscolherArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    if (arquivo.size > LIMITE_LOGO_BYTES) {
      aoErro('Imagem muito grande: o limite é 1 MB.')
      return
    }
    const leitor = new FileReader()
    leitor.onload = () => aoMudar({ logoDataUrl: leitor.result as string })
    leitor.readAsDataURL(arquivo)
  }

  async function usarLogoSubway() {
    const resposta = await fetch(`${import.meta.env.BASE_URL}logos/subway-choicemark.png`)
    const blob = await resposta.blob()
    const leitor = new FileReader()
    leitor.onload = () => aoMudar({ logoDataUrl: leitor.result as string })
    leitor.readAsDataURL(blob)
  }

  return (
    <div className="space-y-6">
      <div>
        <Rotulo>Estilo dos pontos</Rotulo>
        <Pills
          opcoes={TIPOS_PONTOS}
          valor={cfg.tipoPontos}
          aoEscolher={(v) => aoMudar({ tipoPontos: v })}
        />
      </div>

      <div>
        <Rotulo>Cores</Rotulo>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SeletorCor
              titulo={cfg.usarGradiente ? 'Cor inicial' : 'Cor dos pontos'}
              valor={cfg.corPontos}
              aoMudar={(v) => aoMudar({ corPontos: v })}
            />
            {cfg.usarGradiente && (
              <SeletorCor
                titulo="Cor final"
                valor={cfg.corGradiente}
                aoMudar={(v) => aoMudar({ corGradiente: v })}
              />
            )}
            <SeletorCor
              titulo="Cantos"
              valor={cfg.corCantos}
              aoMudar={(v) => aoMudar({ corCantos: v })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={cfg.usarGradiente}
              onChange={(e) => aoMudar({ usarGradiente: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
            Usar degradê nos pontos
          </label>
          {cfg.usarGradiente && (
            <label className="block text-sm text-neutral-700">
              Direção do degradê: {cfg.rotacaoGradiente}°
              <input
                type="range"
                min={0}
                max={360}
                step={15}
                value={cfg.rotacaoGradiente}
                onChange={(e) => aoMudar({ rotacaoGradiente: Number(e.target.value) })}
                className="mt-1 block w-full accent-emerald-600"
              />
            </label>
          )}
        </div>
      </div>

      <div>
        <Rotulo>Fundo</Rotulo>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {!cfg.fundoTransparente && (
            <SeletorCor
              titulo="Cor do fundo"
              valor={cfg.corFundo}
              aoMudar={(v) => aoMudar({ corFundo: v })}
            />
          )}
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={cfg.fundoTransparente}
              onChange={(e) => aoMudar({ fundoTransparente: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
            Fundo transparente
          </label>
        </div>
      </div>

      <div>
        <Rotulo>Cantos</Rotulo>
        <div className="space-y-3">
          <div>
            <span className="mb-1 block text-sm text-neutral-700">Moldura externa</span>
            <Pills
              opcoes={TIPOS_CANTO_QUADRADO}
              valor={cfg.tipoCantoQuadrado}
              aoEscolher={(v) => aoMudar({ tipoCantoQuadrado: v })}
            />
          </div>
          <div>
            <span className="mb-1 block text-sm text-neutral-700">Miolo interno</span>
            <Pills
              opcoes={TIPOS_CANTO_PONTO}
              valor={cfg.tipoCantoPonto}
              aoEscolher={(v) => aoMudar({ tipoCantoPonto: v })}
            />
          </div>
        </div>
      </div>

      <div>
        <Rotulo>Logo central</Rotulo>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-200">
              Enviar imagem…
              <input
                type="file"
                accept="image/*"
                onChange={aoEscolherArquivo}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={usarLogoSubway}
              className="rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-200"
            >
              Usar logo Subway
            </button>
            {cfg.logoDataUrl && (
              <button
                type="button"
                onClick={() => aoMudar({ logoDataUrl: null })}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Remover logo
              </button>
            )}
          </div>

          {cfg.logoDataUrl && (
            <div className="space-y-3 rounded-xl bg-neutral-50 p-3">
              <div className="flex items-center gap-3">
                <img
                  src={cfg.logoDataUrl}
                  alt="Logo central"
                  className="h-12 w-12 rounded-lg border border-neutral-200 bg-white object-contain p-1"
                />
                <p className="text-xs text-neutral-500">
                  O nível de correção sobe automaticamente para H (máximo) para o
                  código continuar legível com o logo por cima.
                </p>
              </div>
              <label className="block text-sm text-neutral-700">
                Tamanho do logo: {Math.round(cfg.tamanhoLogo * 100)}%
                <input
                  type="range"
                  min={0.2}
                  max={0.5}
                  step={0.05}
                  value={cfg.tamanhoLogo}
                  onChange={(e) => aoMudar({ tamanhoLogo: Number(e.target.value) })}
                  className="mt-1 block w-full accent-emerald-600"
                />
              </label>
              <label className="block text-sm text-neutral-700">
                Respiro ao redor: {cfg.margemLogo}px
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={cfg.margemLogo}
                  onChange={(e) => aoMudar({ margemLogo: Number(e.target.value) })}
                  className="mt-1 block w-full accent-emerald-600"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-neutral-700">
                <input
                  type="checkbox"
                  checked={cfg.esconderPontosSobLogo}
                  onChange={(e) => aoMudar({ esconderPontosSobLogo: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                Limpar pontos atrás do logo
              </label>
            </div>
          )}

          {!cfg.logoDataUrl && (
            <label className="block text-sm text-neutral-700">
              Nível de correção de erro
              <select
                value={cfg.nivelCorrecao}
                onChange={(e) => aoMudar({ nivelCorrecao: e.target.value as NivelCorrecao })}
                className="mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                {NIVEIS.map((n) => (
                  <option key={n.valor} value={n.valor}>
                    {n.rotulo}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
    </div>
  )
}
