import * as parser from '@babel/parser'
import * as t from '@babel/types'
/**
 * 把 Vue 插值文本 => JSX 子节点数组
 * 例：'hi {test}'  ->  [t.jsxText('hi '), t.jsxExpressionContainer(t.identifier('test'))]
 */
export function parseString(
  raw: string
): (t.JSXText | t.JSXExpressionContainer)[] {
  if (!raw.includes('{') && !raw.includes('[')) {
    // 纯静态，直接返回一段 JSXText
    return [t.jsxText(raw)]
  }

  const expression = parser.parseExpression(raw)
  if (t.isArrayExpression(expression)) {
    return expression.elements.map(item =>
      t.jsxExpressionContainer(t.cloneNode(item as t.Expression))
    )
  } else {
    return [t.jsxExpressionContainer(expression)]
  }
}

export function kebabToCamel(str: string): string {
  return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
}

export function upperFisrt(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}
