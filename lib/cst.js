// CST native message template: deterministic extraction, validation, and event rebase.
// Pure logic + Node crypto only; no model calls, no third-party context managers.
// Shared vocabulary with CST-Final-Theory-and-Specification-v1.0 §2–§4.
import { createHash, randomUUID } from 'node:crypto'

export const SCHEMA_VERSION = 'cst.native-message-template/1'
export const MESSAGE_DIALECT = 'dsh-0.3.0-rc.4'
export const MAX_MESSAGES = 2000
export const MAX_TOTAL_TEXT_CHARS = 2_000_000
export const MAX_IMPORT_BYTES = 12 * 1024 * 1024

export const ALLOWED_ROLES = new Set(['user', 'assistant'])
export const ALLOWED_SOURCE_KINDS = new Set(['user', 'model', 'compact-checkpoint'])
export const ALLOWED_BLOCK_TYPES = new Set(['text', 'reasoning'])
export const ALLOWED_EVENT_TYPES = new Set(['user/message', 'assistant/message'])
// ContextFormed union declared by @deepseek-ai/dsh-llm/src/message.ts.
export const ALLOWED_SOURCE_FORMS = new Set(['instructions', 'catalog', 'snapshot', 'notice', 'relay', 'recall'])

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']'
  const keys = Object.keys(value).sort().filter(k => value[k] !== undefined)
  return '{' + keys.map(k => JSON.stringify(k) + ':' + canonicalJson(value[k])).join(',') + '}'
}

export function sha256Hex(value) {
  return 'sha256:' + createHash('sha256').update(typeof value === 'string' ? value : canonicalJson(value), 'utf8').digest('hex')
}

export function templateDigest(template) {
  const copy = { ...template }
  delete copy.integrity
  return sha256Hex(copy)
}

function omission(omissions, reason) {
  const found = omissions.find(entry => entry.reason === reason)
  if (found) found.count += 1
  else omissions.push({ reason, count: 1 })
}

/**
 * Deterministically extract a CST Native Message Template from the current
 * effective surface events of one authorized source Session.
 * @param params - surfaceEvents in folded surface order, plus deriveEventMessage from DSH.
 * @returns schema-valid template with integrity digest.
 */
export function extractTemplate(params) {
  const {
    sessionId,
    dshVersion = MESSAGE_DIALECT,
    surfaceEvents,
    deriveEventMessage,
    createdAt = new Date().toISOString(),
    templateId = randomUUID(),
    surfaceDigest = '',
  } = params
  if (typeof sessionId !== 'string' || !sessionId) throw new Error('CST: source sessionId is required')
  if (!Array.isArray(surfaceEvents)) throw new Error('CST: surfaceEvents must be an array')
  if (typeof deriveEventMessage !== 'function') throw new Error('CST: deriveEventMessage is required')

  const messages = []
  const omissions = []
  const capabilities = new Set()

  for (let index = 0; index < surfaceEvents.length; index++) {
    const event = surfaceEvents[index]
    if (!event || typeof event !== 'object') { omission(omissions, 'unknown'); continue }
    const message = deriveEventMessage(event)
    if (!message) { omission(omissions, 'empty-projection'); continue }
    const role = message.role
    const sourceKind = message.source?.kind
    const sourceForm = message.source?.form
    const surfaceOp = event.surfaceOp

    // Only visible append nodes and native compact-checkpoint replacements are eligible.
    if (surfaceOp !== 'append' && !(sourceKind === 'compact-checkpoint' && surfaceOp && typeof surfaceOp === 'object')) {
      omission(omissions, 'replacement-non-checkpoint')
      continue
    }
    if (!ALLOWED_EVENT_TYPES.has(event.type) || !ALLOWED_ROLES.has(role)) {
      omission(omissions, 'event-type')
      continue
    }
    if (!ALLOWED_SOURCE_KINDS.has(sourceKind)) {
      omission(omissions, sourceKind === 'runtime-context' ? 'runtime-context' : 'untrusted-source')
      continue
    }
    if (role === 'user' && sourceKind !== 'user' && sourceKind !== 'compact-checkpoint') {
      omission(omissions, 'untrusted-source')
      continue
    }
    if (role === 'assistant' && sourceKind !== 'model') {
      omission(omissions, 'untrusted-assistant')
      continue
    }
    if (sourceForm !== undefined && !ALLOWED_SOURCE_FORMS.has(sourceForm)) {
      omission(omissions, 'unknown-source-form')
      continue
    }

    const content = []
    for (const block of message.content || []) {
      if (!ALLOWED_BLOCK_TYPES.has(block.type)) {
        omission(omissions, block.type === 'tool-call' ? 'tool-call' : block.type === 'file' || block.type === 'image' ? 'media' : 'unknown-block')
        continue
      }
      if (typeof block.text !== 'string') { omission(omissions, 'invalid-block'); continue }
      content.push({ type: block.type, text: block.text })
      capabilities.add(block.type)
    }
    if (content.length === 0) {
      omission(omissions, 'empty-after-filter')
      continue
    }
    messages.push({
      index: messages.length,
      role,
      sourceKind,
      ...(sourceForm === undefined ? {} : { sourceForm }),
      content,
      provenance: {
        eventType: event.type,
        sourceEventSeq: event.seq,
        sourceSurfaceIndex: index,
        sourceMessageId: message.id,
        origin: 'visible-surface',
        ...(sourceKind === 'compact-checkpoint' && message.source?.compactionId !== undefined
          ? { compactionId: message.source.compactionId }
          : {}),
      },
    })
  }

  const template = {
    schemaVersion: SCHEMA_VERSION,
    templateId,
    createdAt,
    source: {
      sessionId,
      dshVersion,
      selection: 'visible-surface',
      ...(surfaceDigest ? { surfaceDigest } : {}),
    },
    compatibility: {
      messageDialect: MESSAGE_DIALECT,
      capabilities: [...capabilities].sort(),
    },
    messages,
    omissions,
  }
  template.integrity = { algorithm: 'sha256', digest: templateDigest(template) }
  return template
}

