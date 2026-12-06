import React, { useState, useRef, useEffect } from 'react'
import ResultPanel from './ResultPanel'

const HR_TOPIC_SHORT = {
  'Reason for Leaving / Career Move': 'Reason for move',
  'Career Goals & Motivation': 'Career goals',
  'Culture Fit': 'Culture fit',
  'Compensation Expectations': 'Compensation',
  'Notice Period & Availability': 'Availability',
  'Relocation & Work Mode Preference': 'Relocation',
  'Team & Conflict Handling': 'Team dynamics',
  'Long-term Commitment': 'Commitment',
}

export default function HRRound() {
  // ---------------------------------------------------------
  // STATE — same logic as the behavioral round, UI is what's different
  // ---------------------------------------------------------
  const [askedTopics, setAskedTopics] = useState([])
  const [resumeFile, setResumeFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [parsedData, setParsedData] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [generatingQuestions, setGeneratingQuestions] = useState(false)

  const [transcript, setTranscript] = useState([])
  const [extractedFields, setExtractedFields] = useState({})
  const [interviewStarted, setInterviewStarted] = useState(false)

  const [status, setStatus] = useState('idle')
  const [liveWords, setLiveWords] = useState('')

  const recognitionRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript, liveWords])

  // ---------------------------------------------------------
  // Resume upload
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
      if (!response.ok) throw new Error('Server responded with an error')
      const data = await response.json()
      const normalized = {
        ...data,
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

  // ---------------------------------------------------------
  // HR question loop
  // ---------------------------------------------------------
  async function fetchNextHRQuestion(currentTranscript, currentTopics) {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/hr/next-question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeData: parsedData,
        transcript: currentTranscript,
        askedTopics: currentTopics,
      }),
    })
    if (!response.ok) throw new Error('Server responded with an error')
    return response.json()
  }

  function handleModelTurn(data, transcriptSoFar) {
    if (data.extractedField?.key) {
      setExtractedFields((prev) => ({ ...prev, [data.extractedField.key]: data.extractedField.value }))
    }
    if (data.done) {
      finishInterview(data.closingRemark, transcriptSoFar)
      return
    }
    askQuestion(data)
  }

  async function startInterview() {
    setGeneratingQuestions(true)
    setTranscript([])
    setAskedTopics([])
    setExtractedFields({})
    setInterviewStarted(true)
    try {
      const data = await fetchNextHRQuestion([], [])
      handleModelTurn(data, [])
    } catch (err) {
      console.error(err)
      setUploadError('Could not start the HR round. Is your backend server running?')
    } finally {
      setGeneratingQuestions(false)
    }
  }

  function askQuestion(questionObj) {
    setTranscript((prev) => [...prev, { speaker: 'ai', text: questionObj.question, topic: questionObj.topic }])
    setAskedTopics((prev) => questionObj.isFollowUp ? prev : [...prev, questionObj.topic])
    setStatus('asking')
    const utterance = new SpeechSynthesisUtterance(questionObj.question)
    utterance.onend = () => listenForAnswer()
    window.speechSynthesis.speak(utterance)
  }

  function listenForAnswer() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) { setStatus('no-mic-support'); return }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.continuous = true
    recognition.interimResults = true

    let finalAnswer = ''
    recognition.onresult = (event) => {
      let text = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript
        if (event.results[i].isFinal) finalAnswer += text
      }
      setLiveWords(text)
    }
    recognition.onend = () => {
      if (finalAnswer.trim()) handleAnswerFinished(finalAnswer.trim())
    }
    recognitionRef.current = recognition
    setLiveWords('')
    setStatus('listening')
    recognition.start()
  }

  async function handleAnswerFinished(answerText) {
    const updatedTranscript = [...transcript, { speaker: 'me', text: answerText }]
    setTranscript(updatedTranscript)
    setLiveWords('')
    setStatus('thinking')
    try {
      const data = await fetchNextHRQuestion(updatedTranscript, askedTopics)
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
    if (status === 'asking') window.speechSynthesis.cancel()
    if (status === 'listening') recognitionRef.current?.stop()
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
    if (closingRemark) window.speechSynthesis.speak(new SpeechSynthesisUtterance(closingRemark))
  }

  function endInterviewNow() {
    window.speechSynthesis.cancel()
    recognitionRef.current?.stop()
    setLiveWords('')
    setStatus('done')
  }

  // ---------------------------------------------------------
  // RENDER — single centered conversational layout, warm palette,
  // topic pills instead of a "Question N of X" counter. Deliberately
  // different structure from the split-panel behavioral round so it
  // reads as a phone-screen-style chat, not a technical assessment.
  // ---------------------------------------------------------
  return (
    <div className="h-screen w-full bg-neutral-950 text-neutral-100 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center px-6 py-4 border-b border-neutral-800">
        <div className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mr-3">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="3.2" stroke="#F59E0B" strokeWidth="1.7" />
            <path d="M5 20c1.3-3.4 3.9-5.2 7-5.2s5.7 1.8 7 5.2" stroke="#F59E0B" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
        <span className="font-semibold text-white">HR Round</span>
        <span className="ml-2 text-xs text-neutral-500">with your recruiter</span>

        {['asking', 'listening', 'thinking', 'paused'].includes(status) && (
          <button
            onClick={endInterviewNow}
            className="ml-auto text-xs font-semibold text-red-400 hover:text-red-300 border border-red-400/30 hover:border-red-400/50 rounded-full px-3 py-1.5 transition"
          >
            End Round
          </button>
        )}
      </div>

      {/* Topic progress pills */}
      {interviewStarted && (
        <div className="flex flex-wrap gap-2 px-6 py-3 border-b border-neutral-900">
          {Object.values(HR_TOPIC_SHORT).map((label, i) => {
            const fullKey = Object.keys(HR_TOPIC_SHORT)[i]
            const covered = askedTopics.includes(fullKey)
            return (
              <span
                key={label}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                  covered
                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                    : 'border-neutral-800 text-neutral-600'
                }`}
              >
                {label}
              </span>
            )
          })}
        </div>
      )}

      {/* Single centered column — resume step collapses once uploaded */}
      <div className="flex-1 overflow-y-auto flex justify-center">
        <div className="w-full max-w-xl px-6 py-6 flex flex-col">

          {/* Resume step */}
          {!interviewStarted && (
            <div className="mb-6">
              {!resumeFile ? (
                <label className="block border-2 border-dashed border-neutral-800 rounded-2xl p-10 text-center cursor-pointer hover:border-amber-500/50 transition">
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileSelected} />
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-3">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M12 16V4M12 4l-4 4M12 4l4 4" stroke="#F59E0B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" stroke="#F59E0B" strokeWidth="1.7" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p className="text-neutral-300 font-medium">Upload your resume to start</p>
                  <p className="text-neutral-600 text-sm mt-1">PDF or DOCX</p>
                </label>
              ) : (
                <div className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#F59E0B" strokeWidth="1.6" />
                      <path d="M14 2v6h6" stroke="#F59E0B" strokeWidth="1.6" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-white text-sm font-medium truncate">{resumeFile.name}</p>
                    {uploading && <p className="text-amber-400 text-xs mt-0.5">Reading your resume…</p>}
                    {uploadError && <p className="text-red-400 text-xs mt-0.5">{uploadError}</p>}
                  </div>
                  {parsedData && (
                    <button
                      onClick={startInterview}
                      disabled={generatingQuestions}
                      className="bg-amber-500 hover:bg-amber-400 text-neutral-950 text-sm font-bold px-4 py-2 rounded-full transition disabled:opacity-50 shrink-0"
                    >
                      {generatingQuestions ? 'Starting…' : 'Start'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Conversation — chat bubbles with a recruiter avatar, not a split panel */}
          <div className="flex-1 space-y-4">
            {transcript.map((entry, i) => (
              <div key={i} className={`flex gap-2.5 ${entry.speaker === 'me' ? 'flex-row-reverse' : ''}`}>
                {entry.speaker === 'ai' && (
                  <div className="w-7 h-7 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="8" r="3.2" stroke="#F59E0B" strokeWidth="1.7" />
                      <path d="M5 20c1.3-3.4 3.9-5.2 7-5.2s5.7 1.8 7 5.2" stroke="#F59E0B" strokeWidth="1.7" strokeLinecap="round" />
                    </svg>
                  </div>
                )}
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm max-w-[80%] ${
                    entry.speaker === 'ai'
                      ? 'bg-neutral-900 border border-neutral-800 text-neutral-200 rounded-tl-sm'
                      : 'bg-amber-500/15 border border-amber-500/25 text-amber-100 rounded-tr-sm'
                  }`}
                >
                  {entry.text}
                </div>
              </div>
            ))}

            {liveWords && (
              <div className="flex gap-2.5 flex-row-reverse">
                <div className="px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm max-w-[80%] bg-amber-500/5 border border-dashed border-amber-500/25 text-amber-200/70 italic">
                  {liveWords}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Captured details — inline chips instead of a sidebar card */}
          {Object.keys(extractedFields).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-neutral-900">
              {Object.entries(extractedFields).map(([key, value]) => (
                <span key={key} className="text-xs bg-neutral-900 border border-neutral-800 rounded-full px-3 py-1.5">
                  <span className="text-neutral-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}: </span>
                  <span className="text-white font-medium">{value}</span>
                </span>
              ))}
            </div>
          )}

          {/* Status + controls, centered under the conversation */}
          {interviewStarted && status !== 'done' && (
            <div className="flex flex-col items-center pt-6">
              <button
                onClick={togglePause}
                disabled={status === 'idle' || status === 'paused'}
                className="w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center mb-2 transition"
              >
                🎙️
              </button>
              <p className="text-xs text-neutral-500 mb-3">
                {status === 'asking' && 'Recruiter is asking…'}
                {status === 'listening' && 'Listening…'}
                {status === 'thinking' && 'Noting that down…'}
                {status === 'paused' && 'Paused'}
                {status === 'no-mic-support' && 'Voice input not supported in this browser'}
              </p>

              {status === 'listening' && (
                <button
                  onClick={stopListening}
                  className="border border-neutral-700 hover:border-neutral-500 text-white text-sm px-4 py-2 rounded-full"
                >
                  I'm done answering
                </button>
              )}
              {status === 'paused' && (
                <button
                  onClick={restartInterview}
                  className="bg-amber-500 hover:bg-amber-400 text-neutral-950 text-sm font-bold px-5 py-2 rounded-full transition"
                >
                  Restart Round
                </button>
              )}
            </div>
          )}

          {status === 'done' && (
            <div className="pt-6 flex justify-center">
              <ResultPanel roundType="hr" transcript={transcript} resumeData={parsedData} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}