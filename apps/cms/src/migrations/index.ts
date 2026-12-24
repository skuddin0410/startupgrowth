import * as migration_initial from './20261224_154205_initial'
import * as migration_search_and_rls from './20261224_235959_search_and_rls'

export const migrations = [
  { up: migration_initial.up, down: migration_initial.down, name: '20261224_154205_initial' },
  { up: migration_search_and_rls.up, down: migration_search_and_rls.down, name: '20261224_235959_search_and_rls' },
]
