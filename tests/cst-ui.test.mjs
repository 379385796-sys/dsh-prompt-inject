import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

function harness() {
  let plugin, cursor = 0
  const held = []
  const React = {
    Fragment: 'fragment',
    createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(v => v !== null && v !== undefined && v !== false) }),
    useState(initial) { const i = cursor++; if (!(i in held)) held[i] = initial; return [held[i], v => { held[i] = typeof v === 'function' ? v(held[i]) : v }] },
    useRef(initial) { const i = cursor++; if (!(i in held)) held[i] = { current: initial }; return held[i] },
    useEffect(fn) { const i = cursor++; if (!(i in held)) { held[i] = true; fn() } },
    useCallback: fn => fn, useMemo: fn => fn(), useSyncExternalStore: (_sub, read) => read(),
  }
  vm.runInNewContext(fs.readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'), {
    window: { __ModuleLoader__: { load: entry => { plugin = entry.factory(name => { assert.equal(name, 'react'); return React }) } } },
  })
  function expand(node) {
    if (Array.isArray(node)) return node.map(expand)
    if (!node || typeof node !== 'object') return node
    if (typeof node.type === 'function') return expand(node.type(node.props))
    return { ...node, children: (node.children || []).map(expand) }
  }
  return { plugin, render(node) { cursor = 0; return expand(node) } }
}
const nodes = (tree, predicate) => {
  const found = []
  function walk(n) { if (!n || typeof n !== 'object') return; if (predicate(n)) found.push(n); for (const c of n.children || []) walk(c) }
  walk(tree); return found
}
const textOf = n => typeof n === 'string' ? n : (n?.children || []).map(textOf).join(' ')

test('CST context menu registers Extract CST near Copy Session ID with one-click extraction', async () => {
  const rt = harness()
  const sections = [], menus = [], icons = [], notices = []
  let activeSlot = null
  let extracted = null
  const value = { cstTemplates: [], cstDefaultTemplate: '', cstWorkspaceOverrides: {}, cstPresetSelections: {}, cstSelectionVersion: 1 }
  const snapshot = { status: 'ready', writable: true, revision: 1, value: structuredClone(value) }
  const controller = { getSnapshot: () => snapshot, subscribe: () => () => {}, async mutate(ops) { for (const op of ops) snapshot.value[op.path[0]] = structuredClone(op.value); snapshot.revision++; return true } }
  const dict = {}
  const seenNamespaces = {}
  const ctx = {
    effect: fn => fn(), on: () => {}, inject: (deps, fn) => fn(ctx),
    locale: { register: (ns, bundles) => { seenNamespaces[ns] ||= {}; for (const lang of Object.keys(bundles)) { if (seenNamespaces[ns][lang] && Object.keys(bundles[lang]).some(k => Object.hasOwn(seenNamespaces[ns][lang], k))) throw new Error(`locale namespace "${ns}" already has locale "${lang}"`); seenNamespaces[ns][lang] = { ...(seenNamespaces[ns][lang] || {}), ...bundles[lang] }; dict[lang] = { ...(dict[lang] || {}), ...bundles[lang] } } return () => {} }, bind: ns => key => dict[ns]?.[key] ?? dict[key] },
    configForms: { get: () => controller, describe: () => ({ load: async () => {}, getSnapshot: () => ({ status: 'ready', error: null }) }) },
    slots: { inject: (slot, fn) => { const previous = activeSlot; activeSlot = slot; try { return fn() } finally { activeSlot = previous } },
      register: (options, component) => { if (options.name === 'settings.section') sections.push({ options, component }); else icons.push({ ...options, slot: activeSlot }); return () => {} } },
    remote: {
      agentPresets: { list: async () => ({ ok: true, value: { presets: [] } }) },
      $mount: async () => {},
      cst: {
        extract: async (sessionId, displayTitle) => {
          extracted = { sessionId, displayTitle }
          return { ok: true, value: { name: displayTitle, template: { schemaVersion: 'cst.native-message-template/1', templateId: 't1', createdAt: '2026-12-24T00:00:00Z', source: { sessionId, selection: 'visible-surface' }, messages: [{ index: 0, role: 'user', sourceKind: 'user', content: [{ type: 'text', text: 'U1' }], provenance: { eventType: 'user/message' } }], omissions: [], integrity: { algorithm: 'sha256', digest: 'sha256:test' } } } }
        },
        validate: async template => ({ ok: true, value: template?.integrity?.digest === 'sha256:test' ? { ok: true } : { ok: false, error: 'CST: integrity digest mismatch' } }),
      },
    },
    contextMenus: { register: contribution => { menus.push(contribution); return () => {} }, notify: (text, ok) => notices.push({ text, ok }) },
  }
  // Locale bind(CST_NS) looks up dict[locale] where register merged by language; provide flat alias.
  ctx.locale.bind = ns => key => (dict.zh && dict.zh[key]) || key
  rt.plugin.apply(ctx)
  assert.equal(sections.length, 1)
  assert.equal(sections[0].options.id, 'prompt-inject')
  assert.equal(sections[0].options.label, 'DSH Context Studio')
  assert.ok(icons.some(i => i.slot === 'settings.section.icon' && i.key === 'prompt-inject'))
  const sessionMenu = menus.find(m => m.target === 'session')
  assert.ok(sessionMenu)
  assert.equal(sessionMenu.order, 460) // immediately after built-in Copy Session ID (450)
  const actions = sessionMenu.resolve({ sessionId: 'synthetic-session', displayTitle: 'My Session' })
  assert.equal(actions.length, 1)
  assert.equal(actions[0].label, '提取 CST')
  assert.equal(actions[0].icon.key, 'cst.extract')
  assert.ok(icons.some(i => i.key === 'cst.extract'))
  await actions[0].run()
  assert.deepEqual(extracted, { sessionId: 'synthetic-session', displayTitle: 'My Session' })
  assert.equal(snapshot.value.cstTemplates.length, 1)
  assert.equal(snapshot.value.cstTemplates[0].name, 'My Session')
  assert.ok(notices.some(n => n.text.includes('已保存 CST 模板：My Session') && n.ok === true))
  // Second extraction with same name gets a unique name and never overwrites.
  await actions[0].run()
  assert.equal(snapshot.value.cstTemplates.length, 2)
  assert.equal(snapshot.value.cstTemplates[1].name, 'My Session (2)')
})

