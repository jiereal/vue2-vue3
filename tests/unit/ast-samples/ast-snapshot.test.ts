const compiler = require('vue-template-compiler')

/**
 * 打印指定模板解析后的 AST 节点结构（递归简化）
 * 仅保留关键字段，便于快照对比
 */
function snapAST(tpl: string) {
  const root = compiler.compile(tpl).ast
  if (!root) throw new Error('parse template failed')
  return JSON.stringify(root, replacer, 2)
}

/** 仅保留常用字段，过滤循环引用 */
function replacer(key: string, val: any) {
  // 常见循环字段
  if (['parent', 'ifConditions', 'elseBlock', 'block'].includes(key))
    return '[Circular]'
  if (['range', 'loc', 'start', 'end'].includes(key)) return undefined
  return val
}

describe('ASTElement 数据结构示例', () => {
  it('element with static attrs', () => {
    expect(snapAST(`<div id="app" class="box"></div>`)).toMatchSnapshot()
  })

  it('text node', () => {
    expect(snapAST(`<span>hello</span>`)).toMatchSnapshot()
  })

  it('interpolation', () => {
    expect(snapAST(`<span>{{ msg }}</span>`)).toMatchSnapshot()
  })

  it('v-if / v-else-if / v-else', () => {
    expect(
      snapAST(`
        <div v-if="ok">A</div>
        <div v-else-if="maybe">B</div>
        <div v-else>C</div>
      `)
    ).toMatchSnapshot()
  })

  it('v-for', () => {
    expect(
      snapAST(`<li v-for="(item,i) in list" :key="i">{{ item }}</li>`)
    ).toMatchSnapshot()
  })

  it('v-on', () => {
    expect(
      snapAST(`<button @click="handleClick">OK</button>`)
    ).toMatchSnapshot()
  })

  it('v-model', () => {
    expect(snapAST(`<input v-model="val" />`)).toMatchSnapshot()
  })

  it('v-slot', () => {
    expect(
      snapAST(`
        <Comp>
          <template #default="{ row }">{{ row.name }}</template>
        </Comp>
      `)
    ).toMatchSnapshot()
  })

  it('dynamic component', () => {
    expect(snapAST(`<component :is="current" />`)).toMatchSnapshot()
  })

  it('transition', () => {
    expect(
      snapAST(`<transition name="fade"><p v-if="show">hello</p></transition>`)
    ).toMatchSnapshot()
  })
})
