import React, { ReactNode, useEffect, useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router";
import { ParrotImage } from "./ParrotImage";
import { Header } from "./Header";
import { ImageWithLoading, VideoWithLoading } from "./MediaWithLoading";
import { useLanguage } from "../contexts/LanguageContext";

const MEDIA = "https://media.yujingshistudio.com";

// 项目在页面上的顺序（和首页一致）
const PROJECT_ORDER = ["5", "1", "3", "4", "2"];
const SOUNDROUTE_URL = "https://soundroute.yujingshistudio.com";

// 排版：电脑上是两栏（标题在左、介绍在右；图片两栏，大小不必一样），手机上变成一栏，
// 只有纯图片的网格在手机上仍保持两栏。
const twoCol = "grid grid-cols-1 lg:grid-cols-2 lg:gap-x-10";
const bodyText = "text-base leading-[1.55] lg:text-xl lg:leading-normal";
const imgFull = "w-full h-auto block";

// place: 这张图在网格里的位置（加在外层，网格才认得到）
function Img({ src, alt, className = imgFull, place = "" }: { src: string; alt: string; className?: string; place?: string }) {
  return (
    <div className={place}>
      <ImageWithLoading src={src} alt={alt} fillHeight={false} className={className} />
    </div>
  );
}

function Clip({ src, className = imgFull, place = "" }: { src: string; className?: string; place?: string }) {
  return (
    <div className={place}>
      <VideoWithLoading src={src} fillHeight={false} className={className} loop muted autoPlay playsInline />
    </div>
  );
}

function ProjectHeader({ id, extra }: { id: string; extra?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className={`${twoCol} gap-y-6 mb-8 lg:mb-20`}>
      <h1 className="font-bold tracking-tight leading-[1.05] text-[36px] lg:text-[clamp(2rem,5vw,4.5rem)]">
        {t(`project.${id}.title`)}
      </h1>
      <div className="flex flex-col gap-6">
        <p className={bodyText}>{t(`project.${id}.description`)}</p>
        <p className="text-base leading-snug font-bold">{t(`project.${id}.keywords`)}</p>
        {extra}
      </div>
    </div>
  );
}

function GrowTogether() {
  const { t } = useLanguage();
  const title = t("project.1.title");
  return (
    <>
      <Img src={`${MEDIA}/plant_KITCHEN.png`} alt={`${title} - 1`} />
      <div className={`${twoCol} gap-y-3 lg:gap-y-5`}>
        <Img
          src={`${MEDIA}/plant_model1.png`}
          alt={`${title} - 2`}
          className="w-full aspect-[4/3] object-cover block" place="lg:col-start-1 lg:row-start-1"
        />
        <Img
          src={`${MEDIA}/plant_model2.png`}
          alt={`${title} - 3`}
          className="w-full aspect-[4/3] object-cover block" place="lg:col-start-1 lg:row-start-2"
        />
        <p className={`${bodyText} lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center lg:max-w-[34em]`}>
          {t("project.1.extra")}
        </p>
      </div>
      <Img src={`${MEDIA}/plant_render.png`} alt={`${title} - 4`} className="w-full aspect-[4/3] object-cover block" />
    </>
  );
}

function Stockwell() {
  const { t } = useLanguage();
  const title = t("project.3.title");
  const portraits = ["stockwell_workshop.jpg", "stockwell_model.jpg", "stockwell_detail.jpg", "stockwell_play.jpg"];
  return (
    <>
      <Img src={`${MEDIA}/stockwell_render.png`} alt={`${title} - 1`} />
      <div className={`${twoCol} py-6 lg:py-[60px]`}>
        <p className={`${bodyText} lg:max-w-[34em]`}>{t("project.3.extra")}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:gap-5">
        {portraits.map((file, i) => (
          <Img key={file} src={`${MEDIA}/${file}`} alt={`${title} - ${i + 2}`} className="w-full aspect-[3/4] object-cover block" />
        ))}
      </div>
    </>
  );
}

function OrbitalTime() {
  const { t } = useLanguage();
  const title = t("project.4.title");
  return (
    <>
      <Clip src={`${MEDIA}/time_box.mp4`} />
      <div className={`${twoCol} gap-y-3 lg:gap-y-5`}>
        <Img
          src={`${MEDIA}/time_detail.jpg`}
          alt={`${title} - detail`}
          className="w-full aspect-[4/3] object-cover block" place="lg:self-start"
        />
        <Img
          src={`${MEDIA}/time_model.png`}
          alt={`${title} - model`}
          className="w-full aspect-[4/5] object-cover object-[46%_50%] block"
        />
        <Clip src={`${MEDIA}/time_rotate.mp4`} className="w-full aspect-[4/3] object-cover block" place="lg:col-start-2 lg:row-start-2" />
        <p className={`${bodyText} lg:col-start-1 lg:row-start-2 lg:self-start lg:max-w-[34em]`}>
          {t("project.4.extra")}
        </p>
      </div>
      <Img src={`${MEDIA}/time_exploded.webp`} alt={`${title} - exploded view with parts and materials`} place="mt-6 lg:mt-[60px]" />
    </>
  );
}

function TravellersLivingRoom() {
  const { t } = useLanguage();
  const title = t("project.2.title");
  const images = ["tala_umbre.png", "tala_3types.png", "tala_station.png", "tala_train.png"];
  return (
    <>
      <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
        <iframe
          src="https://www.youtube.com/embed/PZZ7LRT83KU?si=bf_5wOSnnhTMkoSh&start=1"
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute top-0 left-0 w-full h-full"
          style={{ border: 0 }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 lg:gap-5">
        {images.map((file, i) => (
          <Img key={file} src={`${MEDIA}/${file}`} alt={`${title} - ${i + 1}`} className="w-full aspect-[4/3] object-cover block" />
        ))}
      </div>
    </>
  );
}

// 正方形循环视频：先试 MP4（所有浏览器都能播），没有的话退回原来的 MOV
function SquareVideo({ name, caption }: { name: string; caption: string }) {
  return (
    <figure className="flex flex-col gap-2">
      <video
        className="w-full aspect-square object-cover block bg-gray-100"
        poster={`${MEDIA}/${name}.jpg`}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
      >
        <source src={`${MEDIA}/${name}.mp4`} type="video/mp4" />
        <source src={`${MEDIA}/${name}.mov`} type="video/quicktime" />
      </video>
      <figcaption className="text-[13px] lg:text-sm leading-snug text-gray-500">{caption}</figcaption>
    </figure>
  );
}

// 手机框：电脑上点按钮后，框里加载真实的 SoundRoute；手机上只显示截图
function PhoneTry() {
  const { t } = useLanguage();
  const [live, setLive] = useState(false);
  return (
    <div className="w-[72%] lg:w-[64%] justify-self-center flex flex-col gap-4">
      <div className="relative aspect-[9/19.5] box-border border-[10px] border-[#111111] rounded-[48px] bg-gray-100 overflow-hidden">
        {live ? (
          <iframe
            src={SOUNDROUTE_URL}
            title="SoundRoute"
            allow="microphone; geolocation; accelerometer; gyroscope; magnetometer; autoplay"
            className="absolute inset-0 w-full h-full"
            style={{ border: 0 }}
          />
        ) : (
          <>
            <img
              src={`${MEDIA}/soundroute_ui.jpg`}
              alt="SoundRoute start screen"
              className="absolute inset-0 w-full h-full object-cover block"
            />
            <button
              type="button"
              onClick={() => setLive(true)}
              className="hidden lg:inline-flex absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 items-center gap-2 min-h-12 px-[22px] rounded-full bg-[#111111] text-white text-base whitespace-nowrap shadow-[0_8px_24px_rgba(20,30,80,0.25)] hover:opacity-90 transition-opacity"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <span>{t("soundroute.tap")}</span>
            </button>
          </>
        )}
      </div>
      <p className="hidden lg:block text-sm leading-snug text-gray-500 text-center">{t("soundroute.tapNote")}</p>
    </div>
  );
}

function SoundRoute() {
  const { t, language } = useLanguage();
  const steps = ["record", "listen", "city"];
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-5">
        <SquareVideo name="walk1" caption={t("soundroute.video1")} />
        <SquareVideo name="walk2" caption={t("soundroute.video2")} />
      </div>
      <div className={`${twoCol} gap-y-10 lg:gap-y-5 items-start py-5 lg:py-0 lg:mt-20`}>
        <PhoneTry />
        <div className="flex flex-col gap-5 lg:gap-7 lg:self-center lg:max-w-[34em]">
          {steps.map((step) => (
            <div key={step} className="flex flex-col gap-1.5">
              <p className="text-base font-bold">{t(`soundroute.${step}.title`)}</p>
              <p className={bodyText}>{t(`soundroute.${step}.text`)}</p>
            </div>
          ))}
        </div>
      </div>
      <div id="parrot" className={`${twoCol} gap-y-6 pt-16 lg:pt-[100px]`}>
        <div className="flex flex-col gap-2">
          <p className="text-base text-gray-500">{t("parrot.label")}</p>
          <h2 className="font-bold tracking-tight leading-[1.05] text-[32px] lg:text-5xl">{t("parrot.title")}</h2>
        </div>
        <div className="flex flex-col gap-6">
          <p className={bodyText}>{t("parrot.text")}</p>
          <p className="text-base leading-snug font-bold">{t("parrot.keywords")}</p>
          <p className="text-sm leading-snug text-gray-500">{t("parrot.meta")}</p>
        </div>
      </div>
      <ParrotImage name="lineup" alt="Three Parrots showing the curved light strips" />
      <div className="mt-4 h-[66dvh] min-h-[490px] lg:mt-10 lg:h-[76dvh] lg:min-h-[480px]">
        <iframe
          key={language}
          className="parrot-viewer block size-full border-0"
          title={language === "zh" ? "Parrot 三维交互展示" : "Interactive 3D model of Parrot"}
          src={`/parrot/?lang=${language}`}
          loading="lazy"
          allowFullScreen
        />
      </div>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[60%_minmax(0,1fr)] lg:gap-10">
        <ParrotImage name="base" alt="Parrot above its detachable magnetic base" sizes="(min-width: 1024px) 60vw, 100vw" />
        <div className="lg:pt-[min(13.9vw,200px)]">
          <p className="text-base leading-[1.55] lg:text-xl">{t("parrot.walk")}</p>
          <Link
            to="/project/5#soundroute"
            className="group mt-8 inline-flex items-baseline gap-[.35em] border-b border-current pb-0.5 text-base font-medium transition-opacity hover:opacity-60 lg:text-xl"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              const target = document.getElementById("soundroute");
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
            }}
          >
            {t("parrot.explore")}
            <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-[5px]">→</span>
          </Link>
        </div>
      </div>
      <ParrotImage name="shoulder" alt="Parrot resting on a walker's shoulder" className="block h-auto w-full lg:ml-auto lg:w-[70%]" />
      <h3 className="pb-3 text-2xl font-bold leading-[1.15] lg:text-[30px]">{t("parrot.process")}</h3>
      <Img src={`${MEDIA}/parrot_studio.jpg`} alt="Parrot worn on the shoulder under an umbrella" />
      <div className={`${twoCol} gap-y-3 lg:gap-y-5 lg:items-end`}>
        <Img
          src={`${MEDIA}/parrot_sketches.jpg`}
          alt="Parrot sketches, 3D-printed parts and connection iterations"
          className="w-full h-auto lg:h-[954px] object-cover object-top block"
        />
        <div className="flex flex-col gap-6 lg:gap-10">
          <p className={`${bodyText} italic lg:max-w-[22em]`}>{t("parrot.quote")}</p>
          <Img src={`${MEDIA}/parrot_street.jpg`} alt="Walking in the street with Parrot on the shoulder" />
        </div>
      </div>
    </>
  );
}