test('one Context Studio section hosts two keyboard-accessible tabs and separate icons', () => {
  const rt = harness()
  const sections = [], icons = [], dict = {}
  let activeSlot = null
  const controller = { getSnapshot: () => ({ status: 'ready', writable: true, revision: 1, value: { cstTemplates: [], cstDefaultTemplate: '', cstWorkspaceOverrides: {}, cstPresetSelections: {}, cstSelectionVersion: 1 } }), subscribe: () => () => {}, mutate: async () => true }
  const ctx = {
    effect: fn => fn(), on: () => {}, inject: (_deps, fn) => fn(ctx),
    locale: { register: (_ns, bundles) => { for (const lang of Object.keys(bundles)) dict[lang] = { ...(dict[lang] || {}), ...bundles[lang] }; return () => {} }, bind: () => key => dict.zh[key] ?? key },
    configForms: { get: () => controller, describe: () => ({ load: async () => {}, getSnapshot: () => ({ status: 'ready', error: null }) }) },
    slots: { inject: (slot, fn) => { const previous = activeSlot; activeSlot = slot; try { return fn() } finally { activeSlot = previous } },
      register: (options, component) => { if (options.name === 'settings.section') sections.push({ options, component }); else icons.push({ ...options, slot: activeSlot }); return () => {} } },
    remote: { $mount: async () => {}, $on: () => () => {}, agentPresets: { list: async () => ({ ok: true, value: { presets: [] } }) } },
    contextMenus: { register: () => () => {}, notify: () => {} },
  }
  rt.plugin.apply(ctx)
  assert.equal(sections.length, 1)
  assert.equal(sections[0].options.label, 'DSH Context Studio')
  assert.equal(icons.filter(i => i.slot === 'settings.section.icon' && i.key === 'prompt-inject').length, 1)
  assert.equal(icons.filter(i => i.slot === 'contextMenu.icon' && i.key === 'cst.extract').length, 1)
  const render = () => rt.render({ type: sections[0].component, props: { t: k => dict.zh[k] ?? k, useWorkspaces: () => [] } })
  let tree = render()
  let tabs = nodes(tree, n => n.type === 'button' && n.props.role === 'tab')
  assert.equal(tabs.length, 2)
  assert.equal(tabs[0].props['aria-selected'], true)
  assert.equal(tabs[1].props['aria-selected'], false)
  assert.equal(nodes(tree, n => n.type === 'section' && n.props.id === 'cs-panel-prompt')[0].props.hidden, false)
  assert.equal(nodes(tree, n => n.type === 'section' && n.props.id === 'cs-panel-cst')[0].props.hidden, true)
  tabs[1].props.onClick()
  tree = render()
  tabs = nodes(tree, n => n.type === 'button' && n.props.role === 'tab')
  assert.equal(tabs[0].props['aria-selected'], false)
  assert.equal(tabs[1].props['aria-selected'], true)
  assert.equal(nodes(tree, n => n.type === 'section' && n.props.id === 'cs-panel-cst')[0].props.hidden, false)
  const tablist = nodes(tree, n => n.props.role === 'tablist')[0]
  let prevented = false
  tablist.props.onKeyDown({ key: 'ArrowLeft', preventDefault: () => { prevented = true } })
  tree = render()
  tabs = nodes(tree, n => n.type === 'button' && n.props.role === 'tab')
  assert.equal(prevented, true)
  assert.equal(tabs[0].props['aria-selected'], true)
  assert.equal(nodes(tree, n => n.type === 'section' && n.props.id === 'cs-panel-prompt')[0].props.hidden, false)
})

