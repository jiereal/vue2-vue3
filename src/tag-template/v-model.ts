import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-model')

/** 将 v-model 转换为 value + onChange 组合 */
export function genModel(el: ASTElement): t.JSXAttribute[] {
  debug('genModel enter, tag=%s', el.tag)
  const attrs: t.JSXAttribute[] = []

  if (!el.model) {
    debug('no model, skip')
    return attrs
  }

  // value 绑定
  attrs.push(
    t.jsxAttribute(
      t.jsxIdentifier('value'),
      t.jsxExpressionContainer(t.identifier(el.model.value))
    )
  )

  // onChange 绑定（默认 input 事件）
  const event = el.model.callback || 'input'
  attrs.push(
    t.jsxAttribute(
      t.jsxIdentifier('onChange'),
      t.jsxExpressionContainer(t.identifier(event))
    )
  )

  debug('genModel exit')
  return attrs
}
