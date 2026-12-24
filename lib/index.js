/** Host half for Harness 0.3.0-rc.4. Values live in the owning Profile config. */
import z from '@deepseek-ai/schemastery'
import { resolveSelection, effectivePresetSelections } from './selection.js'
import { CstRemoteService, installAutomaticRestore } from './cst-host.js'
export { normalizeWorkspacePath } from './selection.js'

const TEMPLATE_NAME = z.string().pattern(/^(?!__inherit__$)\S(?:[\s\S]*\S)?$/).required()

export const Config = z.object({
  templates: z.array(z.object({ name: TEMPLATE_NAME, text: z.string().required() })).volatile().default([]),
  activeTemplate: z.string().volatile().default(''),
  workspaceOverrides: z.dict(z.string()).volatile().default({}),
  excludeByPreset: z.boolean().volatile().default(false),
  excludedPresetIds: z.array(z.string().pattern(/^\S+$/)).volatile().default(['roleplay', 'character-forge']),
  presetSelectionVersion: z.number().volatile().default(0),
  presetSelections: z.dict(z.object({
    mode: z.string().pattern(/^(default|none|template)$/).required(),
    template: z.string(),
  })).volatile().default({}),
  // CST native message templates; all defaults keep CST disabled unless explicitly bound.
  cstTemplates: z.array(z.object({ name: TEMPLATE_NAME, template: z.any().required() })).volatile().default([]),
  cstDefaultTemplate: z.string().volatile().default(''),
  cstWorkspaceOverrides: z.dict(z.string()).volatile().default({}),
  cstSelectionVersion: z.number().volatile().default(0),
  cstPresetSelections: z.dict(z.object({
    mode: z.string().pattern(/^(default|none|template)$/).required(),
    template: z.string(),
  })).volatile().default({}),
})
export const name = 'prompt-inject'
export const inject = ['systemPrompt', 'settings']

export function apply(ctx, config) {
  ctx.effect(() => ctx.settings.configure({ auto: false }, ctx.fiber))
  // Volatile fields are live references, not plain arrays/strings/objects.
  // Loader commits them atomically before Settings' write promise settles.
  ctx.systemPrompt.variable('dsh_prompt_inject_text', (context) => {
    const values = {
      templates: config.templates.get(),
      activeTemplate: config.activeTemplate.get(),
      workspaceOverrides: config.workspaceOverrides.get(),
      excludeByPreset: config.excludeByPreset?.get() ?? false,
      excludedPresetIds: config.excludedPresetIds?.get(),
      presetSelectionVersion: config.presetSelectionVersion?.get() ?? 0,
      presetSelections: config.presetSelections?.get() ?? {},
    }
    const selections = effectivePresetSelections(values)
    let preset
    if (Object.values(selections).some(choice => !choice || choice.mode !== 'default')) {
      // The owning preset service follows selection events, unlike the frozen header.
      const session = context?.agent?.session
      preset = session
        ? ctx.get('agentPresets')?.presetForSession(session)
        : undefined
      if (typeof preset !== 'string' || !preset) {
        throw new Error('Prompt Inject: current Agent Preset unavailable; cannot safely resolve preset template selections.')
      }
    }
    return resolveSelection(values, context?.agent?.session?.header?.cwd, preset).text
  })
  ctx.systemPrompt.section({ name: 'user:prompt-inject', order: 50, text: '{{dsh_prompt_inject_text}}' })

  // CST service + one-shot native restore. All host dependencies are optional reads
  // so that loading never fails when a host service is absent in a test harness.
  const cstValues = () => ({
    cstTemplates: config.cstTemplates?.get() ?? [],
    cstDefaultTemplate: config.cstDefaultTemplate?.get() ?? '',
    cstWorkspaceOverrides: config.cstWorkspaceOverrides?.get() ?? {},
    cstSelectionVersion: config.cstSelectionVersion?.get() ?? 0,
    cstPresetSelections: config.cstPresetSelections?.get() ?? {},
  })
  const cstDiagnostics = { restoreCount: 0, lastError: null, lastSkip: null }
  const getService = typeof ctx.get === 'function' ? (name) => ctx.get(name) : () => undefined
  const installCstService = (hostCtx) => {
    const read = typeof hostCtx.get === 'function' ? (name) => hostCtx.get(name) : () => undefined
    const sessionQuery = read('sessionQuery')
    const typert = read('typert')
    if (typeof hostCtx.provide !== 'function' || !sessionQuery || !typert) return undefined
    const service = new CstRemoteService(hostCtx, cstValues, cstDiagnostics)
    hostCtx.provide('cstService', service)
    return () => { /* Cordis disposes the provided service with this fiber */ }
  }
  if (typeof ctx.inject === 'function') {
    // Core services may still be loading when this plugin applies. Wait for
    // them in a child plugin so Prompt Inject remains usable without them.
    ctx.inject(['typert', 'sessionQuery'], (cstCtx) => {
      cstCtx.effect(() => installCstService(cstCtx), 'cst: host remote service')
    })
  } else {
    ctx.effect(() => installCstService(ctx), 'cst: host remote service')
  }
  if (typeof ctx.on === 'function') {
    // Event subscription itself does not need `agents` to be active yet.
    // Resolve that service inside the agent/created handler, when it exists.
    ctx.effect(
      () => installAutomaticRestore(ctx, cstValues, cstDiagnostics),
      'cst: automatic restore',
    )
  }
}
