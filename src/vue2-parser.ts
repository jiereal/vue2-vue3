import { parse, SFCDescriptor } from '@vue/compiler-sfc'
import { readFileSync } from 'fs'

import { handleSFC, type SFCParts } from './sfc'

/**
 * 解析 Vue@2 单文件组件
 * @param filePath - 文件绝对路径
 * @returns {SFCDescriptor} Vue2 SFC 描述对象
 */
export function parseVue2(filePath: string): SFCParts {
  const source = readFileSync(filePath, 'utf-8')
  // 2.x parse 直接返回 descriptor
  const descriptor = parse({ source, filename: filePath })
  return handleSFC(descriptor)
}
