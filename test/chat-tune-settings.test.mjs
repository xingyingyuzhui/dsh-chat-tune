import assert from 'node:assert/strict'
import test from 'node:test'
import { createPrefStore } from '../chat-tune-prefs.mjs'
import { registerSettings } from '../chat-tune-settings.mjs'

test('registerSettings mounts under general after font-size and transcript-view (order 13)', () => {
  const registered = []
  const ctx = {
    get(name) {
      if (name !== 'slots') return null
      return {
        inject(slot, factory) {
          assert.equal(slot, 'settings.general.item')
          const entry = factory()
          registered.push(entry)
          return () => {}
        },
        register(options, component) {
          return { options, component }
        },
      }
    },
  }
  const store = createPrefStore(null)
  const dispose = registerSettings(ctx, { createElement() { return null } }, store, (key) => key)
  assert.equal(registered.length, 1)
  assert.equal(registered[0].options.id, 'dsh-chat-tune')
  assert.equal(registered[0].options.order, 13)
  assert.equal(registered[0].options.locale, 'dsh-chat-tune')
  assert.equal(typeof dispose, 'function')
})
