import { SFCDescriptor } from '@vue/compiler-sfc'

import { handleScript, ScriptResult } from './tag-script'
import { handleStyle, StyleResult } from './tag-style'
import { handleTemplate, TemplateResult } from './tag-template'

export interface SFCParts {
  script: ScriptResult | null
  styles: StyleResult[]
  template: TemplateResult | null
}

/**
 * 将 SFCDescriptor 拆分为三大块独立数据
 * @param descriptor - 由 @vue/compiler-sfc 解析得到的结果
 * @returns {SFCParts}  script / styles / template 的纯数据对象
 */
export function handleSFC(descriptor: SFCDescriptor): SFCParts {
  return {
    script: handleScript(descriptor),
    styles: handleStyle(descriptor),
    template: handleTemplate(descriptor),
  }
}
