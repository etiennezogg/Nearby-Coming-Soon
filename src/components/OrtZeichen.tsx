/* Der Ort als gefüllte Stecknadel im Markengrün. Sie pulsiert, solange die Koordinaten geladen werden. */
export default function OrtZeichen({ pulsiert = false }: { pulsiert?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className={`flex-shrink-0 ${pulsiert ? 'animate-pulse' : ''}`}>
      <path d="M12 1.5a8 8 0 0 0-8 8c0 5.6 6.4 11.6 7.5 12.6a.75.75 0 0 0 1 0C13.6 21.1 20 15.1 20 9.5a8 8 0 0 0-8-8z" fill="#22c55e" />
      <circle cx="12" cy="9.5" r="3" fill="#fff" />
    </svg>
  )
}
