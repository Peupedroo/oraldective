// Barreira de acesso da turma (igual à do server.cjs): usuário "class" + CLASS_PASSWORD.
// Se CLASS_PASSWORD não estiver configurada no Vercel, o site fica fechado (falha segura),
// para que as imagens nunca fiquem públicas por engano.
import { next } from '@vercel/functions'

export default function proxy(request) {
  const pw = process.env.CLASS_PASSWORD
  if (!pw) return new Response('Configure CLASS_PASSWORD nas variáveis de ambiente do projeto no Vercel.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
  const expected = 'Basic ' + Buffer.from('class:' + pw).toString('base64')
  if (request.headers.get('authorization') !== expected)
    return new Response('Class access required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Oral Detective"', 'Cache-Control': 'no-store' } })
  return next({ headers: { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff' } })
}
