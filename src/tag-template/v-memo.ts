import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'

const debug = createLogger('v-memo')

/**
 * Vue3 v-memo 指令
 * 在 JSX 中通过 `key` 参数模拟：React 层只要 key 不变就跳过重渲染
 */
export function genVMemo(el: ASTElement): t.JSXAttribute | null {
  const memo = el.attrsMap['v-memo']
  if (!memo) return null

  debug('genMemo: %s', memo)

  // 把 v-memo 的值原样作为 key 属性
  return t.jsxAttribute(
    t.jsxIdentifier('key'),
    t.jsxExpressionContainer(t.identifier(memo))
  )
}
