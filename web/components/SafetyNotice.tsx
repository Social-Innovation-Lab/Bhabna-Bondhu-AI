interface SafetyNoticeProps {
  flagged?: boolean;
  message?: string;
}

export default function SafetyNotice({ flagged = false, message }: SafetyNoticeProps) {
  if (flagged) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-3 mx-4 mt-2">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-red-400">🚫</span>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">
              <strong>Content Flagged:</strong> {message || "Your message contains inappropriate content. Please be respectful and use appropriate language."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mx-4 mt-2">
      <div className="flex">
        <div className="flex-shrink-0">
          <span className="text-blue-400">ℹ️</span>
        </div>
        <div className="ml-3">
          <p className="text-sm text-blue-700">
            <strong>Student Safety:</strong> This is an educational tool for Grades 6-10. All conversations are monitored for safety. Be respectful and use appropriate language.
          </p>
        </div>
      </div>
    </div>
  );
}