test('CST settings page renders template management, default and preset binding', () => {
  const rt = harness()
  const sections = [], dict = {}
  let activeSlot = null
  const template = { schemaVersion: 'cst.native-message-template/1', templateId: 't1', createdAt: '2026-12-24T00:00:00Z', source: { sessionId: 'synthetic', selection: 'visible-surface' }, messages: [{ index: 0, role: 'assistant', sourceKind: 'model', content: [{ type: 'reasoning', text: 'R' }], provenance: { eventType: 'assistant/message' } }], omissions: [], integrity: { algorithm: 'sha256', digest: 'sha256:test' } }
  const value = { cstTemplates: [{ name: 'Saved CST', template }], cstDefaultTemplate: '', cstWorkspaceOverrides: {}, cstPresetSelections: {}, cstSelectionVersion: 1 }
  const controller = { getSnapshot: () => ({ status: 'ready', writable: true, revision: 1, value: structuredClone(value) }), subscribe: () => () => {}, async mutate() { return true } }
  const ctx = {
    effect: fn => fn(), on: () => {},
    locale: { register: (_ns, bundles) => { for (const lang of Object.keys(bundles)) dict[lang] = { ...(dict[lang] || {}), ...bundles[lang] }; return () => {} }, bind: ns => key => (dict.zh && dict.zh[key]) || (dict[key]) || key },
    configForms: { get: () => controller, describe: () => ({ load: async () => {}, getSnapshot: () => ({ status: 'ready', error: null }) }) },
    slots: { inject: (slot, fn) => { const previous = activeSlot; activeSlot = slot; try { return fn() } finally { activeSlot = previous } },
      register: (options, component) => { if (options.name === 'settings.section') sections.push({ options, component }); return () => {} } },
    remote: { agentPresets: { list: async () => ({ ok: true, value: { presets: [{ id: 'standard' }] } }) }, $mount: async () => {} },
  }
  rt.plugin.apply(ctx)
  const cst = sections[0]
  const tree = rt.render({ type: cst.component, props: { t: key => dict.zh[key], useWorkspaces: () => [{ workspaceId: 'w', title: 'W', path: 'D:\\W' }] } })
  const cstPanel = nodes(tree, n => n.type === 'section' && n.props.id === 'cs-panel-cst')[0]
  assert.ok(cstPanel)
  const text = textOf(cstPanel)
  assert.ok(text.includes('CST 会话状态迁移'))
  assert.ok(text.includes('Saved CST'))
  assert.ok(text.includes('默认不恢复'))
  assert.ok(text.includes('Agent Preset 绑定'))
  assert.ok(!text.includes('按工作区覆盖 CST'))
  assert.ok(!text.includes('工作区覆盖'))
  assert.ok(text.includes('不恢复'))
  assert.ok(text.includes('跟随默认'))
  assert.ok(!text.includes('workspaceNone'))
  assert.ok(!text.includes('inheritDefault'))
  assert.equal(nodes(cstPanel, n => n.type === 'button' && textOf(n) === '导出全部').length, 1)
})

