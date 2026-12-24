// Host half of CST: native deterministic extraction, Typert Remote service,
// and automatic one-shot restore into newly created blank Sessions.
// Uses only supported DSH 0.3.0-rc.4 host services; never modifies DSH main files.
import { createUserMessage, createAssistantMessage } from '@deepseek-ai/dsh-llm'
import { deriveEventMessage } from '@deepseek-ai/dsh-session'
import { bindTypertRemote } from '@deepseek-ai/dsh-typert-protocol'
import { assembleContextFor } from '@deepseek-ai/dsh-agent'
import { ToolStep } from '@deepseek-ai/dsh-tools/pipeline'
import {
  extractTemplate, validateTemplate, rebaseTemplateToEvents,
  resolveCstSelection, surfaceStartsWithTemplate,
} from './cst.js'

const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods'
const NON_SYSTEM_SURFACE_TYPES = new Set([
  'user/message', 'assistant/message', 'developer/message', 'tool/result', 'image/offload',
])

/** Plain-JS Typert Remote service exposed as ctx.remote.cst.* to the browser client. */
export class CstRemoteService {
  constructor(ctx, configValues, diagnostics) {
    this.ctx = ctx
    this.configValues = configValues
    this.diagnostics = diagnostics || { restoreCount: 0, lastError: null, lastSkip: null }
    this.typertRemote = bindTypertRemote(this, 'cstService', { namespace: 'cst' })
  }

  /** Extract a CST template from the current effective surface of an authorized source Session. */
  async extract(sessionId, displayTitle) {
    try {
      if (typeof sessionId !== 'string' || !sessionId) throw new Error('CST: sessionId is required')
      const query = this.ctx.get('sessionQuery')
      if (!query || typeof query.readSurface !== 'function') throw new Error('CST: sessionQuery.readSurface unavailable')
      const observation = await query.readSurface(sessionId)
      const surfaceEvents = observation.events || []
      const template = extractTemplate({
        sessionId,
        dshVersion: '0.3.0-rc.4',
        surfaceEvents,
        deriveEventMessage,
        surfaceDigest: surfaceFingerprint(surfaceEvents),
      })
      return {
        template,
        omissions: template.omissions,
        messageCount: template.messages.length,
        name: typeof displayTitle === 'string' && displayTitle.trim() ? displayTitle.trim() : sessionId,
      }
    } catch (error) {
      throw new Error('CST extract diagnostic: ' + (error?.stack || error))
    }
  }

  /** Full fail-closed validation for imported templates (used by the browser client). */
  validate(template) {
    const error = validateTemplate(template)
    return error ? { ok: false, error } : { ok: true }
  }

  /** Return version, capability and last diagnostic metadata. */
  status() {
    return {
      schemaVersion: 'cst.native-message-template/1',
      dshVersion: '0.3.0-rc.4',
      automaticRestore: true,
      restoreCount: this.diagnostics.restoreCount,
      lastError: this.diagnostics.lastError,
      lastSkip: this.diagnostics.lastSkip,
    }
  }
}

Object.defineProperty(CstRemoteService.prototype, REMOTE_METHOD_DESCRIPTOR, {
  configurable: true,
  value: {
    version: 1,
    methods: [
      { method: 'extract', invocation: { kind: 'direct' } },
      { method: 'validate', invocation: { kind: 'direct' } },
      { method: 'status', invocation: { kind: 'direct' } },
    ],
  },
})

export function surfaceFingerprint(events) {
  // Pure structural digest for provenance; no raw text leaves this function.
  let hash = 2166136261
  const text = JSON.stringify(events.map(e => [e.seq, e.type, e.surfaceOp]))
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return 'fnv1a:' + (hash >>> 0).toString(16).padStart(8, '0')
}

function findTemplate(config, name) {
  const list = config.cstTemplates || []
  const matches = list.filter(t => t && t.name === name)
  return matches.length === 1 ? matches[0] : null
}

/**
 * Commit the target's own system admission first, then append native CST
 * messages in ONE atomic Session.append(batch). DSH validates every batch
 * member and the surface fold before changing the log, so a rejected restore
 * leaves zero CST events rather than a partially restored Session.
 * Returns the number of restored messages.
 */
export async function commitCstHistory(agent, template, hostCtx, signal) {
  const error = validateTemplate(template)
  if (error) throw new Error(error)
  signal?.throwIfAborted?.()
  const events = rebaseTemplateToEvents(template, {
    createUserMessage,
    createAssistantMessage,
    now: Date.now(),
  })
  // Match AgentLoop's first-step assembly context. Sections such as the PTC
  // tool SDK are conditional on toolStep; omitting it would admit a partial
  // system prompt now and make AgentLoop append the missing section after the
  // restored history on the first request.
  const hostTools = typeof hostCtx?.get === 'function' ? hostCtx.get('tools') : undefined
  const tools = hostTools ?? agent.ctx?.tools
  const toolStep = tools && typeof tools.getAll === 'function' ? ToolStep.capture(tools, agent) : undefined
  const modelSelection = typeof agent.model?.current === 'function' ? agent.model.current() : undefined
  const assembly = await agent.ctx.systemPrompt.assemble({
    ...assembleContextFor(agent, signal),
    ...(modelSelection === undefined ? {} : { modelSelection }),
    ...(toolStep === undefined ? {} : { toolStep }),
  })
  const batch = buildRestoreBatch(events, assembly.systemUpdates(false))
  signal?.throwIfAborted?.()
  agent.session.append(batch)
  // AgentLoop already read phase.lastTurn from this blank Session before
  // agent/created fired. Advance that idle phase to the restored turn count so
  // the next real turn continues after the history instead of reopening turn 1.
  const restoredTurns = batch.reduce((count, [type]) => count + (type === 'turn/end' ? 1 : 0), 0)
  if ((agent.phase?.kind === 'idle' || agent.phase?.kind === 'maintenance')
    && typeof agent.phase.lastTurn === 'number') {
    agent.phase.lastTurn = restoredTurns
  }
  return events.length
}

