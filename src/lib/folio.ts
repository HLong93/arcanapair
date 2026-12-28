import type {DateFields} from '../components/DateInstrument'
import type {CheckoutSku} from '../types/matrix'
import {restoreDraft} from './handoff'

export interface FolioDraft {
  dateA: DateFields
  dateB?: DateFields
  view: 'personal' | 'couples' | 'child' | 'gift'
  confirmedA: boolean
  confirmedB: boolean
}

export type OpenEdition = (sku: CheckoutSku, label: string, draft: FolioDraft) => void

function fieldsValid(date: DateFields) {
  return date && [date.day, date.month, date.year, date.name].every(x => typeof x === 'string' && x.length < 256)
}

export const loadFolio = () => restoreDraft<FolioDraft>(draft =>
  fieldsValid(draft.dateA) && (!draft.dateB || fieldsValid(draft.dateB)) &&
  ['personal','couples','child','gift'].includes(draft.view) &&
  typeof draft.confirmedA === 'boolean' && typeof draft.confirmedB === 'boolean')
