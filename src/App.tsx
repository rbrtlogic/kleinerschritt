import { useSeite } from './navigation'
import { Abend } from './seiten/Abend'
import { Einstellungen } from './seiten/Einstellungen'
import { Haengen } from './seiten/Haengen'
import { Rahmen } from './seiten/Rahmen'
import { Start } from './seiten/Start'
import { SpeicherAnbieter } from './speicher'

function Inhalt() {
  switch (useSeite()) {
    case 'haengen':
      return <Haengen />
    case 'abend':
      return <Abend />
    case 'situation':
      return <Rahmen titel="Situation">{null}</Rahmen>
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
