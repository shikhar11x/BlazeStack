import { useCallback, useEffect, useRef, useState } from "react";
import {
    ArrowDown,
    ArrowUpRight,
    Bot,
    Cloud,
    Code2,
    Globe2,
    Menu,
    Monitor,
    PenTool,
    Smartphone,
    X,
} from "lucide-react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Torus } from "@react-three/drei";
import { motion, useReducedMotion } from "framer-motion";
import { projects } from "./data/projects.js";

const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || "";
const fadeUp = {
    hidden: { opacity: 0, y: 26, rotate: -0.8 },
    visible: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.72, ease: [0.2, 0.7, 0.2, 1] } },
};

const services = [
    {
        title: "Mobile App Development",
        description: "Pocket-sized products with a clear purpose, from the first tap to everyday use.",
        icon: Smartphone,
        detail: "We design the flows, interfaces and integrations behind useful mobile products for Android and iOS.",
        features: ["Flutter applications", "Android and iOS apps", "API integration", "Authentication and databases", "Payment integration"],
    },
    {
        title: "Website Development",
        description: "A memorable digital storefront that makes your work easy to discover.",
        icon: Globe2,
        detail: "From the visual direction to responsive implementation, we make the web presence feel unmistakably yours.",
        features: ["Business websites", "Landing pages", "Portfolio websites", "E-commerce websites", "Responsive redesigns"],
    },
    {
        title: "Web Application Development",
        description: "Useful tools, portals and dashboards built around the job they need to do.",
        icon: Monitor,
        detail: "We bring interface, application logic and data into one coherent product that can grow with its use.",
        features: ["SaaS platforms", "Admin dashboards", "CRM systems", "Custom business applications", "Real-time applications"],
    },
    {
        title: "AI & Automation",
        description: "Less busywork. Better-connected tools. AI where it genuinely earns a place.",
        icon: Bot,
        detail: "We explore practical ways to connect AI and automation to everyday workflows, with clear purpose and appropriate safeguards.",
        features: ["AI-powered features", "Intelligent assistants", "LLM integrations", "Workflow automation"],
    },
    {
        title: "UI/UX Design",
        description: "Clear journeys, expressive visual systems and interfaces that feel good to use.",
        icon: PenTool,
        detail: "We turn early ideas into product structure, usable flows and a visual language that holds together across screens.",
        features: ["Interface design", "Interactive prototypes", "Figma-to-code", "Design systems"],
    },
    {
        title: "Backend & Cloud Solutions",
        description: "The dependable plumbing behind every polished digital experience.",
        icon: Cloud,
        detail: "We connect APIs, data and cloud services with a focus on reliable workflows and maintainable foundations.",
        features: ["REST APIs", "Firebase and Supabase", "Database integration", "Authentication", "Deployment and maintenance"],
    },
];

const processSteps = [
    ["01", "Discover", "Understand the goals, the users, and the constraints that shape the work."],
    ["02", "Plan & design", "Define the scope, milestones, and interface before development begins."],
    ["03", "Develop", "Build the product in clear stages and share progress along the way."],
    ["04", "Test & launch", "Check real screens and workflows, then prepare a confident release."],
    ["05", "Support & scale", "Keep improving the product as the business and its users grow."],
];

const technologies = [
    "HTML5", "CSS3", "JavaScript", "Flutter", "Dart", "React", "Next.js",
    "Node.js", "PostgreSQL", "Firebase", "Supabase", "Python", "AI APIs",
    "Figma", "GitHub",
];

const differentiators = [
    ["A clear idea", "Start with what matters to the people who will use the product."],
    ["Character with purpose", "Give the interface a point of view without getting in the user's way."],
    ["Craft beyond the surface", "Make the engineering underneath as considered as the screen on top."],
    ["No mystery process", "Share progress, decisions and trade-offs while the work is taking shape."],
    ["Built for the next chapter", "Choose a practical foundation that leaves room for what comes next."],
];

function BrandMark() {
    return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 1.5 23 5l4.8-1.6 1.4 4.7 5 .4-.1 4.9 4.1 2.8-2.6 4.2 2.6 4.2-4.1 2.8.1 4.9-5 .4-1.4 4.7L23 35l-3 3.5L17 35l-4.8 1.6-1.4-4.7-5-.4.1-4.9-4.1-2.8 2.6-4.2-2.6-4.2 4.1-2.8-.1-4.9 5-.4 1.4-4.7L17 5z" fill="#8B5CF6" stroke="#38BDF8" strokeWidth="1.2" />
            <circle cx="20" cy="20" r="11.5" fill="#11131B" stroke="#38BDF8" strokeWidth="1.2" />
            <path d="M15.2 13.2h6.2a4 4 0 0 1 1.4 7.7 4.3 4.3 0 0 1-1.4 8.3h-6.2zM18.5 16v4.4h2.6a2.2 2.2 0 1 0 0-4.4zm0 7.1v3.4h2.7a1.7 1.7 0 1 0 0-3.4z" fill="#F5F7FA" />
        </svg>
    );
}

function Brand({ onClick }) {
    return (
        <a className="brand" href="#home" aria-label="BlazeStack Technologies home" onClick={onClick}>
            <BrandMark />
            <span>BlazeStack <small>Technologies</small></span>
        </a>
    );
}

