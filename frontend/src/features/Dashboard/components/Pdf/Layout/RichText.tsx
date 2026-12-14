import { sanitizeRichText } from '@components/WysiwygField'
import { THEME } from '@mtes-mct/monitor-ui'
import { StyleSheet, Text, View } from '@react-pdf/renderer'
import { Fragment, type ReactNode } from 'react'

import { Dot } from '../icons/Dot'

const styles = StyleSheet.create({
  bold: {
    fontWeight: 'bold'
  },
  italic: {
    fontStyle: 'italic'
  },
  listItem: {
    flexDirection: 'row'
  },
  listItemContent: {
    flex: 1
  },
  listItemDot: {
    paddingLeft: 2,
    paddingRight: 2
  }
})

const isElement = (node: ChildNode): node is Element => node.nodeType === Node.ELEMENT_NODE

function renderInline(node: ChildNode, key: number): ReactNode {
  if (!isElement(node)) {
    return node.textContent
  }

  const children = Array.from(node.childNodes).map((child, index) => renderInline(child, index))

  switch (node.tagName) {
    case 'STRONG':
      return (
        <Text key={key} style={styles.bold}>
          {children}
        </Text>
      )
    case 'EM':
      return (
        <Text key={key} style={styles.italic}>
          {children}
        </Text>
      )
    case 'BR':
      return '\n'
    default:
      return <Fragment key={key}>{children}</Fragment>
  }
}

function renderBlock(node: ChildNode, key: number): ReactNode {
  if (!isElement(node)) {
    return node.textContent?.trim() ? <Text key={key}>{node.textContent}</Text> : null
  }

  const children = Array.from(node.childNodes)

  switch (node.tagName) {
    case 'P':
      return (
        <Text key={key}>{children.length > 0 ? children.map((child, index) => renderInline(child, index)) : ' '}</Text>
      )
    case 'UL':
    case 'OL':
      return <View key={key}>{children.map((child, index) => renderBlock(child, index))}</View>
    case 'LI':
      return (
        <View key={key} style={styles.listItem}>
          <View style={styles.listItemDot}>
            <Dot color={THEME.color.gunMetal} size={3} />
          </View>
          <View style={styles.listItemContent}>{children.map((child, index) => renderBlock(child, index))}</View>
        </View>
      )
    default:
      return <Fragment key={key}>{children.map((child, index) => renderBlock(child, index))}</Fragment>
  }
}

export function RichText({ fallback, value }: { fallback?: string; value?: string }) {
  if (!value?.trim()) {
    return fallback ? <Text>{fallback}</Text> : null
  }

  if (!/<[a-zA-Z/]/.test(value)) {
    return <Text>{value}</Text>
  }

  const html = sanitizeRichText(value)
  if (!html) {
    return fallback ? <Text>{fallback}</Text> : null
  }

  const { body } = new window.DOMParser().parseFromString(html, 'text/html')

  return <View>{Array.from(body.childNodes).map((child, index) => renderBlock(child, index))}</View>
}
