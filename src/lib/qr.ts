import QRCodeStyling, { type Options } from 'qr-code-styling'
import type { ConfigQR } from './tipos'

export const CONTEUDO_EXEMPLO = 'https://grupofreshfood.com.br'

export function montarOpcoes(conteudo: string, cfg: ConfigQR, lado = 320): Options {
  return {
    width: lado,
    height: lado,
    type: 'svg',
    data: conteudo.trim() || CONTEUDO_EXEMPLO,
    margin: Math.round(lado * 0.025),
    qrOptions: {
      // Com logo cobrindo parte do código, só o nível H garante leitura.
      errorCorrectionLevel: cfg.logoDataUrl ? 'H' : cfg.nivelCorrecao,
    },
    image: cfg.logoDataUrl ?? undefined,
    imageOptions: {
      crossOrigin: 'anonymous',
      margin: cfg.margemLogo,
      imageSize: cfg.tamanhoLogo,
      hideBackgroundDots: cfg.esconderPontosSobLogo,
    },
    dotsOptions: {
      type: cfg.tipoPontos,
      ...(cfg.usarGradiente
        ? {
            gradient: {
              type: 'linear' as const,
              rotation: (cfg.rotacaoGradiente * Math.PI) / 180,
              colorStops: [
                { offset: 0, color: cfg.corPontos },
                { offset: 1, color: cfg.corGradiente },
              ],
            },
          }
        : { color: cfg.corPontos }),
    },
    backgroundOptions: {
      color: cfg.fundoTransparente ? 'transparent' : cfg.corFundo,
    },
    cornersSquareOptions: { type: cfg.tipoCantoQuadrado, color: cfg.corCantos },
    cornersDotOptions: { type: cfg.tipoCantoPonto, color: cfg.corCantos },
  }
}

export function baixarQR(
  conteudo: string,
  cfg: ConfigQR,
  titulo: string,
  extensao: 'png' | 'svg',
) {
  // Render dedicado em alta resolução para impressão.
  const qr = new QRCodeStyling({
    ...montarOpcoes(conteudo, cfg, 1024),
    type: extensao === 'svg' ? 'svg' : 'canvas',
  })
  const nome =
    titulo
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'qrcode'
  void qr.download({ name: nome, extension: extensao })
}
