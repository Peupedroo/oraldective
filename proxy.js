// Barreira opcional da turma: se CLASS_PASSWORD estiver configurada no Vercel, pede usuário "class" + senha.
// Sem CLASS_PASSWORD, o site fica público.
import { next } from '@vercel/functions'

const headers = { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff' }

export default function proxy(request) {
  const pw = process.env.CLASS_PASSWORD
  if (!pw) return next({ headers })
  const expected = 'Basic ' + Buffer.from('class:' + pw).toString('base64')
  if (request.headers.get('authorization') !== expected)
    return new Response('Class access required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Oral Detective"', 'Cache-Control': 'no-store' } })
  return next({ headers })
}
