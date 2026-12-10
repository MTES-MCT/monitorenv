import { sanitizeRichText } from '@components/WysiwygField'
import { useMemo } from 'react'
import styled from 'styled-components'

type RichTextValueProps = {
  className?: string
  value?: string
}

export function RichTextValue({ className, value }: RichTextValueProps) {
  const html = useMemo(() => sanitizeRichText(value), [value])
  if (!html) {
    return null
  }

  return <Wrapper className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

const Wrapper = styled.div`
  p {
    margin: 0;
  }

  ul {
    margin: 0;
    padding-left: 20px;
    list-style: disc;
  }
`
