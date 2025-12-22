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
  // TODO: 生成 data-v-cloak 或 style 隐藏逻辑
  debug('genVCloak exit — not implemented')
  return null
}
