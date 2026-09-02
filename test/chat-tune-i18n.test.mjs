import assert from 'node:assert/strict'
import test from 'node:test'
import { COPY, translate } from '../chat-tune-i18n.mjs'

test('copy tables are flat strings', () => {
  for (const lang of ['zh', 'en']) {
    for (const [key, value] of Object.entries(COPY[lang])) {
      assert.equal(typeof value, 'string', `${lang}.${key}`)
    }
  }
})

test('translate resolves size and family keys', () => {
  assert.equal(translate('zh', 'size.16'), '标准（16px）')
  assert.equal(translate('zh', 'family.pingfang'), '苹方（PingFang SC）')
  assert.equal(translate('zh', 'line.1.75'), '标准（1.75）')
  assert.equal(translate('zh', 'paragraphSpacing'), '段落间距')
  assert.equal(translate('zh', 'composerWidthOnly'), '仅在输入框边缘调节宽度')
  assert.equal(translate('en', 'custom'), 'Custom')
})
