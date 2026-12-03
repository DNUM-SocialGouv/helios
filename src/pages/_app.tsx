import { push as matomoPush, trackPagesRouter } from "@socialgouv/matomo-next";
import { AppProps } from "next/app";
import Head from "next/head";
import Script from "next/script";
import { SessionProvider, useSession } from "next-auth/react";
import { PropsWithChildren, useEffect, useRef, useState } from "react";

import "@gouvfr/dsfr/dist/core/core.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-arrows/icons-arrows.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-buildings/icons-buildings.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-business/icons-business.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-communication/icons-communication.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-design/icons-design.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-development/icons-development.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-device/icons-device.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-document/icons-document.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-editor/icons-editor.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-finance/icons-finance.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-health/icons-health.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-logo/icons-logo.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-map/icons-map.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-media/icons-media.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-others/icons-others.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-system/icons-system.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-user/icons-user.min.css";
import "@gouvfr/dsfr/dist/utility/icons/icons-weather/icons-weather.min.css";
import "@gouvfr/dsfr/dist/utility/colors/colors.min.css";
import "@gouvfr/dsfr/dist/component/button/button.min.css";
import "@gouvfr/dsfr/dist/component/input/input.min.css";
import "@gouvfr/dsfr/dist/component/form/form.min.css";
import "@gouvfr/dsfr/dist/component/search/search.min.css";
import "@gouvfr/dsfr/dist/component/badge/badge.min.css";
import "@gouvfr/dsfr/dist/component/checkbox/checkbox.min.css";
import "@gouvfr/dsfr/dist/component/radio/radio.min.css";
import "@gouvfr/dsfr/dist/component/notice/notice.min.css";
import "@gouvfr/dsfr/dist/component/table/table.min.css";
import "@gouvfr/dsfr/dist/component/segmented/segmented.min.css";
import "@gouvfr/dsfr/dist/component/connect/connect.min.css";
import "../frontend/ui/commun/global.css";

import { ComparaisonContextProvider } from "../frontend/ui/commun/contexts/ComparaisonContextProvider";
import { ProfileContextProvider } from "../frontend/ui/commun/contexts/ProfileContextProvider";
import { RechecheAvanceeContextProvider } from "../frontend/ui/commun/contexts/RechercheAvanceeContextProvider";
import { DependenciesProvider } from "../frontend/ui/commun/contexts/useDependencies";
import { UserContextProvider } from "../frontend/ui/commun/contexts/userContextProvider";
import { Footer } from "../frontend/ui/commun/Footer/Footer";
import { Header } from "../frontend/ui/commun/Header/Header";
import { ANALYTICS_CONSENT_CHANGED_EVENT, hasAnalyticsConsent } from "../frontend/utils/analyticsConsent";
import { envoyerEvenementConnexionSiNecessaire, matomoUserRole } from "../frontend/utils/nomenclature-matomo";
import { resizeChartOnPrint } from "../plugins/resizeChartAtPrint";

const EXCLUDED_MATOMO_URL_PATTERNS = [/^\/creation-mot-passe/, /^\/reinitialisation-mot-passe/];

function MatomoTracker({ analyticsConsent, children }: PropsWithChildren<{ analyticsConsent: boolean }>) {
  const { data: session, status } = useSession();
  const matomoInitialise = useRef(false);

  const MATOMO_URL = process.env["NEXT_PUBLIC_MATOMO_URL"] || "";
  const MATOMO_PROXY_PATH = process.env["NEXT_PUBLIC_MATOMO_PROXY_PATH"] || "";
  const MATOMO_SITE_ID = process.env["NEXT_PUBLIC_MATOMO_PROXY_SITE_ID"] || process.env["NEXT_PUBLIC_MATOMO_SITE_ID"] || "";
  const isAnalyticsEnabled = process.env["NEXT_PUBLIC_MATOMO_ENABLED"] === 'true';

  useEffect(() => {
    if (!matomoInitialise.current || !isAnalyticsEnabled || !analyticsConsent || status === "loading") {
      return;
    }

    const role = matomoUserRole(session?.user?.role);
    if (role) {
      matomoPush(["setCustomDimension", 1, role]);
    } else {
      matomoPush(["deleteCustomDimension", 1]);
    }
  }, [analyticsConsent, isAnalyticsEnabled, session?.user?.role, status]);

  useEffect(() => {
    const role = matomoUserRole(session?.user?.role);
    if (!analyticsConsent || !role || (!MATOMO_PROXY_PATH && !MATOMO_URL) || !MATOMO_SITE_ID || matomoInitialise.current || !isAnalyticsEnabled || status === "loading" ) {
      return;
    }

    
    if (role) {
      matomoPush(["setCustomDimension", 1, role]);
    } 

    trackPagesRouter({ ...(MATOMO_PROXY_PATH ? {} : { url: MATOMO_URL }), excludeUrlsPatterns: EXCLUDED_MATOMO_URL_PATTERNS, siteId: MATOMO_SITE_ID });
    matomoInitialise.current = true;
    envoyerEvenementConnexionSiNecessaire();
  }, [MATOMO_PROXY_PATH, MATOMO_SITE_ID, MATOMO_URL, analyticsConsent, isAnalyticsEnabled, session?.user?.role, status]);

  return <>{children}</>;
}

export default function MyApp({ Component, pageProps: { session, ...pageProps } }: AppProps) {
  const [analyticsConsent, setAnalyticsConsent] = useState(false);

  useEffect(() => {
    const synchroniserApresChangement = () => {
      setAnalyticsConsent(hasAnalyticsConsent());
    };

    synchroniserApresChangement();
    window.addEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, synchroniserApresChangement);

    return () => {
      window.removeEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, synchroniserApresChangement);
    };
  }, []);

  useEffect(resizeChartOnPrint, []);
  useEffect(() => {
    const handleBeforeUnload = () => {
      window.onpageshow = function (event) {
        if (event.persisted) {
          window.location.reload();
        }
      };
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return (
    <SessionProvider session={session}>
      <MatomoTracker analyticsConsent={analyticsConsent}>
        <UserContextProvider>
          <ProfileContextProvider>
            <RechecheAvanceeContextProvider>
              <ComparaisonContextProvider>
                <DependenciesProvider>
                  <Head>
                    <meta charSet="utf-8" />
                    <meta content="width=device-width, initial-scale=1, shrink-to-fit=no" name="viewport" />
                  </Head>
                  <Header />
                  <Component {...pageProps} />
                  <Footer />
                  <Script src="/dsfr.module.min.js" strategy="lazyOnload" type="module"></Script>
                  <Script noModule src="/dsfr.nomodule.min.js" strategy="lazyOnload" type="text/javascript"></Script>
                </DependenciesProvider>
              </ComparaisonContextProvider>
            </RechecheAvanceeContextProvider>
          </ProfileContextProvider>
        </UserContextProvider>
      </MatomoTracker>
    </SessionProvider>
  );
}
