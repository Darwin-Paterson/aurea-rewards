import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { AureaProvider } from "@/components/aurea/provider";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";

const THEME_BOOT = `(function(){try{if(localStorage.getItem("aurea-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Auréa" },
      {
        name: "description",
        content: "Notez quatre hôtels par jour et recevez une récompense selon votre forfait.",
      },
      { name: "theme-color", content: "#10243f" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Outfit:wght@400;500;600&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <AureaProvider>
            <Outlet />
          </AureaProvider>
        </AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "var(--aurea-surface)",
              color: "var(--aurea-ink)",
              border: "1px solid var(--aurea-line)",
              fontFamily: "var(--aurea-font-sans)",
            },
          }}
        />
        <Scripts />
      </body>
    </html>
  ),
});
