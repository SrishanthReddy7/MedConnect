function LoadingSpinner({ message }) {
    return (
        <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-4">
                <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-2 border-teal-500/20" />
                    <div className="absolute inset-0 rounded-full border-2 border-t-teal-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                </div>
                <p className="text-slate-400 text-sm font-medium">{message || "Loading..."}</p>
            </div>
        </div>
    );
}

export default LoadingSpinner;
