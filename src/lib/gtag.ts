declare global {
  interface Window {
    gtag: (...args: unknown[]) => void
  }
}

export const GA_TRACKING_ID = import.meta.env.VITE_GA_ID as string | undefined

// https://developers.google.com/analytics/devguides/collection/gtagjs/pages
export const pageview = (url: string) => {
  window.gtag("config", GA_TRACKING_ID, {
    page_path: url,
  })
}
