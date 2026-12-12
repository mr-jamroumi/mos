"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Send, X } from "lucide-react";
import { getBotResponse, getBotSuggestions } from "@/lib/chatbotResponses";

type Message = {
  id: number;
  sender: "user" | "assistant";
  text: string;
  suggestions?: string[];
};

export default function TestChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [tip, setTip] = useState("");
  const [showTip, setShowTip] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      sender: "assistant",
      text: "Bonjour ! Comment puis-je vous aider aujourd'hui ?",
      suggestions: getBotSuggestions("", "Bonjour ! Comment puis-je vous aider aujourd'hui ?"),
    },
  ]);
  const [pendingReplies, setPendingReplies] = useState(0);
  const nextId = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeTipRef = useRef("");
  const tipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    if (tipTimer.current) clearTimeout(tipTimer.current);
  }, []);

  useEffect(() => {
    const landingTips = [
      ["accueil", "Mosta9balek réunit les cours, les échanges et le suivi pédagogique dans un seul espace."],
      ["about", "La plateforme connecte les enseignants et les étudiants autour d’un parcours clair."],
      ["features", "Cours vidéo, lives, replays, PDF, messagerie et suivi : les outils essentiels sont réunis ici."],
      ["how-it-works", "Créez un compte, choisissez une formation, puis apprenez et suivez votre progression."],
      ["spaces", "Chaque profil a son espace : Étudiant, Enseignant ou Administrateur."],
      ["join", "Choisissez un espace pour découvrir la démonstration Mosta9balek."],
      ["contact", "Vous pouvez ouvrir le chat pour poser une question sur la plateforme."],
    ] as const;
    const dashboardTips: Record<string, string> = {
      "Tableau de bord": "Votre tableau de bord rassemble les informations importantes de votre espace.",
      Formations: "Parcourez les formations et retrouvez les cours auxquels vous êtes inscrit.",
      Apprentissage: "Suivez vos leçons et reprenez votre apprentissage là où vous l’avez laissé.",
      "Sessions Live": "Retrouvez les sessions en direct et leurs replays.",
      Messages: "Échangez avec les enseignants et les autres membres de vos cours.",
    };

    const updateTip = () => {
      const currentLandingTip = [...landingTips].reverse().find(([id]) => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top <= window.innerHeight * 0.55;
      });
      const dashboardTitle = document.querySelector(".topbar-context strong")?.textContent?.trim() ?? "";
      const key = currentLandingTip?.[0] ?? (dashboardTitle ? `dashboard-${dashboardTitle}` : "default");
      if (key === activeTipRef.current) return;

      activeTipRef.current = key;
      setTip(currentLandingTip?.[1] ?? dashboardTips[dashboardTitle] ?? "Je peux vous présenter les espaces et les outils de Mosta9balek.");
      setShowTip(true);
      if (tipTimer.current) clearTimeout(tipTimer.current);
      tipTimer.current = setTimeout(() => setShowTip(false), 4800);
    };

    updateTip();
    window.addEventListener("scroll", updateTip, { passive: true });
    window.addEventListener("resize", updateTip);
    return () => {
      window.removeEventListener("scroll", updateTip);
      window.removeEventListener("resize", updateTip);
      if (tipTimer.current) clearTimeout(tipTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [isOpen, messages, pendingReplies]);

  const sendMessage = (value: string) => {
    const text = value.trim();
    if (!text) return;

    setMessages((current) => [...current, {
      id: nextId.current++,
      sender: "user",
      text,
    }]);
    setDraft("");
    setPendingReplies((count) => count + 1);

    const timer = setTimeout(() => {
      const response = getBotResponse(text);
      setMessages((current) => [...current, {
        id: nextId.current++,
        sender: "assistant",
        text: response,
        suggestions: getBotSuggestions(text, response),
      }]);
      setPendingReplies((count) => Math.max(0, count - 1));
      timers.current = timers.current.filter((item) => item !== timer);
    }, 850);
    timers.current.push(timer);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(draft);
  };

  return (
    <div className="test-chatbot">
      {showTip && !isOpen && <div className="chatbot-tip" role="status">{tip}</div>}
      <section
        className={`chatbot-popup${isOpen ? " is-open" : ""}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="chatbot-title"
        aria-hidden={!isOpen}
        id="mostaqbalek-chatbot"
      >
        <header className="chatbot-header">
          <span className="chatbot-avatar">
            <Image src="/chatbot-mascot.png" alt="" width={48} height={48} />
          </span>
          <span className="chatbot-heading">
            <strong id="chatbot-title">Assistant Mostaqbalek</strong>
            <small><i /> Assistant de démonstration</small>
          </span>
          <button className="chatbot-close" type="button" onClick={() => setIsOpen(false)} aria-label="Fermer le chatbot">
            <X size={19} />
          </button>
        </header>

        <div className="chatbot-messages" aria-live="polite" aria-relevant="additions text">
          {messages.map((message) => (
            <div className={`chatbot-turn ${message.sender}`} key={message.id}>
              <div className={`chatbot-message ${message.sender}`}>
                {message.text}
              </div>
              {message.sender === "assistant" && message.suggestions && (
                <div className="chatbot-suggestions" aria-label="Questions de suivi">
                  {message.suggestions.map((question) => (
                    <button
                      type="button"
                      key={question}
                      onClick={() => {
                        setDraft(question);
                        sendMessage(question);
                      }}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {pendingReplies > 0 && (
            <div className="chatbot-typing" role="status" aria-label="L’assistant écrit">
              <i /><i /><i />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chatbot-form" onSubmit={handleSubmit}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Écrivez votre message..."
            aria-label="Écrivez votre message"
          />
          <button type="submit" disabled={!draft.trim()} aria-label="Envoyer le message">
            <Send size={17} />
          </button>
        </form>
      </section>

      <button
        className={`chatbot-launcher${isOpen ? " is-open" : ""}`}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Fermer le chatbot" : "Ouvrir le chatbot"}
        aria-expanded={isOpen}
        aria-controls="mostaqbalek-chatbot"
      >
        {isOpen ? <X size={22} /> : <Image src="/chatbot-mascot.png" alt="" width={68} height={68} />}
      </button>
    </div>
  );
}
