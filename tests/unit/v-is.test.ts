import { handleTemplate } from '../../src/tag-template'

describe('v-is', () => {
  it('生成 is 属性', () => {
    const jsx = handleTemplate(`<button v-is="MyButton"/>`, { target: 'react' })
    expect(jsx).toMatch(/is=\{MyButton\}/)
  })

  it('快照：动态组件写法', () => {
    const jsx = handleTemplate(
      `<div v-is="currentComponent" :msg="msg"/>`,
      { target: 'react' }
    )
    expect(jsx).toMatchSnapshot()
  })
})