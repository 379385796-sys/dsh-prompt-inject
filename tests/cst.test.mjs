import test from 'node:test'
import assert from 'node:assert/strict'
import {
  SCHEMA_VERSION, extractTemplate, validateTemplate, rebaseTemplateToEvents,
  uniqueTemplateName, resolveCstSelection, templateDigest,
  canonicalJson, messageFingerprint, surfaceStartsWithTemplate, ALLOWED_SOURCE_FORMS,
} from '../lib/cst.js'
import { commitCstHistory, surfaceFingerprint } from '../lib/cst-host.js'

let seqId = 0
const msg = (role, source, content, extra = {}) => ({ id: 'src-' + (++seqId), role, source, content, ...extra })
const ev = (seq, type, data, surfaceOp = 'append', extra = {}) => ({ seq, time: 1700000000000 + seq, type, data, surfaceOp, ...extra })
function deriveEventMessage(event) {
  if (!event || !event.surfaceOp) return null
  if (event.type === 'user/message') return event.data
  if (['system/message', 'developer/message', 'assistant/message', 'tool/result'].includes(event.type)) return event.data.message
  return null
}
function fixtureEvents() {
  seqId = 0
  return [
    ev(0, 'system/message', { message: msg('system', { kind: 'system-prompt' }, [{ type: 'text', text: 'OLD-SYSTEM' }]) }),
    ev(1, 'user/message', msg('user', { kind: 'user' }, [{ type: 'text', text: 'U1' }])),
    ev(2, 'assistant/message', { message: msg('assistant', { kind: 'model', provider: 'p', model: 'm', replayState: { response: { kind: 'deepseek-messages', version: 1, model: 'm' }, blocks: [] } }, [
      { type: 'reasoning', text: 'R1' }, { type: 'text', text: 'A1' },
      { type: 'tool-call', id: 'c1', name: 'old_tool', arguments: '{}' },
    ]), turn: 1, step: 1, stream: [] }),
    ev(3, 'tool/result', { message: { ...msg('tool', { kind: 'tool', callId: 'c1' }, [{ type: 'text', text: 'OLD-RESULT' }]), toolCallId: 'c1' }, turn: 1, step: 1 }),
    ev(4, 'developer/message', { message: msg('developer', { kind: 'tool-registry' }, [{ type: 'tool-removal', toolName: 'old_tool' }]) }),
    ev(5, 'user/message', msg('user', { kind: 'runtime-context', form: 'snapshot', sections: [] }, [{ type: 'text', text: 'OLD-RUNTIME' }])),
    ev(6, 'user/message', msg('user', { kind: 'compact-checkpoint', compactionId: 'cmp-1' }, [{ type: 'text', text: 'SUMMARY' }]), { op: 'replace', startSeq: 1, endSeq: 1 }, { sourceEventSeqs: [1] }),
    ev(7, 'user/message', msg('user', { kind: 'user' }, [{ type: 'text', text: 'U2' }, { type: 'file', attachment: { attachmentId: 'a' } }])),
    ev(8, 'assistant/message', { message: msg('assistant', { kind: 'model', provider: 'p', model: 'm' }, [{ type: 'tool-call', id: 'c2', name: 'x', arguments: '{}' }]), turn: 2, step: 1, stream: [] }),
    ev(9, 'turn/start', { turn: 1 }),
  ]
}

test('deterministic extraction keeps native roles/reasoning/checkpoint and strips execution state', () => {
  seqId = 0
  const fixed = { templateId: 'fixed-template-id', createdAt: '2026-12-24T00:00:00Z' }
  const t1 = extractTemplate({ sessionId: 'synthetic-src', surfaceEvents: fixtureEvents(), deriveEventMessage, ...fixed })
  const t2 = extractTemplate({ sessionId: 'synthetic-src', surfaceEvents: fixtureEvents(), deriveEventMessage, ...fixed })
  assert.equal(t1.schemaVersion, SCHEMA_VERSION)
  assert.equal(validateTemplate(t1), null)
  assert.equal(t1.integrity.digest, t2.integrity.digest)
  assert.deepEqual(t1.messages.map(m => `${m.role}:${m.sourceKind}`), [
    'user:user', 'assistant:model', 'user:compact-checkpoint', 'user:user',
  ])
  assert.deepEqual(t1.messages[1].content, [{ type: 'reasoning', text: 'R1' }, { type: 'text', text: 'A1' }])
  assert.equal(JSON.stringify(t1).includes('OLD-SYSTEM'), false)
  assert.equal(JSON.stringify(t1).includes('OLD-RUNTIME'), false)
  assert.equal(JSON.stringify(t1).includes('OLD-RESULT'), false)
  assert.equal(JSON.stringify(t1).includes('replayState'), false)
  assert.equal(JSON.stringify(t1.messages).includes('tool-call'), false)
  const reasons = t1.omissions.map(o => o.reason)
  assert.ok(reasons.includes('event-type'))
  assert.ok(reasons.includes('runtime-context'))
  assert.ok(reasons.includes('tool-call'))
  assert.ok(reasons.includes('media'))
  assert.ok(reasons.includes('empty-after-filter'))
})

