# BRASA — o universo de Lucas

Site da série BRASA (@kauaniversoo), em parceria com a NQS. No ar em https://brasa.notquitestock.com.br

## Estrutura

| Pasta / arquivo | O que é |
| --- | --- |
| `public/` | O site em si: `index.html`, `styles.css`, `app.js` (abertura e guia jogável), `profile.js` (conta e configurações), `latest.js`, `assets/` (vídeos, imagens e o manequim 3D já compilado) |
| `episode-stream.mjs` | Worker da Cloudflare: entrega os vídeos com suporte a avanço e chama as APIs |
| `profile-api.mjs` | API de conta: cadastro com nome, CPF, nascimento, e-mail e senha; login por e-mail ou CPF; troca de senha; personagem com a classe travada |
| `latest-api.mjs` | Gancho do episódio mais recente |
| `profile-schema.sql` | Tabelas do banco D1 (`brasa-perfis`) |
| `src/avatar3d/` | Código-fonte do manequim 3D (Three.js) e do criador de personagem |
| `docs/BRASA-BRIEF.md` | Análise do perfil e estrutura do site |

## Comandos

```
npm install
npm run build:avatar   # recompila o manequim 3D para public/assets/avatar3d.js
npm run dev            # roda localmente
npm run deploy         # publica na Cloudflare (precisa estar logado no wrangler)
```

## Segurança dos dados

- O CPF não é guardado em texto: fica só um código (HMAC-SHA256) e os 2 últimos dígitos.
- Senhas com PBKDF2-SHA256 (100 mil iterações).
- A chave do CPF fica no banco (tabela `settings`) ou na variável secreta `CPF_KEY`, se existir.
