"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

interface AnalyticsProps {
  ga4Id?: string;
  gtmId?: string;
  clarityId?: string;
}

export function AnalyticsScripts({ ga4Id, gtmId, clarityId }: AnalyticsProps) {
  const pathname = usePathname();
  const [consent, setConsent] = useState<"unknown" | "accepted" | "declined">("unknown");

  useEffect(() => {
    const saved = window.localStorage.getItem("ck_cookie_consent");
    if (saved === "accepted" || saved === "declined") {
      setConsent(saved);
    }
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  const choose = (val: "accepted" | "declined") => {
    window.localStorage.setItem("ck_cookie_consent", val);
    setConsent(val);
  };

  return (
    <>
      {consent === "accepted" && ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ck-ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {consent === "accepted" && gtmId && (
        <Script id="ck-gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}
      {consent === "accepted" && clarityId && (
        <Script id="ck-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
        </Script>
      )}

      {consent === "unknown" && (
        <div
          role="dialog"
          aria-label="Cookie preferences"
          className="fixed bottom-5 left-5 z-40 max-w-md border border-[#E5E7EB] bg-[#FFFFFF] p-4 shadow-xl"
        >
          <p className="text-xs leading-relaxed text-[#3D4C5E]">
            ConnectKar uses essential cookies for security and optional privacy-respecting analytics
            to improve site performance. No sensitive personal data is shared with ad platforms.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => choose("accepted")}
              className="bg-[#090B0E] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E]"
            >
              Accept Analytics
            </button>
            <button
              type="button"
              onClick={() => choose("declined")}
              className="border border-[#E5E7EB] px-3.5 py-1.5 text-xs font-medium text-[#3D4C5E] hover:text-[#090B0E]"
            >
              Essential Only
            </button>
          </div>
        </div>
      )}
    </>
  );
}
