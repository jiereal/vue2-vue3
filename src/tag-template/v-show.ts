import { removeAttr } from '@/utils/ast-element'
import { parseExpression } from '@babel/parser'
import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('v-show')

export function genVShow(el: ASTElement): t.JSXAttribute | null {
  debug('genVShow enter, tag=%s', el.tag)

  const showExp = removeAttr(el, 'v-show')
  if (!showExp) return null

  debug('genVShow exit')
  // ? v-show ????? style.display
  // style={{ display: expr ? undefined : 'none' }}
  return t.jsxAttribute(
    t.jsxIdentifier('style'),
    t.jsxExpressionContainer(
      t.objectExpression([
        t.objectProperty(
          t.identifier('display'),
          t.conditionalExpression(
            parseExpression(showExp),
            t.identifier('undefined'),
            t.stringLiteral('none')
          )
        ),
      ])
    )
  )
}
