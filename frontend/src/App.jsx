
import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

// =========================================
// AI SERVICE API CONFIGURATION
// =========================================

const AI_API_URL = 'https://voxai-ai-service.onrender.com'

// =========================================
// SPRING BOOT BACKEND API CONFIGURATION
// =========================================

const BACKEND_API_URL = 'https://voxai-backend-r1y3.onrender.com/api'

// =========================================
// FORMAT RECORDING TIMER
// =========================================

const formatRecordingTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

// =========================================
// FORMAT DATE
// =========================================

const formatDate = (date) => {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleString()
}

// =========================================
// MAIN APP COMPONENT
// =========================================

function App() {

  // =========================================
  // THEME STATE MANAGEMENT
  // =========================================

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('voxai-theme')
    return savedTheme ? savedTheme === 'dark' : true
  })

  // =========================================
  // RECORDING SCREEN STATE MANAGEMENT
  // =========================================

  const [isRecordingScreenOpen, setIsRecordingScreenOpen] = useState(false)

  // =========================================
  // SIDEBAR PAGE NAVIGATION STATE
  // =========================================

  const [activePage, setActivePage] = useState('dashboard')

  // =========================================
  // AUDIO RECORDING STATE MANAGEMENT
  // =========================================

  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioURL, setAudioURL] = useState(null)

  const [recordingLanguage, setRecordingLanguage] = useState('auto')

  // =========================================
  // TRANSCRIPTION STATE MANAGEMENT
  // =========================================

  const [transcript, setTranscript] = useState('')
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [transcriptionError, setTranscriptionError] = useState('')

  // =========================================
  // LIVE TRANSCRIPTION STATE MANAGEMENT
  // =========================================

  const [liveTranscript, setLiveTranscript] = useState('')

  // =========================================
  // BROWSER LIVE SPEECH RECOGNITION
  // =========================================

  const recognitionRef = useRef(null)

  const [isLiveTranscribing, setIsLiveTranscribing] = useState(false)

  // =========================================
  // LIVE AUDIO CHUNK REFERENCES
  // =========================================

  const liveAudioChunksRef = useRef([])
  const liveTranscriptionQueueRef = useRef(Promise.resolve())
  const liveChunkIntervalRef = useRef(null)

  // =========================================
  // TRANSCRIPTION HISTORY STATE MANAGEMENT
  // =========================================

  const [transcriptions, setTranscriptions] = useState([])

  // =========================================
  // TRANSCRIPTION SEARCH STATE
  // =========================================

  const [searchHistory, setSearchHistory] = useState('')

  // =========================================
  // SELECTED TRANSCRIPTION DETAILS
  // =========================================

  const [selectedTranscription, setSelectedTranscription] = useState(null)

  // =========================================
  // EDIT TRANSCRIPTION STATE
  // =========================================

  const [editingTranscription, setEditingTranscription] = useState(null)

  // =========================================
  // TRANSCRIPTION HISTORY LOADING STATE
  // =========================================

  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [historyError, setHistoryError] = useState('')

  // =========================================
  // COPY TRANSCRIPTION STATE
  // =========================================

  const [copyMessage, setCopyMessage] = useState('')

  // =========================================
  // LANGUAGE SELECTION STATE
  // =========================================

  const [selectedLanguage, setSelectedLanguage] = useState('auto')

  // =========================================
  // AUDIO RECORDER REFERENCES
  // =========================================

  const mediaRecorderRef = useRef(null)
  const mediaStreamRef = useRef(null)
  const audioChunksRef = useRef([])

  // =========================================
  // RECORDING DURATION REFERENCE
  // =========================================

  const recordingTimeRef = useRef(0)

  // =========================================
  // RECORDING TIMER MANAGEMENT
  // =========================================

  useEffect(() => {
    let timer

    if (isRecording && !isPaused) {
      timer = setInterval(() => {
        setRecordingTime(previousTime => {
          const nextTime = previousTime + 1

          recordingTimeRef.current = nextTime

          return nextTime
        })
      }, 1000)
    }

    return () => {
      clearInterval(timer)
    }
  }, [isRecording, isPaused])

  // =========================================
  // SAVE THEME PREFERENCE
  // =========================================

  useEffect(() => {
    localStorage.setItem(
      'voxai-theme',
      isDarkMode ? 'dark' : 'light'
    )
  }, [isDarkMode])

  // =========================================
  // CLEAN UP AUDIO URL
  // =========================================

  useEffect(() => {
    return () => {
      if (audioURL) {
        URL.revokeObjectURL(audioURL)
      }
    }
  }, [audioURL])

  // =========================================
  // THEME TOGGLE FUNCTION
  // =========================================

  const toggleTheme = () => {
    setIsDarkMode(previousTheme => !previousTheme)
  }

  // =========================================
  // FETCH TRANSCRIPTION HISTORY FROM BACKEND
  // =========================================

  const fetchTranscriptions = useCallback(async () => {
    try {
      setIsLoadingHistory(true)
      setHistoryError('')

      const response = await fetch(
        `${BACKEND_API_URL}/transcriptions`
      )

      if (!response.ok) {
        throw new Error('Unable to fetch transcription history.')
      }

      const data = await response.json()

      setTranscriptions(data)

      console.log('Transcription History:', data)

    } catch (error) {
      console.error('History Fetch Error:', error)
      setHistoryError(error.message)

    } finally {
      setIsLoadingHistory(false)
    }
  }, [])

  // =========================================
  // DELETE TRANSCRIPTION
  // =========================================

  const handleDeleteTranscription = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this transcription?'
    )

    if (!confirmDelete) {
      return
    }

    try {
      const response = await fetch(
        `${BACKEND_API_URL}/transcriptions/${id}`,
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete transcription')
      }

      setTranscriptions((prev) =>
        prev.filter((item) => item.id !== id)
      )

      setSelectedTranscription((prev) =>
        prev?.id === id ? null : prev
      )

      setEditingTranscription((prev) =>
        prev?.id === id ? null : prev
      )

      alert('Transcription deleted successfully!')

    } catch (error) {
      console.error('Delete Error:', error)
      alert('Unable to delete transcription. Please try again.')
    }
  }

  // =========================================
  // OPEN EDIT TRANSCRIPTION POPUP
  // =========================================

  const openEditPopup = (item) => {
    setEditingTranscription({ ...item })
    setSelectedTranscription(null)
  }

  // =========================================
  // UPDATE TRANSCRIPTION
  // =========================================

  const handleUpdateTranscription = async () => {

    if (!editingTranscription) {
      return
    }

    if (!editingTranscription.title?.trim()) {
      alert('Please enter a transcription title.')
      return
    }

    if (!editingTranscription.transcript?.trim()) {
      alert('Transcript cannot be empty.')
      return
    }

    try {

      const response = await fetch(
        `${BACKEND_API_URL}/transcriptions/${editingTranscription.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            title: editingTranscription.title,
            transcript: editingTranscription.transcript,
            language: editingTranscription.language,
            duration: editingTranscription.duration
          })

        }
      )

      const responseText = await response.text()

      console.log('Update HTTP Status:', response.status)
      console.log('Update Backend Response:', responseText)

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${responseText || response.statusText}`
        )
      }

      const updatedData = JSON.parse(responseText)

      setTranscriptions((prev) =>
        prev.map((item) =>
          item.id === updatedData.id ? updatedData : item
        )
      )

      setSelectedTranscription((prev) =>
        prev?.id === updatedData.id ? updatedData : prev
      )

      setEditingTranscription(null)

      alert('Transcription updated successfully!')

    } catch (error) {

      console.error('Update Error:', error)

      alert('Unable to update transcription. Please try again.')

    }
  }

  // =========================================
  // LOAD TRANSCRIPTION HISTORY ON APP START
  // =========================================

  useEffect(() => {
    fetchTranscriptions()
  }, [fetchTranscriptions])

  // =========================================
  // OPEN RECORDING SCREEN
  // =========================================

  const openRecordingScreen = () => {
    setIsRecordingScreenOpen(true)
  }

  // =========================================
  // CLOSE RECORDING SCREEN AND CLEAN UP
  // =========================================

  const closeRecordingScreen = () => {

    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop()
    }

    mediaStreamRef.current?.getTracks().forEach(track => {
      track.stop()
    })

    mediaStreamRef.current = null

    setIsRecording(false)
    setIsPaused(false)
    setIsRecordingScreenOpen(false)

  }

  // =========================================
  // INITIALIZE BROWSER LIVE SPEECH RECOGNITION
  // =========================================

  // UPDATED: Accept the selected language as an argument

  const startLiveSpeechRecognition = (language) => {

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      console.error('Speech Recognition is not supported in this browser.')
      return
    }

    const recognition = new SpeechRecognition()

    recognition.continuous = true
    recognition.interimResults = true

    // =========================================
    // SET HINDI OR ENGLISH LIVE RECOGNITION
    // =========================================

    recognition.lang =
      language === 'hi' ? 'hi-IN' : 'en-IN'

    recognition.onresult = (event) => {

      let finalText = ''
      let interimText = ''

      for (let i = 0; i < event.results.length; i++) {

        const text = event.results[i][0].transcript

        if (event.results[i].isFinal) {
          finalText += text + ' '
        } else {
          interimText += text
        }

      }

      setLiveTranscript(finalText + interimText)

    }

    recognition.onerror = (event) => {
      console.error('Live Speech Recognition Error:', event.error)
    }

    recognition.onend = () => {
      console.log('Live Speech Recognition ended.')
    }

    recognitionRef.current = recognition

    recognition.start()

  }

  // =========================================
  // PROCESS ACCUMULATED LIVE AUDIO
  // =========================================

  const processLiveAudioChunk = (audioBlob, language) => {

    liveTranscriptionQueueRef.current =
      liveTranscriptionQueueRef.current.then(async () => {

        if (!audioBlob || audioBlob.size === 0) {
          return
        }

        try {

          setIsLiveTranscribing(true)

          const formData = new FormData()

          formData.append('file', audioBlob, 'live-recording.webm')
          formData.append('language', language)

          const response = await fetch(`${AI_API_URL}/transcribe`, {
            method: 'POST',
            body: formData
          })

          const data = await response.json()

          console.log('LIVE TRANSCRIPTION RESPONSE:', data)

          if (!response.ok) {
            throw new Error(data.detail || 'Live transcription failed.')
          }

          const newText = (data.transcript || '').trim()

          console.log('LIVE TEXT RECEIVED:', newText)

          if (newText) {
            console.log('WHISPER LIVE TRANSCRIPTION:', newText)
          }

        } catch (error) {

          console.error('Live Transcription Error:', error)

        } finally {

          setIsLiveTranscribing(false)

        }

      })

    return liveTranscriptionQueueRef.current
  }

  // =========================================
  // START AUDIO RECORDING
  // =========================================

  const startRecording = async () => {

    const languageForRecording = selectedLanguage

    console.log('Dropdown Selected Language:', selectedLanguage)
    console.log('Language for Recording:', languageForRecording)

    let stream

    try {

      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia ||
        !window.MediaRecorder
      ) {
        alert('Your browser does not support audio recording.')
        return
      }

      stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      })

      mediaStreamRef.current = stream

      const mediaRecorder = new MediaRecorder(stream)

      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []


      // =========================================
      // COLLECT AUDIO DATA FOR FINAL TRANSCRIPTION
      // =========================================

      mediaRecorder.ondataavailable = (event) => {

        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }

      }




      // =========================================
      // HANDLE RECORDING ERRORS
      // =========================================

      mediaRecorder.onerror = event => {
        console.error('Recording error:', event.error)
        alert('An error occurred while recording.')
      }

      // =========================================
      // HANDLE RECORDING COMPLETION
      // =========================================

      mediaRecorder.onstop = async () => {

        setIsRecording(false)
        setIsPaused(false)

        mediaStreamRef.current?.getTracks().forEach(track => {
          track.stop()
        })

        mediaStreamRef.current = null

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || 'audio/webm'
        })

        if (audioBlob.size > 0) {

          const audioUrl = URL.createObjectURL(audioBlob)
          setAudioURL(audioUrl)

          await transcribeAudio(audioBlob, languageForRecording)

        } else {
          setTranscriptionError('No audio was recorded.')
        }
      }

      setRecordingLanguage(languageForRecording)

      // =========================================
      // CLEAR PREVIOUS LIVE RECORDING DATA
      // =========================================

      liveAudioChunksRef.current = []
      liveTranscriptionQueueRef.current = Promise.resolve()

      // =========================================
      // START RECORDING WITH AUDIO CHUNKS
      // =========================================

      mediaRecorder.start(3000)

      // =========================================
      // START BROWSER LIVE SPEECH RECOGNITION
      // UPDATED: Pass selected language directly
      // =========================================

      startLiveSpeechRecognition(languageForRecording)

      setIsRecording(true)
      setIsPaused(false)
      setRecordingTime(0)
      recordingTimeRef.current = 0

      // =========================================
      // CLEAR PREVIOUS RECORDING DATA
      // =========================================

      setAudioURL(null)
      setTranscript('')
      setLiveTranscript('')
      setIsLiveTranscribing(false)
      setTranscriptionError('')

    } catch (error) {

      console.error('Microphone error:', error)

      stream?.getTracks().forEach(track => track.stop())
      mediaStreamRef.current = null

      alert('Please allow microphone access to start recording.')
    }
  }

  // =========================================
  // PAUSE AUDIO AND LIVE SPEECH RECOGNITION
  // =========================================

  const pauseRecording = () => {

    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause()
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }

    setIsPaused(true)

  }

  // =========================================
  // RESUME AUDIO AND LIVE SPEECH RECOGNITION
  // =========================================

  const resumeRecording = () => {

    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume()
    }

    // UPDATED: Restart using the selected recording language

    startLiveSpeechRecognition(recordingLanguage)

    setIsPaused(false)

  }

  // =========================================
  // STOP AUDIO RECORDING
  // =========================================

  const stopRecording = () => {

    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop()
    }
  }

  // =========================================
  // SEND AUDIO TO AI TRANSCRIPTION SERVICE
  // =========================================

  const transcribeAudio = async (audioBlob, language) => {

    try {

      setIsTranscribing(true)
      setTranscriptionError('')
      setTranscript('')

      const formData = new FormData()

      formData.append('file', audioBlob, 'recording.webm')
      formData.append('language', language)

      const response = await fetch(`${AI_API_URL}/transcribe`, {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Transcription failed.')
      }

      console.log('Selected Language:', language)
      console.log('Detected Language:', data.language)
      console.log('Language Confidence:', data.language_probability)
      console.log('Recording Duration:', recordingTimeRef.current)
      console.log('Transcription:', data.transcript)

      setTranscript(data.transcript || '')

      // =========================================
      // SAVE TRANSCRIPTION TO SPRING BOOT
      // =========================================

      const saveResponse = await fetch(
        `${BACKEND_API_URL}/transcriptions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            title: `VoxAI Recording ${new Date().toLocaleString()}`,
            transcript: data.transcript,
            language: data.language,
            duration: recordingTimeRef.current
          })
        }
      )

      if (!saveResponse.ok) {
        throw new Error(
          'Transcription completed, but failed to save in database.'
        )
      }

      const savedTranscription = await saveResponse.json()

      console.log('Saved Transcription:', savedTranscription)

      await fetchTranscriptions()

    } catch (error) {

      console.error('Transcription error:', error)
      setTranscriptionError(error.message)

    } finally {
      setIsTranscribing(false)
    }
  }

  // =========================================
  // COPY TRANSCRIPTION TO CLIPBOARD
  // =========================================

  const copyTranscript = async () => {

    try {

      await navigator.clipboard.writeText(transcript)

      setCopyMessage('Transcript copied successfully!')

      setTimeout(() => {
        setCopyMessage('')
      }, 2000)

    } catch (error) {

      console.error('Copy error:', error)
      setCopyMessage('Unable to copy transcript.')
    }
  }

  // =========================================
  // RECORDING SCREEN VIEW
  // =========================================

  if (isRecordingScreenOpen) {

    return (
      <div className={`dashboard ${isDarkMode ? 'dark-theme' : 'light-theme'}`}>

        <main className="main-content">

          <header className="topbar">

            <h2>New Recording</h2>

            <button
              className="back-button"
              onClick={closeRecordingScreen}
            >
              ← Back to Dashboard
            </button>

          </header>

          <section className="recording-panel">

            <h1>Start a New Recording</h1>

            {/* LANGUAGE SELECTION */}

            <div className="language-selection">

              <label htmlFor="language">
                Select Transcription Language
              </label>

              <select
                id="language"
                value={selectedLanguage}
                onChange={(event) => setSelectedLanguage(event.target.value)}
                disabled={isRecording}
              >
                <option value="auto">🌐 Auto Detect (Hindi + English)</option>
                <option value="en">🇬🇧 English</option>
                <option value="hi">🇮🇳 Hindi</option>
                <option value="mixed">🇮🇳 Hindi + English</option>
              </select>

            </div>

            <p>
              Record your voice and convert it into text with VoxAI.
            </p>

            <div className={`recording-placeholder ${isRecording && !isPaused ? 'recording-active' : ''}`}>
              🎙️
            </div>

            <h2>
              {isRecording
                ? isPaused
                  ? 'Recording Paused'
                  : 'Recording in Progress'
                : audioURL
                  ? 'Recording Completed'
                  : 'Ready to Record?'}
            </h2>

            <div className="recording-timer">
              {formatRecordingTime(recordingTime)}
            </div>

            {/* RECORDING CONTROLS */}

            <div className="recording-controls">

              {!isRecording && (
                <button
                  className="start-button"
                  onClick={startRecording}
                >
                  ⏺ Start Recording
                </button>
              )}

              {isRecording && !isPaused && (
                <button
                  className="pause-button"
                  onClick={pauseRecording}
                >
                  ⏸ Pause
                </button>
              )}

              {isRecording && isPaused && (
                <button
                  className="resume-button"
                  onClick={resumeRecording}
                >
                  ▶ Resume
                </button>
              )}

              {isRecording && (
                <button
                  className="stop-button"
                  onClick={stopRecording}
                >
                  ⏹ Stop
                </button>
              )}

            </div>

            {/* AUDIO PLAYBACK */}

            {audioURL && (
              <div className="audio-playback">

                <h3>Your Recorded Audio</h3>

                <p>
                  Selected Language: {recordingLanguage.toUpperCase()}
                </p>

                <audio controls src={audioURL} />

              </div>
            )}

            {/* AI TRANSCRIPTION RESULT */}

            <div className="transcription-section">

              <h3>AI Transcription</h3>

              {/* LIVE TRANSCRIPTION RESULT */}

              {isRecording && (
                <div className="live-transcription">

                  <h4>🔴 Live Transcript</h4>

                  {liveTranscript ? (
                    <p>{liveTranscript}</p>
                  ) : (
                    <p>Start speaking. Your transcript will appear here...</p>
                  )}

                  {isLiveTranscribing && (
                    <small>⏳ Updating transcription...</small>
                  )}

                </div>
              )}

              {isTranscribing && (
                <p className="transcription-loading">
                  ⏳ VoxAI is converting your speech into text...
                </p>
              )}

              {transcriptionError && (
                <p className="transcription-error">
                  ⚠️ {transcriptionError}
                </p>
              )}

              {!isTranscribing && transcript && (
                <div className="transcription-result">

                  <p>{transcript}</p>

                  <button
                    className="copy-transcript-button"
                    onClick={copyTranscript}
                  >
                    📋 Copy Transcript
                  </button>

                  {copyMessage && (
                    <p className="copy-message">
                      {copyMessage}
                    </p>
                  )}

                </div>
              )}

              {!isTranscribing && !transcript && !transcriptionError && (
                <p className="transcription-placeholder">
                  Your transcription will appear here after recording.
                </p>
              )}

            </div>

          </section>

        </main>

      </div>
    )
  }

  // =========================================
  // MAIN DASHBOARD AND TRANSCRIPTIONS VIEW
  // =========================================

  return (

    <div className={`dashboard ${isDarkMode ? 'dark-theme' : 'light-theme'}`}>

      {/* SIDEBAR NAVIGATION */}

      <aside className="sidebar">

        <h2>VoxAI</h2>

        <nav>

          <a
            href="#"
            className={activePage === 'dashboard' ? 'active' : ''}
            onClick={(event) => {
              event.preventDefault()
              setActivePage('dashboard')
            }}
          >
            Dashboard
          </a>

          <a
            href="#"
            className={activePage === 'transcriptions' ? 'active' : ''}
            onClick={(event) => {
              event.preventDefault()
              setActivePage('transcriptions')
            }}
          >
            Transcriptions
          </a>

          <a
            href="#"
            onClick={(event) => {
              event.preventDefault()
              openRecordingScreen()
            }}
          >
            Record Audio
          </a>

          <a href="#">AI Notes</a>
          <a href="#">Settings</a>

        </nav>

      </aside>

      {/* CONDITIONAL MAIN CONTENT */}

      {activePage === 'dashboard' ? (

        // =====================================
        // DASHBOARD PAGE
        // =====================================

        <main className="main-content">

          <header className="topbar">

            <h2>Dashboard</h2>

            <div className="header-actions">

              <button
                className="theme-button"
                onClick={toggleTheme}
              >
                {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </button>

              <button onClick={openRecordingScreen}>
                + New Recording
              </button>

            </div>

          </header>

          {/* WELCOME SECTION */}

          <section className="welcome">

            <h1>Welcome to VoxAI 👋</h1>

            <p>Your intelligent voice workspace.</p>

          </section>

          {/* DASHBOARD STATISTICS */}

          <section className="stats">

            <div className="stat-card">

              <h3>Total Transcriptions</h3>

              <h1>{transcriptions.length}</h1>

            </div>

            <div className="stat-card">

              <h3>Total Recording Time</h3>

              <h1>
                {(
                  transcriptions.reduce(
                    (total, item) => total + (Number(item.duration) || 0),
                    0
                  ) / 60
                ).toFixed(1)} min
              </h1>

            </div>

            <div className="stat-card">

              <h3>Saved Notes</h3>

              <h1>0</h1>

            </div>

          </section>

          {/* RECENT TRANSCRIPTIONS */}

          <section className="recent-section">

            <h2>Recent Transcriptions</h2>

            {isLoadingHistory && (
              <p>⏳ Loading transcription history...</p>
            )}

            {historyError && (
              <p className="transcription-error">
                ⚠️ {historyError}
              </p>
            )}

            {!isLoadingHistory &&
              !historyError &&
              transcriptions.length === 0 && (
                <p>Your transcription history will appear here.</p>
              )}

            {!isLoadingHistory &&
              !historyError &&
              transcriptions.length > 0 && (

                <div className="history-list">

                  {transcriptions.map(item => (

                    <div className="history-card" key={item.id}>

                      <h3>{item.title}</h3>

                      <p>{item.transcript}</p>

                      <div className="history-details">

                        <span>
                          🌐 {item.language?.toUpperCase() || 'Unknown'}
                        </span>

                        <span>
                          ⏱ {formatRecordingTime(
                            Math.floor(Number(item.duration) || 0)
                          )}
                        </span>

                        <span>
                          📅 {formatDate(item.createdAt)}
                        </span>

                      </div>

                      <button
                        className="view-details-btn"
                        onClick={() => setSelectedTranscription(item)}
                      >
                        View Details
                      </button>

                      <button
                        className="edit-transcription-btn"
                        onClick={() => openEditPopup(item)}
                      >
                        ✏️ Edit
                      </button>

                      <button
                        className="delete-transcription-btn"
                        onClick={() => handleDeleteTranscription(item.id)}
                      >
                        🗑️ Delete
                      </button>

                    </div>

                  ))}

                </div>

              )}

          </section>

        </main>

      ) : (

        // =====================================
        // DEDICATED TRANSCRIPTIONS PAGE
        // =====================================

        <main className="main-content">

          <header className="topbar">

            <h2>Transcriptions</h2>

            <div className="header-actions">

              <button
                className="theme-button"
                onClick={toggleTheme}
              >
                {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </button>

              <button
                onClick={fetchTranscriptions}
                disabled={isLoadingHistory}
              >
                {isLoadingHistory ? '⏳ Loading...' : '↻ Refresh'}
              </button>

              <button onClick={openRecordingScreen}>
                + New Recording
              </button>

            </div>

          </header>

          <section className="recent-section">

            {/* TRANSCRIPTION HISTORY HEADER */}

            <div className="history-header">

              <div>
                <h3>Transcription History</h3>
                <p>View and manage all your saved transcriptions.</p>
              </div>

              {/* TRANSCRIPTION SEARCH INPUT */}

              <input
                type="text"
                placeholder="Search by title or transcript..."
                className="history-search"
                value={searchHistory}
                onChange={(event) => setSearchHistory(event.target.value)}
              />

            </div>

            {/* LOADING MESSAGE */}

            {isLoadingHistory && (
              <p>⏳ Loading transcription history...</p>
            )}

            {/* ERROR MESSAGE */}

            {historyError && (
              <p className="transcription-error">
                ⚠️ {historyError}
              </p>
            )}

            {/* EMPTY HISTORY MESSAGE */}

            {!isLoadingHistory &&
              !historyError &&
              transcriptions.length === 0 && (
                <p>No transcriptions found. Start a new recording!</p>
              )}

            {/* NO SEARCH RESULTS MESSAGE */}

            {!isLoadingHistory &&
              !historyError &&
              transcriptions.length > 0 &&
              !transcriptions.some(item =>
                item.title?.toLowerCase().includes(searchHistory.trim().toLowerCase()) ||
                item.transcript?.toLowerCase().includes(searchHistory.trim().toLowerCase())
              ) && (
                <p>No matching transcriptions found.</p>
              )}

            {/* FILTERED TRANSCRIPTION HISTORY */}

            {!isLoadingHistory &&
              !historyError &&
              transcriptions.length > 0 && (

                <div className="history-list">

                  {transcriptions
                    .filter(item =>
                      item.title?.toLowerCase().includes(searchHistory.trim().toLowerCase()) ||
                      item.transcript?.toLowerCase().includes(searchHistory.trim().toLowerCase())
                    )
                    .map(item => (

                      <div className="history-card" key={item.id}>

                        <h3>{item.title}</h3>

                        <p>{item.transcript}</p>

                        <div className="history-details">

                          <span>
                            🌐 {item.language?.toUpperCase() || 'Unknown'}
                          </span>

                          <span>
                            ⏱ {formatRecordingTime(
                              Math.floor(Number(item.duration) || 0)
                            )}
                          </span>

                          <span>
                            📅 {formatDate(item.createdAt)}
                          </span>

                        </div>

                        <button
                          className="view-details-btn"
                          onClick={() => setSelectedTranscription(item)}
                        >
                          View Details
                        </button>

                        <button
                          className="edit-transcription-btn"
                          onClick={() => openEditPopup(item)}
                        >
                          ✏️ Edit
                        </button>

                        <button
                          className="delete-transcription-btn"
                          onClick={() => handleDeleteTranscription(item.id)}
                        >
                          🗑️ Delete
                        </button>

                      </div>

                    ))}

                </div>

              )}

          </section>

          {/* BACK TO DASHBOARD BUTTON */}

          <button
            className="back-button"
            onClick={() => setActivePage('dashboard')}
          >
            ← Back to Dashboard
          </button>

        </main>

      )}

      {/* =========================================
          TRANSCRIPTION DETAILS POPUP
      ========================================= */}

      {selectedTranscription && (
        <div className="modal-overlay">

          <div className="modal-content">

            <h2>Transcription Details</h2>

            <h3>{selectedTranscription.title}</h3>

            <div className="details-transcript">

              <h4>Full Transcript</h4>

              <p>{selectedTranscription.transcript}</p>

            </div>

            <div className="history-details">

              <span>
                🌐 Language: {selectedTranscription.language?.toUpperCase() || 'Unknown'}
              </span>

              <span>
                ⏱ Duration: {formatRecordingTime(
                  Math.floor(Number(selectedTranscription.duration) || 0)
                )}
              </span>

              <span>
                📅 Date: {formatDate(selectedTranscription.createdAt)}
              </span>

            </div>

            <button
              onClick={() => setSelectedTranscription(null)}
            >
              Close
            </button>

          </div>

        </div>
      )}

      {/* =========================================
          EDIT TRANSCRIPTION POPUP
      ========================================= */}

      {editingTranscription && (
        <div className="modal-overlay">

          <div className="modal-content">

            <h2>Edit Transcription</h2>

            {/* EDIT TITLE */}

            <label>Transcription Title</label>

            <input
              type="text"
              value={editingTranscription.title || ''}
              onChange={(event) =>
                setEditingTranscription({
                  ...editingTranscription,
                  title: event.target.value
                })
              }
            />

            {/* EDIT TRANSCRIPT */}

            <label>Transcript</label>

            <textarea
              rows="8"
              value={editingTranscription.transcript || ''}
              onChange={(event) =>
                setEditingTranscription({
                  ...editingTranscription,
                  transcript: event.target.value
                })
              }
            />

            {/* SAVE CHANGES BUTTON */}

            <button
              onClick={handleUpdateTranscription}
            >
              💾 Save Changes
            </button>

            {/* CANCEL EDITING BUTTON */}

            <button
              onClick={() => setEditingTranscription(null)}
            >
              Cancel
            </button>

          </div>

        </div>
      )}

    </div>
  )

}

export default App
