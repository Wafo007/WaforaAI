import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';


function WelcomeScreen({ onSelect }) {

    const suggestions = [
        "Explain React hooks with examples",
        "Help me debug my JavaScript code",
        "Write a Python script for web scraping",
        "Explain machine learning like I'm 5"
    ];

    const welcomeStyles = {

        container: {
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "2rem",
        },

        logo: {
            width: "80px",
            marginBottom: "1rem",
            opacity: 0.9,
            borderRadius: "100%"
        },

        title: {
            fontSize: "1.8rem",
            fontWeight: "700",
            marginBottom: "0.5rem",
            background: "linear-gradient(135deg,#60a5fa,#4f46e5)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
        },

        subtitle: {
            color: "#94a3b8",
            marginBottom: "2rem"
        },

        grid: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(100px,1fr))",
            gap: "1rem",
            width: "100%",
            maxWidth: "700px",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "0.8rem"
        },

        card: {
            padding: "1rem",
            borderRadius: "12px",
            border: "1px solid rgba(79,70,229,0.3)",
            background: "rgba(30,41,59,0.6)",
            color: "#e2e8f0",
            cursor: "pointer",
            transition: "all 0.2s ease"
        }

    };

    return (
        <div style={welcomeStyles.container}>

            <img
                src="/wafora-logo.png"
                alt="WaforaAI"
                style={welcomeStyles.logo}
            />

            <h2 style={welcomeStyles.title}>
                How can I help you today?
            </h2>

            <p style={welcomeStyles.subtitle}>
                Ask questions about programming, debugging, or technology.
            </p>

            <div style={welcomeStyles.grid}>
                {suggestions.map((text, index) => (
                    <button
                        key={index}
                        style={welcomeStyles.card}
                        onClick={() => onSelect(text)}
                    >
                        {text}
                    </button>
                ))}
            </div>

        </div>
    );
}

export default WelcomeScreen
