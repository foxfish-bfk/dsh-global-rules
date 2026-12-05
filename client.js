window.__ModuleLoader__.load({
  id: '@local/dsh-global-rules',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PANEL_ID = 'global-rules'
    const API = '/global-rules/api'
    const MAX_TEXT = 20000

    const TOKENS = {
      labelPrimary: 'var(--dsw-alias-label-primary, #1f2328)',
      labelSecondary: 'var(--dsw-alias-label-secondary, #656d76)',
      labelTertiary: 'var(--dsw-alias-label-tertiary, #8b949e)',
      labelOnBrand: 'var(--dsw-alias-label-primary-foreground, #ffffff)',
      bgBase: 'var(--dsw-alias-bg-base, #ffffff)',
      bgLayer1: 'var(--dsw-alias-bg-layer-1, #f7f8fa)',
      bgLayer2: 'var(--dsw-alias-bg-layer-2, #eef1f4)',
      borderL1: 'var(--dsw-alias-border-l1, #e6e8eb)',
      borderL2: 'var(--dsw-alias-border-l2, #d0d7de)',
      brand: 'var(--dsw-alias-brand-primary, #2f6feb)',
      error: 'var(--dsw-alias-state-error-primary, #cf222e)',
      success: 'var(--dsw-alias-state-success-primary, #1a7f37)',
    }

    const RETRY_BUTTON_STYLE = {
      flex: 'none',
      height: 28,
      padding: '0 12px',
      border: `1px solid ${TOKENS.borderL2}`,
      borderRadius: 8,
      background: TOKENS.bgBase,
      color: TOKENS.labelPrimary,
      fontFamily: 'inherit',
      fontSize: 12,
      lineHeight: '18px',
      cursor: 'pointer',
    }

    const TITLE_ID = `${PANEL_ID}-title`
    const RULES_HEADING_ID = `${PANEL_ID}-rules-title`
    const EDITOR_TEXT_ID = `${PANEL_ID}-editor-text`

    const COPY_ZH = {
      localeTag: 'zh-CN',
      label: '全局规则',
      title: '全局规则',
      description: '把助手需要长期遵守的规则拆成多条分别维护：每条都能单独启用、编辑或删除。总开关开启后，所有已启用的规则会在每次请求时作为系统提示的一部分。',
      masterLabel: '全局规则总开关',
      masterOn: '已开启',
      masterOff: '已关闭',
      masterBusy: '更新中…',
      masterUnavailable: '暂不可用',
      rulesTitle: '规则',
      ruleCount: (count) => `${count} 条`,
      create: '创建',
      createAria: '创建新规则',
      empty: '还没有规则。点「创建」写下第一条。',
      editAria: (index) => `编辑第 ${index} 条规则`,
      toggleAria: (index) => `第 ${index} 条规则启用状态`,
      statusOn: '启用',
      statusOff: '停用',
      createTitle: '新建规则',
      editTitle: (index) => `编辑第 ${index} 条规则`,
      fieldLabel: '规则内容',
      textareaLabel: (index) => `第 ${index} 条规则内容`,
      placeholder: '例如：\n- 回答使用简体中文；\n- 改动文件前先说明计划和影响；\n- 不确定的事实先查证再回答。',
      ruleSwitchLabel: '启用这条规则',
      enableHint: '启用这条规则',
      save: '保存',
      saving: '保存中…',
      cancel: '取消',
      delete: '删除',
      confirmDelete: '确认删除',
      deletePrompt: '再点一次「确认删除」即可永久删除这条规则。',
      deleteAria: (index) => `删除第 ${index} 条规则`,
      confirmDeleteAria: (index) => `确认删除第 ${index} 条规则`,
      shortcutHint: (key) => `按 ${key} 保存`,
      remaining: (count) => `还可输入 ${count} 字符`,
      overLimit: (excess) => `超出上限 ${excess} 字符，请删减后再保存`,
      emptyRule: '（这条规则还没有内容）',
      totalChars: (count) => `总字数 · ${count} 字符`,
      lastSaved: (time) => `最近保存：${time}`,
      neverSaved: '尚未保存过',
      retry: '重试',
      loadFailed: (detail) => `加载失败：${detail}`,
      saveFailed: (detail) => `保存失败：${detail}`,
      toggleFailed: (detail) => `开关更新失败：${detail}`,
      invalidResponse: '服务器返回了无法识别的数据',
      unknownError: '未知错误',
      statusLoading: '正在加载…',
      statusSaving: '保存中…',
      statusToggling: '正在更新开关…',
      statusClean: '已同步',
      statusFailed: '加载失败',
      noticeSaved: '已保存',
      noticeCreated: '已创建新规则',
      noticeDeleted: '已删除规则',
      createRejected: '服务器没有接受这条新规则，可能已达到规则条数上限。',
      noticeMasterOn: '总开关已开启，启用中的规则会从下一条回复开始生效',
      noticeMasterOff: '总开关已关闭，所有规则暂时不会生效',
    }

    const COPY_EN = {
      localeTag: 'en-US',
      label: 'Global rules',
      title: 'Global rules',
      description: 'Keep the rules the assistant should follow over time as separate entries: each one can be enabled, edited, or deleted on its own. When the master switch is on, every enabled rule joins the system prompt on each request.',
      masterLabel: 'Global rules switch',
      masterOn: 'On',
      masterOff: 'Off',
      masterBusy: 'Updating…',
      masterUnavailable: 'Unavailable',
      rulesTitle: 'Rules',
      ruleCount: (count) => `${count} ${count === 1 ? 'rule' : 'rules'}`,
      create: 'Create',
      createAria: 'Create a new rule',
      empty: 'No rules yet. Click "Create" to write your first one.',
      editAria: (index) => `Edit rule ${index}`,
      toggleAria: (index) => `Rule ${index} enabled state`,
      statusOn: 'Enabled',
      statusOff: 'Disabled',
      createTitle: 'New rule',
      editTitle: (index) => `Edit rule ${index}`,
      fieldLabel: 'Rule text',
      textareaLabel: (index) => `Text of rule ${index}`,
      placeholder: 'For example:\n- Answer in English.\n- Explain the plan and impact before changing files.\n- Verify uncertain facts before answering.',
      ruleSwitchLabel: 'Enable this rule',
      enableHint: 'Enable this rule',
      save: 'Save',
      saving: 'Saving…',
      cancel: 'Cancel',
      delete: 'Delete',
      confirmDelete: 'Confirm delete',
      deletePrompt: 'Click "Confirm delete" again to delete this rule permanently.',
      deleteAria: (index) => `Delete rule ${index}`,
      confirmDeleteAria: (index) => `Confirm deleting rule ${index}`,
      shortcutHint: (key) => `Press ${key} to save`,
      remaining: (count) => `${count} characters left`,
      overLimit: (excess) => `${excess} characters over the limit; trim the text before saving`,
      emptyRule: '(This rule is empty)',
      totalChars: (count) => `Total · ${count} ${count === 1 ? 'character' : 'characters'}`,
      lastSaved: (time) => `Last saved: ${time}`,
      neverSaved: 'Not saved yet',
      retry: 'Retry',
      loadFailed: (detail) => `Could not load: ${detail}`,
      saveFailed: (detail) => `Could not save: ${detail}`,
      toggleFailed: (detail) => `Could not update the switch: ${detail}`,
      invalidResponse: 'The server returned an unrecognized response.',
      unknownError: 'Unknown error',
      statusLoading: 'Loading…',
      statusSaving: 'Saving…',
      statusToggling: 'Updating switch…',
      statusClean: 'Up to date',
      statusFailed: 'Could not load',
      noticeSaved: 'Saved',
      noticeCreated: 'Rule created',
      noticeDeleted: 'Rule deleted',
      createRejected: 'The server did not accept this new rule, possibly because the rule limit has been reached.',
      noticeMasterOn: 'Master switch on: enabled rules apply from your next reply.',
      noticeMasterOff: 'Master switch off: no rules are applied right now.',
    }

    function documentLanguage() {
      try {
        if (typeof document === 'undefined' || document.documentElement === null) return ''
        return typeof document.documentElement.lang === 'string'
          ? document.documentElement.lang.trim().toLowerCase()
          : ''
      } catch {
        return ''
      }
    }

    function isChineseDocument() {
      return documentLanguage().indexOf('zh') === 0
    }

    function currentCopy() {
      return isChineseDocument() ? COPY_ZH : COPY_EN
    }

    function frameTopPadding() {
      try {
        const root = typeof document === 'undefined' ? null : document.documentElement
        if (root !== null && root.dataset !== undefined && root.dataset.platform === 'darwin') {
          return 'calc(32px + var(--dsh-frame-top-clearance, 0px))'
        }
      } catch {
        return '32px'
      }
      return '32px'
    }

    function prefersCommandKey() {
      try {
        if (typeof navigator === 'undefined' || navigator === null) return false
        const platform = typeof navigator.platform === 'string' ? navigator.platform : ''
        const agent = typeof navigator.userAgent === 'string' ? navigator.userAgent : ''
        return /mac|iphone|ipad|ipod/i.test(`${platform} ${agent}`)
      } catch {
        return false
      }
    }

    function errorDetail(error) {
      if (error !== null && typeof error === 'object' && typeof error.message === 'string') {
        const message = error.message.trim()
        if (message !== '') return message
      }
      if (typeof error === 'string' && error.trim() !== '') return error.trim()
      return ''
    }

    function newRuleId() {
      try {
        if (typeof crypto !== 'undefined' && crypto !== null && typeof crypto.randomUUID === 'function') {
          return `rule-${crypto.randomUUID()}`
        }
      } catch {
        return ''
      }
      return ''
    }

    function fallbackRuleId(seed) {
      const stamp = Date.now().toString(36)
      const random = Math.random().toString(36).slice(2, 10)
      return `rule-${stamp}-${seed}-${random}`
    }

    function createRuleId() {
      const generated = newRuleId()
      return generated !== '' ? generated : fallbackRuleId('new')
    }

    function normalizeRule(value, index) {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
      const text = typeof value.text === 'string' ? value.text.slice(0, MAX_TEXT) : ''
      let id = ''
      if (typeof value.id === 'string') id = value.id.trim()
      else if (typeof value.id === 'number' && Number.isFinite(value.id)) id = String(value.id)
      if (id === '') id = `local-${index + 1}`
      return {
        id,
        text,
        enabled: value.enabled !== false,
        savedAt: typeof value.savedAt === 'string' && value.savedAt !== '' ? value.savedAt : null,
      }
    }

    function normalizeState(value) {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
      const source = Array.isArray(value.rules) ? value.rules : []
      const rules = []
      for (let index = 0; index < source.length; index += 1) {
        const rule = normalizeRule(source[index], index)
        if (rule !== null) rules.push(rule)
      }
      return {
        version: 2,
        enabled: value.enabled === true,
        rules,
        savedAt: typeof value.savedAt === 'string' && value.savedAt !== '' ? value.savedAt : null,
      }
    }

    function formatSavedAt(value, localeTag) {
      if (typeof value !== 'string' || value === '') return null
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return null
      try {
        return date.toLocaleString(localeTag, {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      } catch {
        return value
      }
    }

    async function requestState(method, payload) {
      const init = {
        method,
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { accept: 'application/json' },
      }

      if (payload !== undefined) {
        init.headers['content-type'] = 'application/json'
        init.body = JSON.stringify(payload)
      }

      const response = await fetch(`${API}/state`, init)
      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (!response.ok) {
        const detail = data !== null && typeof data === 'object' && typeof data.error === 'string'
          ? data.error.trim()
          : ''
        throw new Error(detail === '' ? `HTTP ${response.status}` : detail)
      }

      return data
    }

    async function sendRules(rules) {
      const payload = {
        rules: rules.map((rule) => ({ id: rule.id, text: rule.text, enabled: rule.enabled })),
      }
      const raw = await requestState('POST', payload)
      const next = normalizeState(raw)
      if (next === null) throw new Error('invalid state payload')
      return next
    }

    function statusDot(color) {
      return h('span', {
        'aria-hidden': 'true',
        style: {
          display: 'inline-block',
          flex: 'none',
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: color,
        },
      })
    }

    function previewText(text) {
      const trimmed = text.trim()
      if (trimmed === '') return ''
      return trimmed.length > 160 ? `${trimmed.slice(0, 160)}…` : trimmed
    }

    function totalChars(rules) {
      let total = 0
      for (let index = 0; index < rules.length; index += 1) total += rules[index].text.length
      return total
    }

    function indexOfRule(rules, id) {
      for (let index = 0; index < rules.length; index += 1) {
        if (rules[index].id === id) return index
      }
      return -1
    }

    function Icon(props) {
      const size = props !== null
        && typeof props === 'object'
        && Number.isFinite(props.size)
        && props.size > 0
        ? props.size
        : 18
      const active = props !== null && typeof props === 'object' && props.active === true

      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: active ? 1.8 : 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
        h('rect', { x: 4, y: 3, width: 16, height: 18, rx: 2.5 }),
        h('path', { d: 'M8 8h8M8 12h5' }),
        h('path', { d: 'M8 16l2.2 2.2L16.5 13.5' })
      )
    }

    function GearIcon(props) {
      const size = props !== null && typeof props === 'object' && Number.isFinite(props.size) && props.size > 0
        ? props.size
        : 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
        h('circle', { cx: 12, cy: 12, r: 3.1 }),
        h('path', {
          d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
        })
      )
    }

    function Switch(props) {
      const options = props !== null && typeof props === 'object' ? props : {}
      const checked = options.checked === true
      const disabled = options.disabled === true
      const small = options.size === 'sm'
      const label = typeof options.label === 'string' ? options.label : ''
      const onChange = typeof options.onChange === 'function' ? options.onChange : null
      const width = small ? 32 : 40
      const height = small ? 18 : 22
      const knob = height - 6
      const knobLeft = checked ? width - knob - 3 : 3

      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked,
        'aria-label': label === '' ? undefined : label,
        disabled,
        onClick: onChange === null ? undefined : () => {
          onChange(!checked)
        },
        style: {
          position: 'relative',
          flex: 'none',
          width,
          height,
          padding: 0,
          border: '1px solid transparent',
          borderRadius: height / 2,
          background: checked ? TOKENS.brand : TOKENS.borderL2,
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.55 : 1,
          transition: 'background-color 120ms ease, opacity 120ms ease',
        },
      },
        h('span', {
          'aria-hidden': 'true',
          style: {
            position: 'absolute',
            top: 3,
            left: knobLeft,
            width: knob,
            height: knob,
            boxSizing: 'border-box',
            borderRadius: '50%',
            background: TOKENS.bgBase,
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
            transition: 'left 120ms ease',
          },
        })
      )
    }

    function RuleRow(props) {
      const copy = props.copy
      const rule = props.rule
      const index = props.index
      const disabled = props.disabled === true
      const [hovered, setHovered] = React.useState(false)
      const [gearHovered, setGearHovered] = React.useState(false)
      const preview = previewText(rule.text)

      return h('li', {
        onMouseEnter: () => {
          setHovered(true)
        },
        onMouseLeave: () => {
          setHovered(false)
          setGearHovered(false)
        },
        style: {
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          padding: '12px 14px',
          border: `1px solid ${hovered ? TOKENS.brand : TOKENS.borderL1}`,
          borderRadius: 10,
          background: TOKENS.bgBase,
          opacity: rule.enabled ? 1 : 0.82,
          transition: 'border-color 120ms ease, opacity 120ms ease',
        },
      },
        h('span', {
          'aria-hidden': 'true',
          style: {
            flex: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 22,
            height: 22,
            marginTop: 1,
            borderRadius: 6,
            background: TOKENS.bgLayer2,
            color: TOKENS.labelSecondary,
            fontSize: 12,
            fontWeight: 600,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          },
        }, String(index)),
        h('div', {
          style: {
            flex: '1 1 auto',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          },
        },
          preview === ''
            ? h('span', {
              style: {
                fontSize: 13,
                lineHeight: '20px',
                color: TOKENS.labelTertiary,
                fontStyle: 'italic',
                overflowWrap: 'anywhere',
              },
            }, copy.emptyRule)
            : h('p', {
              style: {
                margin: 0,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
                fontSize: 13,
                lineHeight: '20px',
                color: TOKENS.labelPrimary,
              },
            }, preview),
          h('span', {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              lineHeight: '18px',
              color: TOKENS.labelSecondary,
            },
          },
            statusDot(rule.enabled ? TOKENS.success : TOKENS.labelTertiary),
            rule.enabled ? copy.statusOn : copy.statusOff
          )
        ),
        h('div', {
          style: {
            display: 'inline-flex',
            flexWrap: 'nowrap',
            alignItems: 'center',
            gap: 8,
            flex: 'none',
            paddingTop: 2,
          },
        },
          h(Switch, {
            checked: rule.enabled,
            disabled,
            size: 'sm',
            label: copy.toggleAria(index),
            onChange: () => {
              props.onToggle(rule.id)
            },
          }),
          h('button', {
            type: 'button',
            'aria-label': copy.editAria(index),
            title: copy.editAria(index),
            disabled,
            onClick: () => {
              props.onEdit(rule)
            },
            onMouseEnter: () => {
              setGearHovered(true)
            },
            onMouseLeave: () => {
              setGearHovered(false)
            },
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              padding: 0,
              border: `1px solid ${gearHovered && !disabled ? TOKENS.borderL2 : 'transparent'}`,
              borderRadius: 8,
              background: gearHovered && !disabled ? TOKENS.bgLayer1 : 'transparent',
              color: disabled ? TOKENS.labelTertiary : TOKENS.labelSecondary,
              cursor: disabled ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              transition: 'background-color 120ms ease, border-color 120ms ease',
            },
          }, h(GearIcon, { size: 16 }))
        )
      )
    }

    function Panel() {
      const copy = currentCopy()
      const [phase, setPhase] = React.useState('loading')
      const [state, setState] = React.useState(null)
      const [editingId, setEditingId] = React.useState(null)
      const [draft, setDraft] = React.useState(null)
      const [deleteArmed, setDeleteArmed] = React.useState(false)
      const [busy, setBusy] = React.useState(null)
      const [error, setError] = React.useState(null)
      const [notice, setNotice] = React.useState(null)
      const [editorFocused, setEditorFocused] = React.useState(false)

      const alive = React.useRef(true)
      const pending = React.useRef(null)
      const loadToken = React.useRef(0)
      const stateRef = React.useRef(null)
      const draftRef = React.useRef(null)
      const editingRef = React.useRef(null)
      const latest = React.useRef(null)

      stateRef.current = state
      draftRef.current = draft
      editingRef.current = editingId

      React.useEffect(() => {
        alive.current = true
        return () => {
          alive.current = false
        }
      }, [])

      async function load() {
        if (pending.current !== null) return
        pending.current = 'load'
        const token = loadToken.current + 1
        loadToken.current = token
        setPhase('loading')
        setError(null)
        setNotice(null)

        try {
          const raw = await requestState('GET')
          if (!alive.current || token !== loadToken.current) return
          const next = normalizeState(raw)
          if (next === null) throw new Error(copy.invalidResponse)
          setState(next)
          setPhase('ready')
        } catch (failure) {
          if (!alive.current || token !== loadToken.current) return
          setPhase('failed')
          setError({
            kind: 'load',
            message: copy.loadFailed(errorDetail(failure) || copy.unknownError),
            retry: () => {
              void load()
            },
          })
        } finally {
          if (pending.current === 'load') pending.current = null
        }
      }

      async function runRuleMutation(job) {
        if (pending.current !== null) return false
        const previous = stateRef.current
        pending.current = 'rules'
        setBusy('rules')
        setError(null)
        setNotice(null)

        if (job.optimistic === true && previous !== null) {
          setState({ ...previous, rules: job.nextRules })
        }

        try {
          const next = await sendRules(job.nextRules)
          if (!alive.current) return false
          setState(next)
          if (typeof job.onSuccess === 'function') job.onSuccess(next)
          return true
        } catch (failure) {
          if (!alive.current) return false
          if (job.optimistic === true && previous !== null) setState(previous)
          setError({
            kind: 'rules',
            message: job.failMessage(errorDetail(failure) || copy.unknownError),
            retry: typeof job.retry === 'function' ? job.retry : null,
          })
          return false
        } finally {
          if (pending.current === 'rules') pending.current = null
          if (alive.current) setBusy(null)
        }
      }

      function closeEditor() {
        setEditingId(null)
        setDraft(null)
        setDeleteArmed(false)
        setEditorFocused(false)
      }

      function openCreate() {
        if (pending.current !== null) return
        setEditingId('new')
        setDraft({ text: '', enabled: true })
        setDeleteArmed(false)
        setError(null)
        setNotice(null)
      }

      function openEdit(rule) {
        if (pending.current !== null) return
        setEditingId(rule.id)
        setDraft({ text: rule.text, enabled: rule.enabled })
        setDeleteArmed(false)
        setError(null)
        setNotice(null)
      }

      async function saveEdit() {
        const editing = editingRef.current
        const current = stateRef.current
        const draftNow = draftRef.current
        if (editing === null || current === null || draftNow === null) return
        if (pending.current !== null) return

        const text = draftNow.text
        const enabled = draftNow.enabled
        let nextRules
        let created = false
        let createdId = null

        if (editing === 'new') {
          createdId = createRuleId()
          nextRules = current.rules.concat([{
            id: createdId,
            text,
            enabled,
            savedAt: null,
          }])
          created = true
        } else {
          const index = indexOfRule(current.rules, editing)
          if (index < 0) {
            closeEditor()
            return
          }
          nextRules = current.rules.map((rule, position) => (
            position === index ? { ...rule, text, enabled } : rule
          ))
        }

        const total = totalChars(nextRules)
        if (total > MAX_TEXT) {
          setError({
            kind: 'rules',
            message: copy.overLimit(total - MAX_TEXT),
            retry: null,
          })
          setNotice(null)
          return
        }

        await runRuleMutation({
          nextRules,
          optimistic: false,
          failMessage: copy.saveFailed,
          retry: () => {
            void saveEdit()
          },
          onSuccess: (savedState) => {
            if (created) {
              const accepted = savedState.rules.some((rule) => rule.id === createdId)
                || savedState.rules.length > current.rules.length
              if (!accepted) {
                setError({
                  kind: 'rules',
                  message: copy.createRejected,
                  retry: null,
                })
                return
              }
            }
            closeEditor()
            setNotice(created ? copy.noticeCreated : copy.noticeSaved)
          },
        })
      }

      async function toggleRuleEnabled(id) {
        const current = stateRef.current
        if (current === null || pending.current !== null) return
        const index = indexOfRule(current.rules, id)
        if (index < 0) return
        const nextRules = current.rules.map((rule, position) => (
          position === index ? { ...rule, enabled: !rule.enabled } : rule
        ))
        await runRuleMutation({
          nextRules,
          optimistic: true,
          failMessage: copy.toggleFailed,
          retry: () => {
            void toggleRuleEnabled(id)
          },
        })
      }

      async function removeRule(id) {
        const current = stateRef.current
        if (current === null || pending.current !== null) return
        if (indexOfRule(current.rules, id) < 0) {
          closeEditor()
          return
        }
        const nextRules = current.rules.filter((rule) => rule.id !== id)
        setDeleteArmed(false)
        await runRuleMutation({
          nextRules,
          optimistic: false,
          failMessage: copy.saveFailed,
          retry: () => {
            void removeRule(id)
          },
          onSuccess: () => {
            closeEditor()
            setNotice(copy.noticeDeleted)
          },
        })
      }

      async function toggleMaster(nextEnabled) {
        const current = stateRef.current
        if (current === null || pending.current !== null) return
        if (nextEnabled === current.enabled) return
        pending.current = 'master'
        setBusy('master')
        setError(null)
        setNotice(null)
        setState({ ...current, enabled: nextEnabled })

        try {
          const raw = await requestState('POST', { enabled: nextEnabled })
          if (!alive.current) return
          const next = normalizeState(raw)
          if (next === null) throw new Error(copy.invalidResponse)
          setState(next)
          setNotice(nextEnabled ? copy.noticeMasterOn : copy.noticeMasterOff)
        } catch (failure) {
          if (!alive.current) return
          setState(current)
          setError({
            kind: 'master',
            message: copy.toggleFailed(errorDetail(failure) || copy.unknownError),
            retry: () => {
              void toggleMaster(nextEnabled)
            },
          })
        } finally {
          if (pending.current === 'master') pending.current = null
          if (alive.current) setBusy(null)
        }
      }

      function handleDraftText(event) {
        const raw = String(event.target.value ?? '')
        const next = raw.length > MAX_TEXT ? raw.slice(0, MAX_TEXT) : raw
        setDraft((previous) => (previous === null ? previous : { ...previous, text: next }))
        setNotice(null)
        setError(null)
      }

      function handleDraftEnabled(nextEnabled) {
        setDraft((previous) => (previous === null ? previous : { ...previous, enabled: nextEnabled }))
        setNotice(null)
      }

      function handleDeleteClick() {
        if (deleteArmed) {
          if (editingId !== null && editingId !== 'new') void removeRule(editingId)
          return
        }
        setDeleteArmed(true)
        setNotice(null)
        setError(null)
      }

      function retry() {
        if (error === null || typeof error.retry !== 'function') return
        const action = error.retry
        setError(null)
        void action()
      }

      React.useEffect(() => {
        void load()
      }, [])

      const rules = state === null ? [] : state.rules
      const enabled = state === null ? false : state.enabled
      const ready = phase === 'ready' && state !== null
      const busyMaster = busy === 'master'
      const busyRules = busy === 'rules'
      const canEdit = ready && busy === null
      const committedTotal = totalChars(rules)
      const editingRuleIndex = editingId === null || editingId === 'new'
        ? -1
        : indexOfRule(rules, editingId)
      const activeEditing = editingId === 'new'
        ? 'new'
        : editingRuleIndex >= 0
          ? editingId
          : null
      const editingExisting = editingRuleIndex >= 0
      const editingIndexLabel = editingExisting ? editingRuleIndex + 1 : rules.length + 1
      const otherTotal = activeEditing === null || activeEditing === 'new'
        ? committedTotal
        : totalChars(rules.filter((rule) => rule.id !== activeEditing))
      const draftLength = draft === null ? 0 : draft.text.length
      const remaining = MAX_TEXT - otherTotal
      const overLimit = activeEditing !== null && draft !== null && draftLength > remaining
      const canSaveEdit = ready && busy === null && activeEditing !== null && draft !== null && !overLimit
      const switchDisabled = !ready || busy !== null
      const shortcutKey = prefersCommandKey() ? '⌘S' : 'Ctrl+S'
      const formattedSavedAt = state === null || state.savedAt === null
        ? null
        : formatSavedAt(state.savedAt, copy.localeTag)
      const lastSaved = formattedSavedAt === null ? copy.neverSaved : copy.lastSaved(formattedSavedAt)

      const switchStateText = !ready
        ? copy.masterUnavailable
        : busyMaster
          ? copy.masterBusy
          : enabled
            ? copy.masterOn
            : copy.masterOff

      let statusText
      let statusTone = 'neutral'
      let statusLive = null
      let statusShowDot = true
      let statusDotColor = TOKENS.labelTertiary

      if (error !== null) {
        statusText = error.message
        statusTone = 'error'
        statusLive = 'alert'
        statusDotColor = TOKENS.error
      } else if (phase === 'loading') {
        statusText = copy.statusLoading
        statusLive = 'status'
        statusShowDot = false
      } else if (phase === 'failed') {
        statusText = copy.statusFailed
        statusTone = 'error'
        statusDotColor = TOKENS.error
      } else if (busyMaster) {
        statusText = copy.statusToggling
        statusLive = 'status'
        statusDotColor = TOKENS.brand
      } else if (busyRules) {
        statusText = copy.statusSaving
        statusLive = 'status'
        statusDotColor = TOKENS.brand
      } else if (notice !== null) {
        statusText = notice
        statusTone = 'success'
        statusLive = 'status'
        statusDotColor = TOKENS.success
      } else {
        statusText = copy.statusClean
        statusDotColor = TOKENS.success
      }

      const statusColor = statusTone === 'error'
        ? TOKENS.error
        : statusTone === 'success'
          ? TOKENS.success
          : TOKENS.labelSecondary
      const showFooterRetry = error !== null && typeof error.retry === 'function'
      const alertMessage = error !== null ? error.message : copy.loadFailed(copy.unknownError)
      const saveActive = canSaveEdit || busyRules

      latest.current = {
        editing: activeEditing,
        save: saveEdit,
      }

      React.useEffect(() => {
        function onKeyDown(event) {
          if (event.defaultPrevented || event.repeat) return
          if (event.altKey || event.shiftKey) return
          if (!event.metaKey && !event.ctrlKey) return
          if (String(event.key).toLowerCase() !== 's') return
          const snapshot = latest.current
          if (snapshot === null || snapshot.editing === null) return
          event.preventDefault()
          void snapshot.save()
        }

        window.addEventListener('keydown', onKeyDown)
        return () => {
          window.removeEventListener('keydown', onKeyDown)
        }
      }, [])

      const createButtonDisabled = !canEdit || activeEditing !== null
      const createButtonStyle = {
        flex: 'none',
        height: 28,
        padding: '0 14px',
        border: '1px solid transparent',
        borderRadius: 14,
        background: createButtonDisabled ? TOKENS.bgLayer2 : TOKENS.brand,
        color: createButtonDisabled ? TOKENS.labelTertiary : TOKENS.labelOnBrand,
        fontFamily: 'inherit',
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '18px',
        whiteSpace: 'nowrap',
        cursor: createButtonDisabled ? 'not-allowed' : 'pointer',
        transition: 'background-color 120ms ease, opacity 120ms ease',
      }

      const ghostButtonStyle = {
        flex: 'none',
        height: 28,
        padding: '0 12px',
        border: `1px solid ${TOKENS.borderL2}`,
        borderRadius: 8,
        background: TOKENS.bgBase,
        color: TOKENS.labelPrimary,
        fontFamily: 'inherit',
        fontSize: 12,
        lineHeight: '18px',
        cursor: busy !== null ? 'not-allowed' : 'pointer',
        opacity: busy !== null ? 0.6 : 1,
        whiteSpace: 'nowrap',
      }

      const saveButtonStyle = {
        flex: 'none',
        height: 28,
        padding: '0 14px',
        border: '1px solid transparent',
        borderRadius: 14,
        background: saveActive ? TOKENS.brand : TOKENS.bgLayer2,
        color: saveActive ? TOKENS.labelOnBrand : TOKENS.labelTertiary,
        fontFamily: 'inherit',
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '18px',
        whiteSpace: 'nowrap',
        cursor: busyRules ? 'progress' : canSaveEdit ? 'pointer' : 'not-allowed',
        opacity: busyRules ? 0.75 : 1,
        transition: 'background-color 120ms ease, opacity 120ms ease',
      }

      const deleteButtonStyle = {
        flex: 'none',
        height: 28,
        padding: '0 10px',
        border: `1px solid ${deleteArmed ? TOKENS.error : TOKENS.borderL1}`,
        borderRadius: 8,
        background: deleteArmed ? TOKENS.error : TOKENS.bgBase,
        color: deleteArmed ? TOKENS.labelOnBrand : TOKENS.error,
        fontFamily: 'inherit',
        fontSize: 12,
        lineHeight: '18px',
        cursor: busy !== null ? 'not-allowed' : 'pointer',
        opacity: busy !== null ? 0.6 : 1,
        whiteSpace: 'nowrap',
        transition: 'background-color 120ms ease',
      }

      function renderEditorCard(key) {
        const draftSafe = draft === null ? { text: '', enabled: true } : draft
        const editorDisabled = !ready || busy !== null
        const title = editingExisting ? copy.editTitle(editingIndexLabel) : copy.createTitle
        const textareaLabel = copy.textareaLabel(editingIndexLabel)
        const confirmLabel = deleteArmed ? copy.confirmDelete : copy.delete
        const confirmAria = deleteArmed
          ? copy.confirmDeleteAria(editingIndexLabel)
          : copy.deleteAria(editingIndexLabel)

        return h('li', {
          key,
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: '14px 14px 12px',
            border: `1px solid ${TOKENS.brand}`,
            borderRadius: 10,
            background: TOKENS.bgBase,
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
          },
        },
          h('div', {
            style: {
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              gap: '4px 10px',
            },
          },
            h('strong', {
              style: {
                fontSize: 13,
                fontWeight: 600,
                lineHeight: '20px',
                color: TOKENS.labelPrimary,
              },
            }, title),
            h('span', {
              style: {
                fontSize: 12,
                lineHeight: '18px',
                color: TOKENS.labelTertiary,
              },
            }, copy.fieldLabel)
          ),
          h('label', {
            htmlFor: EDITOR_TEXT_ID,
            style: {
              display: 'block',
              fontSize: 12,
              lineHeight: '18px',
              color: TOKENS.labelSecondary,
            },
          }, textareaLabel),
          h('textarea', {
            id: EDITOR_TEXT_ID,
            'aria-label': textareaLabel,
            value: draftSafe.text,
            disabled: editorDisabled,
            maxLength: MAX_TEXT,
            placeholder: copy.placeholder,
            onChange: handleDraftText,
            onFocus: () => {
              setEditorFocused(true)
            },
            onBlur: () => {
              setEditorFocused(false)
            },
            style: {
              display: 'block',
              width: '100%',
              minHeight: 120,
              boxSizing: 'border-box',
              resize: 'vertical',
              padding: '10px 12px',
              border: `1px solid ${editorFocused ? TOKENS.brand : TOKENS.borderL2}`,
              borderRadius: 8,
              background: TOKENS.bgBase,
              color: TOKENS.labelPrimary,
              fontFamily: 'inherit',
              fontSize: 14,
              lineHeight: 1.6,
              opacity: editorDisabled ? 0.7 : 1,
              transition: 'border-color 120ms ease, opacity 120ms ease',
            },
          }),
          h('div', {
            style: {
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '8px 10px',
              justifyContent: 'space-between',
            },
          },
            h('div', {
              style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minWidth: 0,
              },
            },
              h(Switch, {
                checked: draftSafe.enabled,
                disabled: editorDisabled,
                size: 'sm',
                label: copy.ruleSwitchLabel,
                onChange: handleDraftEnabled,
              }),
              h('span', {
                style: {
                  fontSize: 12,
                  lineHeight: '18px',
                  color: TOKENS.labelSecondary,
                },
              }, copy.enableHint)
            ),
            h('div', {
              style: {
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 8,
                marginLeft: 'auto',
              },
            },
              editingExisting && h('button', {
                type: 'button',
                disabled: busy !== null,
                'aria-label': confirmAria,
                onClick: handleDeleteClick,
                style: deleteButtonStyle,
              }, confirmLabel),
              deleteArmed && h('span', {
                role: 'status',
                'aria-live': 'polite',
                style: {
                  maxWidth: 240,
                  fontSize: 12,
                  lineHeight: '18px',
                  color: TOKENS.error,
                },
              }, copy.deletePrompt),
              h('button', {
                type: 'button',
                disabled: busy !== null,
                onClick: closeEditor,
                style: ghostButtonStyle,
              }, copy.cancel),
              h('button', {
                type: 'button',
                disabled: !canSaveEdit,
                'aria-label': copy.save,
                'aria-busy': busyRules ? 'true' : undefined,
                'aria-keyshortcuts': prefersCommandKey() ? 'Meta+S' : 'Control+S',
                onClick: () => {
                  void saveEdit()
                },
                style: saveButtonStyle,
              }, busyRules ? copy.saving : copy.save)
            )
          ),
          h('div', {
            style: {
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '4px 12px',
              justifyContent: 'space-between',
            },
          },
            h('span', {
              style: {
                fontSize: 12,
                lineHeight: '18px',
                color: overLimit ? TOKENS.error : TOKENS.labelTertiary,
                fontVariantNumeric: 'tabular-nums',
                overflowWrap: 'anywhere',
              },
            }, overLimit
              ? copy.overLimit(draftLength - remaining)
              : copy.remaining(Math.max(0, remaining - draftLength))),
            h('span', {
              style: {
                fontSize: 12,
                lineHeight: '18px',
                color: TOKENS.labelTertiary,
                whiteSpace: 'nowrap',
              },
            }, copy.shortcutHint(shortcutKey))
          )
        )
      }

      const listChildren = []
      if (activeEditing === 'new' && draft !== null) {
        listChildren.push(renderEditorCard(`editor-${PANEL_ID}-new`))
      }
      for (let index = 0; index < rules.length; index += 1) {
        const rule = rules[index]
        if (activeEditing === rule.id && draft !== null) {
          listChildren.push(renderEditorCard(`editor-${rule.id}`))
        } else {
          listChildren.push(h(RuleRow, {
            key: rule.id,
            copy,
            rule,
            index: index + 1,
            disabled: !canEdit,
            onEdit: openEdit,
            onToggle: (id) => {
              void toggleRuleEnabled(id)
            },
          }))
        }
      }

      const showEmpty = ready && rules.length === 0 && activeEditing === null

      return h('div', {
        style: {
          height: '100%',
          overflowY: 'auto',
          background: TOKENS.bgBase,
          color: TOKENS.labelPrimary,
          fontSize: 14,
          lineHeight: 1.6,
        },
      },
        h('div', {
          style: {
            maxWidth: 920,
            margin: '0 auto',
            padding: '32px clamp(20px, 4vw, 48px) 56px',
            paddingTop: frameTopPadding(),
            boxSizing: 'border-box',
          },
        },
          h('section', {
            'aria-labelledby': TITLE_ID,
            'aria-busy': phase === 'loading' || busy !== null ? 'true' : undefined,
            style: {
              boxSizing: 'border-box',
              padding: '20px clamp(16px, 2.4vw, 22px) 16px',
              border: `1px solid ${TOKENS.borderL1}`,
              borderRadius: 12,
              background: TOKENS.bgLayer1,
            },
          },
            h('div', {
              style: {
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                gap: '14px 16px',
                marginBottom: 18,
              },
            },
              h('div', { style: { flex: '1 1 320px', minWidth: 0 } },
                h('h1', {
                  id: TITLE_ID,
                  style: {
                    margin: 0,
                    fontSize: 20,
                    lineHeight: '28px',
                    fontWeight: 500,
                    color: TOKENS.labelPrimary,
                  },
                }, copy.title),
                h('p', {
                  style: {
                    margin: '4px 0 0',
                    maxWidth: '62ch',
                    fontSize: 13,
                    lineHeight: '20px',
                    color: TOKENS.labelSecondary,
                  },
                }, copy.description)
              ),
              h('div', {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginLeft: 'auto',
                  flex: 'none',
                  paddingTop: 3,
                },
              },
                h('span', {
                  style: {
                    fontSize: 12,
                    lineHeight: '18px',
                    whiteSpace: 'nowrap',
                    color: switchDisabled ? TOKENS.labelTertiary : TOKENS.labelSecondary,
                  },
                }, switchStateText),
                h(Switch, {
                  checked: enabled,
                  disabled: switchDisabled,
                  label: copy.masterLabel,
                  onChange: (next) => {
                    void toggleMaster(next)
                  },
                })
              )
            ),
            phase === 'failed' && h('div', {
              role: 'alert',
              style: {
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
                padding: '12px 14px',
                border: `1px solid ${TOKENS.error}`,
                borderRadius: 10,
                background: TOKENS.bgLayer2,
                color: TOKENS.error,
                fontSize: 13,
                lineHeight: '20px',
              },
            },
              h('span', {
                style: {
                  flex: '1 1 240px',
                  minWidth: 0,
                  overflowWrap: 'anywhere',
                },
              }, alertMessage),
              h('button', {
                type: 'button',
                onClick: retry,
                style: RETRY_BUTTON_STYLE,
              }, copy.retry)
            ),
            ready && h('div', null,
              h('div', {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px 12px',
                  marginBottom: 10,
                },
              },
                h('div', {
                  style: {
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 8,
                    flex: '1 1 auto',
                    minWidth: 0,
                  },
                },
                  h('h2', {
                    id: RULES_HEADING_ID,
                    style: {
                      margin: 0,
                      fontSize: 13,
                      fontWeight: 600,
                      lineHeight: '20px',
                      color: TOKENS.labelPrimary,
                    },
                  }, copy.rulesTitle),
                  h('span', {
                    style: {
                      fontSize: 12,
                      lineHeight: '18px',
                      color: TOKENS.labelTertiary,
                      fontVariantNumeric: 'tabular-nums',
                    },
                  }, copy.ruleCount(rules.length))
                ),
                h('button', {
                  type: 'button',
                  disabled: createButtonDisabled,
                  'aria-label': copy.createAria,
                  onClick: openCreate,
                  style: createButtonStyle,
                }, `+ ${copy.create}`)
              ),
              showEmpty
                ? h('p', {
                  style: {
                    margin: 0,
                    padding: '22px 14px',
                    border: `1px dashed ${TOKENS.borderL2}`,
                    borderRadius: 10,
                    background: TOKENS.bgBase,
                    color: TOKENS.labelSecondary,
                    fontSize: 13,
                    lineHeight: '20px',
                    textAlign: 'center',
                  },
                }, copy.empty)
                : h('ul', {
                  'aria-labelledby': RULES_HEADING_ID,
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    margin: 0,
                    padding: 0,
                    listStyle: 'none',
                  },
                }, listChildren)
            ),
            h('div', {
              style: {
                marginTop: 16,
                paddingTop: 14,
                borderTop: `1px solid ${TOKENS.borderL1}`,
              },
            },
              h('div', {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '4px 10px',
                  minHeight: 20,
                  fontSize: 13,
                  lineHeight: '20px',
                },
              },
                h('span', {
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    minWidth: 0,
                  },
                },
                  statusShowDot ? statusDot(statusDotColor) : null,
                  h('span', {
                    role: statusLive === null ? undefined : statusLive,
                    'aria-live': statusLive === 'status' ? 'polite' : undefined,
                    style: {
                      color: statusColor,
                      overflowWrap: 'anywhere',
                    },
                  }, statusText),
                  showFooterRetry && h('button', {
                    type: 'button',
                    onClick: retry,
                    style: RETRY_BUTTON_STYLE,
                  }, copy.retry)
                ),
                ready && h('span', {
                  style: {
                    color: TOKENS.labelTertiary,
                    whiteSpace: 'nowrap',
                    fontVariantNumeric: 'tabular-nums',
                  },
                }, copy.totalChars(committedTotal)),
                ready && h('span', {
                  'aria-hidden': 'true',
                  style: { color: TOKENS.labelTertiary },
                }, '·'),
                ready && h('span', {
                  style: {
                    color: TOKENS.labelTertiary,
                    whiteSpace: 'nowrap',
                    fontVariantNumeric: 'tabular-nums',
                  },
                }, lastSaved)
              )
            )
          )
        )
      )
    }

    return {
      name: '@local/dsh-global-rules',
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          // 每次投影重读：页面语言可能在 apply() 之后才就绪，固定字符串会取到英文。
          label: () => currentCopy().label,
        }, Icon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
        }, Panel))
      },
    }
  },
})
