import generator from '@babel/generator'
import { compile } from 'vue-template-compiler'
import { genVCustom } from '../../src/tag-template/v-directive'

// ? Vue2 ????? ASTElement
function getASTElement(template: string) {
  const res = compile(template)
  return res.ast! // ???? ASTElement
}

describe('v-directive ??', () => {
  it('???? v-demo="msg"', () => {
    const el = getASTElement(`<div v-demo="msg"></div>`)
    const dirs = genVCustom(el)
    expect(dirs).toBeTruthy()
    const code = generator(dirs!).code
    expect(code).toContain('resolveDirective("demo")')
    expect(code).toContain('msg')
  })

  it('??? v-demo:foo="msg"', () => {
    const el = getASTElement(`<div v-demo:foo="msg"></div>`)
    const code = generator(genVCustom(el)!).code
    expect(code).toContain('resolveDirective("demo")')
    expect(code).toContain('"foo"')
  })

  it('???? v-demo.a.b="msg"', () => {
    const el = getASTElement(`<div v-demo.a.b="msg"></div>`)
    const code = generator(genVCustom(el)!).code
    expect(code).toContain('"a":')
    expect(code).toContain('"b":')
  })

  it('???? v-demo="{color:\'red\'}"', () => {
    const el = getASTElement(`<div v-demo="{color:\'red\'}"></div>`)
    const code = generator(genVCustom(el)!).code
    expect(code).toContain("{color:'red'}")
  })
})
