import { useSeite } from './navigation'
import { Abend } from './seiten/Abend'
import { Einstellungen } from './seiten/Einstellungen'
import { Haengen } from './seiten/Haengen'
import { Situation } from './seiten/Situation'
import { Start } from './seiten/Start'
import { SpeicherAnbieter } from './speicher'

function Inhalt() {
  switch (useSeite()) {
    case 'haengen':
      return <Haengen />
    case 'abend':
      return <Abend />
    case 'situation':
      return <Situation />
    case 'einstellungen':
      return <Einstellungen />
    default:
      return <Start />
  }
}

export function App() {
  return (
    <SpeicherAnbieter>
      <Inhalt />
    </SpeicherAnbieter>
  )
}