function fibonacciSphere(count) {
    return Array.from({ length: count }, (_, index) => {
        const y = 1 - (2 * (index + 0.5)) / count;
        const radius = Math.sqrt(1 - y * y);
        const angle = index * 2.399963;
        return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
    });
}

function rotatePoint([x, y, z], angleX, angleY) {
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);
    const rotatedX = x * cosY + z * sinY;
    const rotatedZ = -x * sinY + z * cosY;
    return [rotatedX, y * cosX - rotatedZ * sinX, y * sinX + rotatedZ * cosX];
}

function HeroEmbers() {
    const canvasRef = useRef(null);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        const canvas = canvasRef.current;
        const host = canvas?.parentElement;
        const context = canvas?.getContext("2d");
        if (!canvas || !host || !context || reducedMotion) return undefined;

        let width = 0;
        let height = 0;
        let animationFrame = 0;
        const particles = [];

        const resize = () => {
            const bounds = host.getBoundingClientRect();
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = bounds.width;
            height = bounds.height;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
        };
        const createParticle = (initial = false) => ({
            x: width * (0.45 + Math.random() * 0.5),
            y: initial ? Math.random() * height : height + 10,
            radius: Math.random() * 2 + 0.5,
            speed: Math.random() * 0.7 + 0.25,
            drift: Math.random() * 2 - 1,
            color: Math.random() < 0.65 ? "255,90,31" : "139,92,246",
        });
        const draw = () => {
            if (window.scrollY < window.innerHeight * 1.2) {
                context.clearRect(0, 0, width, height);
                particles.forEach((particle, index) => {
                    particle.y -= particle.speed;
                    particle.x += Math.sin(particle.y / 40) * 0.4 + particle.drift * 0.15;
                    if (particle.y < -10) particles[index] = createParticle();
                    const alpha = Math.min(1, particle.y / height + 0.2);
                    context.fillStyle = `rgba(${particle.color},${alpha * 0.55})`;
                    context.shadowColor = `rgb(${particle.color})`;
                    context.shadowBlur = 8;
                    context.beginPath();
                    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                    context.fill();
                });
            }
            animationFrame = window.requestAnimationFrame(draw);
        };

        resize();
        for (let index = 0; index < (window.innerWidth < 700 ? 30 : 70); index += 1) {
            particles.push(createParticle(true));
        }
        draw();
        window.addEventListener("resize", resize);
        return () => {
            window.removeEventListener("resize", resize);
            window.cancelAnimationFrame(animationFrame);
        };
    }, [reducedMotion]);

    return reducedMotion ? null : <canvas className="hero-embers" ref={canvasRef} aria-hidden="true" />;
}

function HeroStack() {
    const sceneRef = useRef(null);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return undefined;

        const updateGap = () => {
            const progress = Math.min(window.scrollY / (window.innerHeight * 0.9), 1);
            scene.style.setProperty("--g", `${36 + progress * 78}px`);
        };
        const movePointer = (event) => {
            scene.style.setProperty("--rx", `${58 + (event.clientY / window.innerHeight - 0.5) * -14}deg`);
            scene.style.setProperty("--rz", `${-38 + (event.clientX / window.innerWidth - 0.5) * 18}deg`);
        };
        const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

        updateGap();
        window.addEventListener("scroll", updateGap, { passive: true });
        if (finePointer.matches && !reducedMotion) window.addEventListener("pointermove", movePointer);
        return () => {
            window.removeEventListener("scroll", updateGap);
            window.removeEventListener("pointermove", movePointer);
        };
    }, [reducedMotion]);

    return (
        <div className="hero-stack" aria-hidden="true">
            <div className="stack-stage">
                <div className="stack-scene" ref={sceneRef}>
                    <div className="stack-plane stack-p0"><span>Cloud</span></div>
                    <div className="stack-plane stack-p1"><span>Data</span></div>
                    <div className="stack-plane stack-p2"><span>Product</span></div>
                    <div className="stack-plane stack-p3"><span>Interface</span><BrandMark /></div>
                </div>
            </div>
        </div>
    );
}