test('CST editor rejects forged templates via host validator and localizes unavailable', async () => {
  const rt = harness()
  const dict = {}, notices = []
  let validated = 0
  const template = { schemaVersion: 'cst.native-message-template/1', messages: [{ index: 0, role: 'user', sourceKind: 'user', content: [{ type: 'text', text: 'FORGED' }], provenance: { eventType: 'user/message', origin: 'visible-surface' } }], integrity: { digest: 'sha256:' + 'a'.repeat(64) } }
  const controller = {
    getSnapshot: () => ({ status: 'ready', writable: true, revision: 3, value: { cstTemplates: [], cstDefaultTemplate: '', cstWorkspaceOverrides: {}, cstPresetSelections: {} } }),
    subscribe: () => () => {},
    async mutate() { return true },
  }
  const ctx = {
    effect: fn => fn(), on: () => {},
    locale: { register: (_ns, b) => { for (const l of Object.keys(b)) dict[l] = { ...(dict[l] || {}), ...b[l] }; return () => {} }, bind: () => k => (dict.zh && dict.zh[k]) || k },
    configForms: { get: () => controller, describe: () => ({ load: async () => {}, getSnapshot: () => ({ status: 'ready' }) }) },
    slots: { inject: (slot, fn) => fn(), register: (o, c) => { if (o.name === 'settings.section') ctx.sections.push({ o, c }); return () => {} } },
    remote: {
      agentPresets: { list: async () => ({ ok: true, value: { presets: [] } }) },
      $mount: async () => {},
      cst: {
        extract: async sessionId => ({ ok: true, value: { name: 'Forged', template } }),
        validate: async () => { validated++; return { ok: true, value: { ok: false, error: 'CST: integrity digest mismatch' } } },
      },
    },
    sections: [],
  }
  ctx.inject = (deps, fn) => fn(ctx)
  ctx.contextMenus = { register: c => { ctx.menus.push(c); return () => {} }, notify: (text, ok) => notices.push({ text, ok }) }
  ctx.menus = []
  rt.plugin.apply(ctx)
  assert.equal(dict.zh.unavailable, '配置暂不可用，可刷新重试；编辑草稿会保留。')
  const menu = ctx.menus.find(m => m.target === 'session')
  await menu.resolve({ sessionId: 'synthetic', displayTitle: 'Forged' })[0].run()
  assert.equal(validated, 1)
  assert.equal(controller.getSnapshot().value.cstTemplates.length, 0)
  assert.ok(notices.some(n => !n.ok && n.text.includes('integrity digest mismatch')))
})

