"use client";

import { useEffect } from "react";
import { trackingTargetMatches, type TrackingIntegrationView } from "@/lib/tracking";

function hasConsent(category: string) {
  return document.cookie.split(";").some((cookie) => cookie.trim() === `oilbar_consent_${category}=1`);
}

function appendScript(id: string, code: string, src?: string, location = "HEAD") {
  if (document.querySelector(`[data-oilbar-tracking="${id}"]`)) return;
  const script = document.createElement("script");
  script.dataset.oilbarTracking = id;
  script.async = true;
  if (src) script.src = src;
  if (code) script.text = code;
  const target = location === "BODY_START" ? document.body : location === "BODY_END" ? document.body : document.head;
  target.appendChild(script);
}

function appendMeta(id: string, code: string) {
  if (document.querySelector(`[data-oilbar-tracking="${id}"]`)) return;
  const fragment = document.createRange().createContextualFragment(code);
  fragment.querySelectorAll("meta").forEach((meta) => { meta.dataset.oilbarTracking = id; document.head.appendChild(meta); });
}

export function TrackingRuntime({ integrations }: { integrations: TrackingIntegrationView[] }) {
  useEffect(() => {
    const pathname = window.location.pathname;
    for (const integration of integrations) {
      if (!trackingTargetMatches(integration.pageTarget, pathname)) continue;
      if (integration.consentRequired && !hasConsent(integration.consentCategory)) continue;
      if (integration.type === "GA4" && integration.trackingId) {
        appendScript(`${integration.id}-src`, "", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(integration.trackingId)}`, integration.location);
        appendScript(`${integration.id}-config`, `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(integration.trackingId)});`, integration.location);
      } else if (integration.type === "GTM" && integration.trackingId) {
        appendScript(integration.id, `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(integration.trackingId)});`, integration.location);
      } else if (integration.type === "CUSTOM_SCRIPT" && integration.code) {
        appendScript(integration.id, integration.code, undefined, integration.location);
      } else if ((integration.type === "CUSTOM_META" || integration.type === "SEARCH_CONSOLE") && integration.code) {
        appendMeta(integration.id, integration.code);
      }
    }
  }, [integrations]);
  return null;
}