function AboutScene() {
    const meshRef = useRef(null);
    const reducedMotion = useReducedMotion();
    useFrame((_, delta) => {
        if (meshRef.current && !reducedMotion) {
            meshRef.current.rotation.x += delta * 0.12;
            meshRef.current.rotation.y += delta * 0.18;
        }
    });

    return (
        <>
            <ambientLight intensity={1.5} />
            <pointLight position={[3, 3, 4]} intensity={14} color="#38bdf8" />
            <Float speed={reducedMotion ? 0 : 1} floatIntensity={0.18} rotationIntensity={0.18}>
                <mesh ref={meshRef}>
                    <torusKnotGeometry args={[0.84, 0.28, 180, 24, 2, 3]} />
                    <meshPhysicalMaterial color="#8b5cf6" metalness={0.34} roughness={0.32} clearcoat={0.9} emissive="#32115e" emissiveIntensity={0.2} />
                </mesh>
            </Float>
            <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
                <torusGeometry args={[1.42, 0.009, 8, 150]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.72} />
            </mesh>
            <Sparkles count={18} scale={3.4} size={1.7} speed={0.1} opacity={0.42} color="#ff5a1f" />
        </>
    );
}

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState("home");
    const [progress, setProgress] = useState(0);
    const links = [
        ["Home", "home"],
        ["Services", "services"],
        ["Work", "work"],
        ["The Studio", "about"],
        ["Our Route", "process"],
        ["Contact", "contact"],
    ];

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);
            const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
            setProgress(totalScroll > 0 ? Math.round((window.scrollY / totalScroll) * 100) : 0);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll);

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) setActiveSection(entry.target.id);
            });
        }, { rootMargin: "-40% 0px -52% 0px" });
        ["home", "services", "work", "about", "process", "contact"].forEach((id) => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        document.body.classList.toggle("menu-open", menuOpen);
        return () => document.body.classList.remove("menu-open");
    }, [menuOpen]);

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") setMenuOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className={`nav${scrolled ? " sc" : ""}`}>
            <Brand onClick={closeMenu} />
            <button
                className="burger"
                type="button"
                aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={menuOpen}
                aria-controls="primary-navigation"
                onClick={() => setMenuOpen((open) => !open)}
            >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <nav className={`menu${menuOpen ? " open" : ""}`} id="primary-navigation" aria-label="Main navigation">
                {links.map(([label, id]) => (
                    <a className={activeSection === id ? "active" : ""} href={`#${id}`} key={id} onClick={closeMenu}>
                        {label}
                    </a>
                ))}
                <a className="btn btn-sm nav-cta" href="#contact" onClick={closeMenu}>Let’s build <ArrowUpRight size={15} /></a>
            </nav>
            <div className="bar" style={{ width: `${progress}%` }} aria-hidden="true" />
        </header>
    );
}

function Hero() {
    const reducedMotion = useReducedMotion();
    const [bootText, setBootText] = useState("");
    const [scrollProgress, setScrollProgress] = useState(0);
    const [localTime, setLocalTime] = useState("--:--");
    const bootMessage = "BlazeStack // We Build What's Next.";

    useEffect(() => {
        let index = 0;
        let timer = 0;
        const typeNext = () => {
            index += 1;
            setBootText(bootMessage.slice(0, index));
            if (index < bootMessage.length) timer = window.setTimeout(typeNext, 45);
        };
        if (reducedMotion) {
            setBootText(bootMessage);
        } else {
            timer = window.setTimeout(typeNext, 45);
        }
        return () => window.clearTimeout(timer);
    }, [reducedMotion]);

    useEffect(() => {
        const updateHud = () => {
            const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(totalScroll > 0 ? Math.round((window.scrollY / totalScroll) * 100) : 0);
        };
        const updateTime = () => setLocalTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
        updateHud();
        updateTime();
        window.addEventListener("scroll", updateHud, { passive: true });
        window.addEventListener("resize", updateHud);
        const timer = window.setInterval(updateTime, 30000);
        return () => {
            window.removeEventListener("scroll", updateHud);
            window.removeEventListener("resize", updateHud);
            window.clearInterval(timer);
        };
    }, []);

    return (
        <section className="hero" id="home" aria-labelledby="hero-title">
            <HeroEmbers />
            <i className="corner-mark tl" aria-hidden="true" /><i className="corner-mark tr" aria-hidden="true" />
            <i className="corner-mark bl" aria-hidden="true" /><i className="corner-mark br" aria-hidden="true" />
            <div className="wrap hero-in">
                <div className="hero-copy">
                    <p className="boot" aria-hidden="true">{bootText}</p>
                    <motion.h1 id="hero-title" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.08 }}>
                        Ideas Ignite.<br /><span className="grad">We Engineer the Future.</span>
                    </motion.h1>
                    <motion.p className="hero-lead" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.18 }}>
                        We design and build powerful mobile apps, modern websites, AI-powered experiences, and scalable digital products that help ambitious businesses grow.
                    </motion.p>
                    <motion.div className="cta" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.28 }}>
                        <a className="btn" href="#contact">Start a Project <ArrowUpRight size={17} /></a>
                        <a className="btn ghost" href="#work"><Code2 size={16} /> Explore Our Work</a>
                    </motion.div>
                </div>
                <HeroStack />
            </div>
            <motion.a className="scroll-cue" href="#services" animate={reducedMotion ? {} : { y: [0, 7, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}>
                <ArrowDown size={16} /><small>Scroll to explore</small>
            </motion.a>
            <dl className="hud" aria-hidden="true">
                <div><dt>scroll</dt><dd>{scrollProgress}%</dd></div>
                <div><dt>local time</dt><dd>{localTime}</dd></div>
            </dl>
        </section>
    );
}

function SectionHeading({ kicker, title, description, id }) {
    return (
        <motion.div className="section-head" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.24 }}>
            <div><p className="kicker">{kicker}</p><h2 id={id}>{title}</h2></div>
            <p className="section-intro">{description}</p>
        </motion.div>
    );
}

