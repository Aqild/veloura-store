import { PLACEHOLDER } from '../data/images'

// Use this instead of <img>. If the picture file is missing,
// it shows a grey "Add photo" box instead of a broken image icon.
export default function Img({ src, alt = '', ...rest }) {
  return (
    <img
      src={src}
      alt={alt}
      onError={(e) => {
        e.currentTarget.onerror = null // stop it from retrying forever
        e.currentTarget.src = PLACEHOLDER
      }}
      {...rest}
    />
  )
}
