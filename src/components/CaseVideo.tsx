import { useRef, useState } from 'react'

/**
 * The walkthrough video at the top of a case study (22 Dec 2026).
 * Files live in public/video/. Nothing downloads until the visitor presses play (preload="none").
 * Before adding one: listen to all of it. No employer's name, no claim the page itself would not make.
 */
type Props = { src: string; poster: string; title: string; length: string; captions?: string }

export default function CaseVideo({ src, poster, title, length, captions }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <figure className="cs__video">
      <div className="cs__video-stage">
        <video
          ref={video}
          controls={started}
          preload="none"
          playsInline
          poster={poster}
          aria-label={`${title}, ${length}`}
          onPlay={() => setStarted(true)}
        >
          <source src={src} type="video/mp4" />
          {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
        </video>
        {!started && (
          <button type="button" className="cs__video-play" onClick={() => void video.current?.play()}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2.2v13.6L15.5 9z" fill="currentColor" /></svg>
            {title} · {length}
          </button>
        )}
      </div>
    </figure>
  )
}
