import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'

/**
 * Liquid glass material shared by the avatar, close/back buttons, the tab bar and its
 * selected-tab capsule. Layers, bottom to top:
 *   .lg-backdrop  blur + saturation of what is behind; in Chromium also an SVG edge
 *                 refraction (#lg-refraction). Safari ignores that declaration and keeps the blur.
 *   (element)     layered light/dark gradient fill, inset shadows for a curved surface, ambient shadow
 *   .lg-rim       directional 1.5px specular edge: bright top-left, clear middle, catch-light bottom-right
 *   children      text and icons stay sharp above every layer
 * Styles live in src/styles/base.css; `variant` picks the material.
 */
type Variant = 'surface' | 'capsule'

function Layers({ variant }: { variant: Variant }) {
  return (
    <>
      {variant === 'surface' && <span className="lg-backdrop" aria-hidden="true" />}
      <span className="lg-rim" aria-hidden="true" />
    </>
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  children?: ReactNode
}

export const GlassButton = forwardRef<HTMLButtonElement, ButtonProps>(function GlassButton(
  { variant = 'surface', className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={`liquid-glass lg-${variant} lg-press ${className ?? ''}`} {...rest}>
      <Layers variant={variant} />
      {children}
    </button>
  )
})

interface DivProps extends HTMLAttributes<HTMLElement> {
  variant?: Variant
  as?: 'div' | 'nav' | 'span'
}

export function GlassSurface({ variant = 'surface', as: Tag = 'div', className, children, ...rest }: DivProps) {
  return (
    <Tag className={`liquid-glass lg-${variant} ${className ?? ''}`} {...rest}>
      <Layers variant={variant} />
      {children}
    </Tag>
  )
}

/**
 * SVG filter for edge refraction, referenced from CSS as url(#lg-refraction). The map is
 * neutral in the middle and ramps at the edges, so only the rim bends what is behind it.
 * Rendered once by the app shell.
 */
export function LiquidGlassFilter() {
  // Red channel: horizontal displacement; green channel: vertical. 128 = no shift.
  const ramp = (axis: 'x' | 'y') => {
    const c = (v: number) => (axis === 'x' ? `rgb(${v},0,0)` : `rgb(0,${v},0)`)
    const grad = axis === 'x' ? 'x1="0" y1="0" x2="1" y2="0"' : 'x1="0" y1="0" x2="0" y2="1"'
    return encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" preserveAspectRatio="none" viewBox="0 0 100 100"><defs><linearGradient id="g" ${grad}><stop offset="0" stop-color="${c(255)}"/><stop offset="0.16" stop-color="${c(128)}"/><stop offset="0.84" stop-color="${c(128)}"/><stop offset="1" stop-color="${c(0)}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/></svg>`,
    )
  }
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="lg-refraction" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feImage href={`data:image/svg+xml,${ramp('x')}`} preserveAspectRatio="none" result="rx" />
        <feImage href={`data:image/svg+xml,${ramp('y')}`} preserveAspectRatio="none" result="ry" />
        <feComposite in="rx" in2="ry" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="10" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}
