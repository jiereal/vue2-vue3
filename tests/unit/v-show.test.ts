import { ASTElement } from 'vue-template-compiler'
import { genVShow } from '../../src/tag-template/v-show'

describe('v-show', () => {
  it('无 v-show 时返回 null', () => {
    const el = { tag: 'div', attrsList: [] } as any as ASTElement
    expect(genVShow(el)).toBeNull()
  })

  it('将 v-show 表达式转为 style.display 控制', () => {
    const el = {
      tag: 'div',
      attrsList: [{ name: 'v-show', value: 'showFlag' }],
    } as any as ASTElement
    const attr = genVShow(el)!

    expect(attr).toMatchObject({
      type: 'JSXAttribute',
      name: { name: 'style' },
    })
    // 快照验证生成的条件表达式结构
    expect(attr.value).toMatchSnapshot()
  })

  it('快照：复杂表达式', () => {
    const el = {
      tag: 'div',
      attrsList: [{ name: 'v-show', value: 'list.length && !loading' }],
    } as any as ASTElement
    const attr = genVShow(el)!
    expect(attr.value).toMatchSnapshot()
  })
})
