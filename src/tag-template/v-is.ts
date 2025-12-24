import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'

const debug = createLogger('v-is')

/**
 * Vue3 v-is 指令（标签写法）
 * 等价于 `<component :is="xxx">`，但直接挂在原生标签上
 * 在 JSX 中统一转成动态组件：jsx 运行时通过 `is` prop 切换
 */
export function genVIs(el: ASTElement): t.JSXAttribute | null {
  const is = el.attrsMap['v-is']
  if (!is) return null

  debug('genIs: %s', is)

  // 把 v-is 的值原样作为 `is` 属性
  return t.jsxAttribute(
    t.jsxIdentifier('is'),
    t.jsxExpressionContainer(t.identifier(is))
  )
}
