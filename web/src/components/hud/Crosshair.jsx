/**
 * Custom crosshair, rendered entirely in the NUI (zero game-thread cost).
 * Built from plain divs; the outline is a 1px dark box-shadow so it stays
 * visible over bright scenes. Styles: cross, dot, circle, tshape — plus
 * optional center dot and outer circle on any style.
 */
export default function Crosshair({ settings: s, aiming, forcePreview }) {
  if (!forcePreview) {
    if (!s.chEnabled) return null
    if (s.chMode === 'aiming' && !aiming) return null
  }

  const color = s.chColor
  const outline = s.chOutline ? '0 0 0 1px rgba(0,0,0,0.75)' : 'none'
  const len = s.chLength
  const th = s.chThickness
  const gap = s.chGap

  const arm = (pos) => {
    const base = {
      position: 'absolute',
      background: color,
      boxShadow: outline,
      borderRadius: 1,
    }
    const horizontal = pos === 'left' || pos === 'right'
    if (horizontal) {
      base.width = len
      base.height = th
      base.top = -th / 2
      base[pos === 'left' ? 'right' : 'left'] = gap
    } else {
      base.width = th
      base.height = len
      base.left = -th / 2
      base[pos === 'top' ? 'bottom' : 'top'] = gap
    }
    return base
  }

  const showArms = s.chStyle === 'cross' || s.chStyle === 'tshape'
  const showDot = s.chDot || s.chStyle === 'dot'
  const showCircle = s.chCircle || s.chStyle === 'circle'

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 z-40"
      style={{ opacity: s.chOpacity }}
    >
      {showArms && (
        <>
          {s.chStyle !== 'tshape' && <div style={arm('top')} />}
          <div style={arm('bottom')} />
          <div style={arm('left')} />
          <div style={arm('right')} />
        </>
      )}
      {showDot && (
        <div
          style={{
            position: 'absolute',
            width: s.chDotSize,
            height: s.chDotSize,
            left: -s.chDotSize / 2,
            top: -s.chDotSize / 2,
            background: color,
            borderRadius: '50%',
            boxShadow: outline,
          }}
        />
      )}
      {showCircle && (
        <div
          style={{
            position: 'absolute',
            width: s.chCircleSize,
            height: s.chCircleSize,
            left: -s.chCircleSize / 2,
            top: -s.chCircleSize / 2,
            border: `${Math.max(1, Math.round(th / 2))}px solid ${color}`,
            borderRadius: '50%',
            boxShadow: `${outline !== 'none' ? outline + ', ' : ''}inset 0 0 0 1px rgba(0,0,0,0.35)`,
          }}
        />
      )}
    </div>
  )
}
