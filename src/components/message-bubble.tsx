import { cn } from "@/lib/utils";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User } from "lucide-react";

interface MessageBubbleProps {
    role: 'user' | 'assistant' | 'system' | 'data';
    content: string;
}

export function MessageBubble({ role, content }: MessageBubbleProps) {
    if (role === 'system' || role === 'data') return null;

    const isUser = role === 'user';

    return (
        <div className={cn(
            "flex w-full gap-4 max-w-4xl p-4 animate-in fade-in slide-in-from-bottom-2",
            isUser ? "flex-row-reverse" : "flex-row"
        )}>
            <div className={cn(
                "flex-shrink-0 w-8 h-8 flex items-center justify-center font-bold text-xs uppercase",
                isUser ? "bg-[#00338D] text-white" : "bg-[#F2F2F2] text-[#00338D]"
            )}>
                {isUser ? "ME" : "AI"}
            </div>

            <div className={cn(
                "flex-1 overflow-hidden p-6 shadow-sm",
                isUser ? "bg-[#00338D] text-white rounded-none" : "bg-[#F7F7F7] border border-gray-200 text-[#333333] rounded-none"
            )}>
                <div className={cn(
                    "prose max-w-none text-sm md:text-base font-sans",
                    isUser ? "prose-invert" : "prose-neutral"
                )}>
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            table: ({ node, ...props }) => <div className="overflow-x-auto my-4 border border-gray-300"><table className="min-w-full divide-y divide-gray-300" {...props} /></div>,
                            th: ({ node, ...props }) => <th className={cn("px-4 py-2 text-left font-bold border-b border-gray-300", isUser ? "bg-[#005EB8] text-white" : "bg-gray-100 text-[#333333]")} {...props} />,
                            td: ({ node, ...props }) => <td className="px-4 py-2 border-b border-gray-200" {...props} />,
                            p: ({ node, ...props }) => <p className="leading-relaxed mb-4 last:mb-0" {...props} />,
                        }}
                    >
                        {content}
                    </ReactMarkdown>
                </div>
            </div>
        </div>
    );
}