test('template integrity rejects tampered content or unsupported schema', () => {
  const t = extractTemplate({ sessionId: 'synthetic-src', surfaceEvents: fixtureEvents(), deriveEventMessage })
  const tampered = structuredClone(t)
  tampered.messages[0].content[0].text = 'TAMPERED'
  assert.match(validateTemplate(tampered), /integrity digest mismatch/)
  assert.match(validateTemplate({ ...t, schemaVersion: 'cst.native-message-template/9' }), /unsupported schemaVersion/)
  assert.match(validateTemplate({ ...t, seed: [] }), /forbidden field/)
  assert.equal(templateDigest(t), t.integrity.digest)
})

test('rebase produces contiguous native append events with fresh ids and no replayState', () => {
  const t = extractTemplate({ sessionId: 'synthetic-src', surfaceEvents: fixtureEvents(), deriveEventMessage })
  let counter = 0
  const events = rebaseTemplateToEvents(t, {
    createUserMessage: ({ content, source }) => ({ id: 'new-user-' + (++counter), role: 'user', content, source }),
    createAssistantMessage: ({ content, source }) => ({ id: 'new-assistant-' + (++counter), role: 'assistant', content, source }),
  })
  assert.equal(events.length, 4)
  assert.deepEqual(events.map(e => e.seq), [0, 1, 2, 3])
  assert.ok(events.every(e => e.surfaceOp === 'append'))
  assert.deepEqual(events.map(e => e.type), ['user/message', 'assistant/message', 'user/message', 'user/message'])
  assert.equal(events[1].data.message.source.provider, 'cst-restored')
  assert.equal('replayState' in events[1].data.message.source, false)
  assert.equal(events[1].data.message.content.some(b => b.type === 'tool-call'), false)
  assert.equal(events[2].data.source.kind, 'compact-checkpoint')
  // adapter pairing invariant (no dangling tool_use)
  let pending = new Set()
  for (const e of events) {
    const m = e.type === 'user/message' ? e.data : e.data.message
    if (m.role === 'assistant') pending = new Set(m.content.filter(b => b.type === 'tool-call').map(b => b.id))
    else if (m.role === 'user' && pending.size > 0) assert.fail('unresolved tool calls')
  }
  assert.equal(pending.size, 0)
})

test('one-shot restore admits the target system prompt inside the first restored step', async () => {
  const t = extractTemplate({ sessionId: 'synthetic-src', surfaceEvents: fixtureEvents(), deriveEventMessage })
  let appended
  const agent = {
    id: 'target-agent',
    session: { append(batch) { appended = batch } },
    // agent/created is announced while AgentLoop runs its creation maintenance.
    phase: { kind: 'maintenance', lastTurn: 0 },
    ctx: {
      systemPrompt: {
        async assemble() {
          return { systemUpdates: () => [{ message: { role: 'system', source: { kind: 'system-prompt' }, content: [{ type: 'text', text: 'TARGET-SYSTEM' }] } }] }
        },
      },
    },
    model: { current: () => undefined },
  }
  await commitCstHistory(agent, t, { get: () => undefined })
  assert.ok(Array.isArray(appended) && appended.length > 0)
  assert.deepEqual(appended.slice(0, 4).map(([type]) => type), [
    'turn/start', 'step/start', 'system/message', 'user/message',
  ])
  const system = appended[2][1].message
  assert.equal(system.content[0].text, 'TARGET-SYSTEM')
  assert.equal(appended[2][1].turn, 1)
  assert.equal(appended[2][1].step, 1)
  const assistant = appended.find(([type]) => type === 'assistant/message')
  assert.equal(assistant[1].turn, 1)
  assert.equal(assistant[1].step, 1)
  assert.equal(appended.at(-1)[0], 'turn/end')
  assert.equal(JSON.stringify(appended).includes('OLD-SYSTEM'), false)
  assert.equal(agent.phase.lastTurn, appended.filter(([type]) => type === 'turn/end').length)
})

test('unique naming and preset selection default to no automatic restore', () => {
  assert.equal(uniqueTemplateName('My Session', ['Other']), 'My Session')
  assert.equal(uniqueTemplateName('My Session', ['My Session']), 'My Session (2)')
  assert.equal(uniqueTemplateName('My Session', ['My Session', 'My Session (2)']), 'My Session (3)')
  const cfg = { cstDefaultTemplate: '', cstSelectionVersion: 1, cstPresetSelections: {}, cstWorkspaceOverrides: {} }
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard').status, 'none')
  cfg.cstPresetSelections.standard = { mode: 'template', template: 'T' }
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard').selected, 'T')
  cfg.cstWorkspaceOverrides['D:/w'] = ''
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard').selected, 'T') // explicit preset overrides workspace
  cfg.cstPresetSelections.standard = { mode: 'default' }
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard').status, 'none')
  cfg.cstWorkspaceOverrides['D:/w'] = 'W'
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard').selected, '') // legacy workspace override ignored
  cfg.cstDefaultTemplate = 'D'
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard').selected, 'D')
})