/**
 * Build one valid native V4 history prefix. Restored messages are placed in
 * closed past turns/steps (positive coordinates), with the target's own system
 * prompt admitted inside the first restored step. This keeps the target
 * Session's current prompt, tools and model route; no source execution events
 * or source request headers are replayed.
 */
function buildRestoreBatch(events, systemUpdates) {
  const batch = []
  let turn = 0
  let open = false
  let pendingSystem = systemUpdates
  const openTurn = () => {
    turn++
    batch.push(['turn/start', { turn }], ['step/start', { turn, step: 1 }])
    open = true
    if (pendingSystem) {
      for (const update of pendingSystem) {
        batch.push(['system/message', { turn, step: 1, message: update.message }, update.intent])
      }
      pendingSystem = null
    }
  }
  const closeTurn = () => {
    batch.push(['step/end', { turn, step: 1 }], ['turn/end', { turn, reason: { kind: 'completed' } }])
    open = false
  }
  for (let index = 0; index < events.length; index++) {
    if (!open) openTurn()
    const event = events[index]
    if (event.type === 'assistant/message') {
      event.data.turn = turn
      event.data.step = 1
    }
    batch.push([event.type, event.data, { surfaceOp: event.surfaceOp }])
    const next = events[index + 1]
    // A turn stays open across consecutive user prompts and assistant
    // responses. A new user prompt after an assistant response starts the
    // next past turn, matching the native turn boundary.
    if (!next || (event.type === 'assistant/message' && next.type === 'user/message')
      || (event.type === 'user/message' && next.type === 'user/message')) {
      closeTurn()
    }
  }
  if (open) closeTurn()
  if (pendingSystem) {
    openTurn()
    closeTurn()
  }
  return batch
}

/** Install the automatic one-shot restore listener on agent/created. */
export function installAutomaticRestore(ctx, configValues, diagnostics) {
  const diag = diagnostics || { restoreCount: 0, lastError: null, lastSkip: null }
  const restored = new Set()
  ctx.on('agent/disposed', ({ agent }) => { restored.delete(agent.id) })
  ctx.on('agent/created', async ({ agent, source, signal }) => {
    // 'startup' = fresh Session creation; 'resume'/'clear'/'compact' must never re-restore.
    if (source !== 'startup') return
    if (restored.has(agent.id)) return
    const session = agent?.session
    if (!session) return
    if (session.header?.origin === 'subagent' || session.header?.origin === 'side' || session.header?.origin === 'rewind') return
    if (session.header?.isSeeded === true) { diag.lastSkip = 'seeded session'; return }
    const boundary = ctx.get('agents')?.turnBoundaryOf?.(session)
    if (boundary && (boundary.lastTurn !== 0 || boundary.openTurnStartSeq !== null)) {
      diag.lastSkip = 'non-zero turn boundary'
      return
    }
    const config = configValues()
    let presetId
    try {
      presetId = ctx.get('agentPresets')?.presetForSession?.(session)
    } catch {
      presetId = undefined
    }
    const selection = resolveCstSelection(config, session.header?.cwd, presetId, config.cstTemplates)
    if (selection.status !== 'resolved' || !selection.selected) {
      diag.lastSkip = selection.status
      return
    }
    const entry = findTemplate(config, selection.selected)
    if (!entry) return
    // Blankness guard survives restart, exception and fork lifecycles: never append CST
    // messages into a Session that already has non-system surface content.
    const events = await session.readEvents()
    signal?.throwIfAborted?.()
    const nonSystem = events.filter(e => e.surfaceOp && NON_SYSTEM_SURFACE_TYPES.has(e.type))
    if (nonSystem.length > 0) {
      diag.lastSkip = surfaceStartsWithTemplate(nonSystem, entry.template, deriveEventMessage)
        ? 'already restored'
        : 'non-blank target'
      return
    }
    restored.add(agent.id)
    try {
      await commitCstHistory(agent, entry.template, ctx, signal)
      diag.restoreCount++
    } catch (error) {
      restored.delete(agent.id)
      // Fail closed without blocking Session creation: atomic append guarantees no
      // partial CST history, and the error is recorded in diagnostics/status().
      diag.lastError = String(error?.message || error)
      diag.lastSkip = 'restore failed (fail-closed)'
      const logger = typeof ctx.get === 'function' ? ctx.get('logger') : undefined
      logger?.warn?.(`CST: restore failed for Session ${session.id}: ${diag.lastError}`)
    }
  })
}
