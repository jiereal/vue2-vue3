# 测试帮助指引

## 目录结构
```
tests/
├── README.md          ← 本文件
├── samples/           ← 测试样本（Vue 单文件）
│   └── demo.vue
└── unit/
    └── parse.test.ts  ← 解析器单测示例
```

## 运行测试

```bash
# 跑一次
npm test

# 持续监听
npm run test:watch
```

## 新增测试样本

1. 将 `.vue` 文件放入 `tests/samples/`  
2. 在 `tests/unit/` 新建 `*.test.ts`：
   ```ts
   import { readFileSync } from 'fs'
   import { resolve } from 'path'
   import { parse } from '@vue/compiler-sfc'

   const source = readFileSync(resolve(__dirname, '../samples/yourFile.vue'), 'utf-8')
   const { descriptor, errors } = parse(source, { filename: 'yourFile.vue' })

   // 写你的断言
   expect(errors).toHaveLength(0)
   ```

3. 执行 `npm test` 验证通过即可。

## 常见断言参考

| 目的 | 示例 |
|----|------|
| 模板存在 | `expect(descriptor.template).toBeDefined()` |
| script 存在 | `expect(descriptor.script).toBeDefined()` |
| 样式段数量 | `expect(descriptor.styles).toHaveLength(n)` |
| scoped 样式 | `expect(descriptor.styles[0].scoped).toBe(true)` |
| 含自定义块 | `expect(descriptor.customBlocks).toHaveLength(n)` |

## 覆盖率

运行：
```bash
npx jest --coverage
```
报告会输出到 `coverage/` 目录。