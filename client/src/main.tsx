import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@fontsource/poppins/700.css'
import './index.css'
import App from './App.tsx'
import { AnswerSurveyPage } from './features/answer/AnswerSurveyPage.tsx'

// An answer link (/?survey=<id>) opens that survey alone, with no sign-in.
const surveyId = new URLSearchParams(window.location.search).get('survey')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {surveyId ? <AnswerSurveyPage publicId={surveyId} /> : <App />}
  </StrictMode>,
)
