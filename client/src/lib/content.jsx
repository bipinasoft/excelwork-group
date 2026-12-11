import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);
export function ContentProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const load = () => api.get('/api/content')
    .then((data) => setState({ loading: false, error: null, data }))
    .catch((e) => setState({ loading: false, error: e.message, data: null }));
  useEffect(() => { load(); }, []);
  return <Ctx.Provider value={{ ...state, reload: load }}>{children}</Ctx.Provider>;
}
export const useContent = () => useContext(Ctx);

export const waLink = (num, text) => `https://wa.me/${String(num || '').replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const telLink = (num) => `tel:${String(num || '').replace(/[^\d+]/g, '')}`;
