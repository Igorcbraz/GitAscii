import { type ReactNode, useLayoutEffect, useRef } from 'react'

export function CategoryFold({ open, children }: { open: boolean; children: ReactNode }) {
  const initialOpen = useRef(open)
  const previousOpen = useRef(open)
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<Animation | null>(null)
  const contentAnimationRef = useRef<Animation | null>(null)

  useLayoutEffect(() => {
    if (previousOpen.current === open) return
    previousOpen.current = open

    const container = containerRef.current
    const content = contentRef.current
    if (!container || !content) return

    const from = container.getBoundingClientRect().height
    const to = open ? content.scrollHeight : 0
    animationRef.current?.cancel()
    contentAnimationRef.current?.cancel()

    if (from === to) {
      container.style.height = open ? 'auto' : '0px'
      return
    }

    const animation = container.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: 320,
      easing: 'ease-in-out',
      fill: 'forwards',
    })
    const contentAnimation = content.animate(
      open
        ? [
            { transform: 'translateY(-6px)', opacity: 0.7 },
            { transform: 'translateY(0)', opacity: 1 },
          ]
        : [
            { transform: 'translateY(0)', opacity: 1 },
            { transform: 'translateY(-6px)', opacity: 0.7 },
          ],
      { duration: 240, easing: 'ease-out', fill: 'forwards' }
    )
    animationRef.current = animation
    contentAnimationRef.current = contentAnimation
    animation.onfinish = () => {
      container.style.height = open ? 'auto' : '0px'
      animation.cancel()
      contentAnimation.cancel()
      if (animationRef.current === animation) animationRef.current = null
      if (contentAnimationRef.current === contentAnimation) contentAnimationRef.current = null
    }

    return () => {
      animation.cancel()
      contentAnimation.cancel()
      if (animationRef.current === animation) animationRef.current = null
      if (contentAnimationRef.current === contentAnimation) contentAnimationRef.current = null
    }
  }, [open])

  return (
    <div
      ref={containerRef}
      data-category-fold=""
      data-open={open}
      aria-hidden={!open}
      inert={!open}
      style={{ height: initialOpen.current ? 'auto' : '0px', overflow: 'hidden' }}
    >
      <div ref={contentRef}>{children}</div>
    </div>
  )
}
