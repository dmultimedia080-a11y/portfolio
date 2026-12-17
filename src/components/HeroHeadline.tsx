import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

const NAME_WORDS = ['Nabajit', 'Kalita'] as const;
const TITLE_WORDS = ['Multimedia', 'Designer'] as const;

// Precision GSAP/HBO-style timeline constants (seconds)
const NAME_INITIAL_DELAY = 0.08;
const NAME_CHAR_STAGGER = 0.042;
const NAME_CHAR_DURATION = 0.62;
const NAME_TOTAL_LETTERS = NAME_WORDS.join('').length; // 13

// Starts immediately after the last letter of "Nabajit Kalita" finishes (1.204s -> 1.20s)
const TITLE_START_DELAY =
  NAME_INITIAL_DELAY + (NAME_TOTAL_LETTERS - 1) * NAME_CHAR_STAGGER + NAME_CHAR_DURATION;
const TITLE_CHAR_STAGGER = 0.024;
const TITLE_CHAR_DURATION = 0.52;

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const MASK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HeroHeadline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Subtle pointer-driven 3D parallax (desktop)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 75, damping: 24, mass: 0.7 });
  const smoothY = useSpring(pointerY, { stiffness: 75, damping: 24, mass: 0.7 });

  // Subtle scroll-linked parallax depth across background aura, name, and subtitle
  const { scrollY } = useScroll();
  const scrollNameY = useTransform(scrollY, [0, 380], [0, -14]);
  const scrollTitleY = useTransform(scrollY, [0, 380], [0, -8]);
  const scrollAuraY = useTransform(scrollY, [0, 380], [0, -22]);

  // Layered 3D transforms for pointer parallax
  const auraX = useTransform(smoothX, [-1, 1], [-10, 10]);
  const auraY = useTransform(smoothY, [-1, 1], [-8, 8]);

  const nameRotateY = useTransform(smoothX, [-1, 1], [-2.5, 2.5]);
  const nameRotateX = useTransform(smoothY, [-1, 1], [2.5, -2.5]);
  const nameShiftX = useTransform(smoothX, [-1, 1], [-4, 4]);
  const nameShiftY = useTransform(smoothY, [-1, 1], [-3, 3]);

  const titleRotateY = useTransform(smoothX, [-1, 1], [-1.8, 1.8]);
  const titleRotateX = useTransform(smoothY, [-1, 1], [1.8, -1.8]);
  const titleShiftX = useTransform(smoothX, [-1, 1], [-6, 6]);
  const titleShiftY = useTransform(smoothY, [-1, 1], [-4, 4]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerX.set(Math.max(-1, Math.min(1, nx)));
    pointerY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  // Precompute global character indices across words (excluding spaces)
  let nameCharCursor = 0;
  let titleCharCursor = 0;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: '1000px' }}
      className="relative space-y-1.5 sm:space-y-2"
    >
      {/* Soft Golden Ambient Aura behind the Name (Background Parallax Layer) */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ y: scrollAuraY }}
          className="pointer-events-none absolute -inset-x-4 -top-4 bottom-4 sm:-inset-x-8 sm:-top-6 sm:bottom-5 -z-10"
        >
          <motion.div
            initial={{ opacity: 0, scaleX: 0.72, scaleY: 0.85 }}
            animate={{
              opacity: [0, 0.85, 0.52],
              scaleX: [0.72, 1.04, 1],
              scaleY: [0.85, 1.02, 1],
            }}
            transition={{
              duration: 1.45,
              delay: 0.05,
              times: [0, 0.58, 1],
              ease: CINEMATIC_EASE,
            }}
            style={{ x: auraX, y: auraY }}
            className="w-full h-full rounded-full bg-[radial-gradient(ellipse_at_35%_50%,rgba(255,170,10,0.26)_0%,rgba(255,183,43,0.11)_46%,transparent_74%)] blur-2xl sm:blur-3xl"
          />
        </motion.div>
      )}

      {/* 1. "Nabajit Kalita" — Cinematic Letter-by-Letter Reveal, Blur-to-Focus & Golden Glow */}
      <motion.div style={prefersReducedMotion ? undefined : { y: scrollNameY }}>
        <motion.h1
          aria-label="Nabajit Kalita"
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX: nameRotateX,
                  rotateY: nameRotateY,
                  x: nameShiftX,
                  y: nameShiftY,
                  transformStyle: 'preserve-3d',
                }
          }
          className="text-[1.75rem] min-[380px]:text-[2.05rem] sm:text-5xl xl:text-7xl font-extrabold tracking-tight text-[#17110D] leading-[1.06] sm:leading-[1.08] text-balance"
        >
          <span aria-hidden="true">
            {NAME_WORDS.map((word, wordIdx) => {
              const letters = word.split('');
              return (
                <span key={word}>
                  {wordIdx > 0 && ' '}
                  <span className="inline-block whitespace-nowrap">
                    {letters.map((char, charIdx) => {
                      const globalIdx = nameCharCursor++;
                      const delay = NAME_INITIAL_DELAY + globalIdx * NAME_CHAR_STAGGER;

                      if (prefersReducedMotion) {
                        return (
                          <span key={`${word}-${charIdx}`} className="inline-block">
                            {char}
                          </span>
                        );
                      }

                      return (
                        <motion.span
                          key={`${word}-${charIdx}`}
                          initial={{
                            opacity: 0,
                            y: 22,
                            z: -24,
                            rotateX: 28,
                            scale: 0.94,
                            filter: 'blur(9px)',
                            textShadow:
                              '0 0 26px rgba(255, 170, 10, 0.78), 0 0 10px rgba(255, 183, 43, 0.55)',
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            z: 0,
                            rotateX: 0,
                            scale: 1,
                            filter: 'blur(0px)',
                            textShadow: [
                              '0 0 26px rgba(255, 170, 10, 0.78), 0 0 10px rgba(255, 183, 43, 0.55)',
                              '0 0 18px rgba(255, 170, 10, 0.42), 0 0 6px rgba(255, 183, 43, 0.25)',
                              '0 4px 20px rgba(255, 170, 10, 0.16)',
                            ],
                          }}
                          transition={{
                            duration: NAME_CHAR_DURATION,
                            delay,
                            ease: CINEMATIC_EASE,
                            textShadow: {
                              duration: NAME_CHAR_DURATION + 0.38,
                              delay,
                              times: [0, 0.55, 1],
                              ease: 'easeOut',
                            },
                          }}
                          style={{
                            transformOrigin: '50% 80%',
                            transformStyle: 'preserve-3d',
                          }}
                          className="inline-block"
                        >
                          {char}
                        </motion.span>
                      );
                    })}
                  </span>
                </span>
              );
            })}
          </span>
        </motion.h1>
      </motion.div>

      {/* 2. "Multimedia Designer" — Smooth Gradient Reveal, Slide-Up & Stagger Immediately After Name */}
      <motion.div style={prefersReducedMotion ? undefined : { y: scrollTitleY }}>
        <motion.div
          aria-label="Multimedia Designer"
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX: titleRotateX,
                  rotateY: titleRotateY,
                  x: titleShiftX,
                  y: titleShiftY,
                  transformStyle: 'preserve-3d',
                }
          }
          className="relative inline-block max-w-full text-[15px] min-[380px]:text-[17px] sm:text-2xl lg:text-4xl font-bold text-[#FFAA0A] tracking-tight"
        >
          {prefersReducedMotion ? (
            <span>Multimedia Designer</span>
          ) : (
            <div aria-hidden="true" className="relative pb-1 -mb-1 animate-title-gradient-mask">
              {TITLE_WORDS.map((word, wordIdx) => {
                const letters = word.split('');
                return (
                  <span key={word}>
                    {wordIdx > 0 && ' '}
                    <span className="inline-block whitespace-nowrap">
                      {letters.map((char, charIdx) => {
                        const globalIdx = titleCharCursor++;
                        const delay = TITLE_START_DELAY + globalIdx * TITLE_CHAR_STAGGER;

                        return (
                          <motion.span
                            key={`${word}-${charIdx}`}
                            initial={{
                              opacity: 0,
                              y: 14,
                              rotateX: 20,
                              filter: 'blur(5px)',
                              color: '#FFF1C2',
                              textShadow: '0 0 18px rgba(255, 183, 43, 0.65)',
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              rotateX: 0,
                              filter: 'blur(0px)',
                              color: ['#FFF1C2', '#FFB72B', '#FFAA0A'],
                              textShadow: [
                                '0 0 18px rgba(255, 183, 43, 0.65)',
                                '0 0 12px rgba(255, 170, 10, 0.35)',
                                '0 2px 14px rgba(255, 170, 10, 0.2)',
                              ],
                            }}
                            transition={{
                              duration: TITLE_CHAR_DURATION,
                              delay,
                              ease: CINEMATIC_EASE,
                              color: {
                                duration: TITLE_CHAR_DURATION + 0.25,
                                delay,
                                times: [0, 0.45, 1],
                                ease: 'easeOut',
                              },
                              textShadow: {
                                duration: TITLE_CHAR_DURATION + 0.3,
                                delay,
                                times: [0, 0.5, 1],
                                ease: 'easeOut',
                              },
                            }}
                            style={{
                              transformOrigin: '50% 85%',
                              transformStyle: 'preserve-3d',
                            }}
                            className="inline-block"
                          >
                            {char}
                          </motion.span>
                        );
                      })}
                    </span>
                  </span>
                );
              })}

              {/* Subtle Cinematic Golden Light Sweep across Title */}
              <motion.span
                aria-hidden="true"
                initial={{ x: '-20%', opacity: 0 }}
                animate={{ x: '115%', opacity: [0, 0.9, 0] }}
                transition={{
                  duration: 0.9,
                  delay: TITLE_START_DELAY + 0.08,
                  times: [0, 0.4, 1],
                  ease: MASK_EASE,
                }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFF4D2]/55 to-transparent blur-[6px] mix-blend-screen"
              />
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
