interface SafetyNoticeProps {
  flagged?: boolean;
  message?: string;
}

export default function SafetyNotice({ flagged = false, message }: SafetyNoticeProps) {
  if (flagged) {
    return (
      <div className="mx-4 mt-3 mb-2 animate-fade-in">
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <span className="text-lg">⚠️</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-red-800 leading-relaxed">
                <span className="font-bold">Content Flagged:</span> {message || "Your message contains inappropriate content. Please be respectful and use appropriate language."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-4 mt-3 mb-2">
      <div className="bg-gradient-to-r from-purple-50/80 to-indigo-50/80 border border-purple-200/50 rounded-xl p-3 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-sm">
            <span className="text-sm">🛡️</span>
          </div>
          <p className="text-xs text-purple-700 font-medium">
            Safe learning environment for Grades 6-10. All conversations are monitored.
          </p>
        </div>
      </div>
    </div>
  );
}
