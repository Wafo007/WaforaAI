import { useRef, useState, useCallback, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useNavigate } from "react-router-dom";
import WelcomeScreen from "./WelcomeScreen";

/**
 * WaforaAI Chat - Premium Dark Edition
 * 
 * Design Philosophy:
 * - Dark glassmorphism theme matching landing page
 * - Mobile-first responsive design
 * - Smooth, meaningful animations
 * - Accessible and performant
 * 
 * Responsive Breakpoints:
 * - Mobile: < 640px (single column, full width messages)
 * - Tablet: 640px - 1024px (adjusted padding)
 * - Desktop: > 1024px (max-width container, sidebar optional)
 */

function Chat() {
  // =========================
  // STATE MANAGEMENT (Unchanged from original)
  // =========================

  // Current input value
  const [message, setMessage] = useState("");

  // Accumulated streaming response (not yet in history)
  const [streamingReply, setStreamingReply] = useState("");

  // Loading state for UI feedback
  const [isLoading, setIsLoading] = useState(false);

  // Track if AI is currently responding for logo animation
  const [isResponding, setIsResponding] = useState(false);

  // Conversation history: array of {role: "user"|"assistant", content: string}
  const [history, setHistory] = useState([]);

  // UI state for responsive sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Animation state for entrance effects
  const [mounted, setMounted] = useState(false);

  // =========================
  // REFS (Unchanged from original)
  // =========================

  // AbortController for cancelling in-flight requests
  const abortControllerRef = useRef(null);

  // Scroll target reference
  const messagesEndRef = useRef(null);

  // Throttle scroll updates to prevent layout thrashing
  const scrollTimeoutRef = useRef(null);

  // Input ref for focus management
  const inputRef = useRef(null);

  // Navigation for back button
  const navigate = useNavigate();

  // =========================
  // ENTRANCE ANIMATION EFFECT
  // =========================

  /**
   * Trigger mount animation after component loads
   * Creates smooth fade-in effect for the entire interface
   */
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // =========================
  // SCROLL MANAGEMENT (Enhanced with better timing)
  // =========================

  /**
   * Scroll to bottom with intelligent throttling
   * Uses 100ms delay to batch rapid updates during streaming
   * Prevents layout thrashing and improves performance
   */
  const scrollToBottom = useCallback(() => {
    // Clear any pending scroll to batch multiple calls
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // Schedule single scroll after brief delay
    scrollTimeoutRef.current = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end"
      });
    }, 100);
  }, []);

  //Animation for copy button
  const [copiedIndex, setCopiedIndex] = useState(null);

  // =========================
  // CLEANUP EFFECT (Unchanged)
  // =========================

  /**
   * Cleanup: Cancel pending requests and timeouts on unmount
   * Prevents memory leaks and state updates on unmounted component
   */
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  //suggestions pour guider utilisateur
  const suggestions = [
    "Explain programming languages",
    "Generate image",
    "About WaforaAi",
    "Explain machine learning like I'm 5"
  ];

  // =========================
  // MESSAGE SENDING (Logic unchanged, only UI feedback enhanced)
  // =========================

  /**
   * Main message handler with streaming support
   * All business logic preserved exactly as original
   * Only UI state management added for loading indicators
   */
  const sendMessage = useCallback(async () => {
    // Guard clause: prevent empty messages
    const trimmedMessage = message.trim();
    if (!trimmedMessage) return;

    // Cancel any previous request to prevent race conditions
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create fresh AbortController for this request
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Optimistic UI update: Add user message immediately
    const userMessage = { role: "user", content: trimmedMessage };
    const updatedHistory = [...history, userMessage];

    setHistory(updatedHistory);
    setStreamingReply("");  // Clear previous streaming content
    setIsLoading(true);
    setMessage("");  // Clear input immediately for better UX


    try {
      // Streaming request to backend
      const response = await fetch("http://127.0.0.1:8000/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "text/plain"
        },
        body: JSON.stringify({
          history: updatedHistory,
          max_context: 10
        }),
        signal: controller.signal
      });

      // Handle HTTP errors before streaming begins
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // Initialize stream reader
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedResponse = "";

      // Read stream chunks until complete
      while (true) {
        setIsResponding(true);

        const { value, done } = await reader.read();

        if (done) break;  // Stream complete

        setIsResponding(false);

        // Decode chunk (handles multi-byte UTF-8 correctly)
        const chunk = decoder.decode(value, { stream: true });

        // Accumulate response
        accumulatedResponse += chunk;

        // Update streaming display
        setStreamingReply(accumulatedResponse);
        scrollToBottom();
      }

      // Finalize: Move streaming content to permanent history
      if (accumulatedResponse.trim()) {
        setHistory(prev => [
          ...prev,
          { role: "assistant", content: accumulatedResponse }
        ]);
      }

      setStreamingReply("");  // Clear streaming buffer

    } catch (error) {
      // Ignore intentional cancellations (user started new message)
      if (error.name === "AbortError") {
        console.log("Request cancelled by user");
        return;
      }

      console.error("Chat error:", error);

      // Display error in chat with auto-clear
      const errorMessage = `❌ Error: ${error.message || "Connection failed"}`;
      setStreamingReply(errorMessage);

      // Auto-clear error after 5 seconds for better UX
      setTimeout(() => setStreamingReply(""), 5000);

    } finally {
      // Always cleanup loading state
      setIsLoading(false);
      abortControllerRef.current = null;
      scrollToBottom();
    }
  }, [message, history, scrollToBottom]);


  //Stop Generation
  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    setIsLoading(false);

  }

  // =========================
  // KEYBOARD HANDLER (Unchanged)
  // =========================

  /**
   * Send message on Enter key (without Shift for multiline)
   * Prevents default to avoid newline insertion
   */
  const handleKeyDown = useCallback((e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  // =========================
  // MESSAGE RENDERER (Enhanced styling only)
  // =========================

  /**
   * Parse markdown and render with syntax highlighting
   * Handles multiple code blocks with language detection
   * Returns array of React elements for flexible layout
   * 
   * @param {string} content - Raw message content
   * @returns {React.ReactNode[]} Array of rendered elements
   */

  //fonction du button copier
  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert("Code copied");
  };

  const renderMessageContent = useCallback((content) => {
    if (!content) return null;

    const parts = [];
    // Regex: Capture optional language and code content
    const regex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    // Extract all code blocks and text between them
    while ((match = regex.exec(content)) !== null) {
      // Render text before this code block
      if (match.index > lastIndex) {
        const textBefore = content.slice(lastIndex, match.index);
        parts.push(
          <span
            key={`text-${lastIndex}`}
            style={messageStyles.text}
          >
            {textBefore}
          </span>
        );
      }

      // Extract language identifier and code
      const language = match[1] || "text";
      const code = match[2].trimEnd();

      // Render code block with syntax highlighting
      parts.push(
        <div
          key={`code-${match.index}`}
          style={messageStyles.codeBlock}
        >
          {/* Language badge in top-right corner */}
          <div style={messageStyles.codeBadge}>
            {language.toUpperCase()}
          </div>
          <div
            key={`code-${match.index}`}
            style={{
              position: "relative",
              margin: "0.5rem 0",
              borderRadius: "8px",
              overflow: "hidden"
            }}
          >

            {/* Bouton copy */}
            <button
              onClick={() => copyCode(code)}
              style={{
                position: "absolute",
                top: "8px",
                left: "8px",
                backgroundColor: "#0f172a",
                color: "#fff",
                boder: "none",
                borderRadius: "6px",
                padding: "4px 8px",
                fontSize: "0.75rem",
                cursor: "pointer",
                zIndex: 20
              }}
            >
              Copy
            </button>

            {/* Language Badge */}
            <div style={{
              position: "absolute",
              top: "0",
              right: "0",
              backgroundColor: "#4f46e5",
              color: "#fff",
              padding: "0.25rem 0.75rem",
              borderRadius: "0 8px 0 8px",
              fontSize: "0.75rem",
              fontWeight: "600",
              zIndex: 10
            }}>
              {language.toUpperCase()}
            </div>


            <SyntaxHighlighter
              language={language}
              style={oneDark}
              customStyle={{
                margin: 0,
                padding: "1rem",
                paddingTop: "2.5rem", // Extra space for badge
                fontSize: "0.875rem",
                lineHeight: "1.6",
                borderRadius: "12px",
                background: "#0f172a", // Darker background for contrast
              }}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        </div>
      );

      lastIndex = regex.lastIndex;
    }

    // Render remaining text after last code block
    if (lastIndex < content.length) {
      const textAfter = content.slice(lastIndex);
      parts.push(
        <span
          key={`text-end`}
          style={messageStyles.text}
        >
          {textAfter}
        </span>
      );
    }

    // Return parts or plain text if no code blocks found
    return parts.length > 0 ? parts : content;
  }, []);

  // =========================
  // STYLES - Comprehensive responsive design system
  // =========================

  /**
   * Main container styles
   * Full viewport height with dark gradient background
   * Flex layout for proper structure
   */
  const containerStyles = {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)",
    color: "#ffffff",
    fontFamily: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    display: "flex",
    flexDirection: "column",
    opacity: mounted ? 1 : 0,
    transform: mounted ? "translateY(0)" : "translateY(20px)",
    transition: "opacity 0.6s ease, transform 0.6s ease",
  };

  /**
   * Header styles
   * Fixed at top with glassmorphism effect
   * Contains logo, title, and back button
   */
  const headerStyles = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "1rem 1.25rem",
    background: "rgba(15, 23, 42, 0.8)",
    backdropFilter: "blur(20px)",
    borderBottom: "1px solid rgba(79, 70, 229, 0.2)",
    position: "sticky",
    top: 0,
    zIndex: 100,
    // Responsive padding
    "@media (min-width: 640px)": {
      padding: "1rem 2rem",
    },
  };

  /**
   * Logo and title container
   */
  const logoContainerStyles = {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  };

  /**
   * Logo image styles with glow effect
   */
  const logoStyles = {
    width: "50px",
    height: "50px",
    objectFit: "contain",
    filter: "drop-shadow(0 0 10px rgba(79, 70, 229, 0.5))",
    transition: "transform 0.3s ease",
    cursor: "pointer",
    ":hover": {
      transform: "scale(1.1) rotate(5deg)",
    },
    borderRadius: "100%",
  };

  /**
   * Title text with gradient
   */
  const titleStyles = {
    fontSize: "1.25rem",
    fontWeight: 800,
    background: "linear-gradient(135deg, #60a5fa, #4f46e5)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "-0.02em",
    display: "none", // Hidden on mobile
    "@media (min-width: 480px)": {
      display: "block",
    },
  };

  /**
   * Back button styles
   */
  const backButtonStyles = {
    padding: "0.5rem 1rem",
    background: "transparent",
    border: "1px solid rgba(79, 70, 229, 0.3)",
    borderRadius: "8px",
    color: "#94a3b8",
    fontSize: "0.875rem",
    fontWeight: 500,
    cursor: "pointer",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    ":hover": {
      borderColor: "#4f46e5",
      color: "#fff",
      background: "rgba(79, 70, 229, 0.1)",
    },
  };

  /**
   * Main chat area container
   * Flex grow to fill available space
   * Centers content on large screens
   */
  const chatContainerStyles = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    width: "99.2vw",
    maxWidth: "100vw",
  };

  /**
   * Messages scrollable area
   * Custom scrollbar styling for dark theme
   */
  const messagesContainerStyles = {
    flex: 1,
    overflowY: "auto",
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    // Custom scrollbar
    scrollbarWidth: "thin",
    scrollbarColor: "rgba(79, 70, 229, 0.3) transparent",
    "@media (min-width: 640px)": {
      padding: "1.5rem",
    },
    "@media (min-width: 1024px)": {
      padding: "2rem",
    },
  };

  /**
   * Individual message bubble styles
   * Different alignment and colors for user vs assistant
   */
  const getMessageStyles = (isUser) => ({
    display: "flex",
    justifyContent: isUser ? "flex-end" : "flex-start",
    width: "100%",
    animation: "fadeInUp 0.3s ease",
  });

  /**
   * Message bubble content
   * Max-width ensures readability on all screen sizes
   */
  const getBubbleStyles = (isUser) => ({
    maxWidth: "85%", // Mobile-first: wider bubbles
    padding: "0.875rem 1rem",
    borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
    background: isUser
      ? "linear-gradient(135deg, #4f46e5, #3b82f6)"
      : "rgba(30, 41, 59, 0.8)",
    color: isUser ? "#fff" : "#e2e8f0",
    boxShadow: isUser
      ? "0 4px 15px rgba(79, 70, 229, 0.3)"
      : "0 4px 15px rgba(0, 0, 0, 0.2)",
    border: isUser ? "none" : "1px solid rgba(79, 70, 229, 0.2)",
    lineHeight: 1.6,
    fontSize: "0.9375rem",
    wordWrap: "break-word",
    // Responsive max-width
    "@media (min-width: 640px)": {
      maxWidth: "75%",
      padding: "1rem 1.25rem",
    },
    "@media (min-width: 1024px)": {
      maxWidth: "70%",
    },
  });

  /**
   * Message content text styles
   */
  const messageStyles = {
    text: {
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
    },
    codeBlock: {
      position: "relative",
      margin: "0.75rem 0",
      borderRadius: "12px",
      overflow: "hidden",
      border: "1px solid rgba(79, 70, 229, 0.3)",
    },
    codeBadge: {
      position: "absolute",
      top: "0.5rem",
      right: "0.5rem",
      background: "rgba(79, 70, 229, 0.9)",
      color: "#fff",
      padding: "0.25rem 0.75rem",
      borderRadius: "6px",
      fontSize: "0.75rem",
      fontWeight: 600,
      zIndex: 10,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    },
  };

  /**
   * Streaming message indicator styles
   * Shows partial response with animated border
   */
  const streamingStyles = {
    display: "flex",
    justifyContent: "flex-start",
    width: "100%",
    animation: "fadeInUp 0.3s ease",
  };

  const streamingBubbleStyles = {
    maxWidth: "85%",
    padding: "0.875rem 1rem",
    borderRadius: "18px 18px 18px 4px",
    background: "rgba(30, 41, 59, 0.6)",
    color: "#e2e8f0",
    border: "2px dashed rgba(79, 70, 229, 0.5)",
    boxShadow: "0 4px 15px rgba(79, 70, 229, 0.1)",
    lineHeight: 1.6,
    "@media (min-width: 640px)": {
      maxWidth: "75%",
    },
  };

  /**
   * Typing indicator animation
   */
  const typingIndicatorStyles = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.25rem",
    marginTop: "0.5rem",
    color: "#60a5fa",
    fontSize: "0.875rem",
  };

  /**
   * Input area container
   * Fixed at bottom with glassmorphism
   */
  const inputContainerStyles = {
    padding: "1rem",
    background: "rgba(15, 23, 42, 0.95)",
    backdropFilter: "blur(20px)",
    borderTop: "1px solid rgba(79, 70, 229, 0.2)",
    "@media (min-width: 640px)": {
      padding: "1.25rem 1.5rem",
    },
    "@media (min-width: 1024px)": {
      padding: "1.5rem 2rem",
      borderRadius: "0 0 24px 24px",
    },
  };

  /**
   * Input wrapper with focus states
   */
  const inputWrapperStyles = {
    display: "flex",
    gap: "0.75rem",
    alignItems: "flex-end",
    maxWidth: "900px",
    margin: "0 auto",
  };

  /**
   * Textarea styles with auto-resize behavior
   */
  const textareaStyles = {
    flex: 1,
    padding: "0.875rem 1rem",
    borderRadius: "16px",
    border: "1px solid rgba(79, 70, 229, 0.3)",
    background: "rgba(30, 41, 59, 0.5)",
    color: "#fff",
    fontSize: "0.9375rem",
    fontFamily: "inherit",
    resize: "none",
    minHeight: "48px",
    maxHeight: "150px",
    outline: "none",
    transition: "all 0.2s ease",
    lineHeight: 1.5,
    "::placeholder": {
      color: "#64748b",
    },
    ":focus": {
      borderColor: "#4f46e5",
      boxShadow: "0 0 0 3px rgba(79, 70, 229, 0.1)",
    },
  };

  /**
   * Send button with gradient and loading states
   */
  const sendButtonStyles = {
    padding: "0.875rem 1.5rem",
    borderRadius: "16px",
    border: "none",
    background: isLoading
      ? "linear-gradient(135deg, #64748b, #475569)"
      : "linear-gradient(135deg, #4f46e5, #3b82f6)",
    color: "#fff",
    fontSize: "0.9375rem",
    fontWeight: 600,
    cursor: isLoading ? "not-allowed" : "pointer",
    transition: "all 0.2s ease",
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    boxShadow: isLoading
      ? "none"
      : "0 4px 15px rgba(79, 70, 229, 0.4)",
    ":hover:not(:disabled)": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(79, 70, 229, 0.5)",
    },
    ":active:not(:disabled)": {
      transform: "translateY(0)",
    },
  };

  /**
   * Status bar below input
   */
  const statusStyles = {
    textAlign: "center",
    marginTop: "0.75rem",
    fontSize: "0.75rem",
    color: isLoading ? "#60a5fa" : "#64748b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
  };

  /**
   * Loading spinner animation
   */
  const spinnerStyles = {
    width: "16px",
    height: "16px",
    border: "2px solid rgba(96, 165, 250, 0.3)",
    borderTopColor: "#60a5fa",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  };

  // =========================
  // RENDER
  // =========================

  // Limit visible history for performance
  const visibleHistory = history.slice(-50);

  return (
    <div style={containerStyles}>
      {/* Global CSS animations */}
      <style>{`
        @keyframes ping {
          75%, 100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            filter: drop-shadow(0 0 20px rgba(79, 70, 229, 0.8));
            transform: scale(1);
          }
          50% {
            filter: drop-shadow(0 0 40px rgba(79, 70, 229, 1));
            transform: scale(1.05);
          }
        }
          
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        /* Custom scrollbar for webkit browsers */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(79, 70, 229, 0.3);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(79, 70, 229, 0.5);
        }

        
      `}</style>

      {/* Header */}
      <header style={headerStyles}>
        <div style={logoContainerStyles}>
          <img
            src="/wafora-logo.png"
            alt="WaforaAI"
            style={logoStyles}
            onClick={() => navigate('/')}
          />
          <h1 style={titleStyles}>WaforaAI</h1>
        </div>

        <button
          style={backButtonStyles}
          onClick={() => navigate('/')}
        >
          ← Back
        </button>
      </header>

      {/* Main Chat Area */}
      <main style={chatContainerStyles}>
        {/* Messages Container */}
        <div style={messagesContainerStyles}>
          {/* Animated Logo - Shows when AI is responding */}
          {isResponding && (
            <div style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "1rem 0",
              animation: "fadeInUp 0.3s ease"

            }}>
              <div style={{
                position: "relative",
                width: "60px",
                height: "60px"
              }}>
                {/* Pulsing rings */}
                <div style={{
                  position: "absolute",
                  inset: "-10px",
                  border: "2px solid rgba(79, 70, 229, 0.3)",
                  borderRadius: "50%",
                  animation: "ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite"
                }} />
                <div style={{
                  position: "absolute",
                  inset: "-5px",
                  border: "2px solid rgba(79, 70, 229, 0.5)",
                  borderRadius: "50%",
                  animation: "ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite 0.3s"
                }} />

                {/* Logo */}
                <img
                  src="/wafora-logo.png"
                  alt="WaforaAI thinking..."
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    borderRadius: "50%",
                    filter: "drop-shadow(0 0 20px rgba(79, 70, 229, 0.8))",
                    animation: "pulse-glow 2s ease-in-out infinite"
                  }}
                />
              </div>
            </div>
          )}

          {/* Empty state */}
          {visibleHistory.length === 0 && !streamingReply && (
            <WelcomeScreen
              onSelect={(text) => {
                setMessage(text);
                inputRef.current?.focus();
              }}
            />

          )}

          {/* Message History */}
          {visibleHistory.map((msg, index) => (
            <div
              key={index}
              style={getMessageStyles(msg.role === "user")}
            >
              <div style={getBubbleStyles(msg.role === "user")}>
                {msg.role === "user" ? (
                  <span style={messageStyles.text}>{msg.content}</span>
                ) : (
                  renderMessageContent(msg.content)
                )}
              </div>
            </div>
          ))}

          {/* Streaming Message */}
          {streamingReply && (
            <div style={streamingStyles}>
              <div style={streamingBubbleStyles}>
                {renderMessageContent(streamingReply)}

                {isLoading && (
                  <div style={typingIndicatorStyles}>
                    <span>Thinking</span>
                    <span style={{ animation: "pulse 1.5s infinite" }}>...</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scroll Anchor */}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={inputContainerStyles}>
          <div style={inputWrapperStyles}>
            <textarea
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (Shift+Enter for new line)"
              rows={1}
              style={textareaStyles}
              disabled={isLoading}
            />
            {isLoading ? (
              <button
                onClick={stopGeneration}
                style={sendButtonStyles}
              >
                Stop
              </button>
            ) : (
              <button
                onClick={sendMessage}
                disabled={!message.trim()}
                style={sendButtonStyles}
              >
                Send →
              </button>
            )}

          </div>

          {/* Status */}
          <div style={statusStyles}>
            {isLoading ? (
              <>
                <span style={spinnerStyles} />
                <span>AI is generating response...</span>
              </>
            ) : (
              <span>Ready • Press Enter to send</span>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Chat;