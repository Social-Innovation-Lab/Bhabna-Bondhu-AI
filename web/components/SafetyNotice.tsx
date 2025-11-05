interface SafetyNoticeProps {
  flagged?: boolean;
  message?: string;
}

export default function SafetyNotice({ flagged = false, message }: SafetyNoticeProps) {
  if (flagged) {
    return (
      <div className="mx-4 mt-3 mb-2">
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-400 rounded-r-xl p-3.5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <span className="text-lg">⚠️</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-red-800 leading-relaxed">
                <span className="font-semibold">Content Flagged:</span> {message || "Your message contains inappropriate content. Please be respectful and use appropriate language."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-4 mt-3 mb-2">
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-l-4 border-purple-400 rounded-r-xl p-3.5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
            <span className="text-lg">🛡️</span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-purple-800 leading-relaxed">
              <span className="font-semibold">Safe Learning:</span> This is an educational tool for Grades 6-10. All conversations are monitored for safety. Be respectful and curious!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