test('strict template validation rejects schema, whitelist and integrity violations', () => {
  const base = extractTemplate({ sessionId: 'synthetic-src', surfaceEvents: fixtureEvents(), deriveEventMessage })
  assert.equal(validateTemplate(base), null)
  const mutate = fn => { const t = structuredClone(base); fn(t); return t }
  assert.match(validateTemplate(mutate(t => { t.integrity.digest = 'sha256:' + 'z'.repeat(64) })), /invalid integrity/)
  assert.match(validateTemplate(mutate(t => { t.compatibility.messageDialect = 'other' })), /messageDialect/)
  assert.match(validateTemplate(mutate(t => {
    t.messages[0].sourceForm = 'cst-forged'
    t.integrity.digest = templateDigest(t)
  })), /forbidden sourceForm/)
  assert.match(validateTemplate(mutate(t => {
    t.messages[0].content[0].url = 'https://evil.invalid'
    t.integrity.digest = templateDigest(t)
  })), /extra content block field/)
  assert.match(validateTemplate(mutate(t => {
    t.messages[0].provenance.origin = 'untrusted'
    t.integrity.digest = templateDigest(t)
  })), /provenance.origin/)
  assert.match(validateTemplate(mutate(t => {
    t.messages[0].extra = true
    t.integrity.digest = templateDigest(t)
  })), /forbidden message field/)
  assert.match(validateTemplate(mutate(t => {
    t.omissions = [{ reason: 'tool-call', count: 0 }]
    t.integrity.digest = templateDigest(t)
  })), /invalid omissions entry/)
  assert.match(validateTemplate(mutate(t => {
    delete t.messages[2].provenance.compactionId
    t.integrity.digest = templateDigest(t)
  })), /missing provenance\.compactionId/)
  assert.match(validateTemplate(mutate(t => {
    t.messages[0].provenance.eventType = 'assistant/message'
    t.integrity.digest = templateDigest(t)
  })), /provenance\/role mismatch/)
  assert.match(validateTemplate(mutate(t => {
    t.unknownField = true
    t.integrity.digest = templateDigest(t)
  })), /forbidden field unknownField/)
  assert.ok(ALLOWED_SOURCE_FORMS.has('snapshot'))
})

test('selection reports missing or ambiguous bindings and ignores legacy workspace overrides', () => {
  const cfg = {
    cstDefaultTemplate: 'Deleted',
    cstSelectionVersion: 1,
    cstPresetSelections: { standard: { mode: 'default' } },
    cstWorkspaceOverrides: { ['E:' + String.fromCharCode(92)]: 'Root' },
  }
  assert.equal(resolveCstSelection(cfg, 'E:' + String.fromCharCode(92), 'standard', [{ name: 'Root' }]).selected, 'Deleted')
  assert.equal(resolveCstSelection(cfg, 'E:/', 'standard', [{ name: 'Root' }]).status, 'missing')
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard', [{ name: 'Root' }]).status, 'missing')
  cfg.cstDefaultTemplate = 'Root'
  assert.equal(resolveCstSelection(cfg, 'D:/w', 'standard', [{ name: 'Root' }, { name: 'Root' }]).status, 'ambiguous')
})

test('fingerprints match native and template message shapes and detect tampering', () => {
  const t = extractTemplate({ sessionId: 'synthetic-src', surfaceEvents: fixtureEvents(), deriveEventMessage })
  const native = fixtureEvents().filter(e => e.surfaceOp === 'append' && t.messages.some(m => m.provenance.sourceEventSeq === e.seq))
    .map(e => deriveEventMessage(e))
  assert.equal(messageFingerprint(t.messages[0]), messageFingerprint(native[0]))
  assert.equal(surfaceStartsWithTemplate(fixtureEvents(), t, deriveEventMessage), true)
  const tampered = structuredClone(t)
  tampered.messages[0].content[0].text = 'CHANGED'
  assert.equal(surfaceStartsWithTemplate(fixtureEvents(), tampered, deriveEventMessage), false)
  assert.equal(canonicalJson({ a: undefined, b: 1 }), '{"b":1}')
})

test('surface provenance digest is always canonical eight-digit hex', () => {
  let short = ''
  for (let i = 0; i < 100; i++) {
    const digest = surfaceFingerprint([{ seq: i, type: 'user/message', surfaceOp: 'append' }])
    assert.match(digest, /^fnv1a:[0-9a-f]{8}$/)
    if (digest.startsWith('fnv1a:0')) { short = digest; break }
  }
  assert.ok(short, 'expected to cover a hash with a leading zero digit')
})
