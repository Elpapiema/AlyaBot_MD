import fs from 'node:fs'
import path from 'node:path'
import * as baileys from '@whiskeysockets/baileys'

const useMultiFileAuthState = baileys.useMultiFileAuthState
const useSqliteAuthState = baileys.useSqliteAuthState
const migrateAuthState = baileys.migrateAuthState

export async function usePersistentAuthState(sessionPath, logger) {
  fs.mkdirSync(sessionPath, { recursive: true })

  const sqlitePath = path.join(sessionPath, 'auth.sqlite')
  const sqliteState = await useSqliteAuthState({ dbPath: sqlitePath })
  const legacyCredsPath = path.join(sessionPath, 'creds.json')

  if (fs.existsSync(legacyCredsPath) && !sqliteState.state.creds.registered) {
    const legacyState = await useMultiFileAuthState(sessionPath)

    await migrateAuthState({
      from: legacyState.state,
      to: sqliteState.state,
      logger,
      verify: true
    })

    await sqliteState.saveCreds()
    logger?.info?.({ sessionPath }, 'Auth state migrated to SQLite')
  }

  return sqliteState
}
