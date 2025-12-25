import generate from '@babel/generator'
import * as t from '@babel/types'
import { compile } from 'vue-template-compiler'
import { buildElement } from './element'

export interface TemplateResult {
  content: string
  lang: string
  src?: string
}

/**
 * SFC template → JSX
 * @param descriptor SFC 描述对象
 * @returns 转换结果或 null
 */
export function handleTemplate(templateStr: string | null): string | null {
  if (typeof templateStr !== 'string') return null
  const { ast } = compile(templateStr.trim())

  if (!ast) return null

  // 统一走 buildElement（v-if / v-for 均在内部及早 return）
  const jsxRoot = buildElement(ast)

  const { code } = generate(
    t.isJSXExpressionContainer(jsxRoot)
      ? t.file(
          t.program([t.expressionStatement(jsxRoot.expression as t.Expression)])
        )
      : t.file(t.program([t.expressionStatement(jsxRoot)])),
    {
      comments: true,
      concise: false,
      retainLines: false,
      jsescOption: { minimal: true },
    }
  )

  return code
}
if (module === require.main) {
  console.log(
    handleTemplate(`
    
  <div class="test" :class="{[cls]: true, class2: var2}" data-test=1  v-show="vShow" :style="{background: this.backgroundColor}">
  <slot><el-button type="primary">导出</el-button></slot>
   <component
        v-if="milestoneId"
        :is="componentName"
        @close="close"
        :bindReview="bindReview"
      ></component>
    <div>123 </div>
    <div :class="['review', $getOverdueClass(item)]" v-if="test">test </div>
    <div v-else-if="test2">test </div>
    <div v-else>else </div>
     <div :class="[
        \`status_\${data.status}\`,
        {
          'tree-node-card-focus': !data.title,
          active: data.oid === oid,
          sub: data.relatedName !== '父级',
        },
      ]">test</div>
      <span class="tagClass" v-for="(tag, idx) in showTags(child)" :key="idx">{{ tag }}</span>
      <div v-bind="{ id: someProp, 'other-attr': otherProp }">123</div>
      <img v-bind:src="imageSrc" />
      <button v-bind:[key]="value">动态key v-bind</button>
      <div v-bind:text-content.prop="text"></div>
      <component v-bind:is="currentTabComponent"></component>
      <div v-bind:text.sync="text"></div>
      <div v-bind.sync="text"></div>
      <child-component v-bind="$props"></child-component>
      <div v-demo:foo.a.b="message">指令1</div>
      <div v-mydirective:[argument]="value">指令2</div>
      <div v-demo="{ color: 'white', text: 'hello!' }">指令3</div>
    </div>`)
  )
}