function SoundRouteLinks() {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-6 flex-wrap mt-2">
      <a
        href={SOUNDROUTE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center min-h-12 px-6 border-[1.5px] border-[#111111] rounded-full text-lg hover:opacity-60 transition-opacity"
      >
        {t("soundroute.open")}
      </a>
      {/* 二维码只在电脑上显示：看作品集的人用手机扫码去户外试 */}
      <div className="hidden lg:flex items-center gap-3">
        <img src={`${MEDIA}/soundroute_qr.png`} alt="QR code for SoundRoute" className="w-[72px] h-[72px] block" />
        <p className="text-sm leading-snug text-gray-500 max-w-[10em]">{t("soundroute.scan")}</p>
      </div>
    </div>
  );
}

const PROJECT_BODY: Record<string, () => ReactNode> = {
  "1": () => <GrowTogether />,
  "2": () => <TravellersLivingRoom />,
  "3": () => <Stockwell />,
  "4": () => <OrbitalTime />,
  "5": () => <SoundRoute />,
};

// 只在非交互媒体上提供返回快捷方式，避免挡住嵌入页面、链接和控件。
function canShowBack(event: React.MouseEvent<HTMLElement>) {
  const target = event.target;
  return target instanceof Element &&
    target.matches("img, video:not([controls])") &&
    !target.closest("a, button, [role='button']") &&
    event.clientX < window.innerWidth / 5 &&
    window.matchMedia("(min-width: 64rem) and (hover: hover) and (pointer: fine)").matches;
}

function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [backPosition, setBackPosition] = useState<{ x: number; y: number } | null>(null);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [, setLastScrollY] = useState(0);

  const handleNavigation = (section?: string) => {
    if (section) {
      navigate(`/?section=${section}`);
    } else {
      navigate("/");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setBackPosition(null);
      const currentScrollY = window.scrollY;
      setLastScrollY((prevScrollY) => {
        if (currentScrollY > prevScrollY && currentScrollY > 50) {
          setHeaderVisible(false);
        } else if (currentScrollY < prevScrollY) {
          setHeaderVisible(true);
        }
        return currentScrollY;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 打开某个项目时滚到它。上面项目的图片陆续加载会把它往下推，
  // 所以在所有图片加载完之前（最多 10 秒），每当高度变了就再对齐一次；用户自己一滚动就停止。
  useEffect(() => {
    if (!id || (id === "5" && hash === "#soundroute")) return;
    const element = id === "5" && hash === "#parrot"
      ? document.getElementById("parrot")
      : document.querySelector(`[data-project-id="${id}"]`);
    if (!element) return;
    let stopped = false;
    const stop = () => {
      stopped = true;
    };
    const align = () => {
      if (!stopped) element.scrollIntoView({ behavior: "auto" });
    };
    const first = window.setTimeout(align, 100);
    const observer = new ResizeObserver(align);
    observer.observe(document.body);
    const finish = () => {
      align();
      stop();
      observer.disconnect();
      window.clearInterval(check);
    };
    const end = window.setTimeout(finish, 10000);
    // 所有图片都加载完、并稳定一会儿后结束
    let settled = 0;
    const check = window.setInterval(() => {
      const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("main img"));
      const videos = Array.from(document.querySelectorAll<HTMLVideoElement>("main video"));
      const ready = imgs.every((img) => img.complete) && videos.every((v) => v.readyState >= 1);
      settled = ready ? settled + 1 : 0;
      if (settled >= 2) finish();
    }, 400);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      observer.disconnect();
      window.clearTimeout(first);
      window.clearTimeout(end);
      window.clearInterval(check);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [id, hash]);

  return (
    <div className="min-h-screen bg-white">
      <Header
        onHomeClick={() => handleNavigation()}
        onProjectsClick={() => handleNavigation("projects")}
        onContactClick={() => handleNavigation("contact")}
        isVisible={headerVisible}
      />

      {backPosition && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 text-white text-xl hidden lg:block"
          style={{
            left: backPosition.x,
            top: backPosition.y,
            transform: "translate(-50%, -50%)",
          }}
        >
          back
        </div>
      )}

      <main
        style={{ overflowAnchor: "none", cursor: backPosition ? "pointer" : undefined }}
        className="px-3 lg:px-5 pt-[88px] lg:pt-[120px] pb-20 lg:pb-40 flex flex-col gap-24 lg:gap-40"
        onPointerMove={(event) => {
          setBackPosition(event.pointerType === "mouse" && !event.buttons && canShowBack(event)
            ? { x: event.clientX, y: event.clientY } : null);
        }}
        onPointerOut={() => setBackPosition(null)}
        onClick={(event) => {
          if (backPosition && canShowBack(event) && !event.defaultPrevented && event.detail > 0 &&
              !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            handleNavigation("projects");
          }
        }}
      >
        {PROJECT_ORDER.map((projectId) => (
          <article key={projectId} data-project-id={projectId} id={projectId === "5" ? "soundroute" : undefined} tabIndex={projectId === "5" ? -1 : undefined} className="flex flex-col gap-3 lg:gap-5 scroll-mt-16">
            <ProjectHeader id={projectId} extra={projectId === "5" ? <SoundRouteLinks /> : undefined} />
            {PROJECT_BODY[projectId]()}
          </article>
        ))}
      </main>
    </div>
  );
}

export default ProjectDetail;
export { ProjectDetail };