/** Fail-closed validation of an imported or stored CST template. */
export function validateTemplate(template) {
  if (!template || typeof template !== 'object' || Array.isArray(template)) return 'CST: template must be an object'
  const topKeys = new Set(['schemaVersion', 'templateId', 'createdAt', 'source', 'compatibility', 'messages', 'omissions', 'integrity'])
  for (const key of Object.keys(template)) if (!topKeys.has(key)) return 'CST: forbidden field ' + key
  if (template.schemaVersion !== SCHEMA_VERSION) return 'CST: unsupported schemaVersion'
  if (typeof template.templateId !== 'string' || !template.templateId) return 'CST: missing templateId'
  if (typeof template.createdAt !== 'string' || !template.createdAt || Number.isNaN(Date.parse(template.createdAt))) return 'CST: missing or invalid createdAt'
  if (!template.source || typeof template.source !== 'object' || Array.isArray(template.source)) return 'CST: missing source'
  for (const key of Object.keys(template.source)) {
    if (!['sessionId', 'dshVersion', 'selection', 'surfaceDigest'].includes(key)) return 'CST: forbidden source field ' + key
  }
  if (typeof template.source.sessionId !== 'string' || !template.source.sessionId) return 'CST: missing source.sessionId'
  if (typeof template.source.dshVersion !== 'string' || !template.source.dshVersion) return 'CST: missing source.dshVersion'
  if (template.source.selection !== 'visible-surface') return 'CST: unsupported source.selection'
  if (template.source.surfaceDigest !== undefined && (typeof template.source.surfaceDigest !== 'string' || !/^fnv1a:[0-9a-f]{8}$/.test(template.source.surfaceDigest))) {
    return 'CST: invalid source.surfaceDigest'
  }
  if (!template.compatibility || typeof template.compatibility !== 'object' || Array.isArray(template.compatibility)) {
    return 'CST: missing compatibility'
  }
  for (const key of Object.keys(template.compatibility)) {
    if (key !== 'messageDialect' && key !== 'capabilities') return 'CST: forbidden compatibility field ' + key
  }
  if (template.compatibility.messageDialect !== MESSAGE_DIALECT) return 'CST: unsupported messageDialect'
  if (!Array.isArray(template.compatibility.capabilities) || template.compatibility.capabilities.some(c => !ALLOWED_BLOCK_TYPES.has(c))) {
    return 'CST: invalid capabilities'
  }
  if (new Set(template.compatibility.capabilities).size !== template.compatibility.capabilities.length) return 'CST: duplicate capabilities'
  if (!Array.isArray(template.messages)) return 'CST: messages must be an array'
  if (template.messages.length === 0) return 'CST: empty template'
  if (template.messages.length > MAX_MESSAGES) return 'CST: too many messages'
  if (!template.integrity || template.integrity.algorithm !== 'sha256'
    || typeof template.integrity.digest !== 'string'
    || !/^sha256:[0-9a-f]{64}$/.test(template.integrity.digest)) return 'CST: missing or invalid integrity'
  if (Object.keys(template.integrity).some(key => key !== 'algorithm' && key !== 'digest')) return 'CST: forbidden integrity field'
  // Reject forbidden top-level fields before digest check.
  for (const key of ['seed', 'system', 'tools', 'replayState', 'permissions', 'approvals', 'events']) {
    if (Object.hasOwn(template, key)) return 'CST: forbidden field ' + key
  }
  let totalChars = 0
  for (let i = 0; i < template.messages.length; i++) {
    const m = template.messages[i]
    if (!m || typeof m !== 'object' || Array.isArray(m)) return 'CST: invalid message at ' + i
    if (m.index !== i) return 'CST: non-sequential message index at ' + i
    if (!ALLOWED_ROLES.has(m.role)) return 'CST: forbidden role at ' + i
    if (!ALLOWED_SOURCE_KINDS.has(m.sourceKind)) return 'CST: forbidden sourceKind at ' + i
    if (m.role === 'user' && m.sourceKind === 'model') return 'CST: role/source mismatch at ' + i
    if (m.role === 'assistant' && m.sourceKind !== 'model') return 'CST: role/source mismatch at ' + i
    if (m.sourceForm !== undefined && !ALLOWED_SOURCE_FORMS.has(m.sourceForm)) return 'CST: forbidden sourceForm at ' + i
    if (!Array.isArray(m.content) || m.content.length === 0) return 'CST: empty content at ' + i
    for (const block of m.content) {
      if (!block || typeof block !== 'object' || !ALLOWED_BLOCK_TYPES.has(block.type) || typeof block.text !== 'string') {
        return 'CST: forbidden content block at ' + i
      }
      if (m.role === 'user' && block.type !== 'text') return 'CST: forbidden content block at ' + i
      if (Object.keys(block).some(k => k !== 'type' && k !== 'text')) return 'CST: extra content block field at ' + i
      totalChars += block.text.length
    }
    const p = m.provenance
    if (!p || typeof p !== 'object' || Array.isArray(p)) return 'CST: missing provenance at ' + i
    for (const key of Object.keys(p)) {
      if (!['eventType', 'sourceEventSeq', 'sourceSurfaceIndex', 'sourceMessageId', 'origin', 'compactionId'].includes(key)) {
        return 'CST: forbidden provenance field at ' + i
      }
    }
    if (typeof p.eventType !== 'string' || !ALLOWED_EVENT_TYPES.has(p.eventType)) return 'CST: invalid provenance.eventType at ' + i
    if (p.eventType !== (m.role === 'user' ? 'user/message' : 'assistant/message')) return 'CST: provenance/role mismatch at ' + i
    if (p.origin !== 'visible-surface') return 'CST: invalid provenance.origin at ' + i
    if (!Number.isSafeInteger(p.sourceEventSeq) || p.sourceEventSeq < 0) return 'CST: invalid provenance.sourceEventSeq at ' + i
    if (!Number.isSafeInteger(p.sourceSurfaceIndex) || p.sourceSurfaceIndex < 0) return 'CST: invalid provenance.sourceSurfaceIndex at ' + i
    if (typeof p.sourceMessageId !== 'string' || !p.sourceMessageId) return 'CST: invalid provenance.sourceMessageId at ' + i
    if (m.sourceKind === 'compact-checkpoint') {
      if (typeof p.compactionId !== 'string' || !p.compactionId) return 'CST: missing provenance.compactionId at ' + i
    } else if (p.compactionId !== undefined) return 'CST: invalid provenance.compactionId at ' + i
    if (Object.hasOwn(m, 'replayState') || Object.hasOwn(m, 'source')) return 'CST: forbidden message metadata at ' + i
    const allowedMessageKeys = new Set(['index', 'role', 'sourceKind', 'sourceForm', 'content', 'provenance'])
    if (Object.keys(m).some(k => !allowedMessageKeys.has(k))) return 'CST: forbidden message field at ' + i
  }
  if (totalChars > MAX_TOTAL_TEXT_CHARS) return 'CST: template exceeds text budget'
  if (!Array.isArray(template.omissions)) return 'CST: missing omissions'
  for (const entry of template.omissions) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) || typeof entry.reason !== 'string'
      || Object.keys(entry).some(k => k !== 'reason' && k !== 'count')
      || !Number.isSafeInteger(entry.count) || entry.count < 1) {
      return 'CST: invalid omissions entry'
    }
  }
  if (templateDigest(template) !== template.integrity.digest) return 'CST: integrity digest mismatch'
  return null
}

