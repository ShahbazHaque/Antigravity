"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader2, Bot } from "lucide-react";
import { PhaseTracker } from '@/components/phase-tracker';
import { MessageBubble } from '@/components/message-bubble';
import { cn } from '@/lib/utils';
import { useChatControl } from '@/hooks/use-chat-control';

export function ChatInterface() {
    const { messages, input, setInput, handleInputChange, handleSubmit, append, isLoading } = useChatControl();
    const [currentPhase, setCurrentPhase] = useState(1);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Logic to parse phase from the last assistant message
    useEffect(() => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage?.role === 'assistant') {
            const match = lastMessage.content.match(/Phase\s+(\d+)/i);
            if (match) {
                const p = parseInt(match[1]);
                if (p >= 1 && p <= 8) setCurrentPhase(p);
            }
        }
    }, [messages]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.error || `Server responded with ${res.status}`);
            }

            const data = await res.json();
            const text = `Uploaded ${file.name}. Content:\n\n${data.text.substring(0, 100000)}`;

            await append({
                role: 'user',
                content: text,
            });

        } catch (error: any) {
            console.error(error);
            alert(`Failed to upload file: ${error.message}`);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex w-full max-w-7xl mx-auto gap-8 p-6 md:p-12 min-h-[calc(100vh-4rem)] bg-white">
            {/* Sidebar / Phase Tracker */}
            <div className="w-80 shrink-0 hidden md:block border-r border-gray-200 pr-8">
                <PhaseTracker currentPhase={currentPhase} />
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col bg-white h-[calc(100vh-6rem)] relative">
                {/* Header for Mobile (Optional) */}
                <div className="md:hidden pb-4 mb-4 border-b border-gray-200">
                    <p className="text-xl font-bold text-[#00338D]">NHCI RFP Bid Advisor</p>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto pr-4 space-y-8 custom-scrollbar">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-center space-y-6 opacity-80 mt-12">
                            <div className="w-20 h-20 bg-[#00338D]/5 rounded-none flex items-center justify-center border border-[#00338D]/10">
                                <Bot className="w-10 h-10 text-[#00338D]" />
                            </div>
                            <div className="space-y-2">
                                <h1 className="text-3xl font-bold text-[#00338D]">NHCI RFP Bid Advisor</h1>
                                <p className="text-base text-gray-600 max-w-lg mx-auto leading-relaxed">
                                    Upload your RFP PDF or paste text to begin. I will guide you through the 8-phase winning proposal process.
                                </p>
                            </div>
                        </div>
                    )}

                    {messages.map((m: any) => (
                        <MessageBubble key={m.id} role={m.role} content={m.content} />
                    ))}

                    {isLoading && (
                        <div className="flex w-full gap-4 max-w-4xl p-4">
                            <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full">
                                <Loader2 className="w-4 h-4 text-[#00338D] animate-spin" />
                            </div>
                            <div className="py-2 text-sm text-gray-500 font-medium">
                                Analyzing request...
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="pt-6 mt-4 border-t border-gray-200 bg-white">
                    <form onSubmit={handleSubmit} className="flex gap-4 relative">
                        <input
                            type="file"
                            accept=".pdf"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading || isLoading}
                            className="p-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 transition-colors disabled:opacity-50 flex items-center justify-center"
                            title="Upload RFP PDF"
                        >
                            {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
                        </button>

                        <input
                            value={input}
                            onChange={handleInputChange}
                            placeholder="Type a message or paste RFP text..."
                            className="flex-1 bg-white border border-gray-300 px-4 py-4 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00338D] focus:border-transparent transition-all rounded-none text-base"
                            disabled={isLoading || isUploading}
                        />

                        <button
                            type="submit"
                            disabled={isLoading || isUploading || !input.trim()}
                            className="px-8 py-4 bg-[#00338D] hover:bg-[#005EB8] text-white font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed rounded-none flex items-center gap-2"
                        >
                            <span>SEND</span>
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                    <div className="mt-3 flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider font-semibold">
                        <span>AI Powered Proposal Assistant</span>
                        <span>Confidential</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
