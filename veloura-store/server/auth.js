import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
if (!process.env.JWT_SECRET) console.warn('WARNING: JWT_SECRET is not set. Set it in .env before going online.')

export const sign = (payload) => jwt.sign(payload, SECRET, { expiresIn: '7d' })

const guard = (role) => (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '')
  try {
    const data = jwt.verify(token, SECRET)
    if (data.role !== role) throw new Error('wrong role')
    req.user = data
    next()
  } catch {
    res.status(401).json({ error: 'Please sign in.' })
  }
}
export const requireCustomer = guard('customer')
export const requireAdmin = guard('admin')