/**
 * Rebase a validated template into native DSH append events (seq from 0).
 * Target constructors generate fresh message IDs; source IDs stay in provenance.
 */
export function rebaseTemplateToEvents(template, helpers) {
  const error = validateTemplate(template)
  if (error) throw new Error(error)
  const { createUserMessage, createAssistantMessage, now = Date.now() } = helpers || {}
  if (typeof createUserMessage !== 'function' || typeof createAssistantMessage !== 'function') {
    throw new Error('CST: native message constructors are required')
  }
  return template.messages.map((m, seq) => {
    const content = m.content.map(block => ({ type: block.type, text: block.text }))
    if (m.role === 'user') {
      const source = { kind: m.sourceKind }
      if (m.sourceKind === 'compact-checkpoint' && m.provenance.compactionId) source.compactionId = m.provenance.compactionId
      if (m.sourceForm !== undefined && typeof m.sourceForm === 'string') source.form = m.sourceForm
      return {
        seq,
        time: now,
        type: 'user/message',
        data: createUserMessage({ content, source }),
        surfaceOp: 'append',
      }
    }
    return {
      seq,
      time: now,
      type: 'assistant/message',
      data: {
        message: createAssistantMessage({
          content,
          source: { provider: 'cst-restored', model: 'cst-restored' },
        }),
        turn: 0,
        step: 0,
        stream: [],
      },
      surfaceOp: 'append',
    }
  })
}

