#!/usr/bin/env ts-node
import { SFCDescriptor } from '@vue/compiler-sfc'
import { compile } from 'vue-template-compiler'

import { handleTemplate } from './tag-template'

function main() {
  let source = ''
  process.stdin.setEncoding('utf8')
  process.stdin.on('data', chunk => (source += chunk))
  process.stdin.on('end', () => {
    const compiled = compile(source)
    console.log('===原始 render 函数字符串===')
    console.log(compiled.render)
    const fakeDescriptor: SFCDescriptor = {
      template: { content: source, lang: 'html' },
    } as SFCDescriptor
    const res = handleTemplate(fakeDescriptor)!
    console.log('\n===转换后 JSX===')
    console.log(res.jsx)
  })
}

if (require.main === module) main()
