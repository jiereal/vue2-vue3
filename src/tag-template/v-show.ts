import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-show')

/**
 * 将 v-show 转换为 style.display 控制
 * TODO: 未实现
 */
export function genVShow(el: ASTElement): t.JSXAttribute | null {
  debug('genVShow enter, tag=%s', el.tag)
  // TODO: 将 v-show 转换为 style.display 控制
  debug('genVShow exit — not implemented')
  return null
}
