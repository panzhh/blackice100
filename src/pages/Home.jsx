import { useTitle } from '../site.js'
import Photographer from '../components/Photographer.jsx'

export default function Home() {
  useTitle()
  return <Photographer />
}
