import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SceneMotionState } from '../scenes/GebyokGate';

gsap.registerPlugin(ScrollTrigger);

interface ScrollChoreographyParams {
  container: HTMLElement;
  motionState: SceneMotionState;
  reducedMotion: boolean;
  onTwilightChange: (value: number) => void;
  onActiveSectionChange: (sectionId: string) => void;
}

/**
 * Sets up editorial scroll reveals (selective image masks, subtle staggered typography)
 * and binds the Scene 10 twilight lantern transition smoothly to scroll progress.
 */
export function setupScrollChoreography({
  container,
  motionState,
  reducedMotion,
  onTwilightChange,
  onActiveSectionChange,
}: ScrollChoreographyParams): () => void {
  const ctx = gsap.context(() => {
    // Track active section cleanly for subtle navigation state
    const sections = gsap.utils.toArray<HTMLElement>('[data-scene-section]', container);
    sections.forEach((sec) => {
      const id = sec.dataset.sceneSection;
      if (!id) return;
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 52%',
        end: 'bottom 48%',
        onEnter: () => onActiveSectionChange(id),
        onEnterBack: () => onActiveSectionChange(id),
      });
    });

    // Subtle scroll parallax orbit along the whole editorial scroll
    ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      onUpdate: (self) => {
        motionState.scrollOrbit = self.progress;
      },
    });

    // Scene 10 Closing: smooth transition from golden late afternoon -> warm lantern-lit evening
    const closingEl = container.querySelector<HTMLElement>('[data-scene-section="closing"]');
    if (closingEl) {
      ScrollTrigger.create({
        trigger: closingEl,
        start: 'top 95%',
        end: 'top 25%',
        scrub: 0.7,
        onUpdate: (self) => {
          const val = Math.max(0, Math.min(1, self.progress));
          motionState.twilightProgress = val;
          onTwilightChange(val);
        },
        onLeaveBack: () => {
          motionState.twilightProgress = 0;
          onTwilightChange(0);
        },
        onLeave: () => {
          motionState.twilightProgress = 1;
          onTwilightChange(1);
        },
      });
    }

    if (reducedMotion) {
      return;
    }

    // Selective editorial image mask reveals (Couple & Story photography)
    const masks = gsap.utils.toArray<HTMLElement>('[data-reveal="mask"]', container);
    masks.forEach((el) => {
      gsap.fromTo(
        el,
        {
          clipPath: 'inset(10% 0% 0% 0%)',
          opacity: 0.01,
          y: 20,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          y: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        },
      );
    });

    // Editorial staggered text reveals (restrained, calm, never bouncing)
    const blocks = gsap.utils.toArray<HTMLElement>('[data-reveal="editorial"]', container);
    blocks.forEach((block) => {
      const children = block.querySelectorAll<HTMLElement>('[data-reveal-item]');
      const targets = children.length > 0 ? children : [block];
      gsap.fromTo(
        targets,
        {
          opacity: 0,
          y: 18,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: block,
            start: 'top 86%',
            once: true,
          },
        },
      );
    });
  }, container);

  ScrollTrigger.refresh();

  return () => {
    ctx.revert();
  };
}
