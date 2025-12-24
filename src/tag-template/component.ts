import { removeAttr } from '@/utils/ast-element'
import { kebabToCamel } from '@/utils/string'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('component')

/**
 * 将动态组件（<component :is="xxx">）转换为 JSX 动态标签
 */
export function genComponent(el: ASTElement): void {
  debug('genComponent enter, tag=%s, component=%s', el.tag, el.component)

  // 1. 取 :is 表达式
  let isExp = el.attrsMap?.is || el.attrsMap?.['v-bind:is'] || el.component
  if (!isExp) {
    debug('genComponent exit — no :is expression')
    return null
  }

  removeAttr(el, 'is')
  removeAttr(el, 'v-bind:is')
  removeAttr(el, ':is')
  delete el.component
  isExp = kebabToCamel(isExp)

  el.tag = isExp // 替换标签为表达式
  debug('genComponent exit')
}
