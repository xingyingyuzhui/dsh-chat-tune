import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const clientCode = readFileSync(join(root, 'client.js'), 'utf8')

test('client.js compiles without syntax errors and registers via __ModuleLoader__', () => {
  let registered = null
  const context = {
    window: {
      __ModuleLoader__: {
        load(handoff) {
          registered = handoff
        },
      },
    },
  }
  vm.createContext(context)
  vm.runInContext(clientCode, context)

  assert.ok(registered, 'window.__ModuleLoader__.load was called')
  assert.equal(registered.id, 'dsh-chat-tune')
  assert.equal(typeof registered.factory, 'function')

  const exports = registered.factory((id) => {
    throw new Error(`Unexpected require in unit test: ${id}`)
  })
  assert.equal(exports.name, 'dsh-chat-tune')
  assert.deepEqual([...exports.inject], ['slots', 'locale', 'sessions', 'timer'])
  assert.equal(typeof exports.apply, 'function')
})
