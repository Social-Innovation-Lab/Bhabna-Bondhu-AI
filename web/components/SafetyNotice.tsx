export default function SafetyNotice() {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 mx-4 mt-2">
      <div className="flex">
        <div className="flex-shrink-0">
          <span className="text-yellow-400">⚠️</span>
        </div>
        <div className="ml-3">
          <p className="text-sm text-yellow-700">
            <strong>Safety Notice:</strong> This is an educational tool for students. All conversations are monitored for safety. Be respectful and use appropriate language.
          </p>
        </div>
      </div>
    </div>
  );
}
