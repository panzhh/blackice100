// One responsive image. `sizes` says how wide it will be drawn.
export default function Photo({ photo, sizes = '100vw', eager, ...rest }) {
  const src = (w) => `/photos/${photo.id}-${w}.webp`
  return (
    <img
      sizes={sizes}
      srcSet={photo.width > 800 ? `${src(800)} 800w, ${src(2000)} ${Math.min(2000, photo.width)}w` : undefined}
      src={src(2000)}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      {...rest}
    />
  )
}
