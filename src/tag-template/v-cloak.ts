import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-cloak')

/**
 * 将 v-cloak 转换为对应样式隐藏属性
 * TODO: 未实现
 */
export function genVCloak(el: ASTElement): t.JSXAttribute | null {
  debug('genVCloak enter, tag=%s', el.tag)

  if (!el.attrsMap?.['v-cloak']) return null

  debug('genVCloak exit')
  // 仅添加 data-v-cloak 属性，由全局 CSS 控制隐藏
  return t.jsxAttribute(t.jsxIdentifier('data-v-cloak'), null)
}
