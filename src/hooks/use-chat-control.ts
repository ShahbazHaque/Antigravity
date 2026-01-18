import { useState, useCallback } from 'react';

export type Role = 'system' | 'user' | 'assistant' | 'data';

export interface Message {
    id: string;
    role: Role;
    content: string;
}

export function useChatControl() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setInput(e.target.value);
    };

    const streamResponse = async (newMessages: Message[]) => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: newMessages }),
            });

            if (!response.ok) throw new Error(response.statusText);

            // Create a placeholder for the assistant response
            const assistantId = Date.now().toString();
            // We need to accumulate the stream.
            // For simplicity in this robust fix, we will just read the text.
            // But streaming is better. Let's try to support basic streaming or text.

            // The API returns a stream.
            const reader = response.body?.getReader();
            const decoder = new TextDecoder();

            if (!reader) throw new Error("No reader available");

            let assistantMessage = { id: assistantId, role: 'assistant' as Role, content: '' };
            setMessages((prev) => [...prev, assistantMessage]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                // The chunk might be formatted by Vercel AI SDK?
                // If the backend uses `result.toTextStreamResponse()`, it returns raw text stream.
                // If it uses `toDataStreamResponse()`, it returns a protocol.
                // Our backend uses `result.toTextStreamResponse()`. So it is raw text.

                assistantMessage.content += chunk;

                setMessages((prev) => {
                    const last = prev[prev.length - 1];
                    if (last.id === assistantId) {
                        return [...prev.slice(0, -1), { ...last, content: assistantMessage.content }];
                    } else {
                        return prev; // Should not happen
                    }
                });
            }

        } catch (error) {
            console.error("Chat Error:", error);
            // Optionally add an error message to chat
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
        };

        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');

        await streamResponse(newMessages);
    };

    const append = async (message: Omit<Message, 'id'>) => {
        const newMessage = { ...message, id: Date.now().toString() };
        const newMessages = [...messages, newMessage];
        setMessages(newMessages);
        await streamResponse(newMessages);
    };

    return {
        messages,
        input,
        setInput,
        handleInputChange,
        handleSubmit,
        append,
        isLoading,
        setMessages // Expose if needed for manual clears
    };
}
