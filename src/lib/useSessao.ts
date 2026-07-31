import { useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

/**
 * Sessão + verificação de permissão. O acesso é restrito aos admins do
 * Fresh Friends (papel admin_grupo/admin_master), conferido no servidor
 * pela função qrcodes.eh_admin() — as políticas RLS aplicam a mesma regra.
 */
export function useSessao() {
  const [session, setSession] = useState<Session | null>(null)
  const [ehAdmin, setEhAdmin] = useState(false)
  const [carregando, setCarregando] = useState(true)

  // Evita reconsultar eh_admin a cada refresh de token do mesmo usuário.
  const usuarioVerificado = useRef<string | null>(null)

  useEffect(() => {
    let ativo = true

    async function verificar(s: Session | null) {
      if (!ativo) return
      setSession(s)
      const uid = s?.user?.id ?? null
      if (!uid) {
        usuarioVerificado.current = null
        setEhAdmin(false)
        setCarregando(false)
        return
      }
      if (uid === usuarioVerificado.current) return
      usuarioVerificado.current = uid
      const { data, error } = await supabase.rpc('eh_admin')
      if (!ativo) return
      if (error) console.error('Falha ao verificar permissão:', error.message)
      setEhAdmin(data === true)
      setCarregando(false)
    }

    void supabase.auth.getSession().then(({ data }) => verificar(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      void verificar(novaSessao)
    })

    return () => {
      ativo = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return {
    session,
    ehAdmin,
    carregando,
    sair: () => supabase.auth.signOut(),
  }
}
