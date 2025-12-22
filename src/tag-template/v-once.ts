import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-once')

/**
 * 将 v-once 标记为静态节点
 * TODO: 未实现
 */
export function genVOnce(el: ASTElement): t.JSXAttribute | null {
  debug('genVOnce enter, tag=%s', el.tag)
  // TODO: 生成 v-once 标记
  debug('genVOnce exit — not implemented')
  return null
}
