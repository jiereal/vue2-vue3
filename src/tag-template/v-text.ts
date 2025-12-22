import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-text')

/**
 * 将 v-text 转换为 dom 文本赋值
 * TODO: 未实现
 */
export function genVText(el: ASTElement): t.JSXAttribute | null {
  debug('genVText enter, tag=%s', el.tag)
  // TODO: 将 v-text 转换为 children 文本节点
  debug('genVText exit — not implemented')
  return null
}
