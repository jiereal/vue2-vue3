import { compile } from 'vue-template-compiler'

describe('v-bind', () => {
  function compileEl(template: string) {
    const { ast } = compile(template)
    return ast as any
  }

  it('打印 Vue2 原始结构', () => {
    const el = compileEl('<svg :view-box.camel="vb"></svg>')
    console.log('attrsList=', JSON.stringify(el.attrsList, null, 2))
    console.log('attrsMap=', JSON.stringify(el.attrsMap, null, 2))
    expect(true).toBe(true)
  })
})