test('CST settings page truncates oversized previews and accepts export-all arrays', async () => {
  const rt = harness()
  const sections = [], dict = {}, notices = []
  const huge = 'X'.repeat(40000)
  const template = {
    schemaVersion: 'cst.native-message-template/1', templateId: 't1', createdAt: '2026-12-24T00:00:00Z',
    source: { sessionId: 'synthetic', selection: 'visible-surface' },
    messages: [{ index: 0, role: 'user', sourceKind: 'user', content: [{ type: 'text', text: huge }], provenance: { eventType: 'user/message', origin: 'visible-surface' } }],
    omissions: [], integrity: { algorithm: 'sha256', digest: 'sha256:' + 'a'.repeat(64) },
  }
  const value = { cstTemplates: [{ name: 'Huge', template }], cstDefaultTemplate: '', cstWorkspaceOverrides: {}, cstPresetSelections: {}, cstSelectionVersion: 1 }
  const snapshot = { status: 'ready', writable: true, revision: 1, value: structuredClone(value) }
  const controller = { getSnapshot: () => snapshot, subscribe: () => () => {}, async mutate(ops) { for (const op of ops) snapshot.value[op.path[0]] = structuredClone(op.value); snapshot.revision++; return true } }
  const ctx = {
    effect: fn => fn(), on: () => {},
    locale: { register: (_ns, b) => { for (const l of Object.keys(b)) dict[l] = { ...(dict[l] || {}), ...b[l] }; return () => {} }, bind: () => k => (dict.zh && dict.zh[k]) || k },
    configForms: { get: () => controller, describe: () => ({ load: async () => {}, getSnapshot: () => ({ status: 'ready' }) }) },
    slots: { inject: (slot, fn) => fn(), register: (o, c) => { if (o.name === 'settings.section') sections.push({ options: o, component: c }); return () => {} } },
    remote: {
      agentPresets: { list: async () => ({ ok: true, value: { presets: [] } }) },
      $mount: async () => {},
      cst: { validate: async () => ({ ok: true }) },
    },
    contextMenus: { notify: (text, ok) => notices.push({ text, ok }) },
  }
  rt.plugin.apply(ctx)
  const tree = rt.render({ type: sections[0].component, props: { t: k => dict.zh[k], useWorkspaces: () => [] } })
  const cstPanel = nodes(tree, n => n.type === 'section' && n.props.id === 'cs-panel-cst')[0]
  const previewButton = nodes(cstPanel, n => n.type === 'button' && textOf(n) === '预览结构')[0]
  assert.ok(previewButton)
  previewButton.props.onClick()
  const preview = rt.render({ type: sections[0].component, props: { t: k => dict.zh[k], useWorkspaces: () => [] } })
  const previewPanel = nodes(preview, n => n.type === 'section' && n.props.id === 'cs-panel-cst')[0]
  const body = nodes(previewPanel, n => n.props && n.props.className === 'pt-previewBody')[0]
  assert.ok(body)
  assert.ok(textOf(body).includes('预览已截断'))
  assert.ok(textOf(body).length < 30000)
})

test('CST export-all arrays import in one atomic configuration save', async () => {
  const rt = harness()
  const sections = [], dict = {}, notices = []
  const value = { cstTemplates: [], cstDefaultTemplate: '', cstWorkspaceOverrides: {}, cstPresetSelections: {}, cstSelectionVersion: 1 }
  const snapshot = { status: 'ready', writable: true, revision: 1, value }
  let mutations = 0
  const controller = {
    getSnapshot: () => snapshot,
    subscribe: () => () => {},
    async mutate(ops) { mutations++; for (const op of ops) snapshot.value[op.path[0]] = structuredClone(op.value); snapshot.revision++; return true },
  }
  const ctx = {
    effect: fn => fn(), on: () => {},
    locale: { register: (_ns, b) => { for (const l of Object.keys(b)) dict[l] = { ...(dict[l] || {}), ...b[l] }; return () => {} }, bind: () => k => (dict.zh && dict.zh[k]) || k },
    configForms: { get: () => controller, describe: () => ({ load: async () => {}, getSnapshot: () => ({ status: 'ready' }) }) },
    slots: { inject: (slot, fn) => fn(), register: (o, c) => { if (o.name === 'settings.section') sections.push({ options: o, component: c }); return () => {} } },
    remote: {
      agentPresets: { list: async () => ({ ok: true, value: { presets: [] } }) },
      $mount: async () => {},
      cst: { validate: async () => ({ ok: true }) },
    },
    contextMenus: { notify: (text, ok) => notices.push({ text, ok }) },
  }
  rt.plugin.apply(ctx)
  const tree = rt.render({ type: sections[0].component, props: { t: k => dict.zh[k], useWorkspaces: () => [] } })
  const cstPanel = nodes(tree, n => n.type === 'section' && n.props.id === 'cs-panel-cst')[0]
  const input = nodes(cstPanel, n => n.type === 'input' && n.props && n.props.type === 'file')[0]
  assert.ok(input)
  const entries = [
    { name: 'First', template: { schemaVersion: 'cst.native-message-template/1', templateId: 'a' } },
    { name: 'Second', template: { schemaVersion: 'cst.native-message-template/1', templateId: 'b' } },
  ]
  await input.props.onChange({
    target: {
      files: [{ size: 100, name: 'bundle.json', text: async () => JSON.stringify(entries) }],
      value: '',
    },
  })
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(mutations, 1)
  assert.deepEqual(snapshot.value.cstTemplates.map(x => x.name), ['First', 'Second'])
  assert.equal(notices.length, 0)
})
