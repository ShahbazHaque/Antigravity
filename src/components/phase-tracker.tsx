import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";

const PHASES = [
    "RFP Upload & Initial Review",
    "Requirements Extraction",
    "Compliance Matrix",
    "Clarifications",
    "Win Strategy",
    "Proposal Outline",
    "Content Development",
    "Supporting Deliverables"
];

interface PhaseTrackerProps {
    currentPhase: number;
}

export function PhaseTracker({ currentPhase }: PhaseTrackerProps) {
    return (
        <div className="w-full space-y-8 sticky top-8 h-fit">
            <h2 className="text-2xl font-bold text-[#00338D] border-b border-[#00338D] pb-4">
                Proposal Phases
            </h2>
            <div className="space-y-0 relative border-l-2 border-gray-200 ml-3">
                {PHASES.map((phase, index) => {
                    const step = index + 1;
                    const isActive = step === currentPhase;
                    const isCompleted = step < currentPhase;

                    return (
                        <div key={index} className={cn(
                            "flex items-center gap-4 py-3 pl-6 transition-all duration-300 relative",
                            isActive ? "bg-gray-50 border-r-4 border-[#00338D]" : ""
                        )}>
                            {/* Dot indicator on timeline */}
                            <div className={cn(
                                "absolute -left-[9px] w-4 h-4 rounded-full border-2 bg-white transition-colors",
                                isActive ? "border-[#00338D] bg-[#00338D]" :
                                    isCompleted ? "border-[#009A44] bg-[#009A44]" : "border-gray-300"
                            )} />

                            <span className={cn(
                                "text-sm font-medium transition-colors",
                                isActive ? "text-[#00338D] font-bold" :
                                    isCompleted ? "text-[#009A44]" : "text-gray-500"
                            )}>
                                {step}. {phase}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
