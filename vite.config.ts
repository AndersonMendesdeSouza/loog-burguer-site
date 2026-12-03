import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",

      includeAssets: [
        "loog-burguer-logo-pwa/favicon.ico",
        "loog-burguer-logo-pwa/favicon-16.png",
        "loog-burguer-logo-pwa/favicon-32.png",
        "loog-burguer-logo-pwa/favicon-48.png",
        "loog-burguer-logo-pwa/apple-touch-icon.png",
        "loog-burguer-logo-pwa/og-image-1200x630.jpg",
      ],

      manifest: {
        id: "/",
        name: "Loog Burguer",
        short_name: "Loog Burguer",

        description:
          "Faça seu pedido de forma rápida pelo Loog Burguer.",

        start_url: "/",
        scope: "/",

        display: "standalone",
        orientation: "portrait",

        theme_color: "#210703",
        background_color: "#210703",

        icons: [
          {
            src: "/loog-burguer-logo-pwa/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/loog-burguer-logo-pwa/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/loog-burguer-logo-pwa/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches: true,

        navigateFallback: "/index.html",

        globPatterns: [
          "**/*.{js,css,html,ico,png,jpg,jpeg,svg,webp,woff,woff2}",
        ],

        globIgnores: [
          "**/login-banner-mobile.png",
          "**/burger-hero.png",
          "**/burger-hero-mobile.png",
          "**/burger-hero-mobile-banner.png",
        ],

        runtimeCaching: [
          {
            urlPattern: ({ request }) =>
              request.destination === "image",

            handler: "CacheFirst",

            options: {
              cacheName: "loog-burguer-images",

              expiration: {
                maxEntries: 60,
                maxAgeSeconds:
                  60 * 60 * 24 * 7,
              },

              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },

      devOptions: {
        enabled: true,
      },
    }),
  ],

  server: {
    port: 3001,
    host: "0.0.0.0",

    allowedHosts: [
      "dash-thesis-shampoo.ngrok-free.dev",
    ],
  },
});