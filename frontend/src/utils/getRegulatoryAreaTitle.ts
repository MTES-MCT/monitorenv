import { getTitle } from 'domain/entities/layers/utils'

import { richTextToPlainText } from './richTextToPlainText'

export function getRegulatoryAreaTitle(polyName: string | undefined, resume: string | undefined): string | undefined {
  return getTitle(polyName && polyName.length > 0 ? polyName : richTextToPlainText(resume))
}
