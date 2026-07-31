# Gerador de QR Code · Grupo Fresh Food

Ferramenta interna para gerar QR Codes com visual moderno (pontos arredondados,
degradê, cantos customizados) e **logo no centro**, salvando tudo no banco
`dados-gff` (Supabase, schema `qrcodes`).

## Como rodar

```bash
npm install
npm run dev
```

O app abre em <http://localhost:5273>. As credenciais do Supabase ficam em
`.env` (veja `.env.example`).

## Banco de dados

- Projeto Supabase: `dados-gff` (`toxvgzwqhexcglffogdt`)
- Schema: `qrcodes`, tabela `qrcodes.qrcodes`
- Cada linha guarda `titulo`, `conteudo` (URL/texto) e `config` (JSONB com o
  estilo completo, incluindo o logo central como data URL) — o suficiente para
  reabrir e editar qualquer QR Code depois.
- Acesso restrito: login via Supabase Auth e políticas RLS que só liberam
  leitura/escrita para admins do Fresh Friends (`papel` `admin_grupo` ou
  `admin_master` em `clientes_especiais.perfis`, conferido pela função
  `qrcodes.eh_admin()`). A chave publicável (anon) não tem acesso algum.

## Deploy

Publicado no **GitHub Pages** pelo workflow em `.github/workflows/deploy.yml`:
todo push na `main` gera build e publica em
<https://diegofalabella.github.io/gerador-de-qr-code/>.

Alternativa via Cloudflare Workers (mesmo padrão do app Fresh Friends):

```bash
npm run build -- --base=/ && npx wrangler deploy
```

## Stack

Vite + React 19 + Tailwind 4 + [`qr-code-styling`](https://github.com/kozakdenys/qr-code-styling)
+ Supabase JS. Downloads em PNG/SVG renderizados a 1024 px.
