import { ChatInterface } from "@/components/chat-interface";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Corporate Logo Placeholder or Text */}
            <div className="font-bold text-2xl text-[#00338D] tracking-tight">KPMG</div>
            <div className="h-6 w-px bg-gray-300 mx-2"></div>
            <div className="text-gray-600 font-medium">Proposal Advisor</div>
          </div>
          <div className="text-sm text-gray-500 font-medium">NHCI Spec</div>
        </div>
      </header>

      <ChatInterface />
    </main>
  );
}
