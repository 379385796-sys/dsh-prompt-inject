/* dsh-prompt-inject — browser half.
 *
 * Bundled in the shell module-table format: window.__ModuleLoader__.load()
 * with a factory receiving the module `require`. The kernel adopts the
 * exported `apply`/`inject` as a Cordis client plugin.
 *
 * Maintenance adaptation: a direct settings.section page with template
 * management, scope controls and a configuration-based expected preview.
 * Original author H1a3x; MIT and maintenance provenance retained in the repo.
 */
window.__ModuleLoader__.load({
  id: 'dsh-prompt-inject',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    var React = require('react')
    var h = React.createElement

    var NS = 'dsh-prompt-inject'
    var ENTRY = 'prompt-inject'
    var INHERIT = '__inherit__'
    var CST_NS = 'dsh-prompt-inject-cst'
    // The host CstRemoteService exposes cst/extract, cst/validate and cst/status
    // through the supported Typert Gateway. The client must mount the matching
    // generated contribution before ctx.remote.cst exists; DSH only mounts
    // contributions bundled into its built-in remote aggregate automatically.
    var CST_REMOTE = {
      package: 'dsh-prompt-inject',
      descriptors: [
        {
          id: 'dsh-prompt-inject#cst/extract',
          service: 'cstService',
          namespace: 'cst',
          method: 'extract',
          description: 'Extract a native CST template from a source Session effective surface.',
          invocation: { kind: 'direct' },
          parameters: [
            { name: 'sessionId', wire: 'sessionId', source: 'json', codec: { mode: 'strict', typeSymbol: 'dsh-prompt-inject#CstSessionId', create: function () { return {} } } },
            { name: 'displayTitle', wire: 'displayTitle', source: 'json', codec: { mode: 'strict', typeSymbol: 'dsh-prompt-inject#CstDisplayTitle', create: function () { return {} } } },
          ],
          result: { mode: 'strict', typeSymbol: 'dsh-prompt-inject#CstExtractionResult', create: function () { return {} } },
        },
        {
          id: 'dsh-prompt-inject#cst/validate',
          service: 'cstService',
          namespace: 'cst',
          method: 'validate',
          description: 'Validate a CST template against the host fail-closed rules.',
          invocation: { kind: 'direct' },
          parameters: [
            { name: 'template', wire: 'template', source: 'json', codec: { mode: 'strict', typeSymbol: 'dsh-prompt-inject#CstTemplate', create: function () { return {} } } },
          ],
          result: { mode: 'strict', typeSymbol: 'dsh-prompt-inject#CstValidationResult', create: function () { return {} } },
        },
        {
          id: 'dsh-prompt-inject#cst/status',
          service: 'cstService',
          namespace: 'cst',
          method: 'status',
          description: 'Read CST host version and automatic restore diagnostics.',
          invocation: { kind: 'direct' },
          parameters: [],
          result: { mode: 'strict', typeSymbol: 'dsh-prompt-inject#CstStatus', create: function () { return {} } },
        },
      ],
    }

    var zh = {
      title: 'DSH Context Studio',
      description: '管理提示词模板，并从成熟会话中提取、恢复和持续保存 CST 状态。',
      tabPrompt: 'Prompt Inject',
      tabCst: 'CST',
      tabsLabel: 'Context Studio 功能页',
      overview: '当前配置概览',
      management: '模板管理',
      scope: "默认模板",
      presetSection: "Agent 模式与提示词",
      builtInGroup: '内置预设',
      customGroup: '扩展预设',
      unavailableGroup: '已保存的其他选择',
      previewDetails: '预览与诊断',
      scopeIntro: '工作区设置优先于全局默认。',
      privacyShort: '模板会发送给模型，请勿存放凭据；切换设置不撤回历史或在途请求。',
      presetIntro: '勾选的预设不注入模板，优先于全局和工作区设置。默认关闭。',
      presetExclusion: '按 Agent Preset 自动不注入',
      presetIds: '选择排除的预设',
      savePresetIds: '保存预设选择',
      presetCount: '宿主当前预设数量：',
      presetLoading: '正在读取宿主预设…',
      presetUnavailable: '无法读取宿主预设，请点击刷新重试；已保存的选择不会被清除。',
      presetMissing: '当前不可用，已保留配置',
      presetHint: "指定模板或“不注入”优先于工作区和默认模板。“默认”继承工作区 → 默认模板。无法读取当前模式时，有显式映射则停止组装；无显式映射时保留默认逻辑。",
      globalLabel: "默认模板",
      expected: '预计注入预览',
      previewTarget: '预览对象',
      previewPreset: '预览 Agent Preset',
      previewDefault: '仅预览默认继承链',
      previewPresetUnavailable: '预览预设不可用，请刷新或重新选择。',
      previewOnly: '预览选择只用于本页，不保存配置，也不向模型发送请求。',
      sourceLabel: '命中来源',
      sourcePreset: 'Agent Preset 显式选择',
      sourceWorkspace: '工作区覆盖',
      sourceGlobal: '全局默认',
      globalTarget: '全局默认（不指定工作区）',
      targetHint: '从列表选择工作区；此处不会自动识别当前聊天的工作区。',
      modeLabel: '工作区覆盖模式',
      modeTemplate: '指定模板（替换全局）',
      resolvedLabel: '预计解析结果',
      statusResolved: '已解析（预计）',
      statusNone: '未选择模板',
      statusDisabled: '此工作区不注入',
      statusDisabledPreset: '此 Agent Preset 不注入',
      statusMissing: '模板不存在',
      statusAmbiguous: '模板名称重复，停止注入',
      emptyText: '模板正文为空，不追加文本。',
      unavailableTarget: '预览工作区已不在列表中，请重新选择。',
      unavailable: '配置暂不可用，可刷新重试；编辑草稿会保留。',
      expectedHint: "根据所选工作区与 Agent Preset 预计注入，不代表当前聊天或最终请求；完整 Persona 仍可阻止注入。",
      globalNone: '不注入',
      globalHint: "未指定模板的模式继承默认；工作区可在高级设置中覆盖。",
      workspaceSection: '按工作区覆盖',
      workspaceInherit: '跟随全局',
      workspaceNone: '不注入',
      workspaceHint: '可跟随全局、指定模板或不注入。',
      addTemplate: '添加模板',
      edit: '编辑',
      delete: '删除',
      preview: '预览',
      close: '关闭',
      cancel: '取消',
      save: '保存',
      saving: '保存中…',
      refresh: '刷新',
      nameLabel: '模板名称',
      textLabel: '提示词正文',
      namePlaceholder: '例如：通用助手',
      textPlaceholder: '粘贴要注入系统提示词的文本…',
      empty: '暂无模板，点击下方「添加模板」创建第一套。',
      nameRequired: '名称不能为空',
      noWorkspaces: '暂无工作区',
      effectiveHint: '修改在下一个模型请求组装时生效；已接受的在途请求、既有历史与压缩前缀不会被撤回。',
      personaHint: 'Complete Persona（完整人格）会使宿主仅保留人格段，本模板不进入最终系统提示；本页不验证实际请求，也不绕过宿主规则。',
      privacyHint: '模板以明文保存在 Profile 配置里，并随系统提示进入模型请求与会话历史，fork 与备份也可能包含。请勿在此存放凭据。',
      modeIntro: "每行选择后自动保存。“默认”先使用工作区设置，再使用默认模板。",
      inheritDefault: "跟随默认",
      statusInvalid: "配置无效，停止注入",
      autoSave: "模板分配自动保存；预览选择仅用于本页。",
      saved: "已保存",
      retainedMappings: "暂不可用但已保留的模式配置：",
    }

    var en = {
      title: 'DSH Context Studio',
      description: 'Manage prompt templates and extract, restore, and preserve CST state from mature sessions.',
      tabPrompt: 'Prompt Inject',
      tabCst: 'CST',
      tabsLabel: 'Context Studio pages',
      overview: 'Current configuration',
      management: 'Templates',
      scope: "Default template",
      presetSection: "Agent modes and prompts",
      builtInGroup: 'Built-in presets',
      customGroup: 'Extension presets',
      unavailableGroup: 'Other saved selections',
      previewDetails: 'Preview and diagnostics',
      scopeIntro: 'Workspace settings override the global default.',
      privacyShort: 'Templates are sent to the model. Do not store credentials; changes do not retract history or in-flight requests.',
      presetIntro: 'Checked presets skip injection before global and workspace settings. Off by default.',
      presetExclusion: 'Skip injection by Agent Preset',
      presetIds: 'Select presets to exclude',
      savePresetIds: 'Save preset selection',
      presetCount: 'Current host presets: ',
      presetLoading: 'Loading host presets…',
      presetUnavailable: 'Host presets unavailable. Refresh to retry; saved selections are retained.',
      presetMissing: 'Unavailable; saved selection retained',
      presetHint: "An explicit template or No injection overrides workspace/default selection. Default inherits workspace → default template. If current identity is unavailable and overrides exist, assembly stops; all-default configurations retain prior behavior.",
      globalLabel: "Default template",
      expected: 'Expected injection preview',
      previewTarget: 'Preview target',
      previewPreset: 'Preview Agent Preset',
      previewDefault: 'Preview inherited defaults only',
      previewPresetUnavailable: 'The preview preset is unavailable. Refresh or select another target.',
      previewOnly: 'Preview choices are local to this page. They do not save configuration or send model requests.',
      sourceLabel: 'Selection source',
      sourcePreset: 'Explicit Agent Preset choice',
      sourceWorkspace: 'Workspace override',
      sourceGlobal: 'Global default',
      globalTarget: 'Global default (no workspace)',
      targetHint: 'Select a workspace from the list; this page does not detect the current chat workspace.',
      modeLabel: 'Workspace override mode',
      modeTemplate: 'Specific template (replaces global)',
      resolvedLabel: 'Expected selection',
      statusResolved: 'Resolved (expected)',
      statusNone: 'No template selected',
      statusDisabled: 'Injection disabled for this workspace',
      statusDisabledPreset: 'Injection disabled by this Agent Preset',
      statusMissing: 'Template not found',
      statusAmbiguous: 'Duplicate template name; injection stopped',
      emptyText: 'The template text is empty; no text is appended.',
      unavailableTarget: 'The preview workspace is no longer listed. Select another target.',
      unavailable: 'Settings unavailable. Refresh to retry; your draft is retained.',
      expectedHint: "Expected injection for the selected workspace and Agent Preset, not the current chat or final request. Complete Persona may still suppress it.",
      globalNone: 'No injection',
      globalHint: "Unassigned modes inherit this default; advanced workspace settings may override it.",
      workspaceSection: 'Per-workspace overrides',
      workspaceInherit: 'Inherit global',
      workspaceNone: 'No injection',
      workspaceHint: 'Inherit the global choice, use a template, or skip injection.',
      addTemplate: 'Add template',
      edit: 'Edit',
      delete: 'Delete',
      preview: 'Preview',
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving…',
      refresh: 'Refresh',
      nameLabel: 'Template name',
      textLabel: 'Prompt text',
      namePlaceholder: 'e.g. General assistant',
      textPlaceholder: 'Paste the text to inject…',
      empty: 'No templates yet. Click "Add template" below.',
      nameRequired: 'Name cannot be empty',
      noWorkspaces: 'No workspaces',
      effectiveHint: 'Changes apply when the next model request is assembled. Already-accepted requests, existing history and compaction prefixes are not retracted.',
      personaHint: 'With Complete Persona, the host keeps only the persona section and excludes this template. This page does not verify requests or bypass host rules.',
      privacyHint: 'Templates are stored as plaintext in the Profile config and travel with the system prompt into model requests and session history; forks and backups may also contain them. Do not store credentials here.',
      modeIntro: "Each selection saves automatically. Default inherits workspace settings, then the default template.",
      inheritDefault: "Follow default",
      statusInvalid: "Invalid configuration; no injection",
      autoSave: "Template assignments save automatically; preview choices stay on this page.",
      saved: "Saved",
      retainedMappings: "Unavailable modes with retained settings: ",
    }

    var cstZh = {
      cstTitle: 'CST 会话状态迁移',
      cstDescription: '从原生有效消息结构提取 CST 模板，并在新会话初始化时恢复。',
      inheritDefault: '跟随默认',
      globalNone: '不恢复',
      cstExtractMenu: '提取 CST',
      cstExtracting: '正在提取 CST…',
      cstExtracted: '已保存 CST 模板：',
      cstExtractFailed: '提取 CST 失败：',
      cstExtractEmpty: '当前会话没有可提取的原生消息',
      cstManagement: 'CST 模板管理',
      cstEmpty: '暂无 CST 模板。可在会话标签右键菜单中点击「提取 CST」，或导入模板。',
      cstImport: '导入模板',
      cstExport: '导出',
      cstExportAll: '导出全部',
      cstDefault: '默认恢复模板',
      cstDefaultHint: '默认不恢复。仅当对应 Agent Preset 选择「跟随默认」时生效。',
      cstPresetSection: 'Agent Preset 绑定',
      cstPresetHint: '跟随默认、不恢复或指定 CST 模板；指定模板优先于默认。',
      cstStatusMissing: '模板不存在',
    cstPresetLoading: '正在读取宿主预设…',
    cstPresetUnavailable: '无法读取宿主预设，请点击刷新重试；已保存的选择不会被清除。',
    cstRefresh: '刷新预设',
      cstName: '模板名称',
      cstPreview: '预览结构',
      cstRename: '重命名',
      cstDelete: '删除',
      cstSave: '保存',
      cstCancel: '取消',
      cstClose: '关闭',
      cstImportInvalid: '导入失败：模板格式或完整性校验不通过',
      cstPrivacy: 'CST 模板保存用户与助手的历史消息及推理文本，请按隐私要求管理与删除。',
      cstStorage: '模板独立保存在 Profile 配置中，不依赖源会话常驻；恢复只执行一次，之后由目标会话自然演化。',
      cstNoTemplates: '暂无模板',
      cstMessages: '条原生消息',
      cstOmitted: '已排除',
      cstRenameRequired: '名称不能为空',
      cstDuplicate: '模板名称已存在',
      unavailable: '配置暂不可用，可刷新重试；编辑草稿会保留。',
      cstImportTooLarge: '导入失败：文件过大（上限 12 MB）',
      cstPreviewTruncated: '预览已截断，仅显示部分结构。',
    }

    var cstEn = {
      cstTitle: 'CST Session State Transfer',
      cstDescription: 'Extract CST templates from native effective messages and restore them once at new Session initialization.',
      inheritDefault: 'Follow default',
      globalNone: 'Do not restore',
      cstExtractMenu: 'Extract CST',
      cstExtracting: 'Extracting CST…',
      cstExtracted: 'Saved CST template: ',
      cstExtractFailed: 'CST extraction failed: ',
      cstExtractEmpty: 'No eligible native messages in this Session',
      cstManagement: 'CST templates',
      cstEmpty: 'No CST templates yet. Use "Extract CST" in a Session tab context menu, or import a template.',
      cstImport: 'Import template',
      cstExport: 'Export',
      cstExportAll: 'Export all',
      cstDefault: 'Default restore template',
      cstDefaultHint: 'No restore by default. Applies when the Agent Preset follows default.',
      cstPresetSection: 'Agent Preset binding',
      cstPresetHint: 'Follow default, do not restore, or choose a CST template. Explicit choices override the default.',
      cstStatusMissing: 'Template not found',
    cstPresetLoading: 'Loading host presets…',
    cstPresetUnavailable: 'Host presets unavailable. Refresh to retry; saved selections are retained.',
    cstRefresh: 'Refresh presets',
      cstName: 'Template name',
      cstPreview: 'Preview structure',
      cstRename: 'Rename',
      cstDelete: 'Delete',
      cstSave: 'Save',
      cstCancel: 'Cancel',
      cstClose: 'Close',
      cstImportInvalid: 'Import rejected: invalid format or integrity digest',
      cstPrivacy: 'CST templates store historical user/assistant messages and reasoning text. Manage and delete them according to your privacy requirements.',
      cstStorage: 'Templates are stored independently in the Profile configuration and do not require the source Session to remain. Restore happens once; the target Session then evolves naturally.',
      cstNoTemplates: 'No templates',
      cstMessages: 'native messages',
      cstOmitted: 'omitted',
      cstRenameRequired: 'Name cannot be empty',
      cstDuplicate: 'Template name already exists',
      unavailable: 'Settings unavailable. Refresh to retry; your draft is retained.',
      cstImportTooLarge: 'Import rejected: file too large (12 MB limit)',
      cstPreviewTruncated: 'Preview truncated to the first portion of the structure.',
    }

    var builtInNameKeys = { standard: 'presetStandardName', ptc: 'presetPtcName', minimal: 'presetMinimalName', cordis: 'presetCordisName' }
    function presetDisplay(row, presetT) {
      var builtIn = row.name === undefined && Object.hasOwn(builtInNameKeys, row.id)
      var name = row.name || row.id
      if (builtIn && presetT) {
        var translated = presetT(builtInNameKeys[row.id])
        if (translated && translated !== builtInNameKeys[row.id]) name = translated
      }
      return { name: name, builtIn: builtIn }
    }

    var fallbackT = function (key) { return zh[key] !== undefined ? zh[key] : key }

    function prefersReducedMotion() {
      try {
        return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      } catch (_) {
        return false
      }
    }

    function motionDelay() {
      return typeof setTimeout === 'function' && !prefersReducedMotion() ? 160 : 0
    }

    function withTimeout(promise, ms, message) {
      if (typeof setTimeout !== 'function' || typeof clearTimeout !== 'function') return Promise.resolve(promise)
      return new Promise(function (resolve, reject) {
        var settled = false
        var timer = setTimeout(function () {
          if (settled) return
          settled = true
          reject(new Error(message || 'Request timed out'))
        }, ms)
        Promise.resolve(promise).then(function (value) {
          if (settled) return
          settled = true
          clearTimeout(timer)
          resolve(value)
        }, function (error) {
          if (settled) return
          settled = true
          clearTimeout(timer)
          reject(error)
        })
      })
    }

    // Original Context Studio star language: a four-point concave star with
    // currentColor geometry. CST adds a smaller trailing star for transfer.
    function ContextStudioIcon(props) {
      var size = props && Number.isFinite(props.size) ? props.size : 16
      return h('svg', {
        className: 'cs-star', width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
        'aria-hidden': 'true', focusable: 'false', 'data-star': 'context-studio',
      }, h('path', {
        d: 'M8 1.1C8.55 4.5 11.5 7.45 14.9 8C11.5 8.55 8.55 11.5 8 14.9C7.45 11.5 4.5 8.55 1.1 8C4.5 7.45 7.45 4.5 8 1.1Z',
        fill: 'currentColor',
      }))
    }

    function CstIcon(props) {
      var size = props && Number.isFinite(props.size) ? props.size : 16
      return h('svg', {
        className: 'cs-star', width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
        'aria-hidden': 'true', focusable: 'false', 'data-star': 'cst',
      },
      h('path', {
        d: 'M5.8 1.2C6.22 3.9 7.9 5.58 10.6 6C7.9 6.42 6.22 8.1 5.8 10.8C5.38 8.1 3.7 6.42 1 6C3.7 5.58 5.38 3.9 5.8 1.2Z',
        fill: 'currentColor',
      }),
      h('path', {
        d: 'M11.8 9.2C12.03 10.62 12.78 11.37 14.2 11.6C12.78 11.83 12.03 12.58 11.8 14C11.57 12.58 10.82 11.83 9.4 11.6C10.82 11.37 11.57 10.62 11.8 9.2Z',
        fill: 'currentColor',
      }))
    }

    var css = [
      // Keep the existing controls and native design tokens, without card chrome.
      '.pt-page{width:100%;max-width:760px;box-sizing:border-box;color:var(--dsw-alias-label-primary);display:flex;flex-direction:column;gap:12px;min-width:0}',
      '.pt-title{margin:0;font-size:18px;font-weight:600;line-height:1.4}',
      '.pt-section{display:flex;flex-direction:column;gap:12px;min-width:0;margin-top:4px;padding-top:16px;border-top:1px solid var(--dsw-alias-border-l2)}',
      '.pt-sectionTitle{margin:0;font-size:15px;font-weight:600}',
      '.pt-desc{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:1.5}',
      '.pt-sectionIntro{margin:0;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1.5}',
      '.pt-page{container-type:inline-size}',
      '.pt-modeTable{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;overflow:hidden}',
      '.pt-modeRow{display:grid;grid-template-columns:minmax(0,1fr) minmax(170px,42%);align-items:center;gap:12px;padding:6px 12px}',
      '.pt-modeRow+.pt-modeRow{border-top:1px solid var(--dsw-alias-border-l2)}',
      '.pt-modeChoice{display:flex;flex-direction:column;gap:4px;min-width:0}',
      '.pt-modeChoice>.pt-select{width:100%}',
      '.pt-modeWarning{color:var(--dsw-alias-state-error-primary);font-size:12px}',
      '@container (max-width:420px){.pt-modeRow{grid-template-columns:minmax(0,1fr);gap:8px}}',
      '.pt-presetGroup{border:0;padding:0;margin:0;min-width:0;display:flex;flex-direction:column;gap:8px}',
      '.pt-presetGroup>legend{padding:0;margin-bottom:8px;font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary)}',
      '.pt-presetGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
      '.pt-presetCard{display:flex;align-items:center;gap:10px;padding:10px 12px;min-width:0;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;cursor:pointer;background:var(--dsw-alias-bg-layer-3)}',
      '.pt-presetCard:has(input:checked){border-color:var(--dsw-alias-brand-primary)}',
      '.pt-presetCard:has(input:focus-visible){outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.pt-presetCard input,.pt-toggle input{accent-color:var(--dsw-alias-brand-primary);flex:none;margin:0}',
      '.pt-presetCopy{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.pt-presetName{font-size:13px;font-weight:500;line-height:1.45;overflow-wrap:anywhere}',
      '.pt-presetId{font-size:11px;line-height:1.4;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}',
      '.pt-toggle{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;line-height:1.5}',
      '.pt-details{border-top:1px solid var(--dsw-alias-border-l2);margin-top:4px;padding-top:16px}',
      '.pt-details>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:13px;font-weight:500}',
      '.pt-detailsBody{display:flex;flex-direction:column;gap:12px;margin-top:12px;min-width:0}',
      '@container (max-width:420px){.pt-presetGrid{grid-template-columns:minmax(0,1fr)}}',
      // inner: fields + inputs
      '.pt-field{flex-direction:column;gap:6px;display:flex}',
      '.pt-form{display:flex;flex-direction:column;gap:12px}',
      '.pt-label{margin:0;min-width:0;color:var(--dsw-alias-label-primary);flex:1;font-size:13px;font-weight:500;line-height:1.5}',
      '.pt-targetField{display:flex;flex-direction:column;gap:6px;flex:none;margin-top:6px}',
      '.pt-targetField>.pt-select{width:100%}',
      '.pt-hint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:1.5}',
      '.pt-input,.pt-select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);height:34px;font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font-size:13px;line-height:1.5;box-sizing:border-box}',
      '.pt-input{width:100%}',
      '.pt-select{min-width:0;max-width:100%;padding-right:28px;cursor:pointer}',
      '.pt-input:focus-visible,.pt-select:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none}',
      '.pt-input:disabled,.pt-select:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}',
      '.pt-textarea{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:8px 12px;font-size:13px;line-height:1.5;min-height:120px;resize:vertical;box-sizing:border-box;width:100%;white-space:pre-wrap}',
      '.pt-textarea:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none}',
      // list + workspace rows
      '.pt-list{display:flex;flex-direction:column;gap:6px}',
      '.pt-item{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-3)}',
      '.pt-itemName{font-weight:500;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary);font-size:13px}',
      '.pt-wsTitle{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500}',
      '.pt-wsPath{color:var(--dsw-alias-label-tertiary);font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      // preview area
      '.pt-preview{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:8px;padding:8px 12px;max-height:220px;overflow:auto}',
      '.pt-previewHead{display:flex;align-items:center;gap:8px;margin-bottom:6px}',
      '.pt-previewTitle{font-weight:600;color:var(--dsw-alias-label-primary);font-size:13px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.pt-previewBody{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5}',
      // buttons
      '.pt-actions{display:flex;justify-content:flex-end;align-items:center;gap:8px}',
      '.pt-actions.left{justify-content:flex-start}',
      '.pt-btn,.pt-btnPrimary{appearance:none;font:inherit;cursor:pointer;border:1px solid #0000;border-radius:8px;padding:5px 14px;font-size:13px;line-height:1.5}',
      '.pt-btn{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);background:0 0}',
      '.pt-btn:hover{color:var(--dsw-alias-label-primary)}',
      '.pt-btnPrimary{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-3)}',
      '.pt-btnSm{appearance:none;font:inherit;cursor:pointer;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);background:0 0;border-radius:6px;padding:2px 8px;font-size:12px;line-height:1.5;flex:none}',
      '.pt-btnSm:hover{color:var(--dsw-alias-label-primary)}',
      '.pt-btnSm.danger:hover{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}',
      '.pt-btnSm.primary{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}',
      '.pt-btn:disabled,.pt-btnPrimary:disabled,.pt-btnSm:disabled{opacity:.5;cursor:not-allowed}',
      // misc
      '.pt-error{color:var(--dsw-alias-state-error-primary);margin:0;font-size:12px;line-height:1.5}',
      '.pt-empty{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:1.5;text-align:center;padding:8px 0}',
      '.pt-divider{border-top:1px solid var(--dsw-alias-border-l2);margin:4px 0}',
      '.pt-page,.cst-page,.cs-root{--cs-ease:var(--ds-ease-in-out,cubic-bezier(0.4,0,0.2,1));--cs-normal:var(--ds-transition-duration,0.2s);--cs-fast:var(--ds-transition-duration-fast,0.1s)}',
      '.pt-page button,.pt-page input,.pt-page select,.pt-page textarea,.cst-page button,.cst-page input,.cst-page select,.cst-page textarea,.cs-tab{transition:background-color var(--cs-normal) var(--cs-ease),border-color var(--cs-normal) var(--cs-ease),color var(--cs-normal) var(--cs-ease),box-shadow var(--cs-normal) var(--cs-ease),opacity var(--cs-fast) ease,transform 180ms var(--cs-ease)}',
      '.pt-page :is(input,select,textarea,button,summary):focus-visible,.cst-page :is(input,select,textarea,button):focus-visible,.cs-tab:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:3px}',
      '.pt-page button:hover:not(:disabled),.cst-page button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}',
      '.pt-page button:active:not(:disabled),.cst-page button:active:not(:disabled){background:var(--dsw-alias-interactive-bg-active);transform:translateY(.5px)}',
      '.pt-page .pt-btnPrimary{background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-label-primary));color:var(--dsw-alias-label-primary-foreground,var(--dsw-alias-bg-layer-3))}',
      '.pt-page .pt-btnPrimary:hover:not(:disabled),.cst-page .pt-btnPrimary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-label-primary))}',
      '.pt-modeRow:focus-within{background:var(--dsw-alias-interactive-bg-hover)}',
      '.pt-modeTable[aria-busy=true]{opacity:.75}',
      '.pt-saveStatus{min-height:22px;margin:0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-tertiary);animation:cs-status-in 180ms var(--cs-ease)}',
      '.pt-saveStatus.is-saved{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-label-secondary))}',
      '.pt-previewSource{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}',
      '.pt-preview,.pt-form,.cst-preview,.cst-rename{animation:pt-feedback-in 180ms var(--cs-ease)}',
      '.pt-details{interpolate-size:allow-keywords}',
      '.pt-details>summary{transition:color var(--cs-normal) var(--cs-ease)}',
      '.pt-details>summary:hover{color:var(--dsw-alias-label-primary)}',
      '.pt-details::details-content{block-size:0;overflow:hidden;opacity:0;content-visibility:hidden;transition:block-size var(--cs-normal) var(--cs-ease),opacity 140ms ease,content-visibility var(--cs-normal) allow-discrete}',
      '.pt-details[open]::details-content{block-size:auto;opacity:1;content-visibility:visible}',
      '.cs-root{width:100%;max-width:760px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;min-width:0;color:var(--dsw-alias-label-primary)}',
      '.cs-tabs{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:4px;border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-module-platform,var(--dsw-alias-bg-layer-2));isolation:isolate}',
      '.cs-tabIndicator{position:absolute;inset:4px auto 4px 4px;box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l3,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-layer-3);transition:transform 180ms var(--cs-ease);pointer-events:none;z-index:0}',
      '.cs-tab{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border:0;border-radius:var(--dsw-radius-md,12px);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:500;line-height:20px;cursor:pointer}',
      '.cs-tab[aria-selected=true]{color:var(--dsw-alias-label-primary)}',
      '.cs-tab:hover:not(:disabled){background:transparent;color:var(--dsw-alias-label-primary)}',
      '.cs-tabIcon{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex:none;color:currentColor}',
      '.cs-panel{min-width:0}',
      '.cs-panel[hidden]{display:none}',
      '.cs-panel.is-active{animation:cs-panel-in 200ms var(--cs-ease)}',
      '.cs-reveal,.cs-revealRow{display:grid;grid-template-rows:0fr;min-width:0;transition:grid-template-rows var(--cs-normal) var(--cs-ease),opacity 140ms ease,transform 180ms var(--cs-ease),visibility 0s linear var(--cs-normal),margin-bottom var(--cs-normal) var(--cs-ease)}',
      '.cs-reveal{opacity:0;visibility:hidden}',
      '.cs-reveal.is-open{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows var(--cs-normal) var(--cs-ease),opacity 160ms ease,transform 180ms var(--cs-ease),visibility 0s}',
      '.cs-revealInner{min-height:0;overflow:hidden;min-width:0}',
      '.cs-revealRow{grid-template-rows:1fr;visibility:visible;opacity:1;animation:cs-row-in 180ms var(--cs-ease)}',
      '.cs-revealRow>.pt-item{min-height:0;overflow:hidden}',
      '.cs-revealRow.is-leaving{grid-template-rows:0fr;opacity:0;transform:translateY(-4px);margin-bottom:-6px;pointer-events:none}',
      '.cs-star{display:block;flex:none;overflow:visible;transition:transform 180ms var(--cs-ease),opacity 140ms ease}',
      '.cs-tab[aria-selected=true] .cs-star,.cs-tab:hover .cs-star{transform:rotate(8deg)}',
      '.pt-error{animation:cs-status-in 180ms var(--cs-ease)}',
      '@keyframes pt-feedback-in{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:none}}',
      '@keyframes cs-panel-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
      '@keyframes cs-row-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}',
      '@keyframes cs-status-in{from{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:none}}',
      '@media(prefers-reduced-motion:reduce){.cs-root *,.cs-root *::before,.cs-root *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}.pt-details::details-content{transition:none!important}}',
    ].join('\n')

    // INJ-05: the stylesheet is installed from apply() under the plugin's own
    // lifecycle effect, never from module evaluation, so unloading removes
    // exactly what this instance added. The mount count lives on the node, so a
    // hot reload that mounts the next instance before disposing the previous
    // one keeps a single node and never drops the styles of a live panel.
    var CSS_TAG_ID = 'dsh-prompt-inject/panel.css'

    function installPanelStyles() {
      if (typeof document === 'undefined' || typeof document.head === 'undefined') return function () {}
      var node = document.querySelector('style[data-plugin-css=' + JSON.stringify(CSS_TAG_ID) + ']')
      if (node === null) {
        node = document.createElement('style')
        node.dataset.pluginCss = CSS_TAG_ID
        node.textContent = css
        document.head.appendChild(node)
      }
      node.dataset.ptMounts = String((parseInt(node.dataset.ptMounts, 10) || 0) + 1)
      return function () {
        var remaining = (parseInt(node.dataset.ptMounts, 10) || 0) - 1
        if (remaining > 0) { node.dataset.ptMounts = String(remaining); return }
        if (node.parentNode) node.parentNode.removeChild(node)
      }
    }

    // CST styles reuse the exact same design tokens as the existing Prompt Inject panel.
    var CST_CSS_TAG_ID = 'dsh-prompt-inject-cst/panel.css'
    var cstCss = [
      '.cst-page{width:100%;max-width:760px;box-sizing:border-box;color:var(--dsw-alias-label-primary);display:flex;flex-direction:column;gap:12px;min-width:0;container-type:inline-size}',
      '.cst-section{display:flex;flex-direction:column;gap:12px;min-width:0;margin-top:4px;padding-top:16px;border-top:1px solid var(--dsw-alias-border-l2)}',
      '.cst-page .pt-btnPrimary{background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-label-primary));color:var(--dsw-alias-label-primary-foreground,var(--dsw-alias-bg-layer-3))}',
      '@media(prefers-reduced-motion:reduce){.cst-page *{animation:none!important;transition:none!important}}',
    ].join('\n')

    function installCstStyles() {
      if (typeof document === 'undefined' || typeof document.head === 'undefined') return function () {}
      var node = document.querySelector('style[data-plugin-css=' + JSON.stringify(CST_CSS_TAG_ID) + ']')
      if (node === null) {
        node = document.createElement('style')
        node.dataset.pluginCss = CST_CSS_TAG_ID
        node.textContent = cstCss
        document.head.appendChild(node)
      }
      node.dataset.ptMounts = String((parseInt(node.dataset.ptMounts, 10) || 0) + 1)
      return function () {
        var remaining = (parseInt(node.dataset.ptMounts, 10) || 0) - 1
        if (remaining > 0) { node.dataset.ptMounts = String(remaining); return }
        if (node.parentNode) node.parentNode.removeChild(node)
      }
    }

    // The editor always fences writes with the revision of its source snapshot.
    // Conflicts refresh the official mirror and leave the user's draft open.
    // BEGIN GENERATED SELECTION
    // Shared by the Host and the generated browser resolver. No host/browser services.
    // Keep drive/UNC/POSIX roots distinct from absent workspace paths.
    function normalizeWorkspacePath(p) {
      if (typeof p !== 'string' || !p) return ''
      if (/^[a-z]:[\\/]+$/i.test(p)) return p.slice(0, 2) + '\\'
      return p.replace(/[\\/]+$/, '') || '/'
    }

    // Pure, repeatable migration. Only a revision-fenced Settings save persists it.
    // New entries take precedence over legacy fields; discovery never prunes keys.
    function effectivePresetSelections(config) {
      var version = config.presetSelectionVersion || 0
      if (version !== 0 && version !== 1) throw new Error('Unsupported preset selection version')
      var entries = Object.entries(config.presetSelections || {})
      if (version === 0 && config.excludeByPreset) {
        var owned = new Set(entries.map(function (entry) { return entry[0] }))
        ;(config.excludedPresetIds || ['roleplay', 'character-forge']).forEach(function (id) {
          if (!owned.has(id)) { entries.push([id, { mode: 'none' }]); owned.add(id) }
        })
      }
      return Object.fromEntries(entries)
    }

    function resolveSelection(config, cwd, presetId) {
      var selections = effectivePresetSelections(config)
      var choice = presetId && Object.hasOwn(selections, presetId) ? selections[presetId] : { mode: 'default' }
      if (!choice || !['default', 'none', 'template'].includes(choice.mode)) return { mode: 'template', source: 'preset', selected: '', status: 'invalid', text: '' }
      if (choice.mode === 'none') return { mode: 'none', source: 'preset', selected: '', status: 'disabled', text: '' }
      var key = normalizeWorkspacePath(cwd)
      var overridden = !!key && Object.hasOwn(config.workspaceOverrides, key)
      var selected = choice.mode === 'template' ? choice.template : overridden ? config.workspaceOverrides[key] : config.activeTemplate
      if (choice.mode === 'template' && (typeof selected !== 'string' || !selected)) return { mode: 'template', source: 'preset', selected: '', status: 'invalid', text: '' }
      var mode = overridden ? (selected ? 'template' : 'none') : 'inherit'
      if (choice.mode === 'template') mode = 'template'
      if (!selected) return { mode: mode, selected: '', status: overridden ? 'disabled' : 'none', text: '' }
      var matches = config.templates.filter(function (t) { return t.name === selected })
      if (matches.length !== 1) return { mode: mode, selected: selected, status: matches.length ? 'ambiguous' : 'missing', text: '' }
      return { mode: mode, selected: selected, status: 'resolved', text: matches[0].text }
    }
    // END GENERATED SELECTION
    function uniqueTemplateName(desired, existingNames) {
      var base = typeof desired === 'string' && desired.trim() ? desired.trim() : 'CST 模板'
      var used = new Set(existingNames || [])
      if (!used.has(base)) return base
      var n = 2
      while (used.has(base + ' (' + n + ')')) n++
      return base + ' (' + n + ')'
    }

    function createEditor(controller) {
      return async function (action, body, expectedRevision) {
        var snapshot = controller.getSnapshot()
        if (snapshot.status !== 'ready' || !snapshot.writable || !Number.isInteger(expectedRevision)) throw new Error('Settings unavailable; refresh and retry.')
        var migration = effectivePresetSelections(snapshot.value)
        var migrationOps = snapshot.value.presetSelectionVersion === 1 ? [] : [
          { op: 'set', path: ['presetSelections'], value: migration },
          { op: 'set', path: ['presetSelectionVersion'], value: 1 },
        ]
        if (action === 'preset') {
          if (typeof body.id !== 'string' || !body.id || !['default', 'none', 'template'].includes(body.mode)) throw new Error('Invalid preset selection')
          if (body.mode === 'template' && snapshot.value.templates.filter(function (t) { return t.name === body.template }).length !== 1) throw new Error('Template is missing or ambiguous')
          var choice = body.mode === 'template' ? { mode: 'template', template: body.template } : { mode: body.mode }
          Object.defineProperty(migration, body.id, { value: choice, enumerable: true, configurable: true, writable: true })
          var accepted = await controller.mutate([
            { op: 'set', path: ['presetSelections'], value: migration },
            { op: 'set', path: ['presetSelectionVersion'], value: 1 },
          ], expectedRevision)
          if (!accepted) throw new Error('Save rejected or configuration changed. Refresh, review your draft and retry.')
          return true
        }
        var cfg = snapshot.value
        var templates = cfg.templates.slice()
        var overrides = Object.assign({}, cfg.workspaceOverrides)
        var active = cfg.activeTemplate
        var name = body.name
        var exists = function (n) { return templates.some(function (t) { return t.name === n }) }
        if (action === 'add' || action === 'edit') {
          name = typeof name === 'string' ? name.trim() : ''
          if (!name || name === INHERIT) throw new Error('Invalid or reserved template name')
          if (typeof body.text !== 'string') throw new Error('Prompt text must be a string')
          if (action === 'add') {
            if (exists(name)) throw new Error('Duplicate template name')
            templates.push({ name: name, text: body.text })
          } else {
            if (!exists(name)) throw new Error('Template no longer exists')
            templates = templates.map(function (t) { return t.name === name ? { name: name, text: body.text } : t })
          }
        } else if (action === 'delete') {
          templates = templates.filter(function (t) { return t.name !== name })
          if (active === name) active = ''
          // A deleted explicit selection becomes disabled, avoiding accidental global injection.
          Object.keys(overrides).forEach(function (k) { if (overrides[k] === name) overrides[k] = '' })
        } else if (action === 'active') {
          if (name !== '' && !exists(name)) throw new Error('Unknown template')
          active = name
        } else if (action === 'workspace') {
          if (!body.path) throw new Error('Workspace path required')
          var key = normalizeWorkspacePath(body.path)
          if (name === INHERIT) delete overrides[key]
          else {
            if (name !== '' && !exists(name)) throw new Error('Unknown template')
            Object.defineProperty(overrides, key, { value: name, enumerable: true, configurable: true, writable: true })
          }
        } else throw new Error('Unknown operation')
        var accepted = await controller.mutate(migrationOps.concat([
          { op: 'set', path: ['templates'], value: templates },
          { op: 'set', path: ['activeTemplate'], value: active },
          { op: 'set', path: ['workspaceOverrides'], value: overrides },
        ]), expectedRevision)
        if (!accepted) throw new Error('Save rejected or configuration changed. Refresh, review your draft and retry.')
        return true
      }
    }

    // Shared option list for a selector: [inherit?] none + every template.
    function selectorOptions(t, templates, withInherit, selected) {
      var options = []
      if (withInherit) options.push(h('option', { key: 'inherit', value: INHERIT }, t('workspaceInherit')))
      options.push(h('option', { key: 'none', value: '' }, t('workspaceNone')))
      if (selected && selected !== INHERIT && !templates.some(function (tmpl) { return tmpl.name === selected })) {
        options.push(h('option', { key: 'missing', value: selected, disabled: true }, selected + ' · ' + t('statusMissing')))
      }
      for (var i = 0; i < templates.length; i++) {
        options.push(h('option', { key: templates[i].name, value: templates[i].name }, templates[i].name))
      }
      return options
    }

    function workspaceSelectValue(overrides, path) {
      if (overrides && Object.prototype.hasOwnProperty.call(overrides, path)) {
        return overrides[path] // '' = none, name = template
      }
      return INHERIT
    }

    function PromptTemplatesPage(props) {
      var t = (props && typeof props.t === 'function') ? props.t : fallbackT
      var useWorkspaces = props && props.useWorkspaces

      var controller = props.controller
      var snapshot = React.useSyncExternalStore(
        React.useCallback(function (listener) { return controller.subscribe(listener) }, [controller]),
        React.useCallback(function () { return controller.getSnapshot() }, [controller]),
      )
      var data = snapshot.status === 'ready' ? snapshot.value : null
      var ready = !!data && snapshot.writable
      var writeLock = React.useRef(false)
      var editor = React.useMemo(function () { return createEditor(controller) }, [controller])
      var errorState = React.useState('')
      var error = errorState[0]
      var setError = errorState[1]
      var editingState = React.useState(null)
      var editing = editingState[0]
      var setEditing = editingState[1]
      var busyState = React.useState(false)
      var busy = busyState[0]
      var setBusy = busyState[1]
      var previewState = React.useState(null)
      var previewName = previewState[0]
      var setPreviewName = previewState[1]
      var previewOpenState = React.useState(false)
      var previewOpen = previewOpenState[0]
      var setPreviewOpen = previewOpenState[1]
      var previewTimer = React.useRef(null)
      var formOpenState = React.useState(false)
      var formOpen = formOpenState[0]
      var setFormOpen = formOpenState[1]
      var formTimer = React.useRef(null)
      var removingState = React.useState(null)
      var removingName = removingState[0]
      var setRemovingName = removingState[1]
      var rosterState = React.useState({ status: 'loading', rows: [] })
      var roster = rosterState[0]
      var setRoster = rosterState[1]
      var rosterRequest = React.useRef(0)
      var reloadPresets = React.useCallback(async function () {
        var request = ++rosterRequest.current
        var connection = props.getConnectionVersion()
        setRoster(function (previous) { return { status: 'loading', rows: previous.rows } })
        try {
          var rows = await props.loadPresets()
          if (request === rosterRequest.current && connection === props.getConnectionVersion()) setRoster({ status: 'ready', rows: rows })
        } catch (_) {
          if (request === rosterRequest.current && connection === props.getConnectionVersion()) setRoster(function (previous) { return { status: 'error', rows: previous.rows } })
        }
      }, [props.loadPresets, props.getConnectionVersion])
      React.useEffect(function () {
        reloadPresets()
        return function () { rosterRequest.current++ }
      }, [reloadPresets, props.getConnectionVersion()])
      React.useEffect(function () { return props.subscribePresets ? props.subscribePresets(reloadPresets) : undefined }, [props.subscribePresets, reloadPresets])
      var targetState = React.useState('')
      var targetId = targetState[0]
      var setTargetId = targetState[1]
      var previewPresetState = React.useState('')
      var previewPresetId = previewPresetState[0]
      var setPreviewPresetId = previewPresetState[1]

      var load = function () {
        var connectionAtLoad = props.getConnectionVersion()
        reloadPresets()
        return props.reload().then(function () {
          if (connectionAtLoad !== props.getConnectionVersion()) throw new Error(t('unavailable'))
          var refreshed = controller.getSnapshot()
          if (refreshed.status !== 'ready' || !refreshed.writable) throw new Error(t('unavailable'))
          setEditing(function (draft) { return draft ? Object.assign({}, draft, { revision: refreshed.revision, connectionVersion: props.getConnectionVersion() }) : draft })
          setError('')
        }).catch(function (e) { setError(String(e.message || e)) })
      }
      var savedState = React.useState(false)
      var saved = savedState[0]
      var setSaved = savedState[1]
      var run = function (action, body, revision) {
        if (writeLock.current || !ready) return Promise.resolve(false)
        writeLock.current = true
        setBusy(true)
        setSaved(false)
        setError('')
        return editor(action, body, revision === undefined ? snapshot.revision : revision)
          .then(function (ok) { if (ok) setSaved(true); return ok })
          .catch(function (e) { setError(String(e.message || e)); return false })
          .finally(function () { writeLock.current = false; setBusy(false) })
      }
      var closeForm = function (immediate) {
        setFormOpen(false)
        if (formTimer.current && typeof clearTimeout === 'function') clearTimeout(formTimer.current)
        formTimer.current = null
        var delay = immediate ? 0 : motionDelay()
        if (delay === 0) setEditing(null)
        else if (typeof setTimeout === 'function') formTimer.current = setTimeout(function () { setEditing(null) }, delay)
      }
      var startAdd = function () {
        if (formTimer.current && typeof clearTimeout === 'function') clearTimeout(formTimer.current)
        setEditing({ name: '', text: '', isNew: true, revision: snapshot.revision, connectionVersion: props.getConnectionVersion() })
        setFormOpen(true)
      }
      var startEdit = function (tmpl) {
        if (formTimer.current && typeof clearTimeout === 'function') clearTimeout(formTimer.current)
        setEditing({ name: tmpl.name, text: tmpl.text, isNew: false, revision: snapshot.revision, connectionVersion: props.getConnectionVersion() })
        setFormOpen(true)
      }
      var cancelEdit = function () { closeForm(false) }
      var openPreview = function (name) {
        if (previewTimer.current && typeof clearTimeout === 'function') clearTimeout(previewTimer.current)
        setPreviewName(name)
        setPreviewOpen(true)
      }
      var closePreview = function (immediate) {
        setPreviewOpen(false)
        if (previewTimer.current && typeof clearTimeout === 'function') clearTimeout(previewTimer.current)
        previewTimer.current = null
        var delay = immediate ? 0 : motionDelay()
        if (delay === 0) setPreviewName(null)
        else if (typeof setTimeout === 'function') previewTimer.current = setTimeout(function () { setPreviewName(null) }, delay)
      }
      var togglePreview = function (name) {
        if (previewName === name && previewOpen) closePreview(false)
        else openPreview(name)
      }
      var saveDraft = function () {
        if (!editing) return
        if (editing.connectionVersion !== props.getConnectionVersion()) { setError('Host reconnected. Refresh and review the draft before saving.'); return }
        var name = (editing.name || '').trim()
        if (!name) { setError(t('nameRequired')); return }
        return run(editing.isNew ? 'add' : 'edit', { name: name, text: editing.text }, editing.revision)
          .then(function (ok) { if (ok) closeForm(false) })
      }
      var removeTemplate = function (name) {
        if (removingName) return Promise.resolve(false)
        setRemovingName(name)
        var delay = motionDelay()
        var wait = delay > 0 && typeof setTimeout === 'function'
          ? new Promise(function (resolve) { setTimeout(resolve, delay) })
          : Promise.resolve()
        return wait.then(function () { return run('delete', { name: name }) })
          .then(function (ok) { if (ok && previewName === name) closePreview(true); return ok })
          .finally(function () { setRemovingName(null) })
      }
      var setGlobalActive = function (name) { return run('active', { name: name }) }
      var setWorkspaceOverride = function (path, value) { return run('workspace', { path: path, name: value }) }

      var templates = (data && data.templates) || []
      var activeName = data ? data.activeTemplate : ''
      var overrides = (data && data.workspaceOverrides) || {}
      var workspaces = useWorkspaces ? useWorkspaces(function (s) { return (s && s.items) || [] }) : []
      var target = workspaces.find(function (ws) { return ws.workspaceId === targetId })
      var targetValid = targetId === '' || !!target
      var presetTargetValid = previewPresetId === '' || (roster.status === 'ready' && roster.rows.some(function (row) { return row.id === previewPresetId }))
      var inheritedResult = data && targetValid ? resolveSelection(data, target ? target.path : '') : null
      var expected = data && targetValid && presetTargetValid ? resolveSelection(data, target ? target.path : '', previewPresetId || undefined) : null
      var globalResult = data ? resolveSelection(data, '') : null
      var selections = data ? effectivePresetSelections(data) : {}
      var previewChoice = previewPresetId && Object.hasOwn(selections, previewPresetId) ? selections[previewPresetId] : { mode: 'default' }
      var previewSource = previewPresetId && (!previewChoice || previewChoice.mode !== 'default') ? 'sourcePreset' : target && Object.hasOwn(overrides, normalizeWorkspacePath(target.path)) ? 'sourceWorkspace' : 'sourceGlobal'
      var statusText = function (result) {
        return t({ resolved: 'statusResolved', none: 'statusNone', disabled: result.source === 'preset' ? 'statusDisabledPreset' : 'statusDisabled', missing: 'statusMissing', ambiguous: 'statusAmbiguous', invalid: 'statusInvalid' }[result.status])
      }
      var resultText = function (result) {
        return (result.selected ? result.selected + ' · ' : '') + statusText(result)
      }
      var modeText = inheritedResult ? t({ inherit: 'workspaceInherit', none: 'workspaceNone', template: 'modeTemplate' }[inheritedResult.mode]) : ''

      // template rows (preview / edit / delete)
      var rows = templates.map(function (tmpl) {
        var isPreviewing = tmpl.name === previewName
        return h('div', { key: tmpl.name, className: 'cs-revealRow' + (removingName === tmpl.name ? ' is-leaving' : '') },
          h('div', { className: 'pt-item' },
            h('span', { className: 'pt-itemName' }, tmpl.name),
            h('button', { className: 'pt-btnSm' + (isPreviewing && previewOpen ? ' primary' : ''), disabled: busy || !ready || !!removingName, onClick: function () { togglePreview(tmpl.name) } }, t('preview')),
            h('button', { className: 'pt-btnSm', disabled: busy || !ready || !!removingName, onClick: function () { startEdit(tmpl) } }, t('edit')),
            h('button', { className: 'pt-btnSm danger', disabled: busy || !ready || !!removingName, onClick: function () { return removeTemplate(tmpl.name) } }, t('delete')),
          ),
        )
      })

      var form = null
      if (editing) {
        form = h('div', { className: 'cs-reveal' + (formOpen ? ' is-open' : ''), 'aria-hidden': !formOpen },
          h('div', { className: 'cs-revealInner' },
            h('div', { className: 'pt-form' },
              h('div', { className: 'pt-field' },
                h('label', { className: 'pt-label' }, t('nameLabel')),
                h('input', {
                  className: 'pt-input',
                  'aria-label': t('nameLabel'),
                  value: editing.name,
                  disabled: !editing.isNew || busy || !ready,
                  placeholder: t('namePlaceholder'),
                  onChange: function (e) { setEditing({ name: e.target.value, text: editing.text, isNew: editing.isNew, revision: editing.revision, connectionVersion: editing.connectionVersion }) },
                }),
              ),
              h('div', { className: 'pt-field' },
                h('label', { className: 'pt-label' }, t('textLabel')),
                h('textarea', {
                  className: 'pt-textarea',
                  'aria-label': t('textLabel'),
                  value: editing.text,
                  disabled: busy || !ready,
                  placeholder: t('textPlaceholder'),
                  onChange: function (e) { setEditing({ name: editing.name, text: e.target.value, isNew: editing.isNew, revision: editing.revision, connectionVersion: editing.connectionVersion }) },
                }),
              ),
              h('div', { className: 'pt-actions' },
                h('button', { className: 'pt-btn', onClick: cancelEdit, disabled: busy || !ready }, t('cancel')),
                h('button', { className: 'pt-btnPrimary', onClick: saveDraft, disabled: busy || !ready }, busy ? t('saving') : t('save')),
              ),
            ),
          ),
        )
      }

      // global selector
      var globalSelect = h('div', { className: 'pt-field' },
        h('select', {
          className: 'pt-select',
          value: activeName,
          disabled: busy || !ready,
          onChange: function (e) { setGlobalActive(e.target.value) },
          'aria-label': t('globalLabel'),
        }, selectorOptions(t, templates, false, activeName)),
        h('p', { className: 'pt-hint' }, t('globalHint')),
      )

      var inheritedLabel = t('inheritDefault') + ' · ' + (!targetValid ? t('unavailableTarget') : inheritedResult && inheritedResult.selected ? inheritedResult.selected + (inheritedResult.status === 'resolved' ? '' : ' · ' + statusText(inheritedResult)) : t('globalNone'))
      var presetSection = h(React.Fragment, null,
        h('p', { className: 'pt-sectionIntro' }, t('modeIntro')),
        h('p', { className: 'pt-hint', role: 'status' }, roster.status === 'ready' ? t('presetCount') + roster.rows.length : t(roster.status === 'loading' ? 'presetLoading' : 'presetUnavailable')),
        h('div', { className: 'pt-modeTable', 'aria-busy': roster.status === 'loading' }, roster.rows.map(function (row) {
          var copy = presetDisplay(row, props.presetT)
          var choice = Object.hasOwn(selections, row.id) ? selections[row.id] : { mode: 'default' }
          var valid = choice && ['default', 'none', 'template'].includes(choice.mode)
          var value = !valid ? 'invalid' : choice.mode === 'template' ? 'template:' + (choice.template || '') : choice.mode
          var resolved = data ? resolveSelection(data, target ? target.path : '', row.id) : null
          var unresolved = resolved && ['missing', 'ambiguous', 'invalid'].includes(resolved.status)
          var options = [h('option', { key: 'default', value: 'default' }, inheritedLabel), h('option', { key: 'none', value: 'none' }, t('globalNone'))]
          if (unresolved && value !== 'default') options.push(h('option', { key: 'unresolved', value: value, disabled: true }, (choice.template || '') + ' · ' + statusText(resolved)))
          templates.forEach(function (tmpl) { if (!(unresolved && value === 'template:' + tmpl.name)) options.push(h('option', { key: 'template:'+tmpl.name, value: 'template:'+tmpl.name }, tmpl.name)) })
          return h('div', { key: row.id, className: 'pt-modeRow', 'data-preset-id': row.id },
            h('div', { className: 'pt-presetCopy' }, h('span', { className: 'pt-presetName', title: copy.name }, copy.name), h('span', { className: 'pt-presetId' }, row.id)),
            h('div', { className: 'pt-modeChoice' },
              h('select', { className: 'pt-select', value: value, disabled: busy || !ready || roster.status !== 'ready', 'aria-label': copy.name + ' · ' + row.id, title: value === 'default' ? inheritedLabel : value === 'none' ? t('globalNone') : choice.template || t('statusInvalid'),
                onChange: function (e) {
                  var value = e.target.value
                  return run('preset', { id: row.id, mode: value.startsWith('template:') ? 'template' : value, template: value.startsWith('template:') ? value.slice(9) : undefined })
                } }, options),
              unresolved ? h('span', { className: 'pt-modeWarning' }, statusText(resolved)) : null))
        })))

      // per-workspace rows
      var wsRows = workspaces.map(function (ws) {
        var value = workspaceSelectValue(overrides, normalizeWorkspacePath(ws.path))
        return h('div', { key: ws.workspaceId, className: 'pt-item' },
          h('div', { className: 'pt-wsTitle' },
            h('div', null, ws.title || ws.path),
            h('div', { className: 'pt-wsPath' }, ws.path),
          ),
          h('select', {
            className: 'pt-select',
            value: value,
            disabled: busy || !ready,
            onChange: function (e) { setWorkspaceOverride(ws.path, e.target.value) },
            'aria-label': t('workspaceSection') + ': ' + (ws.title || ws.path),
          }, selectorOptions(t, templates, true, value)),
        )
      })

      var workspaceSection = h('div', { className: 'pt-field' },
        h('label', { className: 'pt-label' }, t('workspaceSection')),
        workspaces.length === 0
          ? h('p', { className: 'pt-empty' }, t('noWorkspaces'))
          : h('div', { className: 'pt-list' }, wsRows),
        h('p', { className: 'pt-hint' }, t('workspaceHint')),
      )

      // per-template preview area (toggled by the row's 预览 button)
      var previewArea = null
      if (previewName) {
        var previewTemplate = null
        for (var i = 0; i < templates.length; i++) {
          if (templates[i].name === previewName) { previewTemplate = templates[i]; break }
        }
        if (previewTemplate) {
          previewArea = h('div', { className: 'cs-reveal' + (previewOpen ? ' is-open' : ''), 'aria-hidden': !previewOpen },
            h('div', { className: 'cs-revealInner' },
              h('div', { className: 'pt-preview' },
                h('div', { className: 'pt-previewHead' },
                  h('span', { className: 'pt-previewTitle' }, previewTemplate.name),
                  h('button', { className: 'pt-btnSm', onClick: function () { closePreview(false) } }, t('close')),
                ),
                h('div', { className: 'pt-previewBody' }, previewTemplate.text),
              ),
            ),
          )
        }
      }

      var section = function (key, children) {
        return h('section', { className: 'pt-section', 'aria-label': t(key) },
          h('h3', { className: 'pt-sectionTitle' }, t(key)), children)
      }
      return h('section', { className: 'pt-page' },
        h('h2', { className: 'pt-title' }, t('title')),
        h('p', { className: 'pt-hint' }, t('description')),
        error ? h('p', { className: 'pt-error', role: 'status' }, error) : null,
        !data ? h('p', { className: 'pt-hint', role: 'status' }, t('unavailable')) : null,
        h('p', { className: 'pt-saveStatus' + (saved ? ' is-saved' : ''), role: 'status', 'aria-live': 'polite' }, busy ? t('saving') : saved ? t('saved') : t('autoSave')),
        h('div', { className: 'pt-actions left' },
          h('button', { className: 'pt-btn', onClick: load, disabled: busy }, t('refresh')),
        ),
        section('management', h(React.Fragment, null,
          templates.length === 0
            ? h('p', { className: 'pt-empty' }, t('empty'))
            : h('div', { className: 'pt-list' }, rows),
          previewArea,
          form,
          h('div', { className: 'pt-actions left' },
            h('button', { className: 'pt-btn', onClick: startAdd, disabled: busy || !ready }, t('addTemplate')),
          ),
        )),
        section('scope', globalSelect),
        section('presetSection', presetSection),
        h('details', { className: 'pt-details' },
          h('summary', null, t('previewDetails')),
          h('div', { className: 'pt-detailsBody' },
          workspaceSection,
          h('p', { className: 'pt-hint' }, t('retainedMappings') + Object.keys(selections).filter(function (id) { return !roster.rows.some(function (row) { return row.id === id }) }).length),
          h('div', { className: 'pt-field' }, h('div', { className: 'pt-field' },
          h('p', { className: 'pt-hint' }, t('globalLabel') + ': ' + (globalResult ? resultText(globalResult) : t('unavailable'))),
          h('label', { className: 'pt-label pt-targetField' }, t('previewTarget'),
            h('select', {
              className: 'pt-select', value: targetId,
              onChange: function (e) { setTargetId(e.target.value) },
            },
              h('option', { value: '' }, t('globalTarget')),
              !targetValid ? h('option', { value: targetId, disabled: true }, t('unavailableTarget')) : null,
              workspaces.map(function (ws) { return h('option', { key: ws.workspaceId, value: ws.workspaceId }, (ws.title || ws.path) + (ws.title ? ' · ' + ws.path : '')) }),
            ),
          ),
          h('p', { className: 'pt-hint' }, t('targetHint')),
          h('label', { className: 'pt-label pt-targetField' }, t('previewPreset'),
            h('select', { className: 'pt-select', value: previewPresetId, 'aria-label': t('previewPreset'), disabled: roster.status !== 'ready', onChange: function (e) { setPreviewPresetId(e.target.value) } },
              h('option', { value: '' }, t('previewDefault')),
              previewPresetId && !roster.rows.some(function (row) { return row.id === previewPresetId }) ? h('option', { value: previewPresetId, disabled: true }, previewPresetId + ' · ' + t('presetMissing')) : null,
              roster.rows.map(function (row) { return h('option', { key: row.id, value: row.id }, presetDisplay(row, props.presetT).name + ' · ' + row.id) }))),
          h('p', { className: 'pt-hint' }, t('previewOnly')),
          target ? h('p', { className: 'pt-hint' }, t('modeLabel') + ': ' + modeText) : null,
        )),

          h('div', { className: 'pt-field' },
          h('p', { className: 'pt-label' }, !targetValid ? t('unavailableTarget') : target ? (target.title ? target.title + ' · ' : '') + target.path : t('globalTarget')),
          h('p', { className: 'pt-hint' }, t('expectedHint')),
          h('p', { className: 'pt-label', role: 'status' }, t('resolvedLabel') + ': ' + (expected ? resultText(expected) : t(!targetValid ? 'unavailableTarget' : !presetTargetValid ? 'previewPresetUnavailable' : 'unavailable'))),
          expected ? h('p', { className: 'pt-previewSource' }, t('sourceLabel') + ': ' + t(previewSource)) : null,
          expected && expected.status === 'resolved'
            ? h('div', { className: 'pt-preview' }, h('div', { className: 'pt-previewBody' }, expected.text || t('emptyText')))
            : null,
          h('p', { className: 'pt-hint' }, t('effectiveHint')),
          h('p', { className: 'pt-hint' }, t('personaHint')),
          h('p', { className: 'pt-hint' }, t('presetHint')),
          h('p', { className: 'pt-hint' }, t('privacyHint')),
        ))),
        h('div', { className: 'pt-field' },
          h('p', { className: 'pt-hint' }, t('privacyShort')),
        ),
      )
    }

    function createCstEditor(controller, validator) {
      return async function (action, body, expectedRevision) {
        var snapshot = controller.getSnapshot()
        if (snapshot.status !== 'ready' || !snapshot.writable || !Number.isInteger(expectedRevision)) throw new Error('Settings unavailable; refresh and retry.')
        var cfg = snapshot.value
        var list = (cfg.cstTemplates || []).slice()
        var active = cfg.cstDefaultTemplate || ''
        var selections = Object.assign({}, cfg.cstPresetSelections || {})
        var exists = function (n) { return list.some(function (t) { return t.name === n }) }
        var name = body && body.name
        if (action === 'add' || action === 'addMany') {
          var incoming = action === 'addMany' ? (body && Array.isArray(body.entries) ? body.entries : []) : [{ name: name, template: body && body.template }]
          if (incoming.length === 0 || incoming.length > 200) throw new Error('Invalid CST import')
          if (typeof validator !== 'function') throw new Error('CST validator unavailable')
          for (var entry of incoming) {
            var entryName = entry && typeof entry.name === 'string' ? entry.name.trim() : ''
            if (!entryName || entryName === INHERIT || entryName.length > 240) throw new Error('Invalid template name')
            if (exists(entryName)) throw new Error('Template name already exists')
            var check = await validator(entry && entry.template)
            if (!check || !check.ok) throw new Error((check && check.error) || 'Invalid CST template')
            list.push({ name: entryName, template: entry.template })
          }
        } else if (action === 'rename') {
          var from = typeof body.from === 'string' ? body.from : ''
          var to = typeof name === 'string' ? name.trim() : ''
          if (!to || to === INHERIT || to.length > 240) throw new Error('Invalid template name')
          if (!exists(from)) throw new Error('Template no longer exists')
          if (from !== to && exists(to)) throw new Error('Template name already exists')
          list = list.map(function (entry) { return entry.name === from ? { name: to, template: entry.template } : entry })
          if (active === from) active = to
          Object.keys(selections).forEach(function (k) { if (selections[k] && selections[k].mode === 'template' && selections[k].template === from) selections[k] = { mode: 'template', template: to } })
        } else if (action === 'delete') {
          if (!exists(name)) throw new Error('Template no longer exists')
          list = list.filter(function (entry) { return entry.name !== name })
          if (active === name) active = ''
          Object.keys(selections).forEach(function (k) { if (selections[k] && selections[k].mode === 'template' && selections[k].template === name) selections[k] = { mode: 'none' } })
        } else if (action === 'default') {
          if (name !== '' && !exists(name)) throw new Error('Unknown template')
          active = name
        } else if (action === 'preset') {
          if (typeof body.id !== 'string' || !body.id || !['default', 'none', 'template'].includes(body.mode)) throw new Error('Invalid preset selection')
          if (body.mode === 'template' && !exists(body.template)) throw new Error('Template is missing')
          selections[body.id] = body.mode === 'template' ? { mode: 'template', template: body.template } : { mode: body.mode }
        } else throw new Error('Unknown CST operation')
        var accepted = await controller.mutate([
          { op: 'set', path: ['cstTemplates'], value: list },
          { op: 'set', path: ['cstDefaultTemplate'], value: active },
          { op: 'set', path: ['cstPresetSelections'], value: selections },
          { op: 'set', path: ['cstSelectionVersion'], value: 1 },
        ], expectedRevision)
        if (!accepted) throw new Error('Save rejected or configuration changed. Refresh and retry.')
        return true
      }
    }

    function CstSettingsPage(props) {
      var t = props && typeof props.t === 'function' ? props.t : function (k) { return cstZh[k] !== undefined ? cstZh[k] : k }
      var controller = props.controller
      var snapshot = React.useSyncExternalStore(
        React.useCallback(function (listener) { return controller.subscribe(listener) }, [controller]),
        React.useCallback(function () { return controller.getSnapshot() }, [controller]),
      )
      var data = snapshot.status === 'ready' ? snapshot.value : null
      var ready = !!data && snapshot.writable
      var editor = React.useMemo(function () { return createCstEditor(controller, props.validateTemplate) }, [controller, props.validateTemplate])
      var writeLock = React.useRef(false)
      var errorState = React.useState('')
      var error = errorState[0]
      var setError = errorState[1]
      var busyState = React.useState(false)
      var busy = busyState[0]
      var setBusy = busyState[1]
      var previewState = React.useState(null)
      var previewName = previewState[0]
      var setPreviewName = previewState[1]
      var previewOpenState = React.useState(false)
      var previewOpen = previewOpenState[0]
      var setPreviewOpen = previewOpenState[1]
      var previewTimer = React.useRef(null)
      var renameState = React.useState(null)
      var renameDraft = renameState[0]
      var setRenameDraft = renameState[1]
      var renameOpenState = React.useState(false)
      var renameOpen = renameOpenState[0]
      var setRenameOpen = renameOpenState[1]
      var renameTimer = React.useRef(null)
      var removingState = React.useState(null)
      var removingName = removingState[0]
      var setRemovingName = removingState[1]
      var rosterState = React.useState({ status: 'loading', rows: [] })
      var roster = rosterState[0]
      var setRoster = rosterState[1]
      var rosterRequest = React.useRef(0)
      var reloadPresets = React.useCallback(async function () {
        var request = ++rosterRequest.current
        var connection = props.getConnectionVersion()
        setRoster(function (previous) { return { status: 'loading', rows: previous.rows } })
        try {
          var rows = await props.loadPresets()
          if (request === rosterRequest.current && connection === props.getConnectionVersion()) setRoster({ status: 'ready', rows: rows })
        } catch (_) {
          if (request === rosterRequest.current && connection === props.getConnectionVersion()) setRoster({ status: 'error', rows: [] })
        }
      }, [props.loadPresets, props.getConnectionVersion])
      React.useEffect(function () { reloadPresets(); return function () { rosterRequest.current++ } }, [reloadPresets, props.getConnectionVersion()])
      var run = function (action, body) {
        if (writeLock.current || !ready) return Promise.resolve(false)
        writeLock.current = true
        setBusy(true)
        setError('')
        return editor(action, body, snapshot.revision)
          .then(function () { return true })
          .catch(function (e) { setError(String(e.message || e)); return false })
          .finally(function () { writeLock.current = false; setBusy(false) })
      }
      var templates = (data && data.cstTemplates) || []
      var active = (data && data.cstDefaultTemplate) || ''
      var selections = (data && data.cstPresetSelections) || {}
      var previewEntry = templates.find(function (x) { return x.name === previewName })
      var templateOptions = function (selected) {
        var options = [h('option', { key: 'none', value: '' }, t('globalNone'))]
        if (selected && !templates.some(function (x) { return x.name === selected })) {
          options.push(h('option', { key: 'missing', value: selected, disabled: true }, selected + ' · ' + t('cstStatusMissing')))
        }
        templates.forEach(function (x) { options.push(h('option', { key: x.name, value: x.name }, x.name)) })
        return options
      }
      var closePreview = function (immediate) {
        setPreviewOpen(false)
        if (previewTimer.current && typeof clearTimeout === 'function') clearTimeout(previewTimer.current)
        previewTimer.current = null
        var delay = immediate ? 0 : motionDelay()
        if (delay === 0) setPreviewName(null)
        else if (typeof setTimeout === 'function') previewTimer.current = setTimeout(function () { setPreviewName(null) }, delay)
      }
      var togglePreview = function (name) {
        if (previewName === name && previewOpen) closePreview(false)
        else {
          if (previewTimer.current && typeof clearTimeout === 'function') clearTimeout(previewTimer.current)
          setPreviewName(name)
          setPreviewOpen(true)
        }
      }
      var closeRename = function (immediate) {
        setRenameOpen(false)
        if (renameTimer.current && typeof clearTimeout === 'function') clearTimeout(renameTimer.current)
        renameTimer.current = null
        var delay = immediate ? 0 : motionDelay()
        if (delay === 0) setRenameDraft(null)
        else if (typeof setTimeout === 'function') renameTimer.current = setTimeout(function () { setRenameDraft(null) }, delay)
      }
      var startRename = function (name) {
        if (renameTimer.current && typeof clearTimeout === 'function') clearTimeout(renameTimer.current)
        setRenameDraft({ from: name, to: name })
        setRenameOpen(true)
      }
      var removeTemplate = function (name) {
        if (removingName) return Promise.resolve(false)
        setRemovingName(name)
        var delay = motionDelay()
        var wait = delay > 0 && typeof setTimeout === 'function'
          ? new Promise(function (resolve) { setTimeout(resolve, delay) })
          : Promise.resolve()
        return wait.then(function () { return run('delete', { name: name }) })
          .then(function (ok) { if (ok && previewName === name) closePreview(true); return ok })
          .finally(function () { setRemovingName(null) })
      }
      var fileInput = React.useRef(null)
      var doImport = function (event) {
        var file = event.target.files && event.target.files[0]
        event.target.value = ''
        if (!file) return
        if (file.size > 12 * 1024 * 1024) { setError(t('cstImportTooLarge')); return }
        file.text().then(function (text) {
          var parsed = JSON.parse(text)
          var entries = Array.isArray(parsed)
            ? parsed.map(function (item) { return { name: item && item.name, template: item && item.template } })
            : [{ name: file.name.replace(/\.json$/i, ''), template: parsed && parsed.template ? parsed.template : parsed }]
          if (entries.length === 0 || entries.length > 200) throw new Error(t('cstImportInvalid'))
          var current = (controller.getSnapshot().value.cstTemplates || []).map(function (x) { return x.name })
          var candidates = entries.map(function (entry) {
            var candidate = entry && entry.template
            if (!candidate || candidate.schemaVersion !== 'cst.native-message-template/1') throw new Error(t('cstImportInvalid'))
            var name = uniqueTemplateName(entry.name || file.name.replace(/\.json$/i, ''), current)
            current.push(name)
            return { name: name, template: candidate }
          })
          return run('addMany', { entries: candidates })
        }).catch(function (e) { setError(String(e.message || e)) })
      }
      var doExport = function (entry) {
        var payload = entry ? entry.template : templates.map(function (x) { return { name: x.name, template: x.template } })
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
        var url = URL.createObjectURL(blob)
        var a = document.createElement('a')
        a.href = url
        a.download = entry ? entry.name + '.cst.json' : 'cst-templates.json'
        a.click()
        setTimeout(function () { URL.revokeObjectURL(url) }, 1000)
      }
      var section = function (key, children) {
        return h('section', { className: 'cst-section', 'aria-label': t(key) },
          h('h3', { className: 'pt-sectionTitle' }, t(key)), children)
      }
      var rows = templates.map(function (entry) {
        var tmpl = entry.template || {}
        return h('div', { key: entry.name, className: 'cs-revealRow' + (removingName === entry.name ? ' is-leaving' : '') },
          h('div', { className: 'pt-item' },
            h('span', { className: 'pt-itemName', title: entry.name }, entry.name),
            h('span', { className: 'pt-hint' }, (tmpl.messages ? tmpl.messages.length : 0) + ' ' + t('cstMessages')),
            h('button', { className: 'pt-btnSm' + (previewName === entry.name && previewOpen ? ' primary' : ''), disabled: busy || !ready || !!removingName,
              onClick: function () { togglePreview(entry.name) } }, t('cstPreview')),
            h('button', { className: 'pt-btnSm', disabled: busy || !ready || !!removingName,
              onClick: function () { startRename(entry.name) } }, t('cstRename')),
            h('button', { className: 'pt-btnSm', disabled: busy || !ready || !!removingName, onClick: function () { doExport(entry) } }, t('cstExport')),
            h('button', { className: 'pt-btnSm danger', disabled: busy || !ready || !!removingName,
              onClick: function () { return removeTemplate(entry.name) } }, t('cstDelete')),
          ),
        )
      })
      var presetRows = roster.status === 'ready' ? roster.rows.map(function (row) {
        var copy = presetDisplay(row, props.presetT)
        var choice = Object.hasOwn(selections, row.id) ? selections[row.id] : { mode: 'default' }
        var value = !choice || !['default', 'none', 'template'].includes(choice.mode) ? 'default'
          : choice.mode === 'template' ? 'template:' + (choice.template || '') : choice.mode
        return h('div', { key: row.id, className: 'pt-modeRow', 'data-preset-id': row.id },
          h('div', { className: 'pt-presetCopy' },
            h('span', { className: 'pt-presetName', title: copy.name }, copy.name),
            h('span', { className: 'pt-presetId' }, row.id)),
          h('div', { className: 'pt-modeChoice' },
            h('select', { className: 'pt-select', value: value, disabled: busy || !ready, 'aria-label': copy.name + ' · ' + row.id,
              onChange: function (e) {
                var v = e.target.value
                return run('preset', { id: row.id, mode: v.startsWith('template:') ? 'template' : v, template: v.startsWith('template:') ? v.slice(9) : undefined })
              } },
              [h('option', { key: 'default', value: 'default' }, t('inheritDefault')),
                h('option', { key: 'none', value: 'none' }, t('globalNone'))].concat(
                choice && choice.mode === 'template' && choice.template && !templates.some(function (x) { return x.name === choice.template })
                  ? [h('option', { key: 'missing', value: 'template:' + choice.template, disabled: true }, choice.template + ' · ' + t('cstStatusMissing'))]
                  : []).concat(templates.map(function (x) {
                return h('option', { key: x.name, value: 'template:' + x.name }, x.name)
              })))))
      }) : null
      return h('section', { className: 'cst-page' },
        h('h2', { className: 'pt-title' }, t('cstTitle')),
        h('p', { className: 'pt-hint' }, t('cstDescription')),
        error ? h('p', { className: 'pt-error', role: 'status' }, error) : null,
        !data ? h('p', { className: 'pt-hint', role: 'status' }, t('unavailable')) : null,
        h('p', { className: 'pt-hint' }, t('cstStorage')),
        section('cstManagement', h(React.Fragment, null,
          templates.length === 0 ? h('p', { className: 'pt-empty' }, t('cstEmpty')) : h('div', { className: 'pt-list' }, rows),
          renameDraft ? h('div', { className: 'cs-reveal' + (renameOpen ? ' is-open' : ''), 'aria-hidden': !renameOpen },
            h('div', { className: 'cs-revealInner' },
              h('div', { className: 'pt-form cst-rename' },
                h('div', { className: 'pt-field' },
                  h('label', { className: 'pt-label' }, t('cstName')),
                  h('input', { className: 'pt-input', value: renameDraft.to, disabled: busy,
                    onChange: function (e) { setRenameDraft({ from: renameDraft.from, to: e.target.value }) } })),
                h('div', { className: 'pt-actions' },
                  h('button', { className: 'pt-btn', disabled: busy, onClick: function () { closeRename(false) } }, t('cstCancel')),
                  h('button', { className: 'pt-btnPrimary', disabled: busy, onClick: function () {
                    var to = (renameDraft.to || '').trim()
                    if (!to) { setError(t('cstRenameRequired')); return }
                    return run('rename', { from: renameDraft.from, name: to }).then(function (ok) { if (ok) closeRename(false) })
                  } }, t('cstSave')))))) : null,
          previewEntry ? h('div', { className: 'cs-reveal' + (previewOpen ? ' is-open' : ''), 'aria-hidden': !previewOpen },
            h('div', { className: 'cs-revealInner' },
              h('div', { className: 'pt-preview cst-preview' },
                h('div', { className: 'pt-previewHead' },
                  h('span', { className: 'pt-previewTitle' }, previewEntry.name),
                  h('button', { className: 'pt-btnSm', onClick: function () { closePreview(false) } }, t('cstClose'))),
                (function () {
                  var full = JSON.stringify(previewEntry.template, null, 2) || ''
                  var truncated = full.length > 24000
                  return h('div', { className: 'pt-previewBody' },
                    truncated ? full.slice(0, 24000) : full,
                    truncated ? h('p', { className: 'pt-hint' }, t('cstPreviewTruncated')) : null)
                })()))) : null,
          h('div', { className: 'pt-actions left' },
            h('input', { ref: fileInput, type: 'file', accept: 'application/json,.json', style: { display: 'none' }, onChange: doImport }),
            h('button', { className: 'pt-btn', disabled: busy || !ready, onClick: function () { fileInput.current && fileInput.current.click() } }, t('cstImport')),
            templates.length ? h('button', { className: 'pt-btn', disabled: busy, onClick: function () { doExport(null) } }, t('cstExportAll')) : null),
        )),
        section('cstDefault', h(React.Fragment, null,
          h('select', { className: 'pt-select', value: active, disabled: busy || !ready, 'aria-label': t('cstDefault'),
            onChange: function (e) { return run('default', { name: e.target.value }) } }, templateOptions(active)),
          h('p', { className: 'pt-hint' }, t('cstDefaultHint')))),
        section('cstPresetSection', h(React.Fragment, null,
          h('p', { className: 'pt-hint' }, t('cstPresetHint')),
          roster.status === 'ready'
            ? h('div', { className: 'pt-modeTable' }, presetRows)
            : h('p', { className: 'pt-hint', role: 'status' }, roster.status === 'loading' ? t('cstPresetLoading') : t('cstPresetUnavailable')),
          roster.status === 'ready' ? null : h('button', { className: 'pt-btnSm', disabled: roster.status === 'loading', onClick: function () { reloadPresets() } }, t('cstRefresh')),
        )),
        h('p', { className: 'pt-hint' }, t('cstPrivacy')),
      )
    }

    function ContextStudioPage(props) {
      var t = (props && typeof props.t === 'function') ? props.t : fallbackT
      var tabState = React.useState('prompt')
      var tab = tabState[0]
      var setTab = tabState[1]
      var tabsRef = React.useRef(null)
      var chooseTab = function (next) { if (next === 'prompt' || next === 'cst') setTab(next) }
      var onTabKeyDown = function (event) {
        var next = null
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = tab === 'prompt' ? 'cst' : 'prompt'
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = tab === 'cst' ? 'prompt' : 'cst'
        else if (event.key === 'Home') next = 'prompt'
        else if (event.key === 'End') next = 'cst'
        if (!next) return
        event.preventDefault()
        setTab(next)
        if (tabsRef.current && typeof tabsRef.current.querySelector === 'function') {
          var node = tabsRef.current.querySelector('[data-cs-tab="' + next + '"]')
          if (node && typeof node.focus === 'function') node.focus()
        }
      }
      var tabButton = function (id, label, icon) {
        var selected = tab === id
        return h('button', {
          type: 'button', role: 'tab', id: 'cs-tab-' + id, className: 'cs-tab',
          'aria-selected': selected, 'aria-controls': 'cs-panel-' + id, tabIndex: selected ? 0 : -1,
          'data-cs-tab': id, onClick: function () { chooseTab(id) },
        }, h('span', { className: 'cs-tabIcon' }, icon), h('span', null, label))
      }
      var promptProps = Object.assign({}, props, { t: t })
      var cstProps = Object.assign({}, props, { t: typeof props.cstT === 'function' ? props.cstT : t })
      return h('div', { className: 'cs-root' },
        h('div', { className: 'cs-tabs', role: 'tablist', 'aria-label': t('tabsLabel'), ref: tabsRef, onKeyDown: onTabKeyDown },
          h('span', {
            className: 'cs-tabIndicator', 'aria-hidden': 'true',
            style: { width: 'calc((100% - 8px) / 2)', transform: 'translateX(' + (tab === 'cst' ? '100%' : '0') + ')' },
          }),
          tabButton('prompt', t('tabPrompt'), h(ContextStudioIcon, { size: 16 })),
          tabButton('cst', t('tabCst'), h(CstIcon, { size: 16 })),
        ),
        h('section', {
          id: 'cs-panel-prompt', role: 'tabpanel', 'aria-labelledby': 'cs-tab-prompt',
          hidden: tab !== 'prompt', className: 'cs-panel' + (tab === 'prompt' ? ' is-active' : ''),
        }, h(PromptTemplatesPage, promptProps)),
        h('section', {
          id: 'cs-panel-cst', role: 'tabpanel', 'aria-labelledby': 'cs-tab-cst',
          hidden: tab !== 'cst', className: 'cs-panel' + (tab === 'cst' ? ' is-active' : ''),
        }, h(CstSettingsPage, cstProps)),
      )
    }

    function apply(ctx) {
      if (!ctx.remote || typeof ctx.remote.$mount !== 'function') {
        throw new Error('DSH Context Studio: remote gateway unavailable')
      }
      // Mount is async in DSH, but registrations can proceed immediately.
      // Every CST remote call awaits this one shared mount promise.
      var cstRemote = null
      var cstRemoteReady = Promise.resolve(ctx.remote.$mount(CST_REMOTE)).then(function () {
        return new Promise(function (resolve, reject) {
          var useRemote = function (cstCtx) {
            try {
              cstRemote = cstCtx.remote.cst
              resolve(cstRemote)
            } catch (error) {
              reject(error)
            }
          }
          try {
            if (typeof ctx.inject === 'function') ctx.inject(['remote.cst'], useRemote)
            else useRemote(ctx)
          } catch (error) {
            reject(error)
          }
        })
      })
      ctx.effect(function () { return installPanelStyles() }, 'dsh-prompt-inject: panel styles')
      ctx.effect(function () { return installCstStyles() }, 'dsh-prompt-inject-cst: panel styles')
      ctx.effect(function () { return ctx.locale.register(NS, { zh: zh, en: en }) }, 'dsh-prompt-inject: locale')
      ctx.effect(function () { return ctx.locale.register(CST_NS, { zh: cstZh, en: cstEn }) }, 'dsh-prompt-inject-cst: locale')
      var tt = ctx.locale.bind(NS)
      var cstT = ctx.locale.bind(CST_NS)
      var presetT = ctx.locale.bind('settings.agentPreset')
      var connectionVersion = 0
      ctx.on('connection/reset', function () { connectionVersion++ })
      var controller = ctx.configForms.get(ENTRY)
      var subscribePresets = function (refresh) {
        return typeof ctx.remote.$on === 'function' ? ctx.remote.$on('settings/document-updated', function (ns) { if (ns === 'agent-preset-registry') refresh() }) : function () {}
      }
      var getConnectionVersion = function () { return connectionVersion }
      var loadPresets = async function () {
        var remote = ctx.remote
        if (!remote || !remote.agentPresets || typeof remote.agentPresets.list !== 'function') throw new Error('Preset roster unavailable')
        var result = await remote.agentPresets.list()
        if (!result.ok || !Array.isArray(result.value.presets)) throw new Error('Preset roster unavailable')
        return result.value.presets.filter(function (row) { return row && typeof row.id === 'string' && row.id })
      }
      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          { name: 'settings.section', id: 'prompt-inject', order: 21, locale: NS, label: 'DSH Context Studio' },
          function (props) {
            return h(ContextStudioPage, Object.assign({}, props, {
              cstT: cstT,
              controller: controller,
              loadPresets: loadPresets,
              presetT: presetT,
              getConnectionVersion: getConnectionVersion,
              subscribePresets: subscribePresets,
              validateTemplate: function (template) {
                return cstRemoteReady.then(function (remote) {
                  if (!remote || typeof remote.validate !== 'function') return { ok: false, error: 'CST host validator unavailable' }
                  return remote.validate(template)
                }, function (error) {
                  return { ok: false, error: 'CST host validator unavailable: ' + String(error && error.message || error) }
                })
              },
              reload: async function () {
                var mirror = ctx.configForms.describe()
                await mirror.load()
                var state = mirror.getSnapshot()
                // RC5's mirror resolves load() even on a failed read, retaining
                // its old view. Do not acknowledge that as a refreshed draft.
                if (state.status !== 'ready' || state.error) throw new Error(tt('unavailable'))
              },
            }))
          },
        )
      })
      ctx.slots.inject('settings.section.icon', function () {
        return ctx.slots.register({ name: 'settings.section.icon', key: 'prompt-inject' }, function () {
          return h(ContextStudioIcon, { size: 16 })
        })
      })

      // One-click CST extraction from the Session tab context menu, next to Copy Session ID.
      if (typeof ctx.inject === 'function') ctx.inject(['contextMenus', 'remote'], function (menuCtx) {
        menuCtx.slots.inject('contextMenu.icon', function () {
          return menuCtx.slots.register({ name: 'contextMenu.icon', key: 'cst.extract' }, function () {
            return h(CstIcon, { size: 16 })
          })
        })
        var extract = async function (sessionId, displayTitle) {
          try {
            var remote = await cstRemoteReady
            if (!remote || typeof remote.extract !== 'function') {
              menuCtx.contextMenus.notify(cstT('cstExtractFailed') + 'CST host service unavailable', false)
              return
            }
            menuCtx.contextMenus.notify(cstT('cstExtracting'), true)
            var result = await remote.extract(sessionId, displayTitle)
            if (!result || result.ok !== true) {
              var failure = result && result.error
              throw new Error((failure && (failure.message || failure.code)) || 'CST host service unavailable')
            }
            var extracted = result.value || {}
            var template = extracted.template
            if (!template || !Array.isArray(template.messages) || template.messages.length === 0) {
              menuCtx.contextMenus.notify(cstT('cstExtractEmpty'), false)
              return
            }
            var snapshot = controller.getSnapshot()
            if (snapshot.status !== 'ready' || !snapshot.writable) throw new Error(cstT('unavailable'))
            var existing = snapshot.value.cstTemplates || []
            var desired = typeof extracted.name === 'string' && extracted.name.trim() ? extracted.name.trim() : template.source.sessionId
            var name = uniqueTemplateName(desired, existing.map(function (x) { return x.name }))
            var validator = async function (candidate) {
              var checked = await remote.validate(candidate)
              if (!checked || checked.ok !== true) {
                var error = checked && checked.error
                return { ok: false, error: (error && (error.message || error.code)) || 'Invalid CST template' }
              }
              return checked.value
            }
            var editor = createCstEditor(controller, validator)
            await editor('add', { name: name, template: template }, snapshot.revision)
            menuCtx.contextMenus.notify(cstT('cstExtracted') + name, true)
          } catch (e) {
            menuCtx.contextMenus.notify(cstT('cstExtractFailed') + String(e && (e.stack || e.message) || e), false)
          }
        }
        menuCtx.effect(function () {
          return menuCtx.contextMenus.register({
            id: 'dsh-prompt-inject-cst.extract', target: 'session', order: 460,
            resolve: function (target) {
              return [{
                id: 'extract-cst',
                label: cstT('cstExtractMenu'),
                icon: { key: 'cst.extract' },
                run: function () { return extract(target.sessionId, target.displayTitle) },
              }]
            },
          })
        }, 'dsh-prompt-inject-cst: session menu')
      })
    }

    exports.apply = apply
    exports.inject = ['slots', 'locale', 'configForms', 'remote', 'remote.agentPresets']
    exports.createEditor = createEditor
    exports.resolveSelection = resolveSelection
    return module.exports
  },
})
