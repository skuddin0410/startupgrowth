'use client'

/** Shown when the CMS can't be reached for a moment. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page-head">
      <div className="wrap">
        <h1>One moment, please</h1>
        <p>This page is taking longer than usual to load.</p>
        <button className="btn btn-red" type="button" onClick={() => reset()}>
          Try again
        </button>
      </div>
    </main>
  )
}