/** Unique template name: source Session name first, then " (2)", " (3)", ... */
export function uniqueTemplateName(desired, existingNames) {
  const base = typeof desired === 'string' && desired.trim() ? desired.trim() : 'CST 模板'
  const used = new Set(existingNames || [])
  if (!used.has(base)) return base
  let n = 2
  while (used.has(base + ' (' + n + ')')) n++
  return base + ' (' + n + ')'
}

/** Resolve which CST template applies to a new target Session from preset binding and default only. */
export function resolveCstSelection(config, _cwd, presetId, templates = []) {
  const version = config.cstSelectionVersion || 0
  if (version !== 0 && version !== 1) return { mode: 'none', selected: '', status: 'invalid' }
  const selections = version === 1 ? (config.cstPresetSelections || {}) : {}
  const choice = presetId && Object.hasOwn(selections, presetId) ? selections[presetId] : { mode: 'default' }
  if (!choice || !['default', 'none', 'template'].includes(choice.mode)) return { mode: 'none', selected: '', status: 'invalid' }
  if (choice.mode === 'none') return { mode: 'none', selected: '', status: 'disabled' }
  // Legacy cstWorkspaceOverrides remain loadable configuration but never participate
  // in CST selection. Workspace-level selection belongs only to Prompt Inject.
  const selected = choice.mode === 'template' ? choice.template : config.cstDefaultTemplate
  if (choice.mode === 'template' && (typeof selected !== 'string' || !selected)) return { mode: 'template', selected: '', status: 'invalid' }
  if (!selected) return { mode: 'none', selected: '', status: 'none' }
  if (Array.isArray(templates) && templates.length > 0) {
    const matches = templates.filter(t => t && t.name === selected)
    if (matches.length !== 1) return { mode: 'template', selected, status: matches.length ? 'ambiguous' : 'missing' }
  }
  return { mode: 'template', selected, status: 'resolved' }
}

/** Structural fingerprint of one restored-equivalent native message; ignores source message IDs. */
export function messageFingerprint(message) {
  return sha256Hex(canonicalJson({
    role: message.role,
    sourceKind: message.sourceKind ?? message.source?.kind ?? null,
    content: (message.content || [])
      .filter(b => ALLOWED_BLOCK_TYPES.has(b.type))
      .map(b => [b.type, b.text]),
  }))
}

/** True when a session's visible non-system surface already starts with the template's messages. */
export function surfaceStartsWithTemplate(surfaceEvents, template, deriveEventMessage) {
  if (!Array.isArray(surfaceEvents) || !template?.messages?.length || typeof deriveEventMessage !== 'function') return false
  const expected = template.messages.map(messageFingerprint)
  const actual = []
  for (const event of surfaceEvents) {
    const message = deriveEventMessage(event)
    if (message && ALLOWED_ROLES.has(message.role)
      && ALLOWED_SOURCE_KINDS.has(message.source?.kind)
      && (message.source?.form === undefined || ALLOWED_SOURCE_FORMS.has(message.source.form))
      && (message.content || []).some(b => ALLOWED_BLOCK_TYPES.has(b.type))) {
      actual.push(messageFingerprint(message))
    }
    if (actual.length >= expected.length) break
  }
  return actual.length === expected.length && expected.every((fp, i) => fp === actual[i])
}
