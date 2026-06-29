// app/chat/[roomId]/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, ArrowLeft, ShieldCheck, MessageSquare, Clipboard } from "lucide-react";

export default function ChatRoomPage({ params }: { params: { roomId: string } }) {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [resolvedRoomId, setResolvedRoomId] = useState<string | null>(
    params.roomId !== "session" ? params.roomId : null
  );
  
  const [messages, setMessages] = useState<any[]>([]);
  const [roomInfo, setRoomInfo] = useState<any | null>(null);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Resolve room ID if accessed via search queries
  useEffect(() => {
    if (params.roomId === "session") {
      const buyerId = searchParams.get("buyerId");
      const sellerId = searchParams.get("sellerId");
      const listingId = searchParams.get("listingId");
      const listingType = searchParams.get("listingType");

      const resolveRoom = async () => {
        try {
          const res = await fetch(
            `/api/chat/resolve?buyerId=${buyerId}&sellerId=${sellerId}&listingId=${listingId}&listingType=${listingType}`
          );
          if (res.ok) {
            const data = await res.json();
            setResolvedRoomId(data.id);
            setRoomInfo(data);
          }
        } catch (e) {
          console.error("Failed to resolve chat session:", e);
        }
      };
      resolveRoom();
    }
  }, [params.roomId, searchParams]);

  // 2. Load messages and poll every 3 seconds
  useEffect(() => {
    if (!resolvedRoomId) return;

    const fetchChatLog = async () => {
      try {
        const res = await fetch(`/api/chat/${resolvedRoomId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages);
          setRoomInfo(data.room);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchChatLog();
    
    // Polling mock real-time
    const interval = setInterval(fetchChatLog, 3000);
    return () => clearInterval(interval);
  }, [resolvedRoomId]);

  // Scroll to bottom on load
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() === "" || !resolvedRoomId) return;

    const textToSend = inputText;
    setInputText("");

    try {
      const res = await fetch(`/api/chat/${resolvedRoomId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToSend })
      });

      if (res.ok) {
        const newMessage = await res.json();
        setMessages((prev) => [...prev, newMessage]);
      }
    } catch (e) {
      console.error("Failed to send message:", e);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 animate-pulse space-y-4">
        <div className="h-6 w-1/4 bg-gray-200 rounded"></div>
        <div className="bg-gray-200 h-96 rounded-2xl"></div>
      </div>
    );
  }

  const listingTitle = roomInfo?.listingTitle || "Discussing Transaction";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 h-[calc(100vh-140px)] flex flex-col space-y-4">
      {/* Header toolbar */}
      <div className="flex justify-between items-center bg-white border border-gray-200 px-4 py-3 rounded-xl shadow-sm flex-shrink-0">
        <button
          onClick={() => router.back()}
          className="text-gray-600 hover:text-primary inline-flex items-center gap-1 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center">
          <h3 className="font-extrabold text-sm text-gray-900 line-clamp-1">{listingTitle}</h3>
          <p className="text-[10px] text-gray-400 uppercase font-bold flex items-center justify-center gap-0.5 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Escrow Chat Panel
          </p>
        </div>
        <div className="w-16"></div> {/* Spacer */}
      </div>

      {/* Chat messages viewport */}
      <div className="flex-grow bg-white border border-gray-200 rounded-2xl p-4 overflow-y-auto flex flex-col space-y-4 shadow-inner min-h-0">
        {messages.length > 0 ? (
          messages.map((msg) => {
            const isMe = msg.senderId === session?.user?.id;
            return (
              <div
                key={msg.id}
                className={`max-w-[75%] flex flex-col ${isMe ? "self-end items-end" : "self-start items-start"}`}
              >
                <div
                  className={`p-3 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? "bg-primary text-white rounded-br-none"
                      : "bg-gray-100 text-gray-800 rounded-bl-none border border-gray-200"
                  }`}
                >
                  <p>{msg.text}</p>
                </div>
                <span className="text-[9px] text-gray-400 font-semibold mt-1">
                  {isMe ? "You" : msg.sender.name} &bull; {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        ) : (
          <div className="m-auto text-center space-y-2 text-gray-400">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto" />
            <h4 className="font-bold">No Messages Yet</h4>
            <p className="text-xs max-w-xs mx-auto">Discuss meeting points, pickup counter timings, or check item conditions safely.</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input panel */}
      <form onSubmit={handleSendMessage} className="flex gap-2 flex-shrink-0 bg-white p-2 border border-gray-200 rounded-xl shadow-sm">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type your message here to coordinate pickup..."
          className="flex-grow bg-gray-50 border border-gray-100 rounded-lg px-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-1 focus:ring-primary focus:border-transparent"
        />
        <button
          type="submit"
          disabled={inputText.trim() === ""}
          className="bg-primary hover:bg-primary-light disabled:opacity-50 text-white p-3 rounded-lg flex items-center justify-center transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
