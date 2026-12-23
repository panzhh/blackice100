import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/gloock/400.css'
import '@fontsource/livvic/600.css'
import '@fontsource/nothing-you-could-do/400.css'
import '@fontsource-variable/newsreader'
import './styles.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
