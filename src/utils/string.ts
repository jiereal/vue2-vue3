import * as parser from '@babel/parser'
import * as t from '@babel/types'
/**
 * 把 Vue 插值文本 => JSX 子节点数组
 * 例：'hi {test}'  ->  [t.jsxText('hi '), t.jsxExpressionContainer(t.identifier('test'))]
 */
export function parseString(
  raw: string
): (t.JSXText | t.JSXExpressionContainer)[] {
  if (!raw.includes('{')) {
    // 纯静态，直接返回一段 JSXText
    return [t.jsxText(raw)]
  }

  const segments: Array<{ expression: boolean; value: string }> = []
  let last = 0
  const re = /(\{.+?\})/g
  let m: RegExpExecArray | null
  while ((m = re.exec(raw))) {
    const [full, expr] = m
    const idx = m.index
    // 静态段
    if (idx > last) {
      segments.push({ expression: false, value: raw.slice(last, idx) })
    }

    // 表达式段
    segments.push({ expression: true, value: expr.trim() })
    last = idx + full.length
  }
  // 尾部静态
  if (last < raw.length)
    segments.push({ expression: false, value: raw.slice(last) })
  return segments.map(
    seg =>
      seg.expression
        ? t.jsxExpressionContainer(parser.parseExpression(seg.value)) // {var}
        : t.jsxText(seg.value) // 静态文本
  )
}
