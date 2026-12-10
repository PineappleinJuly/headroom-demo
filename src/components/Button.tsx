import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type Variant =
  | 'primary' // 48 high, screen-level action
  | 'primarySmall' // 36 high, Home header
  | 'secondary' // 32 high gray pill
  | 'secondaryWhite' // 32 high, on a gray row
  | 'outline' // 32 high, 1.5px ink stroke
  | 'sheetSecondary' // 48 high gray, in bottom sheets

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant = 'primary', className, type = 'button', ...rest }: Props) {
  return <button type={type} className={`${styles.button} ${styles[variant]} ${className ?? ''}`} {...rest} />
}
