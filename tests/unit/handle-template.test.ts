import { parseComponent } from 'vue-template-compiler'
import { handleTemplate } from '../../src/tag-template'

function sfc(tpl: string) {
  return parseComponent(`<template>${tpl}</template>`)
}

describe('handleTemplate', () => {
  it('空模板返回 null', () => {
    expect(handleTemplate(sfc('').template)).toBeNull()
  })

  it('纯文本节点', () => {
    const res = handleTemplate(sfc('hello').template)
    expect(res).toMatchSnapshot()
  })

  it('插值表达式', () => {
    const res = handleTemplate(sfc('<span>{{ msg }}</span>').template)
    expect(res).toMatchSnapshot()
  })

  it('单元素带属性', () => {
    const res = handleTemplate(sfc('<div id="app" class="box"></div>').template)
    expect(res).toMatchSnapshot()
  })

  it('v-if / v-else 链', () => {
    const tpl = `
      <div v-if="ok">A</div>
      <div v-else>B</div>
    `
    const res = handleTemplate(sfc(tpl).template)
    expect(res).toMatchSnapshot()
  })

  it('v-for 列表', () => {
    const tpl = '<li v-for="(item,i) in list" :key="i">{{ item }}</li>'
    const res = handleTemplate(sfc(tpl).template)
    expect(res).toMatchSnapshot()
  })

  it('v-model 表单元素', () => {
    const res = handleTemplate(sfc('<input v-model="val">').template)
    expect(res).toMatchSnapshot()
  })

  it('v-on 事件', () => {
    const res = handleTemplate(sfc('<button @click="fn">OK</button>').template)
    expect(res).toMatchSnapshot()
  })

  it('动态 component', () => {
    const res = handleTemplate(
      sfc('<component :is="current"></component>').template
    )
    expect(res).toMatchSnapshot()
  })

  it('嵌套 + slot', () => {
    const tpl = `
      <Comp>
        <template #default="{ row }">{{ row.name }}</template>
      </Comp>
    `
    const res = handleTemplate(sfc(tpl).template)
    expect(res).toMatchSnapshot()
  })
})
