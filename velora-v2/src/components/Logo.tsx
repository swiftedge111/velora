export default function Logo() {
  return (
    <a href="/" className="flex items-center gap-2.5 group">
      {/* Gradient box with lettermark */}
      <div className="w-9 h-9 bg-linear-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center shadow-sm">
        <span className="text-white font-bold text-lg">V</span>
      </div>
      {/* Gradient wordmark */}
      <span className="text-2xl font-bold bg-linear-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
        Velora
      </span>
    </a>
  );
}
