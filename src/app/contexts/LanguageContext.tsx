import React, { createContext, useContext, useState, ReactNode } from "react";

type Language = "en" | "zh";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Navigation
    "nav.home": "YUJING SHI",
    "nav.projects": "PROJECTS",
    "nav.contact": "CONTACT",

    // Intro
    "intro.greeting.line1": "Hi, I'm",
    "intro.greeting.line2": "Yujing Shi",
    "intro.description":
      "I’m a product designer and design strategist working across behavioural design and embodied interaction. I’m currently studying Innovation Design Engineering, a joint programme between the RCA and Imperial, and hold a BA in Product and Furniture Design from UAL.",

    // Projects
    "projects.title": "PROJECTS",
    "project.1.title": "Grow-Together",
    "project.1.subtitle": "A Modular Herb Pot Reducing Waste and Encouraging Community Sharing.",
    "project.1.description":
      "This project explores growing herbs can foster a more sustainable and socially connected community. The final design is a modular self-sustaining herb pot, encouraging students to reduce waste and strengthen the bonds through growing, maintaining, and sharing herbs.",
    "project.1.extra":
      "Excess food waste is a big challenge for everyone who lives alone. At the same time, for students living in an international student accommodation, trying to connect with flatmates from diverse cultures is essential and challenging.",
    "project.2.title": "A Traveller's Living Room",
    "project.2.subtitle": "A Lighting Support Exploring the Boundary Between Home and Public Space.",
    "project.2.description":
      'Responding to an invitation from lighting brand Tala, this project introduces a portable support designed for spaces where permanent fixtures are impossible. Tailored for the nomadic urbanite, it carries the warmth and controllability of domestic light into the public realm. By recreating an intimate atmosphere wherever it goes, the project explores and expands the boundaries of home.',
    "project.3.title": "Co-designed Furniture with Stockwell Community",
    "project.3.subtitle": "Co-designed Furniture with Stockwell Community.",
    "project.3.description":
      "Commissioned by Stockwell Trust, this project designs furniture for Stockwell's new art centre through a series of co-design workshops with local residents. A drying and displaying shelf is made to empower the creatives of different abilities. Responding to both physical and emotional needs, this shelf allows every artwork to be seen in its necessary drying process, making every printing and painting session a temporary exhibition.",
    "project.4.title": "Orbital Time",
    "project.4.subtitle": "A Timer That Empowers Users to Redefine Time in Their Own Ways.",
    "project.4.description":
      "The Orbital Hour invites users to measure time in personal memories instead of minutes. Through a system of time specimen boxes and a rotating timer device, time becomes not just something to count, but something to feel and treasure, reconnecting time with lived experience.",
    "project.4.extra":
      "Each memory (such as a leaf) is sealed into an NFC-tagged “record” and linked to a duration. Place it on the player and lower the tone arm, and an LED travels one full orbit. When idle, the device works as a blurred clock.",
    "project.3.extra":
      "Stockwell’s new art centre needed space for wet paper and fabric artwork, usable by residents of all ages and abilities. This project ran co-design workshops linking the client, the architect and local residents to gather ongoing feedback.",
    "project.1.keywords": "Sustainable design, community living",
    "project.2.keywords": "Lighting design, product design",
    "project.3.keywords": "Participatory design, community service",
    "project.4.keywords": "Interaction design, product design",
    "project.5.title": "SoundRoute",
    "project.5.subtitle": "A Website That Turns Walks into Sound Routes.",
    "project.5.description": "SoundRoute turns a walk into a sound route. Record your journey with its ambient sound, and other people can later follow it by listening. Reach a place where someone recorded and you hear what they heard; turn towards the sound and it grows clearer. It is the web version of Parrot, so anyone with a phone can take part.",
    "project.5.keywords": "Interaction design, web app",
    "soundroute.open": "Open SoundRoute ↗",
    "soundroute.scan": "Scan to try it on your phone",
    "soundroute.tryLive": "Try it live ↗",
    "soundroute.tap": "Tap to try SoundRoute",
    "soundroute.tapNote": "Opens the live website in this window. Best on a phone, outdoors, with headphones.",
    "soundroute.video1": "Video · recording a walk",
    "soundroute.video2": "Video · starting a journey",
    "soundroute.record.title": "Record",
    "soundroute.record.text": "Walk and record up to five minutes of sound. The route is saved with it.",
    "soundroute.listen.title": "Listen",
    "soundroute.listen.text": "Reach a place where someone recorded and hear what they heard. Turn towards the sound to hear it more clearly.",
    "soundroute.city.title": "City",
    "soundroute.city.text": "Public journeys glow as blue areas on a shared map of the city.",
    "parrot.label": "Where it started",
    "parrot.title": "Parrot",
    "parrot.text": "SoundRoute can be used with Parrot, a wearable device that rests on your shoulder. Instead of looking at Google Maps, let other people’s memories lead your walk.",
    "parrot.walk": "Parrot sits on your shoulder and listens to the city with you. Stroke its head to record the sounds of your walk. Parrot pins each recording to the map in SoundRoute, turning your walk into a sound route you can replay and share.",
    "parrot.explore": "Explore SoundRoute",
    "parrot.process": "Development Process",
    "parrot.keywords": "Wearable design, sound interaction",
    "parrot.meta": "3rd year BA Project · Chelsea College of Arts · Feb – May 2026",
    "parrot.quote": "“The individual experience is the richest but most invisible layer of the city.”",

    // Contact
    "contact.title": "CONTACT",
    "contact.email": "Email",
    "contact.instagram": "Instagram",
    "contact.linkedin": "LinkedIn",
  },
  zh: {
    // Navigation
    "nav.home": "石宇静",
    "nav.projects": "项目",
    "nav.contact": "联系方式",

    // Intro
    "intro.greeting.line1": "你好",
    "intro.greeting.line2": "我是石宇静",
    "intro.description":
      "我是一名产品设计师和设计策略师，关注行为设计与具身交互。目前就读于英国皇家艺术学院与帝国理工学院联合开设的创新设计工程专业，本科毕业于伦敦艺术大学产品与家具设计专业。",

    // Projects
    "projects.title": "过往项目",
    "project.1.title": "Grow-Together",
    "project.1.subtitle": "一款减少浪费并鼓励社区分享的模块化香草种植盆。",
    "project.1.description":
      "本项目探索了种植香草如何促进社区的可持续性与社交连接。最终设计是一款模块化的自循环香草种植盆，鼓励学生通过种植、维护和分享香草来减少浪费并加强情感纽带。",
    "project.1.extra":
      "食物浪费是独居群体面临的一大挑战。与此同时，对于住在国际公寓的学生来说，与文化背景多元的室友建立联系既重要又充满挑战。",
    "project.2.title": "旅人的客厅",
    "project.2.subtitle": "一款探索家与公共空间边界的照明支撑。",
    "project.2.description":
      '应灯具品牌 Tala 的邀请，本项目设计了一款针对无法安装固定装置的空间而设计的便携式支撑结构。该设计专为"城市游牧者"量身定制，将居家灯光的温暖感与可控性带入公共场域。通过在公共空间使用Tala灯光重塑流动的氛围，本项目探索并拓展了"家"的边界。',
    "project.3.title": "与Stockwell社区共同设计家具",
    "project.3.subtitle": "与 Stockwell 社区共同设计的系列家具。",
    "project.3.description":
      '受 Stockwell Trust 委托，本项目通过与当地居民的一系列"共同设计（Co-design）"工作坊，为 Stockwell 新成立的艺术中心设计家具。这款晾晒展示架旨在赋能不同能力的创作者。针对生理与情感的双重需求，该架子让每件作品在必要的晾干过程中都能被看见，使每一次印刷和绘画课都变成一场临时的展览。',
    "project.4.title": "轨道时间",
    "project.4.subtitle": "一款赋予用户权利、以个人方式重新定义时间的计时器。",
    "project.4.description":
      "轨道时间邀请用户以个人记忆而非分钟来度量时间。通过一套时间标本盒系统和一个旋转计时装置，时间不再只是被计算的数字，而成为可以被感知、被珍藏的体验，从而将时间与真实的生活经历重新连接。",
    "project.4.extra":
      "每一段记忆（比如一片树叶）都被封存进一张带 NFC 标签的“唱片”，并与一段时长相连。把它放上播放器、放下唱臂，一颗 LED 便沿轨道走完一整圈。闲置时，这个装置是一只模糊的时钟。",
    "project.3.extra":
      "Stockwell 新艺术中心需要一个晾放湿纸与织物作品的空间，并让不同年龄、不同能力的居民都能使用。本项目组织了共同设计工作坊，连接委托方、建筑师与当地居民，持续收集反馈。",
    "project.1.keywords": "可持续设计，社区生活",
    "project.2.keywords": "灯光设计，产品设计",
    "project.3.keywords": "参与式设计，社区服务",
    "project.4.keywords": "交互设计，产品设计",
    "project.5.title": "SoundRoute",
    "project.5.subtitle": "一个把散步变成声音路线的网站。",
    "project.5.description": "SoundRoute 把一次散步变成一条声音路线。边走边录下旅程和周围的声音，之后的人可以靠听觉追随这条路线：走到有人录音的地方，就能听到他们当时听到的声音；转身朝向声音，它会变得更清晰。它是 Parrot 的网页版，任何人用手机就能参与。",
    "project.5.keywords": "交互设计，网页应用",
    "soundroute.open": "打开 SoundRoute ↗",
    "soundroute.scan": "用手机扫码试试",
    "soundroute.tryLive": "在线体验 ↗",
    "soundroute.tap": "点击试用 SoundRoute",
    "soundroute.tapNote": "在这个窗口里打开真实网站。最好用手机、在户外、戴着耳机体验。",
    "soundroute.video1": "视频 · 录下一段散步",
    "soundroute.video2": "视频 · 开始一段旅程",
    "soundroute.record.title": "录制",
    "soundroute.record.text": "边走边录，最长五分钟，路线会和声音一起保存。",
    "soundroute.listen.title": "收听",
    "soundroute.listen.text": "走到有人录过音的地方，就能听到他们当时听到的声音。转身朝向它，会听得更清楚。",
    "soundroute.city.title": "城市",
    "soundroute.city.text": "公开的旅程会在共享的城市地图上亮成一片片蓝色光区。",
    "parrot.label": "起点",
    "parrot.title": "Parrot",
    "parrot.text": "SoundRoute 可以与搭在肩上的可穿戴装置 Parrot 配合使用。无需查看谷歌地图，让他人的记忆带你漫步。",
    "parrot.walk": "Parrot 停在你的肩头，和你一起聆听城市。轻抚它的头，录下沿途的声音。Parrot 会在 SoundRoute 地图上标记每段录音的位置，把一次散步变成一条可以回放和分享的声音路线。",
    "parrot.explore": "探索 SoundRoute",
    "parrot.process": "设计过程",
    "parrot.keywords": "可穿戴设计，声音交互",
    "parrot.meta": "本科三年级项目 · 切尔西艺术学院 · 2026 年 2–5 月",
    "parrot.quote": "“个人的经历，是城市里最丰富、却最看不见的一层。”",

    // Contact
    "contact.title": "联系方式",
    "contact.email": "电子邮箱",
    "contact.instagram": "Instagram",
    "contact.linkedin": "LinkedIn",
  },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const t = (key: string): string => {
    return translations[language][key as keyof (typeof translations)["en"]] || key;
  };

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
