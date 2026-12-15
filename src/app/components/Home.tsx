import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Header } from "./Header";
import { ImageWithLoading, VideoWithLoading } from "./MediaWithLoading";
import { useLanguage } from "../contexts/LanguageContext";
import { ParrotImage } from "./ParrotImage";
import gallery from "./homeGallery.json";
import "../../styles/homeGallery.css";

// 能悬停的设备（电脑鼠标）：悬停时播放。
// 手机、平板等没有悬停的设备：视频大半进入屏幕时自动静音播放，滑出屏幕就暂停。
// 系统开启了“减弱动态效果”时不自动播放。
function CoverVideo({ src }: { src: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [canHover] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches,
  );

  useEffect(() => {
    if (canHover) return;
    const video = wrapRef.current?.querySelector("video");
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.5) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.5 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [canHover]);

  return (
    <div ref={wrapRef} className="w-full h-full">
      <VideoWithLoading
        src={src}
        loop
        muted
        playsInline
        preload={canHover ? "auto" : "metadata"}
        onMouseEnter={canHover ? (e) => e.currentTarget.play() : undefined}
        onMouseLeave={canHover ? (e) => e.currentTarget.pause() : undefined}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

// The Studio draft places the Stockwell pair before the videos on smaller screens.
const compactRows = [...gallery.rows].sort((a, b) => {
  const order = ["hero", "5", "3", "1", "4", "2"];
  return order.indexOf(a[0]) - order.indexOf(b[0]);
});

export function Home() {
  const [desktop, setDesktop] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const screen = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(screen.matches);
    screen.addEventListener("change", sync);
    return () => screen.removeEventListener("change", sync);
  }, []);
  const [searchParams] = useSearchParams();
  const { t, language } = useLanguage();
  const projectsRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = searchParams.get("section");
    if (section === "projects") projectsRef.current?.scrollIntoView();
    if (section === "contact") contactRef.current?.scrollIntoView();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-white">
      <Header
        onHomeClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onProjectsClick={() => projectsRef.current?.scrollIntoView({ behavior: "smooth" })}
        onContactClick={() => contactRef.current?.scrollIntoView({ behavior: "smooth" })}
      />
      <main className="px-3 lg:px-5 pt-[88px] lg:pt-[120px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 mb-12 lg:mb-20">
          <h1 className="font-bold leading-none tracking-tight text-[min(13.3vw,52px)] lg:text-[clamp(2.5rem,8.5vw,12.5rem)]">
            {t("intro.greeting.line1")}<br />
            <span className="whitespace-nowrap">{t("intro.greeting.line2")}</span>
          </h1>
          <p className="text-lg lg:text-2xl leading-relaxed font-light">{t("intro.description")}</p>
        </div>
        <div ref={projectsRef} data-section="projects" className="scroll-mt-16 flex flex-col gap-3 lg:gap-5">
          <h2 className="tracking-tight text-[28px] lg:text-[36px] italic font-bold">{t("projects.title")}</h2>
          {(desktop ? gallery.rows : compactRows).map((row) => (
            <div key={row.join("-")} className={row[0] === "3" ? "gallery-pair stockwell-pair" : row.length === 2 ? "gallery-pair" : ""}>
              {row.map((tile) => {
                const id = tile === "hero" ? "parrot" : tile === "stockwell-model" ? "3" : tile;
                const project = gallery.projects[id as keyof typeof gallery.projects];
                const src = "https://media.yujingshistudio.com/" + (tile === "stockwell-model" ? "stockwell_model.jpg" : project.src);
                const title = t(id === "parrot" ? "parrot.title" : `project.${id}.title`);
                return (
                  <Link key={id} to={project.path} className={`portfolio-cover tile-${tile}`}>
                    {tile === "hero" ? (
                      <ParrotImage name="base" alt="" className="block size-full object-cover" eager />
                    ) : id === "5" ? (
                      <div className="phone-cover"><img src={src} alt="" /></div>
                    ) : src.endsWith(".mp4") ? (
                      <CoverVideo src={src} />
                    ) : (
                      <ImageWithLoading src={src} alt="" className="w-full h-full object-cover" />
                    )}
                    <span className="project-caption">
                      <b>{title}</b>
                      <span>{project.summary[language === "en" ? 0 : 1]}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
        <div ref={contactRef} data-section="contact" className="min-h-screen pt-24 pb-16 scroll-mt-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
            <div>
              <h2 className="text-[28px] lg:text-[36px] tracking-tight mb-8 font-bold">{t("contact.title")}</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-base lg:text-xl text-gray-500 mb-1 lg:mb-2">{t("contact.instagram")}</p>
                  <a
                    href="https://instagram.com/yujing.context"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-lg lg:text-xl hover:opacity-60 transition-opacity"
                  >
                    @yujing.context
                  </a>
                </div>
                <div>
                  <p className="text-base lg:text-xl text-gray-500 mb-1 lg:mb-2">{t("contact.linkedin")}</p>
                  <a
                    href="https://linkedin.com/in/yujingshi6"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-lg lg:text-xl hover:opacity-60 transition-opacity"
                  >
                    linkedin.com/in/yujingshi6
                  </a>
                </div>
                <div>
                  <p className="text-base lg:text-xl text-gray-500 mb-1 lg:mb-2">{t("contact.email")}</p>
                  <a
                    href="mailto:yujing.shi26@imperial.ac.uk"
                    className="block text-lg lg:text-xl hover:opacity-60 transition-opacity [overflow-wrap:anywhere]"
                  >
                    yujing.shi26@imperial.ac.uk
                  </a>
                </div>
              </div>
              <p className="mt-4 text-base leading-[1.55] lg:mt-24 lg:w-[77.9%] lg:text-xl">{t("intro.description")}</p>
            </div>

            <div>
              <div className="aspect-[3/4] overflow-hidden relative">
                <ImageWithLoading
                  src="https://media.yujingshistudio.com/me1.jpg"
                  alt="Yujing Shi"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
