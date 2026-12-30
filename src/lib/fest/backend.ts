/** Where the API runs. Empty on the site that runs it; the college server's plain pages call Netlify. */
export const backend = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

/** The other address the site is served from. Its pages may read public data and send visitor forms. */
export const collegeSite = "https://odyssey.iiitd.edu.in";
