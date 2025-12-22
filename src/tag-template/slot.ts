import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'
import { createLogger } from './logger'
const debug = createLogger('slot')

/**
 * 将 slot / scoped-slot 转换为 JSX  children 或 {props.children}
 * TODO: 未实现
 */
export function genSlot(
  el: ASTElement
): t.JSXElement | t.JSXExpressionContainer | null {
  debug(
    'genSlot enter, tag=%s, slotTarget=%s, slotScope=%s',
    el.tag,
    el.slotTarget,
    el.slotScope
  )
  // TODO: 解析 el.slotTarget / el.slotScope / el.scopedSlots
  debug('genSlot exit — not implemented')
  return null
}
