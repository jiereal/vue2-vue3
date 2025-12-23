import * as t from '@babel/types'
/**
 * 将 {test: 1} 转换为 {{test: 1}}
 */
export function wrap(expression: t.ObjectExpression): t.JSXExpressionContainer {
  return t.jsxExpressionContainer(expression)
}
