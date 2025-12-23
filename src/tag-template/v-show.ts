import { parseExpression } from '@babel/parser'
import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { getAndRemoveAttr } from '../utils/ast-element'
import { createLogger } from './logger'
const debug = createLogger('v-show')

export function genVShow(el: ASTElement): t.JSXAttribute | null {
  debug('genVShow enter, tag=%s', el.tag)

  const showExp = getAndRemoveAttr(el, 'v-show')
  if (!showExp) return null

  debug('genVShow exit')
  return t.jsxAttribute(
    t.jsxIdentifier('v-show'),
    t.jsxExpressionContainer(parseExpression(showExp))
  )
}
