import * as t from '@babel/types'
import { ASTElement } from 'vue-template-compiler'

// 最小化复刻 genSlot 核心逻辑，仅用于本单测
function genSlot(el: ASTElement): t.Expression | null {
  if (el.tag !== 'slot') return null
  const slotName =
    el.slotTarget && el.slotTarget !== 'default'
      ? t.stringLiteral(el.slotTarget)
      : t.stringLiteral('default')
  const scopeParam = el.slotScope ? t.identifier(el.slotScope) : null

  // 仅测试骨架，fallback 简化掉
  return t.optionalCallExpression(
    t.optionalMemberExpression(
      t.identifier('slots'),
      slotName,
      true, // computed
      true // optional
    ),
    scopeParam ? [scopeParam] : [],
    false
  )
}

function expr2code(node: t.Expression | null): string {
  if (!node) return 'null'
  if (
    t.isOptionalCallExpression(node) &&
    t.isOptionalMemberExpression(node.callee)
  ) {
    const member = node.callee
    const key = t.isStringLiteral(member.property)
      ? member.property.value
      : 'default'
    const hasArgs = node.arguments.length > 0
    return `slots["${key}"]?.${hasArgs ? '(...)' : '()'}`
  }
  return '/*其它*/'
}

describe('slot -> expression', () => {
  it('默认 slot', () => {
    const ast = { tag: 'slot' } as any
    const expr = genSlot(ast)
    expect(expr2code(expr)).toBe('slots["default"]?.()')
  })

  it('具名 slot', () => {
    const ast = { tag: 'slot', slotTarget: 'header' } as any
    const expr = genSlot(ast)
    expect(expr2code(expr)).toBe('slots["header"]?.()')
  })

  it('作用域 slot', () => {
    const ast = { tag: 'slot', slotTarget: 'item', slotScope: 'row' } as any
    const expr = genSlot(ast)
    expect(expr2code(expr)).toBe('slots["item"]?.(...)')
  })
})
