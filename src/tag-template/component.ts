import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('component')

/**
 * 将动态组件（<component :is="xxx">）转换为 JSX 动态标签
 * TODO: 未实现
 */
export function genComponent(el: ASTElement): t.JSXElement | null {
  debug('genComponent enter, tag=%s, component=%s', el.tag, el.component)
  // TODO: 解析 el.component / el.attrsMap.is
  debug('genComponent exit — not implemented')
  return null
}
