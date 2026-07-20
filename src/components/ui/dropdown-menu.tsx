
export const DropdownMenu = ({ children }: any) => <div className="relative group">{children}</div>
export const DropdownMenuTrigger = ({ children, className }: any) => <button className={className}>{children}</button>
export const DropdownMenuContent = ({ children, className }: any) => (
  <div className={`absolute right-0 top-[calc(100%+8px)] hidden group-hover:block bg-white text-gray-800 shadow-2xl rounded-2xl border border-violet-100 p-2 z-50 min-w-[220px] transition-all animate-in fade-in slide-in-from-top-2 ${className}`}>
    {children}
  </div>
)
export const DropdownMenuItem = ({ children, onClick, asChild }: any) => {
  const baseClasses = "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all hover:bg-gradient-to-r hover:from-violet-50 hover:to-pink-50 hover:text-violet-700 hover:shadow-sm cursor-pointer"
  if (asChild) {
    // If it's a Link, we should wrap it and let the child take full width, or clone element
    return <div className={baseClasses + " [&>a]:flex [&>a]:w-full [&>a]:items-center [&>a]:gap-2"}>{children}</div>
  }
  return <button onClick={onClick} className={baseClasses}>{children}</button>
}
export const DropdownMenuLabel = ({ children }: any) => <div className="px-3 py-2 text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-500 truncate">{children}</div>
export const DropdownMenuSeparator = () => <div className="h-px bg-gradient-to-r from-transparent via-violet-100 to-transparent my-1" />
