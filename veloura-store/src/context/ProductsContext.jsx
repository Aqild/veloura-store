import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api'

const Ctx = createContext({ products: [], loading: true, error: null })
export const useProducts = () => useContext(Ctx)

// Loads the whole catalog once (about 20 products), so the shop, cart and search feel instant.
export function ProductsProvider({ children }) {
  const [state, setState] = useState({ products: [], loading: true, error: null })
  const load = () => api('/products').then((products) => setState({ products, loading: false, error: null }))
    .catch((e) => setState({ products: [], loading: false, error: e.message }))
  useEffect(() => { load() }, [])
  return <Ctx.Provider value={{ ...state, reload: load }}>{children}</Ctx.Provider>
}