function Services({ onAsk }) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const selectedService = services[selectedIndex];
    const selectWithKeyboard = (event, index) => {
        const offsets = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        const offset = offsets[event.key];
        if (!offset) return;
        event.preventDefault();
        const nextIndex = (index + offset + services.length) % services.length;
        setSelectedIndex(nextIndex);
        document.getElementById(`service-tab-${nextIndex}`)?.focus();
    };

    return (
        <section className="section services-section" id="services" aria-labelledby="services-title">
            <div className="wrap">
                <SectionHeading kicker="Capabilities / 01—06" id="services-title" title={<>Technology That<br />Moves You Forward.</>} description="From the first sketch to the final deployment, we combine thoughtful design and dependable engineering to make digital products work harder." />
                <div className="service-module">
                    <div className="service-tabs" role="tablist" aria-label="Services">
                        {services.map((service, index) => {
                            const Icon = service.icon;
                            return (
                                <button
                                    className="service-tab"
                                    role="tab"
                                    id={`service-tab-${index}`}
                                    aria-selected={selectedIndex === index}
                                    aria-controls={`service-panel-${index}`}
                                    tabIndex={selectedIndex === index ? 0 : -1}
                                    key={service.title}
                                    onClick={() => setSelectedIndex(index)}
                                    onKeyDown={(event) => selectWithKeyboard(event, index)}
                                >
                                    <Icon size={18} strokeWidth={1.7} /><span>{service.title}</span><ArrowUpRight size={15} className="service-tab-arrow" />
                                </button>
                            );
                        })}
                    </div>
                    <div className="service-panel glass" role="tabpanel" id={`service-panel-${selectedIndex}`} aria-labelledby={`service-tab-${selectedIndex}`} tabIndex={0}>
                        <span className="panel-index">SERVICE / {String(selectedIndex + 1).padStart(2, "0")}</span>
                        <h3>{selectedService.title}</h3>
                        <p>{selectedService.detail}</p>
                        <ul>
                            {selectedService.features.map((feature) => <li key={feature}>{feature}</li>)}
                        </ul>
                        <button className="btn btn-sm" type="button" onClick={() => onAsk(selectedService.title)}>Ask about this service <ArrowUpRight size={15} /></button>
                    </div>
                </div>
            </div>
        </section>
    );
}

