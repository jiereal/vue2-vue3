import { handleTemplate } from '../../src/tag-template'

describe('v-memo', () => {
  it('生成 key 属性', () => {
    const jsx = handleTemplate(`<div v-memo="memoKey"/>`, { target: 'react' })
    expect(jsx).toMatch(/key=\{memoKey\}/)
  })

  it('快照：基础用法', () => {
    const jsx = handleTemplate(
      `<div v-memo="state.cacheKey"><span>content</span></div>`,
      { target: 'react' }
    )
    expect(jsx).toMatchSnapshot()
  })
})