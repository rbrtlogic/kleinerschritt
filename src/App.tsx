import { useSeite } from './navigation'
import { Einstellungen } from './seiten/Einstellungen'
import { Rahmen } from './seiten/Rahmen'
import { Start } from './seiten/Start'
import { SpeicherAnbieter } from './speicher'

function Inhalt() {
  switch (useSeite()) {
    case 'haengen':
      return <Rahmen titel="Ich hänge">{null}</Rahmen>
    case 'abend':
      return <Rahmen titel="Abendabgleich">{null}</Rahmen>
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
