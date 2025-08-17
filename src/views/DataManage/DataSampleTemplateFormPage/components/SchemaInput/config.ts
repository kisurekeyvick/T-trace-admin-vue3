export type Field = {
  label: string
  prop?: string
  props?: string
  type?: string
  children?: Field[]
}

export const getProp = (f: Field) => (f.prop ?? f.props ?? '').trim()