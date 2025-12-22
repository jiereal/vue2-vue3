import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-pre')

/**
 * 将 v-pre 标记为跳过编译
 * TODO: 未实现
 */
export function genVPre(el: ASTElement): t.JSXAttribute | null {
  debug('genVPre enter, tag=%s', el.tag)
  // TODO: 生成 v-pre 标记
  debug('genVPre exit — not implemented')
  return null
}
