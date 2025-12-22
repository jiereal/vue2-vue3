import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-html')

/**
 * 将 v-html 转换为 dom innerHTML 赋值
 * TODO: 未实现
 */
export function genVHtml(el: ASTElement): t.JSXAttribute | null {
  debug('genVHtml enter, tag=%s', el.tag)
  // TODO: 将 v-html 转换为 dangerouslySetInnerHTML
  debug('genVHtml exit — not implemented')
  return null
}
