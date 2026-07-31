export type TipoPontos =
  | 'square'
  | 'dots'
  | 'rounded'
  | 'classy'
  | 'classy-rounded'
  | 'extra-rounded'

export type TipoCantoQuadrado = 'square' | 'dot' | 'extra-rounded'
export type TipoCantoPonto = 'square' | 'dot'
export type NivelCorrecao = 'L' | 'M' | 'Q' | 'H'

/** Estilo completo do QR Code. É salvo como JSONB na tabela qrcodes.qrcodes. */
export interface ConfigQR {
  tipoPontos: TipoPontos
  corPontos: string
  usarGradiente: boolean
  corGradiente: string
  rotacaoGradiente: number
  corFundo: string
  fundoTransparente: boolean
  tipoCantoQuadrado: TipoCantoQuadrado
  tipoCantoPonto: TipoCantoPonto
  corCantos: string
  /** Logo central embutido como data URL (não depende de storage externo). */
  logoDataUrl: string | null
  /** Fração do QR ocupada pelo logo (0.2 a 0.5). */
  tamanhoLogo: number
  margemLogo: number
  esconderPontosSobLogo: boolean
  nivelCorrecao: NivelCorrecao
}

export const CONFIG_PADRAO: ConfigQR = {
  tipoPontos: 'rounded',
  corPontos: '#111827',
  usarGradiente: false,
  corGradiente: '#059669',
  rotacaoGradiente: 45,
  corFundo: '#ffffff',
  fundoTransparente: false,
  tipoCantoQuadrado: 'extra-rounded',
  tipoCantoPonto: 'dot',
  corCantos: '#111827',
  logoDataUrl: null,
  tamanhoLogo: 0.35,
  margemLogo: 6,
  esconderPontosSobLogo: true,
  nivelCorrecao: 'H',
}

export interface RegistroQR {
  id: string
  titulo: string
  conteudo: string
  config: ConfigQR
  criado_em: string
  atualizado_em: string
}
