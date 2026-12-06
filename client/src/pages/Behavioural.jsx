import React, { useState, useRef, useEffect } from 'react'
import axios from "axios"
import ResultPanel from './ResultPanel'

export default function InterviewRoom() {
  // ---------------------------------------------------------
  // STATE
  // ---------------------------------------------------------

  // Left panel: resume upload
  const [askedPrinciples, setAskedPrinciples] = useState([])
  const [resumeFile, setResumeFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [parsedData, setParsedData] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [generatingQuestions, setGeneratingQuestions] = useState(false)

  // Right panel: the interview questions
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [transcript, setTranscript] = useState([])

  // Right panel: what the voice assistant is doing right now
  const [status, setStatus] = useState('idle')
  const [liveWords, setLiveWords] = useState('')

  const recognitionRef = useRef(null)
  const bottomRef = useRef(null)

  // Auto-scroll the transcript as new messages come in
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript, liveWords])

  // ---------------------------------------------------------
  // STEP 1 — UPLOAD THE RESUME TO THE BACKEND
  // ---------------------------------------------------------

  function handleFileSelected(event) {
    const file = event.target.files[0]
    if (file) {
      setResumeFile(file)
      uploadResume(file)
    }
  }

  async function uploadResume(file) {
    setUploading(true)
    setUploadError('')

    const formData = new FormData()
    formData.append('resume', file)

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/upload/uploadresume`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Server responded with an error')
      }

      const data = await response.json()

      // Dynamically handle ANY fields from the resume
      // Don't hardcode specific fields - just pass everything through
      const normalized = {
        ...data, // Keep all fields from the backend
        // Only provide defaults for fields that might be completely missing
        skills: data.skills || data.technicalSkills || data.technical_skills || [],
        projects: data.projects || data.workProjects || [],
        experience: data.experience || data.workExperience || [],
        education: data.education || [],
        certifications: data.certifications || [],
      }

      setParsedData(normalized)
    } catch (err) {
      console.error(err)
      setUploadError('Could not upload resume. Is your backend server running?')
    } finally {
      setUploading(false)
    }
  }

  async function fetchNextQuestion(currentTranscript, currentPrinciples) {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/questions/next-question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json',"Authorization": `Bearer ${localStorage.getItem('token')}` },
      body: JSON.stringify({
        resumeData: parsedData,
        transcript: currentTranscript,
        askedPrinciples: currentPrinciples,
      }),
    })
    if (!response.ok) throw new Error('Server responded with an error')
    return response.json()
  }

function handleModelTurn(data, transcriptSoFar) {
  console.log('Backend response:', data) // temporary — remove once confirmed
  if (data.done) {
    finishInterview(data.closingRemark, transcriptSoFar)
    return
  }
  askQuestion(data)
}
  // ---------------------------------------------------------
  // STEP 2 — BUILD QUESTIONS FROM THE PARSED RESUME
  // Now passes the entire resume object, not just specific fields
  // ---------------------------------------------------------

  async function startInterview() {
    setGeneratingQuestions(true)
    setTranscript([])
    setAskedPrinciples([])
    try {
      const data = await fetchNextQuestion([], [])
      handleModelTurn(data, [])
    } catch (err) {
      console.error(err)
      setUploadError('Could not generate questions. Is your backend server running?')
    } finally {
      setGeneratingQuestions(false)
    }
  }

  // ---------------------------------------------------------
  // STEP 3 — THE VOICE LOOP
  // ---------------------------------------------------------

  function askQuestion(questionObj) {
    //settranscript re-renders ui as the state changes, so we can see the question appear in the transcript before the AI starts speaking it
    setTranscript((prev) => [...prev, { speaker: 'ai', text: questionObj.question, principle: questionObj.principle }])
    setAskedPrinciples((prev) => questionObj.isFollowUp ? prev : [...prev, questionObj.principle])
    setStatus('asking')

    // utternace here act as a voice assistant which reads out the question to the candidate
    const utterance = new SpeechSynthesisUtterance(questionObj.question)
    utterance.onend = () => listenForAnswer()
    window.speechSynthesis.speak(utterance)
  }

function listenForAnswer() {
  // Check if the browser supports the Web Speech API
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) { setStatus('no-mic-support'); return }

  const recognition = new SpeechRecognition()
  recognition.lang = 'en-IN'
  recognition.continuous = true       // ← keep listening across pauses, don't stop after one phrase
  recognition.interimResults = true   // ← needed so setLiveWords still updates in real time

  let finalAnswer = ''

  // this event fires repeatedly as the user speaks, giving us partial results
  recognition.onresult = (event) => {
    let text = ''
    // this loop will run whenever the user says something and will give us all the results so far
    for (let i = event.resultIndex; i < event.results.length; i++) {
      text += event.results[i][0].transcript
      if (event.results[i].isFinal) finalAnswer += text
    }
    setLiveWords(text)
    // setliveWords(finalAnswer) // show both final and interim results
  }

  // it will run when the user stops speaking, or if the browser decides to stop listening for some reason
  recognition.onend = () => {
    if (finalAnswer.trim()) handleAnswerFinished(finalAnswer.trim())
  }
  recognitionRef.current = recognition
  setLiveWords('')
  setStatus('listening')
  recognition.start()
}

  async function handleAnswerFinished(answerText) {
    // it will update transcript to include the candidate's answer, and then call the backend to get the next question
    const updatedTranscript = [...transcript, { speaker: 'me', text: answerText }]
    setTranscript(updatedTranscript)
    setLiveWords('')
    setStatus('thinking')

    try {
      const data = await fetchNextQuestion(updatedTranscript, askedPrinciples)
      setTimeout(() => handleModelTurn(data, updatedTranscript), 500)
    } catch (err) {
      console.error(err)
      setStatus('done')
    }
  }

  function stopListening() {
    recognitionRef.current?.stop()
  }

  function togglePause() {
    if (status === 'asking') {
      // it will stop the AI from speaking, but the question will still be in the transcript
      window.speechSynthesis.cancel()
    }
    if (status === 'listening') {
      recognitionRef.current?.stop()
    }
    setStatus('paused')
  }

  function restartInterview() {
    window.speechSynthesis.cancel()
    recognitionRef.current?.stop()
    startInterview()
  }

  function finishInterview(closingRemark, transcriptSoFar) {
  const finalTranscript = closingRemark
    ? [...transcriptSoFar, { speaker: 'ai', text: closingRemark }]
    : transcriptSoFar

  setTranscript(finalTranscript)
  setStatus('done')

  if (closingRemark) {
    const utterance = new SpeechSynthesisUtterance(closingRemark)
    window.speechSynthesis.speak(utterance)
  }
}
// Lets the candidate end the round early — scores whatever transcript
// exists so far, instead of waiting for the backend's own "done" signal.
function endInterviewNow() {
  window.speechSynthesis.cancel()
  recognitionRef.current?.stop()
  setLiveWords('')
  setStatus('done')
}


  // ---------------------------------------------------------
  // Helper function to render resume fields dynamically
  // ---------------------------------------------------------

  function renderResumeFields() {
    if (!parsedData) return null

    const fieldsToDisplay = []

    // Dynamically check for any field in parsedData
    Object.entries(parsedData).forEach(([key, value]) => {
      // Skip internal fields
      if (key === '_id' || key === '__v') return

      // Check if value has content
      if (Array.isArray(value)) {
        if (value.length > 0) {
          fieldsToDisplay.push({ key, value, isArray: true })
        }
      } else if (value && value.toString().trim()) {
        fieldsToDisplay.push({ key, value, isArray: false })
      }
    })

    return (
      <div className="mt-3 space-y-3">
        {fieldsToDisplay.map(({ key, value, isArray }) => (
          <div key={key}>
            <p className="text-slate-400 text-xs mb-1 capitalize">
              {key.replace(/([A-Z])/g, ' $1').trim()}:
            </p>
            {isArray ? (
              <div className="flex flex-wrap gap-2 mb-3">
                {value.map((item) => (
                  <span
                    key={item}
                    className="text-xs bg-blue-500/10 text-blue-300 px-2 py-1 rounded-full"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-slate-300 text-sm">{value}</p>
            )}
          </div>
        ))}
      </div>
    )
  }
  // ---------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------
  return (
    <div className="h-screen w-full bg-slate-950 text-slate-100 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center px-6 py-4 border-b border-slate-800">
        <span className="font-bold text-white">ClearHire — Behavioural Round</span>
        {transcript.some(t => t.speaker === 'ai') && (
          <span className="ml-auto text-sm text-slate-400">
            Question {transcript.filter(t => t.speaker === 'ai').length}
          </span>
        )}
          {['asking', 'listening', 'thinking', 'paused'].includes(status) && (
    <button
      onClick={endInterviewNow}
      className="ml-4 text-xs font-semibold text-red-400 hover:text-red-300 border border-red-400/30 hover:border-red-400/50 rounded-full px-3 py-1.5 transition"
    >
      End Interview
    </button>
  )}
      </div>

      {/* Two panels, side by side, equal width */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANEL — Resume upload */}
        <div className="w-1/2 border-r border-slate-800 p-6 overflow-y-auto">
          <h2 className="text-lg font-semibold text-white mb-4">1. Upload your resume</h2>

          <label className="block border-2 border-dashed border-slate-700 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 transition">
            <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileSelected} />
            <p className="text-slate-300 font-medium">Click to choose a file</p>
            <p className="text-slate-500 text-sm mt-1">PDF or DOCX</p>
          </label>

          {resumeFile && (
            <div className="mt-4 bg-slate-900 rounded-lg p-4 border border-slate-800">
              <p className="text-white text-sm font-medium">{resumeFile.name}</p>

              {uploading && <p className="text-blue-400 text-sm mt-2">Uploading & parsing…</p>}
              {uploadError && <p className="text-red-400 text-sm mt-2">{uploadError}</p>}

              {parsedData && (
                <div>
                  {/* Dynamically render all resume fields */}
                  {renderResumeFields()}

                  {questions.length === 0 && (
                    <button
                      onClick={startInterview}
                      disabled={generatingQuestions}
                      className="w-full bg-blue-500 hover:bg-blue-400 text-white font-semibold py-2.5 rounded-full transition disabled:opacity-50 mt-4"
                    >
                      {generatingQuestions ? 'Preparing questions…' : 'Start Interview'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT PANEL — AI voice interviewer */}
        <div className="w-1/2 p-6 flex flex-col items-center overflow-y-auto">
          <h2 className="text-lg font-semibold text-white mb-4 self-start">2. Answer out loud</h2>

          {/* Mic circle — click to pause */}
          <button
            onClick={togglePause}
            disabled={status === 'idle' || status === 'done' || status === 'paused'}
            className="w-16 h-16 rounded-full bg-blue-500 hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mb-3 transition"
            title="Click to pause the interview"
          >
            🎙️
          </button>

          <p className="text-sm text-slate-400 mb-4">
            {status === 'idle' && 'Waiting for your resume…'}
            {status === 'asking' && 'Asking question…'}
            {status === 'listening' && 'Listening to your answer…'}
            {status === 'thinking' && 'Got it, moving on…'}
            {status === 'paused' && 'Interview paused.'}
            {status === 'done' && 'Interview complete!'}
            {status === 'no-mic-support' && 'Your browser does not support voice input.'}
          </p>

          {status === 'listening' && (
            <button
              onClick={stopListening}
              className="mb-4 border border-slate-700 hover:border-slate-500 text-white text-sm px-4 py-2 rounded-full"
            >
              I'm done answering
            </button>
          )}

          {status === 'paused' && (
            <button
              onClick={restartInterview}
              className="mb-4 bg-blue-500 hover:bg-blue-400 text-white text-sm font-semibold px-5 py-2 rounded-full transition"
            >
              Restart Interview
            </button>
          )}
          {status === 'done' && (
            <ResultPanel
              // userId={/* your logged-in user's id */}
              roundType="behavioral"
              transcript={transcript}
              resumeData={parsedData}
            />
          )}

          {/* Transcript of the conversation so far */}
          <div className="w-full max-w-md space-y-3">
            {transcript.map((entry, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg text-sm max-w-[85%] ${entry.speaker === 'ai'
                    ? 'bg-slate-800 text-slate-200'
                    : 'bg-blue-500/20 text-blue-100 ml-auto'
                  }`}
              >
                {entry.text}
              </div>
            ))}
            {/* // will show the live words as the candidate speaks, so they can see what the AI is hearing in real time */}
            {liveWords && (
              <div className="p-3 rounded-lg text-sm max-w-[85%] bg-blue-500/10 text-blue-200 ml-auto italic">
                {liveWords}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>
      </div>
    </div>
  )
}
