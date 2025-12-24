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

  const htmlExp = el.attrsMap?.['v-html']
  if (!htmlExp) return null

  // dangerouslySetInnerHTML={{ __html: htmlExp }}
  const innerHTML = t.objectExpression([
    t.objectProperty(t.identifier('__html'), t.identifier(htmlExp)),
  ])

  debug('genVHtml exit')
  return t.jsxAttribute(
    t.jsxIdentifier('dangerouslySetInnerHTML'),
    t.jsxExpressionContainer(innerHTML)
  )
}
