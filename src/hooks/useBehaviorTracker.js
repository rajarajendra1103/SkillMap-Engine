import { useRef, useState, useEffect } from 'react';

export function useBehaviorTracker() {
  // We use refs to avoid re-rendering on every single keystroke (which would lag Monaco)
  const isTracking = useRef(false);
  const startTime = useRef(null);
  const firstEntryTime = useRef(null);
  const lastKeystrokeTime = useRef(null);
  const backspaceCount = useRef(0);
  const deleteCount = useRef(0);
  const copyPasteAttempts = useRef(0);
  const charsTyped = useRef(0);
  const lastLength = useRef(0);
  const pauseDurations = useRef([]);
  const activePauseDetected = useRef(false);

  // Live state that the UI can consume
  const [liveMetrics, setLiveMetrics] = useState({
    elapsedTime: 0,
    typingSpeed: 0,
    pauseCount: 0,
    backspaceCount: 0,
    deleteCount: 0,
    copyPasteAttempts: 0,
    timeBeforeFirstEntry: 0,
    codeCompletionTime: 0
  });

  // Start tracking session
  const startTracking = (initialCodeLength = 0) => {
    const now = Date.now();
    isTracking.current = true;
    startTime.current = now;
    lastKeystrokeTime.current = now;
    firstEntryTime.current = null;
    backspaceCount.current = 0;
    deleteCount.current = 0;
    copyPasteAttempts.current = 0;
    charsTyped.current = 0;
    lastLength.current = initialCodeLength;
    pauseDurations.current = [];
    activePauseDetected.current = false;

    updateMetricsState();
  };

  // Stop tracking and return final metrics
  const stopTracking = () => {
    isTracking.current = false;
    return getFinalMetrics();
  };

  // Compile current metrics into JSON structure matching API requirements
  const getFinalMetrics = () => {
    const now = Date.now();
    const start = startTime.current || now;
    const first = firstEntryTime.current || now;
    
    const totalTimeTaken = Math.round((now - start) / 1000);
    const codeCompletionTime = Math.round((now - first) / 1000);
    const timeBeforeFirstEntry = firstEntryTime.current 
      ? Math.round((firstEntryTime.current - start) / 1000)
      : totalTimeTaken;

    // Calculate typing speed (WPM)
    const elapsedMinutes = totalTimeTaken / 60;
    // Standard WPM: (charsTyped / 5) / elapsedMinutes
    const wpm = elapsedMinutes > 0.05 
      ? Math.round((charsTyped.current / 5) / elapsedMinutes)
      : 0;

    return {
      totalTimeTaken,
      typingSpeed: wpm,
      pauseDurations: pauseDurations.current,
      backspaceCount: backspaceCount.current,
      deleteCount: deleteCount.current,
      copyPasteAttempts: copyPasteAttempts.current,
      timeBeforeFirstEntry,
      codeCompletionTime
    };
  };

  // Sync refs to state for UI updates
  const updateMetricsState = () => {
    if (!isTracking.current || !startTime.current) return;
    const now = Date.now();
    const elapsed = Math.round((now - startTime.current) / 1000);
    
    const elapsedMinutes = elapsed / 60;
    const wpm = elapsedMinutes > 0.05 
      ? Math.round((charsTyped.current / 5) / elapsedMinutes)
      : 0;

    const first = firstEntryTime.current || now;
    const codeCompletionTime = firstEntryTime.current 
      ? Math.round((now - first) / 1000) 
      : 0;
    
    const timeBeforeFirstEntry = firstEntryTime.current 
      ? Math.round((firstEntryTime.current - startTime.current) / 1000)
      : elapsed;

    setLiveMetrics({
      elapsedTime: elapsed,
      typingSpeed: wpm,
      pauseCount: pauseDurations.current.length + (activePauseDetected.current ? 1 : 0),
      backspaceCount: backspaceCount.current,
      deleteCount: deleteCount.current,
      copyPasteAttempts: copyPasteAttempts.current,
      timeBeforeFirstEntry,
      codeCompletionTime
    });
  };

  // Keyboard Event Handlers (Backspace & Delete)
  const handleKeystroke = (e) => {
    if (!isTracking.current) return;
    
    const now = Date.now();
    
    // Track first interaction
    if (!firstEntryTime.current) {
      firstEntryTime.current = now;
    }

    // Process keys
    if (e.key === 'Backspace') {
      backspaceCount.current += 1;
    } else if (e.key === 'Delete') {
      deleteCount.current += 1;
    }

    // Track pauses between keystrokes
    if (lastKeystrokeTime.current) {
      const diff = now - lastKeystrokeTime.current;
      if (diff > 3000) {
        pauseDurations.current.push(Math.round(diff / 1000));
      }
    }

    lastKeystrokeTime.current = now;
    activePauseDetected.current = false;
    updateMetricsState();
  };

  // Content change handler (for character count calculation)
  const handleContentChange = (newValue) => {
    if (!isTracking.current) return;

    const currentLen = newValue.length;
    const diff = currentLen - lastLength.current;
    
    // If characters were added, count them
    if (diff > 0) {
      charsTyped.current += diff;
    }

    lastLength.current = currentLen;
    updateMetricsState();
  };

  // Copy Paste detection
  const handlePaste = () => {
    if (!isTracking.current) return;
    copyPasteAttempts.current += 1;
    updateMetricsState();
  };

  // Periodically check for active pauses and update time elapsed
  useEffect(() => {
    let interval = null;
    
    if (isTracking.current) {
      interval = setInterval(() => {
        const now = Date.now();
        
        // Detect if user has paused typing for > 3 seconds in the current moment
        if (lastKeystrokeTime.current) {
          const diff = now - lastKeystrokeTime.current;
          if (diff > 3000 && !activePauseDetected.current) {
            activePauseDetected.current = true;
          }
        }
        
        updateMetricsState();
      }, 500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [liveMetrics.elapsedTime]); // depend on elapsed time updates

  const resetMetrics = () => {
    isTracking.current = false;
    startTime.current = null;
    firstEntryTime.current = null;
    lastKeystrokeTime.current = null;
    backspaceCount.current = 0;
    deleteCount.current = 0;
    copyPasteAttempts.current = 0;
    charsTyped.current = 0;
    lastLength.current = 0;
    pauseDurations.current = [];
    activePauseDetected.current = false;
    
    setLiveMetrics({
      elapsedTime: 0,
      typingSpeed: 0,
      pauseCount: 0,
      backspaceCount: 0,
      deleteCount: 0,
      copyPasteAttempts: 0,
      timeBeforeFirstEntry: 0,
      codeCompletionTime: 0
    });
  };

  return {
    isTracking: isTracking.current,
    liveMetrics,
    startTracking,
    stopTracking,
    handleKeystroke,
    handleContentChange,
    handlePaste,
    resetMetrics,
    getMetrics: getFinalMetrics
  };
}
