import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDown,
  Check,
  Download,
  Ellipsis,
  ExternalLink,
  Share,
  Smartphone,
  SquarePlus,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import styles from "./InstallPwaButton.module.css";

type InstallChoice = {
  outcome: "accepted" | "dismissed";
  platform: string;
};

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<InstallChoice>;
  prompt(): Promise<InstallChoice>;
}

type NavigatorWithStandalone = Navigator & {
  standalone?: boolean;
};

function isRunningStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as NavigatorWithStandalone).standalone === true
  );
}

export default function InstallPwaButton() {
  const [isInstalled, setIsInstalled] = useState(isRunningStandalone);
  const [isIos] = useState(
    () =>
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
  );
  const [isInAppBrowser] = useState(() => {
    const userAgent = navigator.userAgent;
    const knownInAppBrowser =
      /Instagram|FBAN|FBAV|FBIOS|FB_IAB|Messenger|Line\/|MicroMessenger|TikTok|Bytedance|Snapchat|Pinterest|LinkedInApp/i.test(
        userAgent,
      );
    // Alguns navegadores internos do iOS omitem o identificador do Safari.
    const embeddedWebKit =
      /AppleWebKit/i.test(userAgent) &&
      !/Safari\//i.test(userAgent) &&
      !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA\//i.test(userAgent);

    return knownInAppBrowser || embeddedWebKit;
  });
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const displayMode = window.matchMedia("(display-mode: standalone)");

    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      if (!isRunningStandalone()) {
        setDeferredPrompt(event as BeforeInstallPromptEvent);
      }
    }

    function handleAppInstalled() {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowIosInstructions(false);
    }

    function handleDisplayModeChange() {
      const installed = isRunningStandalone();
      setIsInstalled(installed);
      if (installed) {
        setDeferredPrompt(null);
        setShowIosInstructions(false);
      }
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    displayMode.addEventListener("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      displayMode.removeEventListener("change", handleDisplayModeChange);
    };
  }, []);

  useEffect(() => {
    if (!showIosInstructions) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [showIosInstructions]);

  async function handleInstall() {
    if (isIos) {
      setShowIosInstructions(true);
      return;
    }

    if (!deferredPrompt || isInstalling) return;
    const installPrompt = deferredPrompt;
    // Cada evento permite uma única chamada a prompt().
    setDeferredPrompt(null);
    setIsInstalling(true);

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
    } catch {
      toast.error(
        "Não foi possível abrir a instalação. Tente novamente pelo menu do navegador.",
      );
    } finally {
      setIsInstalling(false);
    }
  }

  if (isInstalled || (!isIos && !deferredPrompt && !isInstalling)) return null;

  return (
    <>
      <button
        type="button"
        className={styles.installButton}
        onClick={handleInstall}
        disabled={isInstalling}
        aria-busy={isInstalling}
        aria-haspopup={isIos ? "dialog" : undefined}
      >
        <Download size={18} aria-hidden="true" />
        Baixar aplicativo
      </button>

      {showIosInstructions &&
        createPortal(
          <dialog
            ref={dialogRef}
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-description`}
            onClick={(event) => {
              if (event.target !== event.currentTarget) return;
              const bounds = event.currentTarget.getBoundingClientRect();
              const clickedOutside =
                event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom;

              if (clickedOutside) setShowIosInstructions(false);
            }}
            onCancel={(event) => {
              event.preventDefault();
              setShowIosInstructions(false);
            }}
          >
            <button
              type="button"
              className={styles.close}
              aria-label="Fechar instruções de instalação"
              onClick={() => setShowIosInstructions(false)}
            >
              <X size={19} aria-hidden="true" />
            </button>
            <div className={styles.icon}>
              <Smartphone size={28} aria-hidden="true" />
            </div>
            <h2 id={`${id}-title`}>
              {isInAppBrowser ? "Instale pelo Safari" : "Loog Burguer na sua tela"}
            </h2>
            <p id={`${id}-description`}>
              {isInAppBrowser
                ? "Abra esta página no Safari para instalar o Loog Burguer."
                : "No Safari do iPhone ou iPad, siga estes passos para adicionar o aplicativo à sua tela de início."}
            </p>

            {isInAppBrowser ? (
              <>
                <ol className={styles.steps}>
                  <li>
                    <div className={styles.step}>
                      <Ellipsis size={22} aria-hidden="true" />
                      <span>Toque no menu <strong>⋯</strong> ou em <strong>Compartilhar</strong> do aplicativo em que você está.</span>
                    </div>
                  </li>
                  <li>
                    <div className={styles.step}>
                      <ExternalLink size={22} aria-hidden="true" />
                      <span>Procure a opção <strong>Abrir no Safari</strong>. Se ela não aparecer, copie o link e cole na barra de endereços do Safari.</span>
                    </div>
                  </li>
                </ol>
                <div className={styles.safariHint}>
                  <Share size={20} aria-hidden="true" />
                  <span>No Safari, toque em <strong>Baixar aplicativo</strong> para ver os passos de instalação.</span>
                </div>
              </>
            ) : (
              <>
                <ol className={styles.steps}>
                  <li>
                    <div className={styles.step}>
                      <Share size={22} aria-hidden="true" />
                      <span>Toque no botão <strong>Compartilhar</strong>.</span>
                    </div>
                  </li>
                  <li>
                    <div className={styles.step}>
                      <SquarePlus size={22} aria-hidden="true" />
                      <span>Escolha <strong>Adicionar à Tela de Início</strong>.</span>
                    </div>
                  </li>
                  <li>
                    <div className={styles.step}>
                      <Check size={22} aria-hidden="true" />
                      <span>Confirme tocando em <strong>Adicionar</strong>.</span>
                    </div>
                  </li>
                </ol>
                <div className={styles.safariHint}>
                  <Share size={20} aria-hidden="true" />
                  <span>Procure Compartilhar na barra do Safari. Dependendo da versão e do layout, ele pode ficar dentro do menu <strong>⋯</strong> ou na parte superior da tela.</span>
                  <ArrowDown className={styles.shareArrow} size={22} aria-hidden="true" />
                </div>
              </>
            )}
            <button
              type="button"
              className={`${styles.installButton} ${styles.confirmButton}`}
              onClick={() => setShowIosInstructions(false)}
            >
              Entendi
            </button>
          </dialog>,
          document.body,
        )}
    </>
  );
}