function ScreenshotGallery({ project, showThumbnails = false }) {
    const screenshots = project.screenshots;
    const [selectedIndex, setSelectedIndex] = useState(project.preview?.selectedScreenshot ?? 0);

    useEffect(() => {
        setSelectedIndex(project.preview?.selectedScreenshot ?? 0);
    }, [project.id, project.preview?.selectedScreenshot]);

    const previousIndex = (selectedIndex - 1 + screenshots.length) % screenshots.length;
    const nextIndex = (selectedIndex + 1) % screenshots.length;

    return (
        <div className={`saved-screens-gallery${showThumbnails ? " with-thumbnails" : ""}`}>
            <div className="saved-screens-stage">
                {screenshots.length > 1 && (
                    <>
                        <button className="screenshot-phone screenshot-side screenshot-left" type="button" onClick={() => setSelectedIndex(previousIndex)} aria-label={`Show ${screenshots[previousIndex].label} screenshot`}>
                            <img src={screenshots[previousIndex].src} alt="" loading="lazy" />
                        </button>
                        <button className="screenshot-phone screenshot-side screenshot-right" type="button" onClick={() => setSelectedIndex(nextIndex)} aria-label={`Show ${screenshots[nextIndex].label} screenshot`}>
                            <img src={screenshots[nextIndex].src} alt="" loading="lazy" />
                        </button>
                    </>
                )}
                <figure className="screenshot-phone screenshot-center">
                    <img src={screenshots[selectedIndex].src} alt={`${project.title} ${screenshots[selectedIndex].label} screen`} loading="lazy" />
                </figure>
            </div>
            {showThumbnails && (
                <div className="screenshot-thumbnails" role="group" aria-label={`${project.title} screenshots`}>
                    {screenshots.map((screenshot, index) => (
                        <button
                            className="screenshot-thumbnail"
                            type="button"
                            key={screenshot.src}
                            aria-label={`Show ${screenshot.label} screenshot`}
                            aria-pressed={selectedIndex === index}
                            onClick={() => setSelectedIndex(index)}
                        >
                            <img src={screenshot.src} alt="" loading="lazy" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function ProjectMockup({ project }) {
    const preview = project.preview;
    const tiles = preview?.tiles ?? ["Explore features", "Project overview", "Get started"];

    if (project.screenshots?.length) {
        return <ScreenshotGallery project={project} />;
    }

    return (
        <div className={`project-mockup-shell${preview?.device ? ` device-${preview.device}` : ""}`}>
            {project.image ? (
                <img className="project-mockup-image" src={project.image} alt={`${project.title} app preview`} />
            ) : (
                <div className={`project-mockup theme-${preview?.theme ?? "violet"}`}>
                    <div className="mockup-topbar">
                        <span className="mockup-glyph">{project.glyph ?? "B"}</span>
                        <span>{project.title}</span>
                        <span className="mockup-context">{preview?.context ?? "Product preview"}</span>
                    </div>
                    <div className="mockup-content">
                        <p className="mockup-category">{project.category}</p>
                        <h4>{preview?.title ?? project.title}</h4>
                        <p className="mockup-detail">{preview?.detail ?? project.subtitle}</p>
                        <div className="mockup-tiles">
                            {tiles.map((tile, index) => (
                                <div className="mockup-tile" key={tile}>
                                    <span className="mockup-tile-icon">{String(index + 1).padStart(2, "0")}</span>
                                    <span>{tile}</span>
                                    <i aria-hidden="true" />
                                </div>
                            ))}
                        </div>
                        <div className="mockup-chart" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
                    </div>
                </div>
            )}
        </div>
    );
}

function MonitorPreview({ project, onOpen }) {
    const hasScreenshots = Boolean(project.screenshots?.length);
    const isDeviceShowcase = hasScreenshots || ["phone", "tablet"].includes(project.preview?.device);

    if (isDeviceShowcase) {
        return (
            <div className="project-art device-showcase">
                <div className={`device-showcase-stage${hasScreenshots ? " has-screenshots" : ` device-${project.preview.device}`}`}>
                    {hasScreenshots ? <ScreenshotGallery project={project} /> : <ProjectMockup project={project} />}
                </div>
                {project.live && <a className="device-demo-link" href={project.live} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={14} /></a>}
                <button className="monitor-hit-area" type="button" onClick={() => onOpen(project, "preview")} aria-label={`Open ${project.title} project preview`} />
            </div>
        );
    }

    const hostname = project.live ? new URL(project.live).hostname : project.category;
    return (
        <div className="project-art monitor-scene">
            <motion.div className="monitor-device" initial={{ rotateY: Number(project.number) % 2 ? -5 : 5, rotateX: 2 }} whileHover={{ rotateY: 0, rotateX: 0, y: -5 }} transition={{ duration: 0.5 }}>
                <div className="monitor-toolbar">
                    <span className="monitor-lights"><i /><i /><i /></span>
                    <span className="monitor-domain">{hostname}</span>
                    {project.live ? <a href={project.live} target="_blank" rel="noopener noreferrer">Open live site ↗</a> : <span className="monitor-kind">PROJECT PREVIEW</span>}
                </div>
                <div className="monitor-screen">
                    <ProjectMockup project={project} />
                    <div className="monitor-hint">
                        <span className="preview-label"><i /> VISUAL PREVIEW</span>
                        {project.live ? <a href={project.live} target="_blank" rel="noopener noreferrer">Open live site ↗</a> : <span>Product concept</span>}
                    </div>
                </div>
            </motion.div>
            <motion.div className="monitor-stem" initial={{ scaleY: 0.7 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} />
            <div className="monitor-base" />
            <button className="monitor-hit-area" type="button" onClick={() => onOpen(project, "preview")} aria-label={`Open ${project.title} live preview`} />
        </div>
    );
}

function ProjectCard({ project, index, onOpen }) {
    return (
        <motion.article
            className={`project${index === 0 ? " project-feature" : ""}`}
            data-project={project.id}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
        >
            <MonitorPreview project={project} onOpen={onOpen} />
            <div className="project-meta">
                <div><p className="project-category">{project.category}</p><h3>{project.title}</h3></div>
                <span className="project-index">{project.number}</span>
            </div>
            <p className="project-desc">{project.description}</p>
            <div className="project-actions">
                <button className="btn btn-sm" type="button" onClick={() => onOpen(project, "preview")}>{project.screenshots?.length ? "View app screens" : "Open project preview"} <ArrowUpRight size={15} /></button>
                <button className="btn btn-sm ghost" type="button" onClick={() => onOpen(project, "details")}>Project Details</button>
            </div>
        </motion.article>
    );
}

function ProjectDialog({ project, mode, onModeChange, onClose }) {
    const dialogRef = useRef(null);
    const previousFocus = useRef(null);
    const [device, setDevice] = useState("desktop");
    const [reloadId, setReloadId] = useState(0);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (project && dialog && !dialog.open) {
            previousFocus.current = document.activeElement;
            dialog.showModal();
            document.body.classList.add("dialog-open");
            dialog.querySelector(".dialog-close")?.focus();
        } else if (!project && dialog?.open) {
            dialog.close();
            document.body.classList.remove("dialog-open");
            previousFocus.current?.focus?.();
        }
        return () => document.body.classList.remove("dialog-open");
    }, [project]);

    useEffect(() => {
        const previewDevice = project?.screenshots?.length ? "desktop" : project?.preview?.device;
        setDevice(previewDevice === "phone" ? "mobile" : previewDevice === "tablet" ? "tablet" : "desktop");
        setReloadId(0);
    }, [project]);

    const close = useCallback(() => {
        if (dialogRef.current?.open) dialogRef.current.close();
        onClose();
        document.body.classList.remove("dialog-open");
        previousFocus.current?.focus?.();
    }, [onClose]);

    return (
        <dialog
            className="project-dialog"
            ref={dialogRef}
            aria-labelledby="dialog-title"
            onClose={() => {
                document.body.classList.remove("dialog-open");
                onClose();
                previousFocus.current?.focus?.();
            }}
            onClick={(event) => {
                if (event.target === dialogRef.current) close();
            }}
        >
            {project && (
                <div className="dialog-shell">
                    <header className="dialog-header">
                        <div><p className="kicker">{mode === "preview" ? "Project preview" : "Project details"}</p><h2 id="dialog-title">{project.title}</h2></div>
                        <button className="dialog-close" type="button" onClick={close} aria-label="Close project preview"><X size={21} /></button>
                    </header>
                    {mode === "preview" && (
                        <>
                            <div className="preview-toolbar">
                                {project.screenshots?.length ? (
                                    <span className="saved-screens-label">Saved app screenshots</span>
                                ) : (
                                    <div className="device-controls" role="group" aria-label="Preview device size">
                                        {["desktop", "tablet", "mobile"].map((size) => (
                                            <button key={size} type="button" aria-pressed={device === size} onClick={() => setDevice(size)}>{size[0].toUpperCase() + size.slice(1)}</button>
                                        ))}
                                    </div>
                                )}
                                <div className="preview-actions">
                                    {project.live && !project.screenshots?.length && <button type="button" onClick={() => setReloadId((value) => value + 1)} aria-label="Reload preview">↻ <span>Reload</span></button>}
                                    {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">Open demo ↗</a>}
                                </div>
                            </div>
                            <div className="preview-stage">
                                <div className={`preview-viewport${project.live && !project.screenshots?.length ? "" : " has-mockup"}`} data-device={device}>
                                    {project.screenshots?.length ? (
                                        <ScreenshotGallery project={project} showThumbnails />
                                    ) : project.live ? (
                                        <>
                                            <iframe key={`${project.id}-${reloadId}`} title={`${project.title} live preview`} src={project.live} loading="lazy" allow="fullscreen" referrerPolicy="no-referrer" />
                                            <div className="preview-fallback"><span className="fallback-mark"><ArrowUpRight size={16} /></span><h3>Preview not available here?</h3><p>Some websites restrict embedded previews. Open the live site in a new tab to explore the project.</p><a className="btn btn-sm" href={project.live} target="_blank" rel="noopener noreferrer">Open live website ↗</a></div>
                                        </>
                                    ) : <ProjectMockup project={project} />}
                                </div>
                            </div>
                        </>
                    )}
                    <section className="project-details">
                        <p className="project-category">{project.category}</p>
                        <h3>Project overview</h3>
                        <p>{project.description}</p>
                        <div className="detail-grid">
                            <div><h4>Purpose</h4><p>{project.purpose}</p></div>
                            <div><h4>Key features</h4><p>{project.features}</p></div>
                            <div><h4>Technology</h4><p>{project.technology}</p></div>
                        </div>
                        <div className="detail-links">
                            {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">Open demo ↗</a>}
                            {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">GitHub source ↗</a>}
                            {project.caseStudy && <a href={project.caseStudy} target="_blank" rel="noopener noreferrer">Case study ↗</a>}
                            {mode === "details" && <button type="button" onClick={() => onModeChange("preview")}>Open project preview</button>}
                        </div>
                    </section>
                </div>
            )}
        </dialog>
    );
}

function SelectedWork() {
    const [activeProject, setActiveProject] = useState(null);
    const [modalMode, setModalMode] = useState("preview");
    const displayedProjects = projects.filter((project) => project.id !== "devpad" && project.id !== "bill-forge");
    const openProject = (project, mode) => {
        setActiveProject(project);
        setModalMode(mode);
    };

    return (
        <section className="section work-section" id="work" aria-labelledby="work-title">
            <div className="wrap">
                <SectionHeading kicker={`Selected work / ${displayedProjects.length} projects`} id="work-title" title={<>Real Ideas.<br />Thoughtful Engineering.</>} description="Explore real websites, mobile app screens, and digital products. Open a project to view its live preview, screenshots, and details." />
                <div className="work-grid">
                    {displayedProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} onOpen={openProject} />)}
                </div>
                <p className="work-note">Real screens. Real links. Open a project to step inside.</p>
            </div>
            <ProjectDialog project={activeProject} mode={modalMode} onModeChange={setModalMode} onClose={() => setActiveProject(null)} />
        </section>
    );
}

function About() {
    const reducedMotion = useReducedMotion();
    return (
        <section className="section about-section" id="about" aria-labelledby="about-title">
            <div className="wrap about-layout">
                <motion.div className="about-visual reveal" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} aria-label="Animated 3D torus-knot sculpture">
                    <span className="about-orbit orbit-outer" /><span className="about-orbit orbit-inner" />
                    <div className="about-canvas">
                        <Canvas dpr={[1, 1.25]} camera={{ position: [0, 0, 4.5], fov: 42 }} frameloop={reducedMotion ? "demand" : "always"} gl={{ alpha: true, antialias: true }}>
                            <AboutScene />
                        </Canvas>
                    </div>
                    <span className="about-label label-one">Design</span><span className="about-label label-two">Engineering</span><span className="about-label label-three">Purpose</span>
                </motion.div>
                <motion.div className="about-copy" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}>
                    <p className="kicker">Independent digital studio</p>
                    <h2 id="about-title">Small Details.<br /><span>Serious Engineering.</span></h2>
                    <p>BlazeStack is a young studio focused on what people feel in a product: speed, clarity, and code that stays easy to change.</p>
                    <p>We build with modern tools, responsive design, and product-focused thinking—then keep communication clear at every milestone.</p>
                    <div className="about-principles"><span><i>01</i> Clear thinking</span><span><i>02</i> Careful craft</span><span><i>03</i> Built to evolve</span></div>
                </motion.div>
            </div>
        </section>
    );
}

function Process() {
    return (
        <section className="section process-section" id="process" aria-labelledby="process-title">
            <div className="wrap">
                <SectionHeading kicker="How we work" id="process-title" title={<>Five steps.<br />One clear process.</>} description="From the first conversation through release and beyond, you know what we are building and what comes next." />
                <ol className="timeline">
                    {processSteps.map(([number, title, description], index) => (
                        <motion.li className="timeline-step" key={number} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }} whileHover={{ y: -5, rotateX: 4 }} transition={{ delay: index * 0.06 }}>
                            <span className="step-number">{number}</span><h3>{title}</h3><p>{description}</p>
                        </motion.li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

function Technology() {
    const sphereRef = useRef(null);
    const chipRefs = useRef([]);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        const sphere = sphereRef.current;
        if (!sphere) return undefined;
        const points = fibonacciSphere(technologies.length);
        const target = { x: 0, y: 0 };
        let rotationX = 0.2;
        let rotationY = 0;
        let hovering = false;
        let animationFrame = 0;
        const startHover = () => { hovering = true; };
        const endHover = () => { hovering = false; };

        const place = () => {
            const bounds = sphere.getBoundingClientRect();
            const radius = Math.min(bounds.width, bounds.height) * 0.4;
            chipRefs.current.forEach((chip, index) => {
                if (!chip) return;
                const [x, y, z] = rotatePoint(points[index], rotationX, rotationY);
                const scale = 0.7 + 0.3 * (z + 1) / 2;
                chip.style.transform = `translate(-50%, -50%) translate3d(${x * radius * 1.35}px, ${y * radius}px, 0) scale(${scale})`;
                chip.style.opacity = String(0.35 + 0.65 * (z + 1) / 2);
                chip.style.zIndex = String(Math.round((z + 1) * 10));
            });
        };
        const movePointer = (event) => {
            const bounds = sphere.getBoundingClientRect();
            target.y = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.04;
            target.x = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.02;
        };
        const animate = () => {
            if (!reducedMotion) {
                rotationY += hovering ? target.y : 0.004;
                rotationX += hovering ? target.x : 0;
                place();
                animationFrame = window.requestAnimationFrame(animate);
            }
        };
        const resizeObserver = new ResizeObserver(place);
        resizeObserver.observe(sphere);
        sphere.addEventListener("pointerenter", startHover);
        sphere.addEventListener("pointerleave", endHover);
        sphere.addEventListener("pointermove", movePointer);
        place();
        if (!reducedMotion) animationFrame = window.requestAnimationFrame(animate);
        return () => {
            resizeObserver.disconnect();
            sphere.removeEventListener("pointerenter", startHover);
            sphere.removeEventListener("pointerleave", endHover);
            sphere.removeEventListener("pointermove", movePointer);
            window.cancelAnimationFrame(animationFrame);
        };
    }, [reducedMotion]);

    return (
        <section className="section tech-section" id="technology" aria-labelledby="tech-title">
            <div className="wrap">
                <SectionHeading kicker="The toolkit / Move to explore" id="tech-title" title={<>Tools We Pick<br />For The Job.</>} description="A practical mix of technologies selected around the product—not a one-size-fits-all stack. Move your pointer over the sphere to steer it." />
                <div className="sphere" id="sphere" ref={sphereRef} aria-label="Interactive technology constellation">
                    <div className="sphere-core" aria-hidden="true"><BrandMark /></div>
                    {technologies.map((technology, index) => (
                        <button
                            className="sphere-chip"
                            type="button"
                            key={technology}
                            ref={(element) => { chipRefs.current[index] = element; }}
                        >
                            {technology}
                        </button>
                    ))}
                </div>
                <p className="tech-note">The right tools for the right build. No unnecessary complexity.</p>
            </div>
        </section>
    );
}

function WhyBlazeStack() {
    return (
        <section className="section reasons-section" id="approach" aria-labelledby="reasons-title">
            <div className="wrap">
                <SectionHeading kicker="Our working principles" id="reasons-title" title={<>Distinctive by design.<br />Useful by nature.</>} description="The visual character gets attention. The thinking, usability and engineering make it worth staying for." />
                <div className="reasons-grid">
                    {differentiators.map(([title, description], index) => (
                        <motion.article className="reason" key={title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} whileHover={{ y: -7, rotateX: 3, rotateY: index % 2 ? 2 : -2 }} transition={{ duration: 0.3 }}>
                            <span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{description}</p>
                        </motion.article>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Contact({ servicePreset }) {
    const [status, setStatus] = useState({ message: "", type: "" });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [selectedService, setSelectedService] = useState("");
    const formRef = useRef(null);

    useEffect(() => {
        if (servicePreset) setSelectedService(servicePreset);
    }, [servicePreset]);

    const validate = (formData) => {
        const nextErrors = {};
        if (String(formData.get("name") || "").trim().length < 2) nextErrors.name = "Enter your name.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(formData.get("email") || ""))) nextErrors.email = "Enter a valid email address.";
        if (!formData.get("service")) nextErrors.service = "Choose a service.";
        if (String(formData.get("details") || "").trim().length < 20) nextErrors.details = "Please add at least 20 characters about your project.";
        return nextErrors;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatus({ message: "", type: "" });
        const formData = new FormData(event.currentTarget);
        const nextErrors = validate(formData);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) {
            const firstInvalid = Object.keys(nextErrors)[0];
            formRef.current?.elements.namedItem(firstInvalid)?.focus();
            setStatus({ message: "Please correct the highlighted fields.", type: "error" });
            return;
        }
        if (!FORM_ENDPOINT) {
            setStatus({ message: "This form is not connected yet. Your inquiry was not sent.", type: "error" });
            return;
        }
        setLoading(true);
        try {
            const response = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: formData });
            if (!response.ok) throw new Error(`Form service returned HTTP ${response.status}.`);
            formRef.current.reset();
            setErrors({});
            setSelectedService("");
            setStatus({ message: "Your inquiry was sent. Thank you.", type: "success" });
        } catch (error) {
            console.error("Unable to submit project inquiry.", error);
            setStatus({ message: "We couldn't send your inquiry. Please try again later.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const clearError = (event) => {
        const { name } = event.target;
        if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
    };

    const errorProps = (name) => ({
        "aria-invalid": errors[name] ? "true" : undefined,
        "aria-describedby": errors[name] ? `${name}-error` : undefined,
    });

    return (
        <section className="section contact-section" id="contact" aria-labelledby="contact-title">
            <div className="contact-glow" aria-hidden="true" />
            <div className="wrap contact-layout">
                <motion.div className="contact-copy" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                    <p className="kicker">Start a conversation</p>
                    <h2 id="contact-title">Tell us what<br /><span>you want to build.</span></h2>
                    <p>Share the idea, the people it is for, and what you hope to achieve. We’ll help shape a practical next step.</p>
                    <div className="contact-links"><a href="https://github.com/BlazeStack-xi" target="_blank" rel="noopener noreferrer"><span className="contact-link-icon">GH</span><span><small>See what we make</small><b>GitHub ↗</b></span></a></div>
                    <p className="contact-note">Share a few details and we’ll reply with next steps. Your inquiry is only sent when a submission service is configured.</p>
                </motion.div>
                <motion.form ref={formRef} className="contact-form" noValidate onSubmit={handleSubmit} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                    <div className="form-heading"><span>Put your idea on paper</span><small>Fields marked * are required.</small></div>
                    <div className="form-grid">
                        <label className="field"><span>Full name *</span><input name="name" autoComplete="name" required minLength={2} placeholder="Your name" {...errorProps("name")} onChange={clearError} /><small className="field-error" id="name-error">{errors.name}</small></label>
                        <label className="field"><span>Email address *</span><input name="email" type="email" autoComplete="email" required placeholder="you@company.com" {...errorProps("email")} onChange={clearError} /><small className="field-error" id="email-error">{errors.email}</small></label>
                        <label className="field"><span>Company / business</span><input name="company" autoComplete="organization" placeholder="Optional" /></label>
                        <label className="field"><span>Service required *</span><select name="service" required value={selectedService} {...errorProps("service")} onChange={(event) => { setSelectedService(event.target.value); clearError(event); }}><option value="">Choose a service</option>{services.map((service) => <option key={service.title}>{service.title}</option>)}<option>Other</option></select><small className="field-error" id="service-error">{errors.service}</small></label>
                        <label className="field"><span>Estimated budget</span><select name="budget" defaultValue=""><option value="">Choose a range (optional)</option><option>Under ₹10,000</option><option>₹10,000 – ₹25,000</option><option>₹25,000 – ₹50,000</option><option>₹50,000 – ₹1,00,000</option><option>₹1,00,000+</option><option>Let's Discuss</option></select></label>
                        <label className="field field-wide"><span>What needs to change? *</span><textarea name="details" rows={4} required minLength={20} placeholder="The problem, the people it affects, or the idea you want to explore…" {...errorProps("details")} onChange={clearError} /><small className="field-error" id="details-error">{errors.details}</small></label>
                    </div>
                    <button className="btn submit-btn" type="submit" disabled={loading}>{loading ? "Sending…" : <>Send project inquiry <ArrowUpRight size={16} /></>}</button>
                    <p className={`form-status${status.type ? ` ${status.type}` : ""}`} role="status" aria-live="polite">{status.message}</p>
                    <p className="form-disclaimer">Your details are not sent until a form submission service is connected.</p>
                </motion.form>
            </div>
        </section>
    );
}

function Footer() {
    return (
        <footer className="footer">
            <div className="wrap footer-main">
                <div className="footer-brand"><Brand /><p>We Build What’s Next.<br />Digital products, engineered with intent.</p></div>
                <div className="footer-column"><h2>Discover</h2><a href="#services">What we build</a><a href="#work">Selected work</a><a href="#about">The studio</a><a href="#process">Our approach</a></div>
                <div className="footer-column"><h2>Capabilities</h2><a href="#services">Mobile products</a><a href="#services">Websites &amp; web apps</a><a href="#services">Product design</a><a href="#services">Backend &amp; cloud</a></div>
                <div className="footer-column"><h2>Elsewhere</h2><a href="#contact">Share an idea</a><a href="https://github.com/BlazeStack-xi" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
            </div>
            <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} BlazeStack Technologies</span><div><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms</a><a className="back-top" href="#home">Back to top ↑</a></div></div>
        </footer>
    );
}

export default function App() {
    const [servicePreset, setServicePreset] = useState("");
    const askAboutService = (service) => {
        setServicePreset(service);
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <>
            <a className="skip" href="#main">Skip to content</a>
            <Header />
            <main id="main">
                <Hero />
                <Services onAsk={askAboutService} />
                <SelectedWork />
                <About />
                <Process />
                <Technology />
                <WhyBlazeStack />
                <Contact servicePreset={servicePreset} />
            </main>
            <Footer />
        </>
    );
}
