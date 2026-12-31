# Publicar o Oral Detective no Vercel

Esta versão roda no Vercel sem mudar o funcionamento do `server.cjs`:

- `public/index.html` é gerado no build a partir de `Oral_Detective_70.html` (servido pela CDN).
- `proxy.js` mantém a barreira da turma (usuário `class` + `CLASS_PASSWORD`). Sem `CLASS_PASSWORD`
  configurada, o site fica fechado, para as imagens nunca ficarem públicas por engano.
- `api/index.js` é a mesma lógica de contas do `server.cjs`, mas guarda a turma no Upstash Redis,
  porque o disco do Vercel não é persistente.

## Passo a passo
1. Faça o fork de https://github.com/labodontodigitalufpb-png/oraldective e envie estes arquivos novos:
   `package.json`, `vercel.json`, `proxy.js`, `api/index.js`, `VERCEL.md`.
2. Em https://vercel.com/new importe o fork (Framework: Other; o resto vem do vercel.json).
3. Em Storage, adicione **Upstash Redis** (Marketplace, plano grátis) e conecte ao projeto.
   Ele cria `KV_REST_API_URL` e `KV_REST_API_TOKEN` sozinho.
4. Em Settings > Environment Variables, crie:
   - `CLASS_PASSWORD`: senha da turma, 16+ caracteres ASCII.
   - `PROFESSOR_PASSWORD`: senha do professor, 16 a 128 caracteres, diferente da senha da turma.
5. Faça um Redeploy. Entre com usuário `class` e a senha da turma; o professor usa Sign in com
   paulo.bonan@academico.ufpb.br e a `PROFESSOR_PASSWORD`.
