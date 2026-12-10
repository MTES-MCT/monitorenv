import { Icon, Label, THEME } from '@mtes-mct/monitor-ui'
import { baseKeymap, toggleMark } from 'prosemirror-commands'
import { history, redo, undo } from 'prosemirror-history'
import { keymap } from 'prosemirror-keymap'
import {
  DOMParser as ProseMirrorDOMParser,
  DOMSerializer,
  type MarkType,
  type NodeType,
  Schema
} from 'prosemirror-model'
import { schema as basicSchema } from 'prosemirror-schema-basic'
import { addListNodes, liftListItem, splitListItem, wrapInList } from 'prosemirror-schema-list'
import { type Command, EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { useEffect, useId, useRef, useState } from 'react'
import styled from 'styled-components'

import 'prosemirror-view/style/prosemirror.css'

const schema = new Schema({
  marks: basicSchema.spec.marks,
  nodes: addListNodes(basicSchema.spec.nodes, 'paragraph block*', 'block')
})

const em = schema.marks.em as MarkType
const strong = schema.marks.strong as MarkType
const bulletList = schema.nodes.bullet_list as NodeType
const listItem = schema.nodes.list_item as NodeType

function parseHtml(html: string | undefined) {
  const { body } = new window.DOMParser().parseFromString(html ?? '', 'text/html')

  return ProseMirrorDOMParser.fromSchema(schema).parse(body)
}

export function sanitizeRichText(html: string | undefined): string | undefined {
  if (!html) {
    return undefined
  }

  const doc = parseHtml(html)
  if (doc.textContent.trim() === '') {
    return undefined
  }

  const container = document.createElement('div')
  container.appendChild(DOMSerializer.fromSchema(schema).serializeFragment(doc.content))

  return container.innerHTML
}

function serializeToHtml(state: EditorState): string | undefined {
  if (state.doc.textContent.trim() === '' && state.doc.childCount <= 1) {
    return undefined
  }

  const container = document.createElement('div')
  container.appendChild(DOMSerializer.fromSchema(schema).serializeFragment(state.doc.content))

  return container.innerHTML
}

function isMarkActive(state: EditorState, markType: MarkType) {
  const { $from, empty, from, to } = state.selection
  if (empty) {
    return !!markType.isInSet(state.storedMarks ?? $from.marks())
  }

  return state.doc.rangeHasMark(from, to, markType)
}

function isInBulletList(state: EditorState) {
  const { $from } = state.selection
  for (let { depth } = $from; depth > 0; depth -= 1) {
    if ($from.node(depth).type === bulletList) {
      return true
    }
  }

  return false
}

const toggleBulletList: Command = (state, dispatch) =>
  isInBulletList(state) ? liftListItem(listItem)(state, dispatch) : wrapInList(bulletList)(state, dispatch)

type ActiveFormats = {
  bold: boolean
  bulletList: boolean
  italic: boolean
}

function getActiveFormats(state: EditorState): ActiveFormats {
  return {
    bold: isMarkActive(state, strong),
    bulletList: isInBulletList(state),
    italic: isMarkActive(state, em)
  }
}

export type WysiwygFieldProps = {
  className?: string
  disabled?: boolean
  error?: string
  isRequired?: boolean
  label?: string
  name: string
  onChange?: (nextValue: string | undefined) => void
  placeholder?: string
  value?: string
}

export function WysiwygField({
  className,
  disabled = false,
  error,
  isRequired = false,
  label = undefined,
  name,
  onChange,
  placeholder,
  value
}: WysiwygFieldProps) {
  const id = useId()
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const lastEmittedValueRef = useRef<string | undefined>(value)
  const disabledRef = useRef(disabled)
  const [isEmpty, setIsEmpty] = useState(!value)
  const [activeFormats, setActiveFormats] = useState<ActiveFormats>({
    bold: false,
    bulletList: false,
    italic: false
  })
  onChangeRef.current = onChange
  disabledRef.current = disabled

  // Create the editor once
  useEffect(() => {
    if (!editorRef.current) {
      return undefined
    }

    const state = EditorState.create({
      doc: parseHtml(value),
      plugins: [
        history(),
        keymap({
          Enter: splitListItem(listItem),
          'Mod-b': toggleMark(strong),
          'Mod-B': toggleMark(strong),
          'Mod-i': toggleMark(em),
          'Mod-I': toggleMark(em),
          'Mod-y': redo,
          'Mod-z': undo,
          'Shift-Mod-z': redo
        }),
        keymap(baseKeymap)
      ]
    })

    const view = new EditorView(editorRef.current, {
      attributes: {
        ...(label ? { 'aria-labelledby': id } : { 'aria-label': placeholder ?? name }),
        'aria-multiline': 'true',
        role: 'textbox'
      },
      dispatchTransaction(transaction) {
        const nextState = view.state.apply(transaction)
        view.updateState(nextState)
        setActiveFormats(getActiveFormats(nextState))

        if (transaction.docChanged) {
          const nextValue = serializeToHtml(nextState)
          lastEmittedValueRef.current = nextValue
          setIsEmpty(!nextValue)
          onChangeRef.current?.(nextValue)
        }
      },
      editable: () => !disabledRef.current,
      state
    })
    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view || value === lastEmittedValueRef.current) {
      return
    }

    lastEmittedValueRef.current = value
    setIsEmpty(!value)
    view.updateState(EditorState.create({ doc: parseHtml(value), plugins: view.state.plugins }))
    setActiveFormats(getActiveFormats(view.state))
  }, [value])

  useEffect(() => {
    viewRef.current?.setProps({})
  }, [disabled])

  const runCommand = (command: Command) => {
    const view = viewRef.current
    if (!view || disabled) {
      return
    }

    command(view.state, view.dispatch)
    view.focus()
  }

  return (
    <Wrapper className={className}>
      {label && (
        <Label $hasError={!!error} $isDisabled={disabled} $isRequired={isRequired} id={id}>
          {label}
        </Label>
      )}
      <EditorBox $hasError={!!error} $isDisabled={disabled}>
        <Toolbar aria-label="Mise en forme" role="toolbar">
          <ToolbarButton
            $isActive={activeFormats.bold}
            aria-pressed={activeFormats.bold}
            disabled={disabled}
            onClick={() => runCommand(toggleMark(strong))}
            onMouseDown={event => event.preventDefault()}
            title="Gras (Ctrl+B)"
            type="button"
          >
            <b>B</b>
          </ToolbarButton>
          <ToolbarButton
            $isActive={activeFormats.italic}
            aria-pressed={activeFormats.italic}
            disabled={disabled}
            onClick={() => runCommand(toggleMark(em))}
            onMouseDown={event => event.preventDefault()}
            title="Italique (Ctrl+I)"
            type="button"
          >
            <i>I</i>
          </ToolbarButton>
          <ToolbarButton
            $isActive={activeFormats.bulletList}
            aria-pressed={activeFormats.bulletList}
            disabled={disabled}
            onClick={() => runCommand(toggleBulletList)}
            onMouseDown={event => event.preventDefault()}
            title="Liste à puces"
            type="button"
          >
            <Icon.ListLines size={16} />
          </ToolbarButton>
        </Toolbar>
        <Editor ref={editorRef} $isEmpty={isEmpty} $placeholder={placeholder} data-name={name} />
      </EditorBox>
    </Wrapper>
  )
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`

const EditorBox = styled.div<{ $hasError: boolean; $isDisabled: boolean }>`
  background-color: ${p => (p.$isDisabled ? p.theme.color.cultured : p.theme.color.gainsboro)};
  border: 1px solid ${p => (p.$hasError ? p.theme.color.maximumRed : p.theme.color.gainsboro)};
  display: flex;
  flex-direction: column;

  &:focus-within {
    border-color: ${p => p.$hasError && p.theme.color.maximumRed};
  }
`

const Toolbar = styled.div`
  background-color: ${p => p.theme.color.white};
  border-bottom: 1px solid ${p => p.theme.color.lightGray};
  display: flex;
  gap: 4px;
  padding: 4px;
`

const ToolbarButton = styled.button<{ $isActive: boolean }>`
  align-items: center;
  background-color: ${p => (p.$isActive ? p.theme.color.blueGray25 : 'transparent')};
  color: ${p => (p.$isActive ? p.theme.color.blueGray : p.theme.color.gunMetal)};
  display: flex;
  font-size: 14px;
  height: 24px;
  justify-content: center;
  padding: 0;
  width: 24px;

  &:hover:not(:disabled) {
    background-color: ${p => p.theme.color.blueGray25};
  }

  &:disabled {
    color: ${p => p.theme.color.slateGray};
    cursor: not-allowed;
  }
`

const Editor = styled.div<{ $isEmpty: boolean; $placeholder: string | undefined }>`
  position: relative;

  .ProseMirror {
    color: ${p => p.theme.color.gunMetal};
    font-size: 13px;
    line-height: 1.5;
    min-height: 80px;
    outline: none;
    padding: 6px 8px;

    p {
      margin: 0;
    }

    ul {
      margin: 0;
      padding-left: 20px;
      list-style: disc;
    }
  }

  ${p =>
    p.$isEmpty &&
    p.$placeholder &&
    `
    &::before {
      color: ${THEME.color.slateGray};
      content: ${JSON.stringify(p.$placeholder)};
      font-size: 13px;
      font-style: italic;
      left: 8px;
      pointer-events: none;
      position: absolute;
      top: 6px;
    }
  `}
`
