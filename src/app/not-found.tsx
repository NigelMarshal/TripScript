// Outside of [locale], so this page brings its own <html>
export default function NotFound() {
  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center bg-slate-950 text-slate-100">
        <div className="flex items-center gap-5">
          <h1 className="border-r border-slate-700 py-2 pr-5 text-2xl font-medium">
            404
          </h1>
          <p className="text-sm">This page could not be found.</p>
        </div>
      </body>
    </html>
  );
}
